// All data lives in this browser's localStorage. Nothing is sent anywhere.
// Export/Import (Settings) moves it between devices.
const Store = (() => {
  const KEY = 'mindgym.v1';
  const DEFAULT_SETTINGS = {
    fluencySeconds: 3,      // a times-table answer this fast counts as "known by memory"
    workoutSize: 'standard', // 'standard' = 1 game per area + tables, 'long' = 2 per area + tables
    sound: true,
    reading: true,          // include a Reading game in the daily workout
    dailyGoalMinutes: 10,
  };

  function blank() {
    return {
      version: 1,
      created: Date.now(),
      settings: { ...DEFAULT_SETTINGS },
      exercises: {},   // id -> { level, excel, struggle, best, history: [result] }
      sessions: [],    // { id, start, end, kind: 'workout'|'single', items: [result] }
      facts: {},       // "3x7" -> { box, due, seen, right, wrong, lastMs, avgMs }
      tablesMeta: { introduced: 0, holdIntro: false },
      days: {},        // "YYYY-MM-DD" -> { seconds, exercises }
    };
  }

  let data = load();

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return blank();
      const d = JSON.parse(raw);
      const b = blank();
      return { ...b, ...d, settings: { ...b.settings, ...(d.settings || {}) },
               tablesMeta: { ...b.tablesMeta, ...(d.tablesMeta || {}) } };
    } catch (e) {
      console.warn('Could not read saved data, starting fresh', e);
      return blank();
    }
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(data)); }
    catch (e) { console.error('Save failed', e); }
  }

  function dayKey(t = Date.now()) {
    const d = new Date(t);
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${d.getFullYear()}-${m}-${day}`;
  }

  function ex(id) {
    if (!data.exercises[id]) data.exercises[id] = { level: 1, excel: 0, struggle: 0, best: 1, history: [] };
    return data.exercises[id];
  }

  function addUsage(seconds, t = Date.now()) {
    const k = dayKey(t);
    const d = data.days[k] || (data.days[k] = { seconds: 0, exercises: 0 });
    d.seconds += Math.max(0, Math.round(seconds));
    d.exercises += 1;
  }

  function exportJson() { return JSON.stringify(data, null, 1); }

  function importJson(text) {
    const d = JSON.parse(text);
    if (!d || d.version !== 1 || typeof d.exercises !== 'object') throw new Error('Not a Mind Gym backup file');
    localStorage.setItem(KEY, JSON.stringify(d));
    data = load();
  }

  function reset() { data = blank(); save(); }

  return {
    get data() { return data; },
    get settings() { return data.settings; },
    save, ex, addUsage, dayKey, exportJson, importJson, reset,
  };
})();
