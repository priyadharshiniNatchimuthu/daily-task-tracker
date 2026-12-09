const moodData = AuraStore.MOOD_CATALOG;

    let currentMood = "Happy";
    let quoteIndex = 0;

    const moodBadgeEl = document.querySelector("#mood-badge span");
    const quoteTextEl = document.getElementById("quote-text");
    const upliftTipEl = document.getElementById("uplift-tip");
    const moodPills = document.querySelectorAll(".mood-pill");
    const refreshBtn = document.getElementById("refresh-quote-btn");
    const refreshIcon = document.getElementById("refresh-icon");

    function updateMoodUI(mood, immediate) {
      const normalized = moodData[mood] ? mood : "Happy";
      currentMood = normalized;
      quoteIndex = 0;
      const data = moodData[normalized];

      moodBadgeEl.textContent = data.badge;
      if (immediate) {
        quoteTextEl.textContent = data.quotes[quoteIndex];
        upliftTipEl.textContent = data.tip;
      } else {
        quoteTextEl.style.opacity = "0";
        setTimeout(() => {
          quoteTextEl.textContent = data.quotes[quoteIndex];
          upliftTipEl.textContent = data.tip;
          quoteTextEl.style.opacity = "1";
        }, 150);
      }

      moodPills.forEach((pill) => {
        if (pill.dataset.mood === normalized) {
          pill.className = "mood-pill px-3 py-1.5 rounded-full font-label-sm text-label-sm bg-primary/25 text-primary border border-primary/40 backdrop-blur-md transition-all active:scale-95";
        } else {
          pill.className = "mood-pill px-3 py-1.5 rounded-full font-label-sm text-label-sm bg-surface-container-high/60 text-on-surface-variant border border-white/10 backdrop-blur-md hover:bg-surface-container-highest/70 transition-all active:scale-95";
        }
      });
    }

    (function initMotivation() {
      const params = new URLSearchParams(window.location.search);
      const urlMood = params.get("mood");
      const state = AuraStore.getState();
      const initial = urlMood || state.mood.pendingSelection || state.mood.current || "Happy";
      updateMoodUI(initial, true);
    })();

    document.getElementById("back-to-mood-btn").addEventListener("click", () => {
      window.location.href = "mood_check.html";
    });

    moodPills.forEach((pill) => {
      pill.addEventListener("click", () => {
        updateMoodUI(pill.dataset.mood, false);
      });
    });

    refreshBtn.addEventListener("click", () => {
      const quotes = moodData[currentMood].quotes;
      quoteIndex = (quoteIndex + 1) % quotes.length;
      refreshIcon.style.transform = "rotate(180deg)";
      quoteTextEl.style.opacity = "0";
      setTimeout(() => {
        quoteTextEl.textContent = quotes[quoteIndex];
        quoteTextEl.style.opacity = "1";
        refreshIcon.style.transform = "rotate(0deg)";
      }, 180);
    });

    document.getElementById("log-continue-btn").addEventListener("click", () => {
      const data = moodData[currentMood];
      AuraStore.logMood(currentMood, data.quotes[quoteIndex], data.tip);
      AuraUI.showToast(`Mood logged: ${data.badge}`, "auto_awesome");
      setTimeout(() => {
        window.location.href = "dashboard.html";
      }, 450);
    });
