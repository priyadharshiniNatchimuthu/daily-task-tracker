const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function store() {
  const data = new Map();
  const context = { window: {}, localStorage: {
    getItem: key => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value)
  }};
  vm.runInNewContext(fs.readFileSync('frontend/assets/aura-store.js', 'utf8'), context);
  return { api: context.window.AuraStore, data };
}

test('all frontend scripts parse and all local HTML assets resolve', () => {
  for (const file of fs.readdirSync('frontend/assets').filter(file => file.endsWith('.js'))) {
    new vm.Script(fs.readFileSync(`frontend/assets/${file}`, 'utf8'), { filename: file });
  }
  for (const file of ['index.html', ...fs.readdirSync('frontend').filter(file => file.endsWith('.html')).map(file => `frontend/${file}`)]) {
    const text = fs.readFileSync(file, 'utf8');
    for (const match of text.matchAll(/(?:href|src)="([^"#]+)"/g)) {
      const url = match[1].split(/[?#]/)[0];
      if (/^(https?:|data:)/.test(url)) continue;
      assert.ok(fs.existsSync(path.resolve(path.dirname(file), url)), `${file}: missing ${url}`);
    }
  }
});

test('task changes persist and completion toggles', () => {
  const { api } = store();
  const task = api.addTask({ title: '  Review  ', startTime: '10:00', endTime: '11:00' });
  assert.equal(task.title, 'Review');
  assert.equal(api.toggleTask(task.id).completed, true);
  api.updateTask(task.id, { title: 'Updated' });
  assert.equal(api.getTodayTasks().find(item => item.id === task.id).title, 'Updated');
  api.deleteTask(task.id);
  assert.ok(!api.getTodayTasks().some(item => item.id === task.id));
});

test('new day resets hydration and mood while retaining tasks', () => {
  const { api } = store();
  const state = api.getState();
  state.dailyDateId = api.addDaysToDateId(api.getTodayDateId(), -1);
  state.wellness.hydrationL = 2;
  api.saveState(state);
  const next = api.getState();
  assert.equal(next.wellness.hydrationL, 0);
  assert.equal(next.mood.checkedInToday, false);
  assert.equal(next.tasks.length, state.tasks.length);
  api.logWater(0.25);
  assert.equal(api.getState().wellness.hydrationL, 0.25);
});

test('mood streak continues on consecutive days and restarts after a gap', () => {
  for (const [daysAgo, expected] of [[1, 13], [3, 1]]) {
    const { api } = store();
    const state = api.getState();
    state.dailyDateId = api.addDaysToDateId(api.getTodayDateId(), -daysAgo);
    state.mood.history[0].timestamp = api.parseDateId(state.dailyDateId).getTime();
    api.saveState(state);
    assert.equal(api.logMood('Normal').profile.streakDays, expected);
    assert.equal(api.logMood('Happy').profile.streakDays, expected);
  }
});

test('malformed saved state recovers to a usable state', () => {
  const { api, data } = store();
  data.set('aura_life_flow_v2', JSON.stringify({ profile: {} }));
  assert.ok(Array.isArray(api.getState().tasks));
  data.set('aura_life_flow_v2', '{invalid');
  assert.ok(Array.isArray(api.getState().mood.history));
});
