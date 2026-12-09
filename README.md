# Daily Task Tracker

A daily task management and planning app with task editing, mood check-ins, wellness tracking, motivation, and progress statistics. All frontend code lives in `frontend/`, with an optional Spring Boot backend for local persistence.

## Get the project

```powershell
git clone https://github.com/priyadharshiniNatchimuthu/daily-task-tracker.git
cd daily-task-tracker
```

## Run locally

From the project root:

```powershell
python -m http.server 8000
```

Open http://localhost:8000. The root entry opens the welcome screen. No installation or build is required.

## Structure

- `frontend/*.html`: welcome, dashboard, mood check-in, motivation, planner, task editor, stats and settings.
- `frontend/assets/`: shared state, UI helpers, theme, styles and page scripts.
- `docs/DESIGN.md`: original design specification.
- `docs/design-references/`: original screen references, kept outside the running app.
- `tests/`: state and project integrity checks. Run `node tests/project.test.cjs`.

## Data and deployment

Serve the contents of `frontend/` with any static web server, or serve the repository root. Keep the same origin to retain existing browser data. Old `screen-name/code.html` URLs have been replaced with `screen-name.html` inside `frontend/`.

When served as a static app, data is stored in this browser's localStorage under `aura_life_flow_v2`. The app starts with sample data; settings can reset it. Static hosting does not provide account sync. The Aura Guide uses local scripted responses. Reminder toggles control in-app notifications; they do not schedule operating-system notifications.

Tailwind, fonts and remote images currently require an internet connection. The project has no compiled production build; Tailwind is loaded from its existing CDN.

## Spring Boot backend

Requires Java 17+ and Maven 3.6+. Run from the backend directory:

```powershell
cd backend
mvn spring-boot:run
```

Open http://localhost:8080. Spring Boot serves the frontend and persists its version 2 state in backend/data using H2. GET /api/health checks availability; GET /api/state reads state (null initially); PUT /api/state saves a complete state object. Existing browser data is uploaded on the next change. Tasks, moods, wellness, settings and notification dismissals share this state contract.

The backend uses an HttpOnly browser cookie to isolate browser data. This is a local, single-browser application without login or cross-device sync. Concurrent tabs use last-write-wins snapshots. Static hosting on other ports continues using localStorage only. Keep the default loopback binding for local use. Maven must download dependencies on the first run.

