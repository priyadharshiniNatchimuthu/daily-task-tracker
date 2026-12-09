package com.aura;

import com.fasterxml.jackson.databind.JsonNode;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.time.Duration;
import java.util.Map;
import java.util.UUID;

/** Browser-scoped persistence for the existing version 2 frontend state contract. */
@RestController
@RequestMapping("/api")
public class StateController {
    private final JdbcTemplate db;
    public StateController(JdbcTemplate db) { this.db = db; }

    @GetMapping("/health")
    public Map<String, String> health() { return Map.of("status", "UP"); }

    @GetMapping(value = "/state", produces = "application/json")
    public String read(@CookieValue(value = "aura-browser", required = false) String id,
                       HttpServletResponse response) {
        response.setHeader("Cache-Control", "no-store");
        if (!validId(id)) return "null";
        return db.query("SELECT payload FROM browser_state WHERE id = ?",
            (rs, row) -> rs.getString(1), id).stream().findFirst().orElse("null");
    }

    @PutMapping("/state")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void save(@CookieValue(value = "aura-browser", required = false) String id,
                     @RequestBody JsonNode state, HttpServletRequest request,
                     HttpServletResponse response) {
        if (!state.isObject() || !state.path("profile").isObject()
            || !state.path("wellness").isObject() || !state.path("mood").isObject()
            || !state.path("tasks").isArray() || !state.path("mood").path("history").isArray()
            || !state.path("wellness").path("weeklyHydration").isArray()
            || !state.path("wellness").path("weeklySleepHours").isArray()
            || state.toString().length() > 1_000_000) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid app state");
        }
        if (!validId(id)) {
            id = UUID.randomUUID().toString();
            response.addHeader("Set-Cookie", ResponseCookie.from("aura-browser", id)
                .httpOnly(true).secure(request.isSecure()).sameSite("Strict").path("/api")
                .maxAge(Duration.ofDays(365)).build().toString());
        }
        db.update("MERGE INTO browser_state (id, payload, updated_at) KEY(id) VALUES (?, ?, CURRENT_TIMESTAMP)",
            id, state.toString());
    }

    private boolean validId(String id) {
        return id != null && id.matches("[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}");
    }
}
