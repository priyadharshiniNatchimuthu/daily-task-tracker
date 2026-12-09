/**
 * Aura Life Flow — Shared Glassmorphic UI Components & Interactions
 */
(function (global) {
  function prepareDialog(modal) {
    const previousFocus = document.activeElement;
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', modal.querySelector('h3')?.textContent || 'Aura dialog');
    modal.querySelectorAll('button').forEach((button) => {
      if (!button.getAttribute('aria-label') && button.textContent.trim() === 'close') {
        button.setAttribute('aria-label', 'Close dialog');
      }
    });
    const focusable = () => [...modal.querySelectorAll('button, a[href], input, select, textarea, [tabindex="0"]')]
      .filter((element) => !element.disabled && element.getClientRects().length);
    modal.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        modal.remove();
      }
      if (event.key === 'Tab') {
        const elements = focusable();
        const first = elements[0];
        const last = elements[elements.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    });
    const observer = new MutationObserver(() => {
      if (!modal.isConnected) {
        observer.disconnect();
        previousFocus?.focus();
      }
    });
    observer.observe(document.body, { childList: true });
    focusable()[0]?.focus();
  }

  function injectAmbientStyles() {
    if (document.getElementById('aura-shared-styles')) return;
    const style = document.createElement('style');
    style.id = 'aura-shared-styles';
    style.textContent = `
      @keyframes auraOrbFloat {
        0%, 100% { transform: translate(0px, 0px) scale(1); }
        33% { transform: translate(16px, -18px) scale(1.06); }
        66% { transform: translate(-14px, 12px) scale(0.96); }
      }
      .aura-orb-1 { animation: auraOrbFloat 14s ease-in-out infinite; }
      .aura-orb-2 { animation: auraOrbFloat 18s ease-in-out infinite reverse; }
      .aura-orb-3 { animation: auraOrbFloat 22s ease-in-out infinite; animation-delay: -5s; }
      .aura-modal-enter {
        animation: auraModalIn 0.25s cubic-bezier(0.22, 1, 0.36, 1) forwards;
      }
      @keyframes auraModalIn {
        from { opacity: 0; transform: translateY(16px) scale(0.97); }
        to { opacity: 1; transform: translateY(0) scale(1); }
      }
      .no-scrollbar::-webkit-scrollbar { display: none; }
      .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
    `;
    document.head.appendChild(style);
  }

  function ensureAmbientBackground() {
    injectAmbientStyles();
    if (document.getElementById('aura-ambient-bg')) return;
    const bg = document.createElement('div');
    bg.id = 'aura-ambient-bg';
    bg.className = 'fixed inset-0 pointer-events-none overflow-hidden z-0';
    bg.innerHTML = `
      <div class="aura-orb-1 absolute -top-28 -left-24 w-80 h-80 rounded-full bg-primary-container/25 blur-[100px]"></div>
      <div class="aura-orb-2 absolute top-1/3 -right-28 w-96 h-96 rounded-full bg-secondary-container/20 blur-[120px]"></div>
      <div class="aura-orb-3 absolute -bottom-28 left-1/4 w-80 h-80 rounded-full bg-tertiary-container/15 blur-[110px]"></div>
    `;
    document.body.insertBefore(bg, document.body.firstChild);
  }

  function initAvatars() {
    const state = global.AuraStore.getState();
    const initial = (state.profile.name || 'P').charAt(0).toUpperCase();
    document.querySelectorAll('img[data-aura-avatar]').forEach((img) => {
      if (state.profile.avatarUrl) {
        img.src = state.profile.avatarUrl;
      }
      img.addEventListener('error', () => {
        const parent = img.parentElement;
        if (!parent) return;
        parent.innerHTML = `<div class="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary-container to-secondary-container text-white font-bold text-sm">${escapeHtml(initial)}</div>`;
      });
    });
  }

  function showToast(message, icon = 'check_circle') {
    let container = document.getElementById('aura-global-toast');
    if (!container) {
      container = document.createElement('div');
      container.id = 'aura-global-toast';
      container.setAttribute('role', 'status');
      container.setAttribute('aria-live', 'polite');
      container.className =
        'fixed bottom-24 left-1/2 -translate-x-1/2 z-[90] opacity-0 pointer-events-none transition-all duration-300 translate-y-2';
      container.innerHTML = `
        <div class="bg-surface-container-high/95 backdrop-blur-[24px] border border-primary/40 text-on-surface px-5 py-3 rounded-full shadow-xl shadow-primary/20 flex items-center gap-2.5 whitespace-nowrap">
          <span id="aura-toast-icon" class="material-symbols-outlined text-primary text-[20px]">check_circle</span>
          <span id="aura-toast-text" class="font-label-md text-label-md"></span>
        </div>
      `;
      document.body.appendChild(container);
    }
    document.getElementById('aura-toast-icon').textContent = icon;
    document.getElementById('aura-toast-text').textContent = message;

    container.classList.remove('opacity-0', 'translate-y-2');
    container.classList.add('opacity-100', 'translate-y-0');

    clearTimeout(container._timer);
    container._timer = setTimeout(() => {
      container.classList.remove('opacity-100', 'translate-y-0');
      container.classList.add('opacity-0', 'translate-y-2');
    }, 2400);
  }

  function bindNotificationBell(selector = '[data-aura-notifications]') {
    const btn = document.querySelector(selector);
    if (!btn) return;

    function updateBadge() {
      const notifs = global.AuraStore.getNotifications();
      let dot = btn.querySelector('.aura-notif-dot');
      if (notifs.length > 0) {
        if (!dot) {
          btn.classList.add('relative');
          dot = document.createElement('span');
          dot.className =
            'aura-notif-dot absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-tertiary-container ring-2 ring-surface';
          btn.appendChild(dot);
        }
      } else if (dot) {
        dot.remove();
      }
    }

    updateBadge();

    btn.addEventListener('click', () => {
      openNotificationsModal(updateBadge);
    });
  }

  function openNotificationsModal(onChange) {
    const existing = document.getElementById('aura-notif-modal');
    if (existing) existing.remove();

    const modal = document.createElement('div');
    modal.id = 'aura-notif-modal';
    modal.className =
      'fixed inset-0 z-[80] bg-black/60 backdrop-blur-sm flex items-start justify-center pt-20 px-4';

    function render() {
      const notifs = global.AuraStore.getNotifications();
      modal.innerHTML = `
        <div class="aura-modal-enter w-full max-w-md rounded-lg bg-surface-container/90 backdrop-blur-[40px] border border-white/25 p-5 shadow-2xl shadow-primary/20">
          <div class="flex items-center justify-between mb-4">
            <div class="flex items-center gap-2">
              <span class="material-symbols-outlined text-primary">notifications_active</span>
              <h3 class="text-headline-md font-headline-md text-on-surface">Notifications</h3>
            </div>
            <div class="flex items-center gap-2">
              ${
                notifs.length > 0
                  ? `<button id="aura-clear-notifs" class="text-label-sm text-primary hover:underline px-2 py-1">Clear all</button>`
                  : ''
              }
              <button id="aura-close-notifs" class="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20">
                <span class="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>
          </div>
          <div class="space-y-3 max-h-[60vh] overflow-y-auto no-scrollbar">
            ${
              notifs.length === 0
                ? `<div class="py-8 text-center text-on-surface-variant">
                     <span class="material-symbols-outlined text-4xl text-primary/60 mb-2 block">done_all</span>
                     <p class="text-body-md">You're all caught up! Enjoy the calm.</p>
                   </div>`
                : notifs
                    .map(
                      (n) => `
                  <div class="rounded-lg bg-white/5 border border-white/15 p-3.5 flex items-start gap-3">
                    <div class="w-9 h-9 rounded-full bg-primary/15 flex items-center justify-center text-primary shrink-0">
                      <span class="material-symbols-outlined text-[18px]">${n.icon}</span>
                    </div>
                    <div class="flex-1 min-w-0">
                      <a href="${n.actionUrl}" class="block font-label-md font-semibold text-on-surface hover:text-primary transition-colors">${escapeHtml(n.title)}</a>
                      <p class="text-label-sm text-on-surface-variant mt-0.5">${escapeHtml(n.body)}</p>
                    </div>
                    <button data-dismiss="${n.id}" class="text-on-surface-variant/60 hover:text-on-surface p-1" aria-label="Dismiss">
                      <span class="material-symbols-outlined text-[16px]">close</span>
                    </button>
                  </div>
                `
                    )
                    .join('')
            }
          </div>
        </div>
      `;

      modal.querySelector('#aura-close-notifs')?.addEventListener('click', () => modal.remove());
      modal.querySelector('#aura-clear-notifs')?.addEventListener('click', () => {
        global.AuraStore.clearNotifications();
        if (onChange) onChange();
        render();
      });
      modal.querySelectorAll('[data-dismiss]').forEach((btn) => {
        btn.addEventListener('click', () => {
          global.AuraStore.dismissNotification(btn.dataset.dismiss);
          if (onChange) onChange();
          render();
        });
      });
    }

    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.remove();
    });

    document.body.appendChild(modal);
    render();
    prepareDialog(modal);
  }

  function openAssistantModal(onStateChanged) {
    const existing = document.getElementById('aura-ai-modal');
    if (existing) existing.remove();

    const state = global.AuraStore.getState();
    const progress = global.AuraStore.getDailyProgress();
    const pending = global.AuraStore.getTodayTasks().filter((t) => !t.completed);
    const moodMeta = global.AuraStore.MOOD_CATALOG[state.mood.current] || global.AuraStore.MOOD_CATALOG.Happy;
    const waterLeft = Math.max(0, +(state.profile.hydrationTargetL - state.wellness.hydrationL).toFixed(2));

    const summaryLine =
      pending.length > 0
        ? `You're at ${progress}% today with ${pending.length} task${pending.length > 1 ? 's' : ''} remaining—next up is "${pending[0].title}" at ${global.AuraStore.formatTime12h(pending[0].startTime)}.`
        : `Amazing work, ${state.profile.name}! All today's tasks are complete and you're at ${progress}% daily progress.`;

    const modal = document.createElement('div');
    modal.id = 'aura-ai-modal';
    modal.className =
      'fixed inset-0 z-[85] bg-black/65 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4';
    modal.innerHTML = `
      <div class="aura-modal-enter w-full max-w-md rounded-t-lg sm:rounded-lg bg-surface-container/95 backdrop-blur-[40px] border border-primary/30 p-5 shadow-2xl shadow-primary/25 flex flex-col max-h-[85vh]">
        <div class="flex items-center justify-between pb-3 border-b border-white/10">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-full bg-gradient-to-br from-primary-container to-tertiary-container flex items-center justify-center shadow-md shadow-primary/30">
              <span class="material-symbols-outlined text-white" style="font-variation-settings:'FILL' 1;">auto_awesome</span>
            </div>
            <div>
              <h3 class="text-headline-md font-headline-md text-on-surface">Aura Guide</h3>
              <p class="text-label-sm text-primary">${escapeHtml(moodMeta.badge)} • ${progress}% Daily Goal</p>
            </div>
          </div>
          <button id="aura-ai-close" class="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20">
            <span class="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <div id="aura-ai-chat" class="flex-1 overflow-y-auto no-scrollbar py-4 space-y-3">
          <div class="rounded-lg bg-white/5 border border-white/15 p-3.5 text-body-md text-on-surface leading-relaxed">
            ${escapeHtml(summaryLine)}
            ${waterLeft > 0 ? `<div class="mt-2 text-label-md text-secondary">💧 Tip: ${waterLeft}L more water will complete your hydration target.</div>` : ''}
          </div>
        </div>

        <div class="flex flex-wrap gap-2 pb-3">
          <button data-ai-action="water" class="px-3 py-1.5 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-300 text-label-sm hover:bg-blue-500/30 transition">+250ml Water</button>
          <button data-ai-action="breathe" class="px-3 py-1.5 rounded-full bg-primary/20 border border-primary/30 text-primary text-label-sm hover:bg-primary/30 transition">1-Min Reset</button>
          <a href="schedule_new_task.html" class="px-3 py-1.5 rounded-full bg-tertiary/20 border border-tertiary/30 text-tertiary text-label-sm hover:bg-tertiary/30 transition">+ Quick Task</a>
          <a href="mood_check.html" class="px-3 py-1.5 rounded-full bg-white/10 border border-white/20 text-on-surface text-label-sm hover:bg-white/20 transition">Check Mood</a>
        </div>

        <form id="aura-ai-form" class="flex items-center gap-2 pt-2 border-t border-white/10">
          <input id="aura-ai-input" type="text" placeholder="Ask Aura about your day, focus, or mood..." class="flex-1 bg-surface-container-lowest/80 border border-outline-variant/50 rounded-full px-4 py-2.5 text-label-md text-on-surface placeholder:text-outline focus:outline-none focus:border-primary" />
          <button type="submit" class="w-10 h-10 rounded-full bg-primary text-on-primary flex items-center justify-center hover:brightness-110 active:scale-95 transition">
            <span class="material-symbols-outlined text-[20px]">send</span>
          </button>
        </form>
      </div>
    `;

    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.remove();
    });
    modal.querySelector('#aura-ai-close').addEventListener('click', () => modal.remove());

    const chatEl = modal.querySelector('#aura-ai-chat');
    function appendBubble(text, isUser) {
      const div = document.createElement('div');
      div.className = isUser
        ? 'ml-8 rounded-lg bg-primary/25 border border-primary/40 p-3 text-label-md text-on-surface'
        : 'mr-4 rounded-lg bg-white/5 border border-white/15 p-3.5 text-body-md text-on-surface leading-relaxed';
      div.textContent = text;
      chatEl.appendChild(div);
      chatEl.scrollTop = chatEl.scrollHeight;
    }

    modal.querySelector('[data-ai-action="water"]').addEventListener('click', () => {
      const next = global.AuraStore.logWater(0.25);
      showToast(`Logged +250ml (${next}L today)`, 'water_drop');
      appendBubble(`Nice! Hydration updated to ${next}L / ${global.AuraStore.getState().profile.hydrationTargetL}L.`, false);
      if (onStateChanged) onStateChanged();
    });

    modal.querySelector('[data-ai-action="breathe"]').addEventListener('click', () => {
      appendBubble('Inhale gently for 4s... hold for 4s... exhale slowly for 6s. Repeat 3 times to clear mental static.', false);
    });

    modal.querySelector('#aura-ai-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const input = modal.querySelector('#aura-ai-input');
      const q = input.value.trim();
      if (!q) return;
      input.value = '';
      appendBubble(q, true);

      const lower = q.toLowerCase();
      const latest = global.AuraStore.getState();
      const tasks = global.AuraStore.getTodayTasks().filter((t) => !t.completed);
      let reply = `You're on a ${latest.profile.streakDays}-day streak! Focus on one small win right now.`;
      if (lower.includes('task') || lower.includes('schedule') || lower.includes('next') || lower.includes('plan')) {
        reply =
          tasks.length > 0
            ? `You have ${tasks.length} pending tasks today. Next is "${tasks[0].title}" (${global.AuraStore.formatTime12h(tasks[0].startTime)} - ${global.AuraStore.formatTime12h(tasks[0].endTime)}).`
            : 'All scheduled tasks for today are complete! Tap "+ Quick Task" if you want to plan another.';
      } else if (lower.includes('water') || lower.includes('hydrat')) {
        reply = `You've had ${latest.wellness.hydrationL}L of your ${latest.profile.hydrationTargetL}L target today.`;
      } else if (lower.includes('sleep')) {
        reply = `Last logged sleep is ${global.AuraStore.formatSleep(latest.wellness.sleepMinutes)} toward your ${latest.profile.sleepTargetHours}h goal.`;
      } else if (lower.includes('mood') || lower.includes('feel') || lower.includes('stress')) {
        const m = global.AuraStore.MOOD_CATALOG[latest.mood.current] || global.AuraStore.MOOD_CATALOG.Happy;
        reply = `Current mood: ${m.badge}. Micro-action: ${m.tip}.`;
      }
      setTimeout(() => appendBubble(reply, false), 220);
    });

    document.body.appendChild(modal);
    prepareDialog(modal);
  }

  function openCalendarModal({ selectedDateId, onSelect }) {
    const existing = document.getElementById('aura-calendar-modal');
    if (existing) existing.remove();

    const todayId = global.AuraStore.getTodayDateId();
    const initialDate = global.AuraStore.parseDateId(selectedDateId || todayId);
    let viewYear = initialDate.getFullYear();
    let viewMonth = initialDate.getMonth();
    const currentSelectedId = global.AuraStore.formatDateId(initialDate);

    const minYear = Math.min(2020, viewYear - 5);
    const maxYear = Math.max(2035, viewYear + 10);

    const modal = document.createElement('div');
    modal.id = 'aura-calendar-modal';
    modal.className =
      'fixed inset-0 z-[85] bg-black/65 backdrop-blur-sm flex items-center justify-center p-4';

    function render() {
      const taskCounts = global.AuraStore.getTaskCountMap();
      const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay(); // 0=Sun..6=Sat
      const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

      let yearOptions = '';
      for (let y = minYear; y <= maxYear; y++) {
        yearOptions += `<option value="${y}" ${y === viewYear ? 'selected' : ''}>${y}</option>`;
      }
      let monthOptions = '';
      global.AuraStore.FULL_MONTHS.forEach((mName, idx) => {
        monthOptions += `<option value="${idx}" ${idx === viewMonth ? 'selected' : ''}>${mName}</option>`;
      });

      let gridCells = '';
      for (let i = 0; i < firstDayOfMonth; i++) {
        gridCells += `<div class="h-10"></div>`;
      }
      for (let d = 1; d <= daysInMonth; d++) {
        const cellDateId = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        const isSelected = cellDateId === currentSelectedId;
        const isToday = cellDateId === todayId;
        const hasTasks = (taskCounts[cellDateId] || 0) > 0;

        gridCells += `
          <button type="button" data-cal-date="${cellDateId}" class="relative h-10 rounded-full flex flex-col items-center justify-center text-label-md font-semibold transition-all active:scale-95 cursor-pointer ${
            isSelected
              ? 'bg-primary text-on-primary shadow-md shadow-primary/30'
              : isToday
                ? 'border border-primary text-primary bg-primary/10 hover:bg-primary/20'
                : 'text-on-surface hover:bg-white/10'
          }">
            <span>${d}</span>
            ${
              hasTasks
                ? `<span class="w-1 h-1 rounded-full absolute bottom-1 ${isSelected ? 'bg-on-primary' : 'bg-tertiary'}"></span>`
                : ''
            }
          </button>
        `;
      }

      modal.innerHTML = `
        <div class="aura-modal-enter w-full max-w-sm rounded-lg bg-surface-container/95 backdrop-blur-[40px] border border-primary/30 p-5 shadow-2xl shadow-primary/25">
          <div class="flex items-center justify-between mb-4">
            <div class="flex items-center gap-2">
              <span class="material-symbols-outlined text-primary">calendar_month</span>
              <h3 class="text-headline-md font-headline-md text-on-surface">Select Date</h3>
            </div>
            <div class="flex items-center gap-1.5">
              <button type="button" id="cal-today-btn" class="px-3 py-1 rounded-full bg-primary/15 border border-primary/30 text-label-sm text-primary hover:bg-primary/25 transition cursor-pointer">Today</button>
              <button type="button" id="cal-close-btn" class="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 cursor-pointer">
                <span class="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>
          </div>

          <!-- Month & Year Controls -->
          <div class="flex items-center justify-between gap-2 mb-4">
            <button type="button" id="cal-prev-month" aria-label="Previous month" class="w-9 h-9 rounded-full bg-white/5 border border-white/15 flex items-center justify-center hover:bg-white/15 active:scale-95 cursor-pointer">
              <span class="material-symbols-outlined text-[20px]">chevron_left</span>
            </button>

            <div class="flex items-center gap-2 flex-1 justify-center">
              <select id="cal-month-select" aria-label="Select month" class="bg-surface-container-lowest/80 border border-outline-variant/50 rounded-full px-3 py-1.5 text-label-md font-semibold text-on-surface focus:outline-none focus:border-primary cursor-pointer [color-scheme:dark]">
                ${monthOptions}
              </select>
              <select id="cal-year-select" aria-label="Select year" class="bg-surface-container-lowest/80 border border-outline-variant/50 rounded-full px-3 py-1.5 text-label-md font-semibold text-primary focus:outline-none focus:border-primary cursor-pointer [color-scheme:dark]">
                ${yearOptions}
              </select>
            </div>

            <button type="button" id="cal-next-month" aria-label="Next month" class="w-9 h-9 rounded-full bg-white/5 border border-white/15 flex items-center justify-center hover:bg-white/15 active:scale-95 cursor-pointer">
              <span class="material-symbols-outlined text-[20px]">chevron_right</span>
            </button>
          </div>

          <!-- Weekday Headers -->
          <div class="grid grid-cols-7 gap-1 text-center mb-2">
            ${['S', 'M', 'T', 'W', 'T', 'F', 'S']
              .map((w) => `<span class="text-label-sm text-on-surface-variant/70 font-semibold py-1">${w}</span>`)
              .join('')}
          </div>

          <!-- Calendar Days Grid -->
          <div class="grid grid-cols-7 gap-1">
            ${gridCells}
          </div>
        </div>
      `;

      modal.querySelector('#cal-close-btn').addEventListener('click', () => modal.remove());
      modal.querySelector('#cal-today-btn').addEventListener('click', () => {
        if (onSelect) onSelect(todayId);
        modal.remove();
      });
      modal.querySelector('#cal-prev-month').addEventListener('click', () => {
        viewMonth -= 1;
        if (viewMonth < 0) {
          viewMonth = 11;
          viewYear -= 1;
        }
        render();
      });
      modal.querySelector('#cal-next-month').addEventListener('click', () => {
        viewMonth += 1;
        if (viewMonth > 11) {
          viewMonth = 0;
          viewYear += 1;
        }
        render();
      });
      modal.querySelector('#cal-month-select').addEventListener('change', (e) => {
        viewMonth = parseInt(e.target.value, 10);
        render();
      });
      modal.querySelector('#cal-year-select').addEventListener('change', (e) => {
        viewYear = parseInt(e.target.value, 10);
        render();
      });
      modal.querySelectorAll('[data-cal-date]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (onSelect) onSelect(btn.dataset.calDate);
          modal.remove();
        });
      });
    }

    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.remove();
    });

    document.body.appendChild(modal);
    render();
    prepareDialog(modal);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  global.AuraUI = {
    ensureAmbientBackground,
    initAvatars,
    showToast,
    bindNotificationBell,
    openAssistantModal,
    openCalendarModal,
    escapeHtml
  };
})(window);
