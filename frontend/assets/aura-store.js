/**
 * Aura Life Flow — Shared Client-Side State Store
 * Persists user profile, wellness metrics, mood history, tasks, and notifications in localStorage.
 */
(function (global) {
  const STORAGE_KEY = 'aura_life_flow_v2';
  // Spring Boot serves this frontend on 8080. Static-only hosting stays local.
  const backendEnabled = global.location?.port === '8080';
  let syncReady = false;
  let writes = Promise.resolve();
  function syncState(state) {
    if (!backendEnabled || !syncReady) return;
    const body = JSON.stringify(state);
    writes = writes.then(() => fetch('/api/state', {
      method: 'PUT', headers: { 'Content-Type': 'application/json' }, body
    }).then(response => {
      if (!response.ok) throw new Error('Backend save failed');
    })).catch(error => console.warn('Aura: data remains saved in this browser.', error));
  }
  if (backendEnabled) {
    // Hydrate before page scripts read the synchronous store.
    const request = new XMLHttpRequest();
    try {
      request.open('GET', '/api/state', false);
      request.send();
      if (request.status === 200) {
        const remote = JSON.parse(request.responseText);
        if (remote && remote.profile && remote.tasks) {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(remote));
        }
        syncReady = true;
      }
    } catch (error) { console.warn('Aura backend unavailable; using local data.', error); }
  }

  const SHORT_DAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  const FULL_DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const FULL_MONTHS = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  function formatDateId(dateObj) {
    const y = dateObj.getFullYear();
    const m = String(dateObj.getMonth() + 1).padStart(2, '0');
    const d = String(dateObj.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function parseDateId(dateId) {
    if (typeof dateId === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateId)) {
      const [y, m, d] = dateId.split('-').map(Number);
      const dateObj = new Date(y, m - 1, d);
      if (dateObj.getFullYear() === y && dateObj.getMonth() === m - 1 && dateObj.getDate() === d) {
        return dateObj;
      }
    }
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }

  function getTodayDateId() {
    return formatDateId(new Date());
  }

  function addDaysToDateId(dateId, deltaDays) {
    const d = parseDateId(dateId);
    d.setDate(d.getDate() + deltaDays);
    return formatDateId(d);
  }

  function formatDateDisplay(dateId) {
    const d = parseDateId(dateId);
    return `${FULL_DAYS[d.getDay()]}, ${SHORT_MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
  }

  function formatMonthYear(dateId, fullMonth = false) {
    const d = parseDateId(dateId);
    const monthName = fullMonth ? FULL_MONTHS[d.getMonth()] : SHORT_MONTHS[d.getMonth()];
    return `${monthName} ${d.getFullYear()}`;
  }

  /**
   * Returns 7 day descriptors (Mon -> Sun) for the week containing `centerDateId`.
   */
  function getWeekDays(centerDateId) {
    const center = parseDateId(centerDateId);
    const dayOfWeek = center.getDay(); // 0=Sun..6=Sat
    const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const monday = new Date(center.getFullYear(), center.getMonth(), center.getDate() + mondayOffset);
    const list = [];
    for (let i = 0; i < 7; i++) {
      const cur = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
      list.push({
        id: formatDateId(cur),
        short: SHORT_DAYS[cur.getDay()],
        full: FULL_DAYS[cur.getDay()],
        num: String(cur.getDate()),
        month: SHORT_MONTHS[cur.getMonth()],
        year: cur.getFullYear()
      });
    }
    return list;
  }

  /**
   * Returns all day descriptors (1 -> last day) for the month containing `dateId`.
   */
  function getMonthDays(dateId) {
    const ref = parseDateId(dateId);
    const year = ref.getFullYear();
    const month = ref.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const list = [];
    for (let d = 1; d <= daysInMonth; d++) {
      const cur = new Date(year, month, d);
      list.push({
        id: formatDateId(cur),
        short: SHORT_DAYS[cur.getDay()],
        full: FULL_DAYS[cur.getDay()],
        num: String(d),
        month: SHORT_MONTHS[month],
        year
      });
    }
    return list;
  }

  function to12hParts(hhmm) {
    const [hStr, mStr] = (hhmm || '09:00').split(':');
    const h24 = Math.max(0, Math.min(23, parseInt(hStr, 10) || 0));
    const minute = Math.max(0, Math.min(59, parseInt(mStr, 10) || 0));
    const period = h24 >= 12 ? 'PM' : 'AM';
    const hour12 = h24 % 12 || 12;
    return { hour12, minute, period };
  }

  function from12hParts(hour12, minute, period) {
    let h = Math.max(1, Math.min(12, parseInt(hour12, 10) || 12));
    const m = Math.max(0, Math.min(59, parseInt(minute, 10) || 0));
    const isPM = String(period).toUpperCase() === 'PM';
    if (isPM && h !== 12) h += 12;
    if (!isPM && h === 12) h = 0;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  }

  const MOOD_CATALOG = {
    Happy: {
      key: 'Happy',
      emoji: '😊',
      label: 'Vibrant',
      badge: 'Feeling Happy 😊',
      colorClass: 'text-tertiary',
      bgClass: 'bg-tertiary/20',
      affirmation: 'You radiate joy! Keep sharing that light with the world today.',
      quotes: [
        'Carry this momentum forward—your positive energy turns small steps into big wins.',
        'Joy is your natural fuel today; let it light up the work that matters most.',
        'When your energy is high and clear, focus becomes effortless.'
      ],
      tip: 'Channel this energy into your top priority task'
    },
    Normal: {
      key: 'Normal',
      emoji: '😌',
      label: 'Balanced',
      badge: 'Feeling Normal 😌',
      colorClass: 'text-secondary',
      bgClass: 'bg-secondary/20',
      affirmation: 'Balance is your superpower. Today is a clean slate.',
      quotes: [
        'Steady ground is where lasting progress is built—one calm, deliberate step at a time.',
        'A balanced mind sees clearly; use this quiet clarity to move forward with ease.',
        'Consistency in calm moments creates extraordinary results over time.'
      ],
      tip: 'Take a 5-minute breathing break to center your focus'
    },
    Sad: {
      key: 'Sad',
      emoji: '😔',
      label: 'Reflective',
      badge: 'Feeling Sad 😔',
      colorClass: 'text-primary',
      bgClass: 'bg-primary/20',
      affirmation: 'It is okay to not be okay. Rest is a form of productivity.',
      quotes: [
        'Be gentle with yourself today; even quiet progress is still meaningful movement.',
        'Storms pass, and you do not have to carry everything at once—just this next breath.',
        'Softness is strength when your heart needs space to recover.'
      ],
      tip: 'Step outside for 3 minutes of fresh air and sunlight'
    },
    Stressed: {
      key: 'Stressed',
      emoji: '😣',
      label: 'Stressed',
      badge: 'Feeling Stressed 😣',
      colorClass: 'text-error',
      bgClass: 'bg-error/20',
      affirmation: 'Breathe deep. You are stronger than the chaos around you.',
      quotes: [
        'Release what you cannot control right now; focus only on the single next step.',
        'Your worth is not measured by urgency—slow down and reclaim your calm.',
        'Exhale the noise. One mindful breath resets your nervous system.'
      ],
      tip: 'Take a 5-minute breathing break away from screens'
    },
    Angry: {
      key: 'Angry',
      emoji: '😤',
      label: 'Fired Up',
      badge: 'Feeling Angry 😤',
      colorClass: 'text-tertiary',
      bgClass: 'bg-tertiary-container/25',
      affirmation: 'Acknowledge the fire, then find the cool water within.',
      quotes: [
        'Pause before you react—your clarity is stronger than the heat of the moment.',
        'Transform frustration into boundary-setting strength and focused action.',
        'Stillness creates space between feeling and action.'
      ],
      tip: 'Do 10 slow shoulder rolls and unclench your jaw'
    }
  };

  function createSeedState() {
    const todayId = getTodayDateId();
    const yesterdayId = addDaysToDateId(todayId, -1);
    const twoDaysAgoId = addDaysToDateId(todayId, -2);
    const tomorrowId = addDaysToDateId(todayId, 1);
    const dayAfterId = addDaysToDateId(todayId, 2);

    return {
      version: 2,
      dailyDateId: todayId,
      profile: {
        name: 'Priya',
        avatarUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAMxLe8P0FsNZ3nTVlI718VXGSVWKcUFNteAqBjmO3_gEYKLzJYx-brgkZddfooCfofC9w0gBLF13CBJqde2qluC0YP2jPBvNi3Kd7-f6oah8iKl3xmzN6Q5eg_apVdvqL_u3wEoi9m77x82C9cTC-eGUfuUwdR-R8k0sKxwXhNe6LfeUJuq84hk6BtLqPBh1b8FzdFFkpzXXGFbqtUZ-pOXjJ6hyIESUg0XXaIsioW20ee3bz755v_',
        streakDays: 12,
        hydrationTargetL: 2.0,
        sleepTargetHours: 8.0,
        remindersEnabled: true,
        dailyCheckinReminder: true
      },
      wellness: {
        hydrationL: 1.5,
        sleepMinutes: 440,
        weeklyHydration: [1.8, 2.0, 1.5, 1.9, 2.1, 1.7, 1.5],
        weeklySleepHours: [7.5, 8.1, 7.3, 7.8, 8.0, 6.9, 7.3]
      },
      mood: {
        current: 'Happy',
        pendingSelection: null,
        checkedInToday: true,
        quote: 'The energy of the mind is the essence of life.',
        quoteAuthor: 'Aristotle',
        tip: 'Channel this energy into your top priority task',
        history: [
          {
            id: 'm-1',
            mood: 'Happy',
            quote: 'The energy of the mind is the essence of life.',
            tip: 'Channel this energy into your top priority task',
            dateLabel: `${formatDateDisplay(todayId)} • 08:15 AM`,
            timestamp: Date.now() - 3600 * 1000 * 2
          },
          {
            id: 'm-2',
            mood: 'Normal',
            quote: 'Steady ground is where lasting progress is built—one calm, deliberate step at a time.',
            tip: 'Take a 5-minute breathing break to center your focus',
            dateLabel: `${formatDateDisplay(yesterdayId)} • 09:00 AM`,
            timestamp: Date.now() - 3600 * 1000 * 26
          },
          {
            id: 'm-3',
            mood: 'Stressed',
            quote: 'Release what you cannot control right now; focus only on the single next step.',
            tip: 'Take a 5-minute breathing break away from screens',
            dateLabel: `${formatDateDisplay(twoDaysAgoId)} • 06:40 PM`,
            timestamp: Date.now() - 3600 * 1000 * 44
          }
        ]
      },
      tasks: [
        {
          id: 't-101',
          dateId: todayId,
          title: 'Morning Meditation',
          note: 'Mindful breathing & daily intention setting',
          category: 'Health',
          startTime: '08:00',
          endTime: '08:30',
          reminder: true,
          completed: true,
          order: 1
        },
        {
          id: 't-102',
          dateId: todayId,
          title: 'Yoga',
          note: 'Focusing on flexibility & breath',
          category: 'Health',
          startTime: '10:00',
          endTime: '11:00',
          reminder: true,
          completed: true,
          order: 2
        },
        {
          id: 't-103',
          dateId: todayId,
          title: 'Lunch Break',
          note: 'Nourishing meal & screen-free recharge',
          category: 'Personal',
          startTime: '12:30',
          endTime: '13:30',
          reminder: false,
          completed: true,
          order: 3
        },
        {
          id: 't-104',
          dateId: todayId,
          title: 'UI Design Review',
          note: 'Project Aura glassmorphism polish & accessibility',
          category: 'Personal',
          startTime: '14:00',
          endTime: '15:30',
          reminder: true,
          completed: false,
          order: 4
        },
        {
          id: 't-105',
          dateId: todayId,
          title: 'Study Java',
          note: 'Focus on Multi-threading and Concurrency models.',
          category: 'High Priority',
          startTime: '16:30',
          endTime: '18:00',
          reminder: true,
          completed: false,
          order: 5
        },
        {
          id: 't-106',
          dateId: todayId,
          title: 'Evening Reflection',
          note: 'Journal 3 gratitude moments before sleep',
          category: 'Personal',
          startTime: '20:30',
          endTime: '21:00',
          reminder: true,
          completed: false,
          order: 6
        },
        {
          id: 't-201',
          dateId: twoDaysAgoId,
          title: 'Weekly Planning',
          note: 'Set top 3 priorities for the week',
          category: 'Study',
          startTime: '09:00',
          endTime: '10:00',
          reminder: true,
          completed: true,
          order: 1
        },
        {
          id: 't-202',
          dateId: yesterdayId,
          title: 'Strength Mobility Flow',
          note: '30-minute core & posture session',
          category: 'Health',
          startTime: '08:30',
          endTime: '09:00',
          reminder: true,
          completed: true,
          order: 1
        },
        {
          id: 't-203',
          dateId: tomorrowId,
          title: 'Data Structures Lab',
          note: 'Trees, Graphs & BFS/DFS practice',
          category: 'High Priority',
          startTime: '10:00',
          endTime: '12:00',
          reminder: true,
          completed: false,
          order: 1
        },
        {
          id: 't-204',
          dateId: dayAfterId,
          title: 'Deep Focus Sprint',
          note: 'Finish system architecture notes',
          category: 'Study',
          startTime: '14:00',
          endTime: '16:00',
          reminder: true,
          completed: false,
          order: 1
        }
      ],
      dismissedNotificationIds: []
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const seed = createSeedState();
        saveState(seed);
        return seed;
      }
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || !parsed.profile ||
          !parsed.wellness || !parsed.mood || !Array.isArray(parsed.tasks) ||
          !Array.isArray(parsed.mood.history) ||
          !Array.isArray(parsed.wellness.weeklyHydration) ||
          !Array.isArray(parsed.wellness.weeklySleepHours)) {
        const seed = createSeedState();
        saveState(seed);
        return seed;
      }
      const todayId = getTodayDateId();
      const lastCheckin = parsed.mood.history[0]?.timestamp;
      const previousDay = parsed.dailyDateId ||
        (lastCheckin ? formatDateId(new Date(lastCheckin)) : todayId);
      if (previousDay !== todayId) {
        const elapsed = Math.max(1, Math.round(
          (parseDateId(todayId) - parseDateId(previousDay)) / 86400000
        ));
        parsed.wellness.hydrationL = 0;
        parsed.mood.checkedInToday = false;
        parsed.mood.pendingSelection = null;
        parsed.dismissedNotificationIds = [];
        for (let i = 0; i < Math.min(elapsed, 7); i++) {
          parsed.wellness.weeklyHydration.shift();
          parsed.wellness.weeklyHydration.push(0);
        }
      }
      if (parsed.dailyDateId !== todayId) {
        parsed.dailyDateId = todayId;
        saveState(parsed);
      }
      return parsed;
    } catch (err) {
      return createSeedState();
    }
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      syncState(state);
    } catch (err) {
      // Ignore storage quota errors cleanly
    }
    return state;
  }

  function getGreeting() {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  }

  function formatTime12h(hhmm) {
    if (!hhmm || !hhmm.includes(':')) return hhmm || '';
    const [hStr, mStr] = hhmm.split(':');
    let h = parseInt(hStr, 10);
    const m = parseInt(mStr, 10) || 0;
    const ampm = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')} ${ampm}`;
  }

  function formatTimeShort(hhmm) {
    if (!hhmm || !hhmm.includes(':')) return hhmm || '';
    const [hStr, mStr] = hhmm.split(':');
    let h = parseInt(hStr, 10);
    const m = parseInt(mStr, 10) || 0;
    const ampm = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    return m === 0 ? `${h}${ampm}` : `${h}:${String(m).padStart(2, '0')}${ampm}`;
  }

  function formatSleep(minutes) {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return `${h}h ${m}m`;
  }

  function getTasksForDate(dateId) {
    const state = loadState();
    return state.tasks
      .filter((t) => t.dateId === dateId)
      .sort((a, b) => {
        if ((a.order ?? 999) !== (b.order ?? 999)) {
          return (a.order ?? 999) - (b.order ?? 999);
        }
        return (a.startTime || '').localeCompare(b.startTime || '');
      });
  }

  function getTaskCountMap() {
    const state = loadState();
    const map = {};
    state.tasks.forEach((t) => {
      map[t.dateId] = (map[t.dateId] || 0) + 1;
    });
    return map;
  }

  function getTodayTasks() {
    return getTasksForDate(getTodayDateId());
  }

  function addTask(taskInput) {
    const state = loadState();
    const targetDate = taskInput.dateId || getTodayDateId();
    const dateTasks = state.tasks.filter((t) => t.dateId === targetDate);
    const newTask = {
      id: 't-' + (global.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`),
      dateId: targetDate,
      title: (taskInput.title || '').trim(),
      note: (taskInput.note || '').trim(),
      category: taskInput.category || 'Personal',
      startTime: taskInput.startTime || '09:00',
      endTime: taskInput.endTime || '10:00',
      reminder: Boolean(taskInput.reminder),
      completed: false,
      order: dateTasks.length + 1
    };
    state.tasks.push(newTask);
    saveState(state);
    return newTask;
  }

  function updateTask(id, patch) {
    const state = loadState();
    const idx = state.tasks.findIndex((t) => t.id === id);
    if (idx === -1) return null;
    state.tasks[idx] = { ...state.tasks[idx], ...patch };
    saveState(state);
    return state.tasks[idx];
  }

  function deleteTask(id) {
    const state = loadState();
    state.tasks = state.tasks.filter((t) => t.id !== id);
    saveState(state);
  }

  function toggleTask(id) {
    const state = loadState();
    const task = state.tasks.find((t) => t.id === id);
    if (!task) return null;
    task.completed = !task.completed;
    saveState(state);
    return task;
  }

  function reorderTasks(dateId, orderedIds) {
    const state = loadState();
    orderedIds.forEach((id, idx) => {
      const task = state.tasks.find((t) => t.id === id && t.dateId === dateId);
      if (task) task.order = idx + 1;
    });
    saveState(state);
  }

  function setPendingMood(moodKey) {
    const state = loadState();
    state.mood.pendingSelection = moodKey;
    saveState(state);
  }

  function logMood(moodKey, quote, tip) {
    const state = loadState();
    const meta = MOOD_CATALOG[moodKey] || MOOD_CATALOG.Happy;
    const wasCheckedIn = state.mood.checkedInToday;
    state.mood.current = meta.key;
    state.mood.pendingSelection = null;
    state.mood.checkedInToday = true;
    state.mood.quote = quote || meta.quotes[0];
    state.mood.quoteAuthor = 'Aura Daily Uplift';
    state.mood.tip = tip || meta.tip;

    if (!wasCheckedIn) {
      const previousTimestamp = state.mood.history[0]?.timestamp;
      const previousDate = previousTimestamp ? formatDateId(new Date(previousTimestamp)) : null;
      state.profile.streakDays = previousDate === addDaysToDateId(getTodayDateId(), -1)
        ? state.profile.streakDays + 1 : 1;
    }

    const now = new Date();
    const dateLabel =
      now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }) +
      ' • ' +
      now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });

    state.mood.history.unshift({
      id: 'm-' + Date.now(),
      mood: meta.key,
      quote: state.mood.quote,
      tip: state.mood.tip,
      dateLabel,
      timestamp: Date.now()
    });
    if (state.mood.history.length > 20) {
      state.mood.history = state.mood.history.slice(0, 20);
    }
    saveState(state);
    return state;
  }

  function logWater(deltaL) {
    const state = loadState();
    const next = Math.max(0, Math.min(5, +(state.wellness.hydrationL + deltaL).toFixed(2)));
    state.wellness.hydrationL = next;
    state.wellness.weeklyHydration[6] = next;
    saveState(state);
    return next;
  }

  function setWater(liters) {
    const state = loadState();
    const next = Math.max(0, Math.min(5, +Number(liters).toFixed(2)));
    state.wellness.hydrationL = next;
    state.wellness.weeklyHydration[6] = next;
    saveState(state);
    return next;
  }

  function setSleep(minutes) {
    const state = loadState();
    const next = Math.max(60, Math.min(14 * 60, Math.round(minutes)));
    state.wellness.sleepMinutes = next;
    state.wellness.weeklySleepHours[6] = +(next / 60).toFixed(1);
    saveState(state);
    return next;
  }

  function updateProfile(patch) {
    const state = loadState();
    state.profile = { ...state.profile, ...patch };
    saveState(state);
    return state.profile;
  }

  function getDailyProgress() {
    const state = loadState();
    const todayTasks = getTodayTasks();
    const totalTasks = todayTasks.length;
    const completedTasks = todayTasks.filter((t) => t.completed).length;

    const taskScore = totalTasks > 0 ? (completedTasks / totalTasks) * 40 : 40;
    const hydrationScore = Math.min(1, state.wellness.hydrationL / (state.profile.hydrationTargetL || 2)) * 25;
    const sleepScore = Math.min(1, state.wellness.sleepMinutes / ((state.profile.sleepTargetHours || 8) * 60)) * 20;
    const moodScore = state.mood.checkedInToday ? 15 : 0;

    return Math.min(100, Math.round(taskScore + hydrationScore + sleepScore + moodScore));
  }

  function getNotifications() {
    const state = loadState();
    const dismissed = new Set(state.dismissedNotificationIds || []);
    const list = [];

    const todayPending = getTodayTasks().filter((t) => !t.completed && t.reminder);
    todayPending.forEach((t) => {
      const id = 'notif-' + t.id;
      if (!dismissed.has(id)) {
        list.push({
          id,
          title: `Upcoming: ${t.title}`,
          body: `Starts at ${formatTime12h(t.startTime)} • 15m reminder active`,
          icon: 'notifications_active',
          actionUrl: 'schedule_planner.html?date=' + t.dateId
        });
      }
    });

    if (state.wellness.hydrationL < state.profile.hydrationTargetL && !dismissed.has('notif-water')) {
      const remaining = (state.profile.hydrationTargetL - state.wellness.hydrationL).toFixed(2);
      list.push({
        id: 'notif-water',
        title: 'Hydration Nudge',
        body: `${remaining}L left to hit your ${state.profile.hydrationTargetL}L daily goal`,
        icon: 'water_drop',
        actionUrl: 'dashboard.html#hydrate'
      });
    }

    if (!state.mood.checkedInToday && !dismissed.has('notif-mood')) {
      list.push({
        id: 'notif-mood',
        title: 'Mindful Check-in',
        body: 'Log how you feel today to keep your streak glowing',
        icon: 'auto_awesome',
        actionUrl: 'mood_check.html'
      });
    }

    return list;
  }

  function dismissNotification(id) {
    const state = loadState();
    if (!state.dismissedNotificationIds.includes(id)) {
      state.dismissedNotificationIds.push(id);
      saveState(state);
    }
  }

  function clearNotifications() {
    const state = loadState();
    const current = getNotifications();
    current.forEach((n) => {
      if (!state.dismissedNotificationIds.includes(n.id)) {
        state.dismissedNotificationIds.push(n.id);
      }
    });
    saveState(state);
  }

  function resetDemo() {
    const seed = createSeedState();
    saveState(seed);
    return seed;
  }

  global.AuraStore = {
    SHORT_DAYS,
    FULL_DAYS,
    SHORT_MONTHS,
    FULL_MONTHS,
    MOOD_CATALOG,
    formatDateId,
    parseDateId,
    getTodayDateId,
    addDaysToDateId,
    formatDateDisplay,
    formatMonthYear,
    getWeekDays,
    getMonthDays,
    to12hParts,
    from12hParts,
    getState: loadState,
    saveState,
    getGreeting,
    formatTime12h,
    formatTimeShort,
    formatSleep,
    getTasksForDate,
    getTaskCountMap,
    getTodayTasks,
    addTask,
    updateTask,
    deleteTask,
    toggleTask,
    reorderTasks,
    setPendingMood,
    logMood,
    logWater,
    setWater,
    setSleep,
    updateProfile,
    getDailyProgress,
    getNotifications,
    dismissNotification,
    clearNotifications,
    resetDemo
  };
})(window);
