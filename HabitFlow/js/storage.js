/* HabitFlow — storage.js
   Data model, date helpers, LocalStorage persistence, validation (import) and sample data. */
(function (global) {
  'use strict';
  var HF = global.HF = global.HF || {};
  var STORAGE_KEY = 'habitflow.data.v1';
  var THEME_KEY = 'habitflow.theme';
  var SCHEMA_VERSION = 1;

  /* ------------------------------------------------------------------ Dates */
  var pad = function (n) { return n < 10 ? '0' + n : '' + n; };
  var Dates = HF.Dates = {
    key: function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); },
    parse: function (k) { var p = String(k).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); },
    isKey: function (s) {
      if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
      return Dates.key(Dates.parse(s)) === s;
    },
    today: function () { var n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); },
    add: function (d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); },
    /* Monday-based week start */
    startOfWeek: function (d) { return Dates.add(d, -((d.getDay() + 6) % 7)); },
    /* 0 = Monday … 6 = Sunday */
    dow: function (d) { return (d.getDay() + 6) % 7; },
    monthKey: function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1); },
    daysInMonth: function (y, m) { return new Date(y, m + 1, 0).getDate(); },
    diff: function (a, b) { return Math.round((b - a) / 864e5); }
  };

  /* -------------------------------------------------------------- Utilities */
  function uid(prefix) {
    return (prefix || 'id') + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }
  function str(v, max) { return (typeof v === 'string' ? v : '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max); }
  function int(v, min, max, fallback) {
    var n = Math.round(Number(v));
    if (!isFinite(n)) return fallback;
    return Math.min(max, Math.max(min, n));
  }
  function color(v, fallback) { return typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : fallback; }
  function safeId(v, max) { return str(v, max || 60).replace(/[^A-Za-z0-9_-]/g, ''); }
  function slug(s) { return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'cat'; }

  var FREQUENCIES = ['daily', 'weekdays', 'weekends', 'custom'];
  function daysFor(freq, custom) {
    if (freq === 'weekdays') return [0, 1, 2, 3, 4];
    if (freq === 'weekends') return [5, 6];
    if (freq === 'custom') {
      var d = (custom || []).map(Number).filter(function (n) { return n >= 0 && n <= 6; });
      d = d.filter(function (n, i) { return d.indexOf(n) === i; }).sort();
      return d.length ? d : [0, 1, 2, 3, 4, 5, 6];
    }
    return [0, 1, 2, 3, 4, 5, 6];
  }

  function defaultCategories() {
    return [
      { id: 'health', name: 'Health', color: '#10b981' },
      { id: 'fitness', name: 'Fitness', color: '#f97316' },
      { id: 'learning', name: 'Learning', color: '#6366f1' },
      { id: 'career', name: 'Career', color: '#0ea5e9' },
      { id: 'finance', name: 'Finance', color: '#eab308' },
      { id: 'mindfulness', name: 'Mindfulness', color: '#a855f7' },
      { id: 'growth', name: 'Personal growth', color: '#ec4899' }
    ];
  }

  function emptyState(name, theme) {
    return {
      app: 'HabitFlow', version: SCHEMA_VERSION,
      settings: { name: name || '', theme: theme || 'light' },
      categories: defaultCategories(), habits: [], logs: {}, goals: [], achieved: {}
    };
  }

  /* ----------------------------------------------------------- Persistence */
  var memory = null;           // fallback if LocalStorage is blocked (e.g. some private modes)
  var available = (function () {
    try { var k = '__hf_test__'; global.localStorage.setItem(k, '1'); global.localStorage.removeItem(k); return true; }
    catch (e) { return false; }
  })();

  function load() {
    var raw = null;
    try { raw = available ? global.localStorage.getItem(STORAGE_KEY) : memory; } catch (e) { raw = null; }
    if (!raw) return null;
    try { return validate(JSON.parse(raw)); }
    catch (e) {
      try { global.localStorage.setItem(STORAGE_KEY + '.corrupt', raw); } catch (e2) { /* ignore */ }
      return null;
    }
  }
  function save(state) {
    var json = JSON.stringify(state);
    try {
      if (available) global.localStorage.setItem(STORAGE_KEY, json); else memory = json;
      global.localStorage.setItem(THEME_KEY, state.settings.theme);
      return true;
    } catch (e) { memory = json; return false; }
  }
  function clear() {
    memory = null;
    try { global.localStorage.removeItem(STORAGE_KEY); } catch (e) { /* ignore */ }
  }
  function savedTheme() { try { return global.localStorage.getItem(THEME_KEY); } catch (e) { return null; } }

  /* ------------------------------------------------------------ Validation
     Used for loading from LocalStorage AND for imported files. It never trusts input:
     every field is coerced to a safe type/length so imported data can't break the app. */
  function validate(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Error('This file is not a HabitFlow backup.');
    var data = raw.data && typeof raw.data === 'object' ? raw.data : raw;
    if (!Array.isArray(data.habits)) throw new Error('This doesn\u2019t look like a HabitFlow backup (no habits found).');
    if (data.habits.length > 500) throw new Error('This file contains too many habits.');

    var today = Dates.key(Dates.today());
    var s = emptyState('', 'light');
    var st = data.settings && typeof data.settings === 'object' ? data.settings : {};
    s.settings.name = str(st.name, 30);
    s.settings.theme = st.theme === 'dark' ? 'dark' : 'light';

    /* categories */
    var cats = [], seenCat = {}, catMap = {};
    (Array.isArray(data.categories) ? data.categories : []).forEach(function (c) {
      if (!c || typeof c !== 'object') return;
      var name = str(c.name, 30); if (!name) return;
      var id = safeId(c.id, 40) || slug(name);
      if (seenCat[id] || seenCat[name.toLowerCase()]) return;
      seenCat[id] = seenCat[name.toLowerCase()] = true; catMap[str(c.id, 40)] = id;
      cats.push({ id: id, name: name, color: color(c.color, '#6366f1') });
    });
    s.categories = cats.length ? cats : defaultCategories();
    var catIds = s.categories.map(function (c) { return c.id; });

    /* habits (unique ids and unique names) */
    var ids = {}, names = {}, idMap = {};
    data.habits.forEach(function (h) {
      if (!h || typeof h !== 'object') return;
      var name = str(h.name, 60); if (!name) return;
      var id = safeId(h.id) || uid('h');
      if (ids[id] || names[name.toLowerCase()]) return;
      idMap[str(h.id, 60)] = id;
      var freq = FREQUENCIES.indexOf(h.frequency) >= 0 ? h.frequency : 'daily';
      var days = Array.isArray(h.days) && h.days.length ? daysFor('custom', h.days) : daysFor(freq);
      ids[id] = names[name.toLowerCase()] = true;
      s.habits.push({
        id: id, name: name, description: str(h.description, 240),
        category: catIds.indexOf(catMap[h.category]) >= 0 ? catMap[h.category] : catIds[0],
        icon: safeId(h.icon, 20) || 'star',
        color: color(h.color, '#6366f1'),
        frequency: freq, days: days,
        target: int(h.target, 1, 999, 1), unit: str(h.unit, 16),
        startDate: Dates.isKey(h.startDate) ? h.startDate : today,
        createdAt: Dates.isKey(h.createdAt) ? h.createdAt : today
      });
    });

    /* logs: { 'YYYY-MM-DD': { habitId: count } } */
    var logs = data.logs && typeof data.logs === 'object' ? data.logs : {};
    Object.keys(logs).forEach(function (k) {
      if (!Dates.isKey(k) || !logs[k] || typeof logs[k] !== 'object') return;
      var day = {}, any = false;
      Object.keys(logs[k]).forEach(function (rawId) {
        var hid = idMap[rawId], n = Number(logs[k][rawId]);
        if (hid && isFinite(n) && n > 0) { day[hid] = Math.min(9999, n); any = true; }
      });
      if (any) s.logs[k] = day;
    });

    /* goals + milestones */
    (Array.isArray(data.goals) ? data.goals : []).slice(0, 200).forEach(function (g) {
      if (!g || typeof g !== 'object') return;
      var title = str(g.title, 80); if (!title) return;
      var metric = g.metric === 'rate' ? 'rate' : 'completions';
      var goal = {
        id: safeId(g.id) || uid('g'), title: title,
        habitId: idMap[g.habitId] || 'all', metric: metric,
        target: int(g.target, 1, metric === 'rate' ? 100 : 99999, metric === 'rate' ? 80 : 20),
        month: /^\d{4}-(0[1-9]|1[0-2])$/.test(g.month) ? g.month : today.slice(0, 7), milestones: []
      };
      (Array.isArray(g.milestones) ? g.milestones : []).slice(0, 30).forEach(function (m) {
        if (!m || typeof m !== 'object') return;
        var t = str(m.title, 60); if (!t) return;
        goal.milestones.push({ id: safeId(m.id) || uid('m'), title: t, value: int(m.value, 1, 99999, 1) });
      });
      s.goals.push(goal);
    });

    if (data.achieved && typeof data.achieved === 'object') {
      Object.keys(data.achieved).slice(0, 1000).forEach(function (k) { if (data.achieved[k]) s.achieved[str(k, 80)] = true; });
    }
    return s;
  }

  function exportJSON(state) {
    return JSON.stringify({
      app: 'HabitFlow', version: SCHEMA_VERSION, exportedAt: new Date().toISOString(),
      data: { settings: state.settings, categories: state.categories, habits: state.habits, logs: state.logs, goals: state.goals, achieved: state.achieved }
    }, null, 2);
  }

  /* ------------------------------------------------------------ Sample data */
  function rng(seed) { // small deterministic PRNG so the sample history is always the same shape
    return function () {
      seed |= 0; seed = seed + 0x6D2B79F5 | 0;
      var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  function sampleState(name, theme) {
    var today = Dates.today(), todayKey = Dates.key(today), HISTORY = 90;
    var s = emptyState(name || 'Alex', theme || 'light');
    var start = Dates.key(Dates.add(today, -HISTORY));
    var defs = [
      { name: 'Wake up early', description: 'Up by 6:30 AM, no snooze.', category: 'growth', icon: 'sunrise', color: '#f59e0b', freq: 'daily', target: 1, unit: '', p: 0.72, run: 9 },
      { name: 'Drink 3 litres of water', description: 'Keep a bottle on the desk and refill it.', category: 'health', icon: 'droplet', color: '#0ea5e9', freq: 'daily', target: 3, unit: 'litres', p: 0.8, run: 14 },
      { name: 'Exercise', description: '30 minutes of movement: gym, run or home workout.', category: 'fitness', icon: 'activity', color: '#f97316', freq: 'custom', days: [0, 1, 3, 4, 5], target: 1, unit: '', p: 0.78, run: 4 },
      { name: 'Read 20 pages', description: 'Any book, before bed.', category: 'learning', icon: 'book', color: '#6366f1', freq: 'daily', target: 20, unit: 'pages', p: 0.7, run: 21 },
      { name: 'Learn something new', description: 'A course lesson, article or tutorial.', category: 'learning', icon: 'bulb', color: '#8b5cf6', freq: 'weekdays', target: 1, unit: '', p: 0.65, run: 6 },
      { name: 'Avoid social media', description: 'No scrolling before noon.', category: 'mindfulness', icon: 'ban', color: '#ec4899', freq: 'daily', target: 1, unit: '', p: 0.55, run: 0 },
      { name: 'Sleep on time', description: 'Lights out by 10:30 PM.', category: 'health', icon: 'moon', color: '#14b8a6', freq: 'daily', target: 1, unit: '', p: 0.62, run: 3 }
    ];
    var rand = rng(20240607);
    defs.forEach(function (d, idx) {
      var h = {
        id: 'sample_' + idx, name: d.name, description: d.description, category: d.category, icon: d.icon, color: d.color,
        frequency: d.freq, days: daysFor(d.freq, d.days), target: d.target, unit: d.unit, startDate: start, createdAt: start
      };
      s.habits.push(h);
      for (var back = HISTORY; back >= 0; back--) {
        var date = Dates.add(today, -back), key = Dates.key(date);
        if (h.days.indexOf(Dates.dow(date)) < 0) continue;
        var count = 0;
        if (back === 0) {                       // today: a realistic "in progress" morning
          if (idx === 0 || idx === 3) count = h.target;
          else if (idx === 1) count = 2;
        } else if (back <= d.run) count = h.target;          // forced streak so streaks/badges look alive
        else if (back === d.run + 1) count = 0;              // …which ends with a miss
        else {
          var r = rand(), p = d.p * (0.86 + 0.14 * (1 - back / HISTORY));
          if (r < p) count = h.target; else if (r < p + 0.08 && h.target > 1) count = Math.floor(h.target / 2);
        }
        if (count > 0) { (s.logs[key] = s.logs[key] || {})[h.id] = count; }
      }
    });
    var mk = todayKey.slice(0, 7);
    s.goals = [
      { id: 'goal_1', title: 'Stay 85% consistent this month', habitId: 'all', metric: 'rate', target: 85, month: mk,
        milestones: [{ id: 'm1', title: 'Find your rhythm', value: 50 }, { id: 'm2', title: 'Strong consistency', value: 70 }, { id: 'm3', title: 'Elite month', value: 85 }] },
      { id: 'goal_2', title: 'Log 120 check-ins', habitId: 'all', metric: 'completions', target: 120, month: mk,
        milestones: [{ id: 'm4', title: 'First 30', value: 30 }, { id: 'm5', title: 'Halfway', value: 60 }, { id: 'm6', title: 'Almost there', value: 90 }] },
      { id: 'goal_3', title: 'Exercise 12 times', habitId: 'sample_2', metric: 'completions', target: 12, month: mk,
        milestones: [{ id: 'm7', title: 'Warm-up done', value: 4 }, { id: 'm8', title: 'Momentum', value: 8 }] }
    ];
    return s;
  }

  HF.Storage = {
    uid: uid, load: load, save: save, clear: clear, savedTheme: savedTheme, validate: validate, exportJSON: exportJSON,
    emptyState: emptyState, sampleState: sampleState, defaultCategories: defaultCategories, daysFor: daysFor,
    isAvailable: function () { return available; }, FREQUENCIES: FREQUENCIES, slug: slug
  };
})(window);
