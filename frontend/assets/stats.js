AuraUI.ensureAmbientBackground();
    AuraUI.initAvatars();
    AuraUI.bindNotificationBell();

    (function renderStats() {
      const state = AuraStore.getState();
      const progress = AuraStore.getDailyProgress();
      const todayTasks = AuraStore.getTodayTasks();
      const doneCount = todayTasks.filter(t => t.completed).length;

      document.getElementById('stats-progress-title').textContent = `${progress}% Daily Goal`;
      document.getElementById('stats-tasks-summary').textContent = `${doneCount} of ${todayTasks.length} tasks completed today`;
      document.getElementById('stats-streak').textContent = `${state.profile.streakDays}d Streak`;

      const dayLabels = Array.from({ length: 7 }, (_, index) => {
        const date = AuraStore.parseDateId(AuraStore.addDaysToDateId(AuraStore.getTodayDateId(), index - 6));
        return date.toLocaleDateString('en-US', { weekday: 'narrow' });
      });
      const waterData = state.wellness.weeklyHydration || [1.8, 2.0, 1.5, 1.9, 2.1, 1.7, 1.5];
      const waterAvg = (waterData.reduce((a, b) => a + b, 0) / waterData.length).toFixed(1);
      document.getElementById('stats-water-avg').textContent = `Avg ${waterAvg}L`;

      const maxWater = Math.max(state.profile.hydrationTargetL || 2, ...waterData);
      document.getElementById('stats-water-bars').innerHTML = waterData.map((val, i) => {
        const hPct = Math.max(15, Math.round((val / maxWater) * 100));
        const isToday = i === waterData.length - 1;
        return `
          <div class="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
            <div class="w-full max-w-[20px] rounded-full transition-all ${isToday ? 'bg-gradient-to-t from-blue-500 to-primary' : 'bg-blue-400/35'}" style="height:${hPct}%" title="${val}L"></div>
            <span class="text-[11px] ${isToday ? 'text-primary font-bold' : 'text-on-surface-variant/70'}">${dayLabels[i]}</span>
          </div>
        `;
      }).join('');

      const sleepData = state.wellness.weeklySleepHours || [7.5, 8.1, 7.3, 7.8, 8.0, 6.9, 7.3];
      const sleepAvg = (sleepData.reduce((a, b) => a + b, 0) / sleepData.length).toFixed(1);
      document.getElementById('stats-sleep-avg').textContent = `Avg ${sleepAvg}h`;

      const maxSleep = Math.max(state.profile.sleepTargetHours || 8, ...sleepData);
      document.getElementById('stats-sleep-bars').innerHTML = sleepData.map((val, i) => {
        const hPct = Math.max(15, Math.round((val / maxSleep) * 100));
        const isToday = i === sleepData.length - 1;
        return `
          <div class="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
            <div class="w-full max-w-[20px] rounded-full transition-all ${isToday ? 'bg-gradient-to-t from-indigo-500 to-primary' : 'bg-indigo-400/35'}" style="height:${hPct}%" title="${val}h"></div>
            <span class="text-[11px] ${isToday ? 'text-primary font-bold' : 'text-on-surface-variant/70'}">${dayLabels[i]}</span>
          </div>
        `;
      }).join('');

      const historyEl = document.getElementById('stats-mood-history');
      const entries = state.mood.history || [];
      if (entries.length === 0) {
        historyEl.innerHTML = `<p class="text-body-md text-on-surface-variant py-4 text-center">No mood entries logged yet.</p>`;
      } else {
        historyEl.innerHTML = entries.slice(0, 6).map(item => {
          const meta = AuraStore.MOOD_CATALOG[item.mood] || AuraStore.MOOD_CATALOG.Happy;
          return `
            <div class="rounded-lg bg-white/5 border border-white/10 p-4 flex items-start gap-3">
              <div class="w-10 h-10 rounded-full ${meta.bgClass} flex items-center justify-center text-xl shrink-0">${meta.emoji}</div>
              <div class="flex-1 min-w-0">
                <div class="flex items-center justify-between gap-2">
                  <span class="font-label-md font-semibold text-on-surface">${AuraUI.escapeHtml(meta.label)}</span>
                  <span class="text-label-sm text-on-surface-variant/75">${AuraUI.escapeHtml(item.dateLabel || '')}</span>
                </div>
                <p class="text-label-md text-on-surface-variant italic mt-1">"${AuraUI.escapeHtml(item.quote)}"</p>
              </div>
            </div>
          `;
        }).join('');
      }
    })();
