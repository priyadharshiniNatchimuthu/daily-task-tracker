const params = new URLSearchParams(window.location.search);
    const editId = params.get('edit');
    const urlDate = params.get('date');

    let selectedCategory = 'High Priority';
    let selectedDateId = (urlDate && /^\d{4}-\d{2}-\d{2}$/.test(urlDate)) ? urlDate : AuraStore.getTodayDateId();
    let isReminderOn = true;

    const titleInput = document.getElementById('task-title');
    const noteInput = document.getElementById('task-note');
    const startHourEl = document.getElementById('start-hour');
    const startMinuteEl = document.getElementById('start-minute');
    const endHourEl = document.getElementById('end-hour');
    const endMinuteEl = document.getElementById('end-minute');
    const startPreviewEl = document.getElementById('start-time-preview');
    const endPreviewEl = document.getElementById('end-time-preview');
    let startPeriod = 'AM';
    let endPeriod = 'AM';
    const categoryPills = document.querySelectorAll('.category-pill');
    const dayPicker = document.getElementById('day-picker');
    const selectedDateDisplay = document.getElementById('selected-date-display');
    const monthYearLabel = document.getElementById('month-year-label');
    const exactDateInput = document.getElementById('exact-date-input');
    const reminderToggle = document.getElementById('reminder-toggle');
    const reminderKnob = document.getElementById('reminder-knob');

    function populateTimeOptions() {
      const hourOpts = Array.from({ length: 12 }, (_, i) => {
        const h = i + 1;
        return `<option value="${h}">${String(h).padStart(2, '0')}</option>`;
      }).join('');
      const minOpts = Array.from({ length: 60 }, (_, m) => {
        return `<option value="${m}">${String(m).padStart(2, '0')}</option>`;
      }).join('');
      startHourEl.innerHTML = hourOpts;
      endHourEl.innerHTML = hourOpts;
      startMinuteEl.innerHTML = minOpts;
      endMinuteEl.innerHTML = minOpts;
    }

    function updatePeriodButtons(target, period) {
      document.querySelectorAll(`[data-period-target="${target}"]`).forEach(btn => {
        const active = btn.dataset.period === period;
        btn.className = active
          ? 'px-3.5 py-1.5 rounded-full font-label-sm text-label-sm font-bold transition-all cursor-pointer bg-primary text-on-primary'
          : 'px-3.5 py-1.5 rounded-full font-label-sm text-label-sm font-bold transition-all cursor-pointer text-on-surface-variant hover:text-on-surface';
      });
    }

    function setTimeUI(target, hhmm) {
      const parts = AuraStore.to12hParts(hhmm);
      if (target === 'start') {
        startHourEl.value = String(parts.hour12);
        startMinuteEl.value = String(parts.minute);
        startPeriod = parts.period;
        updatePeriodButtons('start', startPeriod);
      } else {
        endHourEl.value = String(parts.hour12);
        endMinuteEl.value = String(parts.minute);
        endPeriod = parts.period;
        updatePeriodButtons('end', endPeriod);
      }
      refreshTimePreviews();
    }

    function getTime24h(target) {
      if (target === 'start') {
        return AuraStore.from12hParts(startHourEl.value, startMinuteEl.value, startPeriod);
      }
      return AuraStore.from12hParts(endHourEl.value, endMinuteEl.value, endPeriod);
    }

    function refreshTimePreviews() {
      startPreviewEl.textContent = AuraStore.formatTime12h(getTime24h('start'));
      endPreviewEl.textContent = AuraStore.formatTime12h(getTime24h('end'));
    }

    populateTimeOptions();
    setTimeUI('start', '09:00');
    setTimeUI('end', '10:30');

    [startHourEl, startMinuteEl, endHourEl, endMinuteEl].forEach(el => {
      el.addEventListener('change', refreshTimePreviews);
    });
    document.querySelectorAll('[data-period-target]').forEach(btn => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.periodTarget;
        if (target === 'start') {
          startPeriod = btn.dataset.period;
          updatePeriodButtons('start', startPeriod);
        } else {
          endPeriod = btn.dataset.period;
          updatePeriodButtons('end', endPeriod);
        }
        refreshTimePreviews();
      });
    });

    function applyCategoryUI(cat) {
      selectedCategory = cat;
      categoryPills.forEach(p => {
        if (p.dataset.category === cat) {
          p.className = 'category-pill px-4 py-2 rounded-full font-label-sm text-label-sm bg-primary text-on-primary shadow-md shadow-primary/20 transition-all duration-200 active:scale-95';
        } else {
          p.className = 'category-pill px-4 py-2 rounded-full font-label-sm text-label-sm bg-surface-container-lowest/70 text-on-surface-variant border border-outline-variant/40 hover:bg-surface-container-high transition-all duration-200 active:scale-95';
        }
      });
    }

    function renderDayPicker() {
      const monthDays = AuraStore.getMonthDays(selectedDateId);
      const todayId = AuraStore.getTodayDateId();
      const counts = AuraStore.getTaskCountMap();

      dayPicker.innerHTML = monthDays.map(day => {
        const isActive = day.id === selectedDateId;
        const isToday = day.id === todayId;
        const hasTasks = (counts[day.id] || 0) > 0;
        return `
          <button type="button" data-date-id="${day.id}" class="day-card flex-shrink-0 w-14 py-2.5 rounded DEFAULT flex flex-col items-center justify-center gap-0.5 transition-all duration-200 active:scale-95 cursor-pointer ${isActive ? 'bg-primary text-on-primary shadow-lg shadow-primary/25' : isToday ? 'bg-primary/15 border border-primary/40 text-primary hover:bg-primary/25' : 'bg-surface-container-lowest/60 border border-outline-variant/30 text-on-surface-variant hover:bg-surface-container-high'}">
            <span class="font-label-sm text-label-sm">${day.short}</span>
            <span class="font-headline-md text-headline-md leading-tight">${day.num}</span>
            <span class="text-[10px] opacity-70">${day.month}</span>
            ${hasTasks ? `<span class="w-1 h-1 rounded-full mt-0.5 ${isActive ? 'bg-on-primary' : 'bg-tertiary'}"></span>` : ''}
          </button>
        `;
      }).join('');

      selectedDateDisplay.textContent = AuraStore.formatDateDisplay(selectedDateId);
      monthYearLabel.textContent = AuraStore.formatMonthYear(selectedDateId, false);
      exactDateInput.value = selectedDateId;

      dayPicker.querySelectorAll('.day-card').forEach(card => {
        card.addEventListener('click', () => {
          selectedDateId = card.dataset.dateId;
          renderDayPicker();
        });
      });

      const activeBtn = dayPicker.querySelector(`[data-date-id="${selectedDateId}"]`);
      if (activeBtn) {
        requestAnimationFrame(() => {
          activeBtn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
        });
      }
    }

    document.getElementById('days-scroll-left').addEventListener('click', () => {
      dayPicker.scrollBy({ left: -220, behavior: 'smooth' });
    });
    document.getElementById('days-scroll-right').addEventListener('click', () => {
      dayPicker.scrollBy({ left: 220, behavior: 'smooth' });
    });

    function openFullCalendar() {
      AuraUI.openCalendarModal({
        selectedDateId,
        onSelect: (newDateId) => {
          selectedDateId = newDateId;
          renderDayPicker();
        }
      });
    }

    document.getElementById('open-calendar-btn').addEventListener('click', openFullCalendar);
    document.getElementById('calendar-header-trigger').addEventListener('click', openFullCalendar);
    exactDateInput.addEventListener('change', () => {
      if (exactDateInput.value) {
        selectedDateId = exactDateInput.value;
        renderDayPicker();
      }
    });
    document.getElementById('jump-today-btn').addEventListener('click', () => {
      selectedDateId = AuraStore.getTodayDateId();
      renderDayPicker();
    });

    function applyReminderUI(on) {
      isReminderOn = on;
      reminderToggle.setAttribute('aria-checked', String(on));
      if (on) {
        reminderToggle.classList.remove('bg-surface-variant');
        reminderToggle.classList.add('bg-primary');
        reminderKnob.classList.remove('translate-x-0', 'bg-on-surface-variant');
        reminderKnob.classList.add('translate-x-5', 'bg-on-primary');
      } else {
        reminderToggle.classList.remove('bg-primary');
        reminderToggle.classList.add('bg-surface-variant');
        reminderKnob.classList.remove('translate-x-5', 'bg-on-primary');
        reminderKnob.classList.add('translate-x-0', 'bg-on-surface-variant');
      }
    }

    categoryPills.forEach(pill => {
      pill.addEventListener('click', () => applyCategoryUI(pill.dataset.category));
    });

    reminderToggle.addEventListener('click', () => applyReminderUI(!isReminderOn));

    // Edit Mode initialization
    if (editId) {
      const existing = AuraStore.getState().tasks.find(t => t.id === editId);
      if (existing) {
        document.getElementById('form-page-title').textContent = 'Edit Task';
        document.getElementById('add-schedule-label').textContent = 'UPDATE TASK';
        document.getElementById('delete-task-btn').classList.remove('hidden');
        titleInput.value = existing.title || '';
        noteInput.value = existing.note || '';
        setTimeUI('start', existing.startTime || '09:00');
        setTimeUI('end', existing.endTime || '10:30');
        selectedDateId = existing.dateId || AuraStore.getTodayDateId();
        applyCategoryUI(existing.category || 'Personal');
        applyReminderUI(Boolean(existing.reminder));
      }
    }

    renderDayPicker();

    const toast = document.getElementById('toast');
    const showToast = (msg, icon = 'check_circle') => {
      document.getElementById('toast-text').textContent = msg;
      document.getElementById('toast-icon').textContent = icon;
      toast.classList.remove('opacity-0', 'translate-y-2');
      toast.classList.add('opacity-100', 'translate-y-0');
      setTimeout(() => {
        toast.classList.remove('opacity-100', 'translate-y-0');
        toast.classList.add('opacity-0', 'translate-y-2');
      }, 2200);
    };

    function handleSave() {
      const title = titleInput.value.trim();
      if (!title) {
        titleInput.classList.add('border-error', 'ring-2', 'ring-error/30');
        titleInput.focus();
        showToast('Please enter a task title', 'error');
        setTimeout(() => titleInput.classList.remove('border-error', 'ring-2', 'ring-error/30'), 1500);
        return;
      }

      if (getTime24h('end') <= getTime24h('start')) {
        showToast('End time must be after start time', 'error');
        return;
      }

      const payload = {
        dateId: selectedDateId,
        title,
        note: noteInput.value.trim(),
        category: selectedCategory,
        startTime: getTime24h('start'),
        endTime: getTime24h('end'),
        reminder: isReminderOn
      };

      if (editId) {
        AuraStore.updateTask(editId, payload);
        showToast('Task updated');
      } else {
        AuraStore.addTask(payload);
        showToast('Task added to schedule');
      }

      setTimeout(() => {
        window.location.href = `schedule_planner.html?date=${encodeURIComponent(selectedDateId)}`;
      }, 450);
    }

    document.getElementById('add-schedule-btn').addEventListener('click', handleSave);
    document.getElementById('top-save-btn').addEventListener('click', handleSave);
    document.getElementById('back-to-planner-btn').addEventListener('click', () => {
      window.location.href = `schedule_planner.html?date=${encodeURIComponent(selectedDateId)}`;
    });

    document.getElementById('delete-task-btn').addEventListener('click', () => {
      if (editId) {
        AuraStore.deleteTask(editId);
        showToast('Task deleted', 'delete');
        setTimeout(() => {
          window.location.href = `schedule_planner.html?date=${encodeURIComponent(selectedDateId)}`;
        }, 400);
      }
    });
