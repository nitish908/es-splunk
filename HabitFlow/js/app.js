/* HabitFlow — app.js
   UI, routing, rendering and user actions. Data lives in storage.js, maths in analytics.js. */
(function () {
  'use strict';
  var HF = window.HF, D = HF.Dates, S = HF.Storage, A = HF.Analytics;

  /* ================================================================ Icons */
  var P = {
    sun: '<circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>',
    moon: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
    sunrise: '<path d="M17 18a5 5 0 0 0-10 0M12 2v7M4.22 10.22l1.42 1.42M1 18h2M21 18h2M18.36 11.64l1.42-1.42M23 22H1M8 6l4-4 4 4"/>',
    droplet: '<path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/>',
    activity: '<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
    bulb: '<path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.2 1 2V17h6v-.3c0-.8.4-1.5 1-2A7 7 0 0 0 12 2z"/>',
    heart: '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>',
    zap: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
    coffee: '<path d="M18 8h1a4 4 0 0 1 0 8h-1"/><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"/><path d="M6 1v3M10 1v3M14 1v3"/>',
    ban: '<circle cx="12" cy="12" r="10"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/>',
    briefcase: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
    dollar: '<line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>',
    target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    pen: '<path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>',
    music: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
    code: '<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>',
    wind: '<path d="M9.59 4.59A2 2 0 1 1 11 8H2m10.59 11.41A2 2 0 1 0 14 16H2m15.73-8.27A2.5 2.5 0 1 1 19.5 12H2"/>',
    feather: '<path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z"/><line x1="16" y1="8" x2="2" y2="22"/><line x1="17.5" y1="15" x2="9" y2="15"/>',
    home: '<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
    clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
    star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
    trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
    flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
    award: '<circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/>',
    check: '<polyline points="20 6 9 17 4 12"/>',
    plus: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
    minus: '<line x1="5" y1="12" x2="19" y2="12"/>',
    trash: '<polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
    edit: '<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>',
    left: '<polyline points="15 18 9 12 15 6"/>', right: '<polyline points="9 18 15 12 9 6"/>',
    menu: '<line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/>',
    x: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/>',
    list: '<line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',
    chart: '<line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>',
    sliders: '<line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>',
    printer: '<polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
    flag: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/>',
    reset: '<polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/>',
    search: '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
    trend: '<polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/>'
  };
  var HABIT_ICONS = ['sunrise', 'sun', 'moon', 'droplet', 'activity', 'book', 'bulb', 'heart', 'zap', 'coffee', 'ban', 'briefcase', 'dollar', 'target', 'pen', 'music', 'code', 'wind', 'feather', 'home', 'clock', 'star', 'trophy', 'flame'];
  var PALETTE = ['#6366f1', '#0ea5e9', '#14b8a6', '#10b981', '#84cc16', '#eab308', '#f97316', '#ef4444', '#ec4899', '#a855f7'];
  function ic(n) { return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">' + (P[n] || P.star) + '</svg>'; }

  /* ============================================================== Helpers */
  var DOW = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  var DOWF = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var QUOTES = [
    'Small steps, taken daily, build the life you want.', 'You don’t need a perfect day, just a completed one.',
    'Consistency beats intensity every time.', 'Show up today. Tomorrow’s you will say thanks.',
    'Progress is quiet. Keep going anyway.', 'Every habit is a vote for the person you want to become.',
    'One check mark at a time.', 'Start where you are. Use what you have. Do what you can.',
    'A missed day is data, not defeat. Begin again.', 'Motivation gets you started; routine keeps you going.',
    'Make it easy, make it obvious, make it yours.', 'The best time to build a habit was yesterday. The next best is now.',
    'Tiny improvements compound into remarkable results.', 'Don’t break the chain. And if you do, rebuild it stronger.',
    'Your future is created by what you do today.', 'Focus on the next right action.',
    'Done is better than perfect, and daily beats occasional.', 'Energy follows action. Begin, and it will come.',
    'Discipline is simply self-respect in practice.', 'What you repeat, you become.',
    'Be patient with the process and relentless with the practice.', 'Every expert was once a beginner who kept showing up.',
    'Win the morning and the day follows.', 'Today’s effort is tomorrow’s ease.'
  ];
  var ROUTES = {
    dashboard: { title: 'Dashboard', icon: 'grid' }, habits: { title: 'Habits', icon: 'list' }, calendar: { title: 'Calendar', icon: 'calendar' },
    analytics: { title: 'Analytics', icon: 'chart' }, goals: { title: 'Goals & milestones', icon: 'flag', nav: 'Goals' },
    reports: { title: 'Reports', icon: 'file' }, data: { title: 'Settings & data', icon: 'sliders' }
  };
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(s, r) { return (r || document).querySelector(s); }
  function dstr(d) { return DOWF[D.dow(d)] + ', ' + d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear(); }
  function dshort(d) { return d.getDate() + ' ' + MONTHS[d.getMonth()].slice(0, 3); }
  function pctTxt(p) { return p == null ? '–' : p + '%'; }
  function css(v) { return getComputedStyle(document.documentElement).getPropertyValue(v).trim(); }
  function plural(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }

  /* ================================================================= State */
  var today = D.today();
  var state = S.load(), firstRun = !state;
  if (!state) state = S.emptyState('', document.documentElement.getAttribute('data-theme') || 'light');
  document.documentElement.setAttribute('data-theme', state.settings.theme);
  syncAchievements(true);

  var ui = { weekOffset: 0, cal: { y: today.getFullYear(), m: today.getMonth() }, an: { y: today.getFullYear(), m: today.getMonth() },
    repMode: 'weekly', repWeek: 0, rep: { y: today.getFullYear(), m: today.getMonth() }, q: '', cat: 'all', quote: 0,
    dayKey: null, lastFid: null, animate: true, locked: false };
  var charts = [], warnedStorage = false;

  function habit(id) { return state.habits.filter(function (h) { return h.id === id; })[0]; }
  function category(id) { return state.categories.filter(function (c) { return c.id === id; })[0] || state.categories[0]; }
  function freqText(h) {
    var d = h.days.join(',');
    if (d === '0,1,2,3,4,5,6') return 'Every day'; if (d === '0,1,2,3,4') return 'Weekdays'; if (d === '5,6') return 'Weekends';
    return h.days.map(function (i) { return DOW[i]; }).join(', ');
  }
  function targetText(h) { return h.target > 1 ? h.target + ' ' + (h.unit || 'times') + ' per day' : (h.unit ? '1 ' + h.unit + ' per day' : 'Once per day'); }
  function stepOf(h) { return h.target >= 15 ? 5 : 1; }

  function persist() {
    var ok = S.save(state);
    if (!ok && !warnedStorage) { warnedStorage = true; toast('Your browser is blocking local storage, so changes won’t be kept after you close this tab.', 'error'); }
  }
  function changed() { persist(); syncAchievements(false); render(); if (ui.dayKey) renderDayModal(); }

  function setCount(hid, key, n) {
    if (n > 0) { (state.logs[key] = state.logs[key] || {})[hid] = n; }
    else if (state.logs[key]) { delete state.logs[key][hid]; if (!Object.keys(state.logs[key]).length) delete state.logs[key]; }
  }
  function toggleHabit(hid, key) {
    var h = habit(hid); if (!h) return;
    setCount(hid, key, A.isDone(state, h, key) ? 0 : h.target); changed();
  }
  function stepHabit(hid, key, dir) {
    var h = habit(hid); if (!h) return;
    setCount(hid, key, Math.max(0, Math.min(h.target, A.count(state, h, key) + dir * stepOf(h)))); changed();
  }

  /* ----------------------------------------------------------- Achievements */
  function achievementKeys() {
    var keys = {}, best = A.bestOverallStreak(state, today);
    A.BADGES.forEach(function (b) { if (best >= b.days) keys['badge:' + b.days] = 'Badge unlocked: ' + b.name; });
    state.goals.forEach(function (g) {
      var p = A.goalProgress(state, g, today);
      if (p.pct >= 100) keys['goal:' + g.id] = 'Goal achieved: ' + g.title;
      p.milestones.forEach(function (m) { if (m.done) keys['ms:' + g.id + ':' + m.id] = 'Milestone reached: ' + m.title; });
    });
    return keys;
  }
  function syncAchievements(silent) {
    var cur = achievementKeys(), news = [];
    Object.keys(cur).forEach(function (k) { if (!state.achieved[k]) { state.achieved[k] = true; news.push(cur[k]); } });
    if (news.length) { if (!silent) news.slice(0, 3).forEach(function (m) { toast(m, 'award'); }); if (!firstRun || !silent) persist(); }
  }

  /* ================================================================ Toasts */
  function toast(msg, kind) {
    var el = document.createElement('div');
    el.className = 'toast' + (kind === 'error' ? ' error' : '');
    el.innerHTML = ic(kind === 'award' ? 'award' : kind === 'error' ? 'x' : 'check') + '<span>' + esc(msg) + '</span>';
    $('#toasts').appendChild(el);
    setTimeout(function () { el.classList.add('out'); setTimeout(function () { el.remove(); }, 320); }, kind === 'error' ? 6000 : 3400);
  }

  /* ================================================================ Dialogs */
  var modal = $('#modal'), confirmEl = $('#confirm');
  function openModal(title, html) {
    modal.innerHTML = '<div class="dlg-head"><h2 id="modalTitle">' + esc(title) + '</h2>' +
      (ui.locked ? '' : '<button class="btn icon ghost sm" data-action="closeModal" aria-label="Close">' + ic('x') + '</button>') + '</div>' + html;
    if (!modal.open) modal.showModal();
  }
  function closeModal() { if (modal.open) modal.close(); }
  modal.addEventListener('close', function () { ui.dayKey = null; ui.locked = false; });
  modal.addEventListener('cancel', function (e) { if (ui.locked) e.preventDefault(); });
  confirmEl.addEventListener('close', function () { if (confirmEl._res) { var r = confirmEl._res; confirmEl._res = null; r(false); } });
  function ask(o) {
    return new Promise(function (resolve) {
      confirmEl.innerHTML = '<div class="dlg-head"><h2 id="confirmTitle">' + esc(o.title) + '</h2></div><div class="dlg-body"><p>' + esc(o.message) + '</p></div>' +
        '<div class="dlg-foot"><button class="btn" data-action="confirmNo" autofocus>Cancel</button><button class="btn ' + (o.danger ? 'danger' : 'primary') + '" data-action="confirmYes">' + esc(o.yes || 'Confirm') + '</button></div>';
      confirmEl._res = resolve; confirmEl.showModal();
    });
  }
  function answer(v) { var r = confirmEl._res; confirmEl._res = null; confirmEl.close(); if (r) r(v); }

  /* ============================================================== Rendering */
  var view = $('#view');
  function route() { var h = location.hash.replace(/^#\/?/, '') || 'dashboard'; return ROUTES[h] ? h : 'dashboard'; }
  function keepFocus(fn) {
    var a = document.activeElement, id = a && a.dataset ? a.dataset.fid : null;
    fn();
    if (id) { var el = document.querySelector('[data-fid="' + id + '"]'); if (el && el.focus) el.focus({ preventScroll: true }); }
  }
  function destroyCharts() { charts.forEach(function (c) { c.destroy(); }); charts = []; }

  function render(opts) {
    today = D.today();
    var r = route(), enter = opts && opts.enter;
    destroyCharts();
    keepFocus(function () {
      view.innerHTML = VIEWS[r]();
      view.classList.toggle('enter', !!enter);
      if (POST[r]) POST[r]();
    });
    if (ui.lastFid) { var el = document.querySelector('[data-fid="' + ui.lastFid + '"]'); if (el) { el.classList.add('just'); } ui.lastFid = null; }
    ui.animate = false;
    var nav = $('#nav');
    nav.innerHTML = Object.keys(ROUTES).map(function (k) {
      return '<a href="#/' + k + '"' + (k === r ? ' aria-current="page"' : '') + '>' + ic(ROUTES[k].icon) + (ROUTES[k].nav || ROUTES[k].title) + '</a>';
    }).join('');
    $('#pageTitle').textContent = ROUTES[r].title;
    document.title = ROUTES[r].title + ' — HabitFlow';
    var dark = state.settings.theme === 'dark';
    $('#themeBtn').innerHTML = ic(dark ? 'sun' : 'moon');
    $('#themeBtn').setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
    $('#menuBtn').innerHTML = ic('menu'); $('#plusIcon').innerHTML = ic('plus');
    var meta = document.querySelector('meta[name="theme-color"]'); if (meta) meta.content = dark ? '#0e0f11' : '#f6f6f3';
  }

  /* ------------------------------------------------------- Shared fragments */
  function ring(pct, label, cls, color) {
    return '<div class="ring ' + (cls || '') + '" style="--p:' + (pct || 0) + (color ? ';--rc:' + color : '') + '" role="img" aria-label="' + esc(label || pct + '%') + '"><span><b>' + pctTxt(pct) + '</b>' + (label ? '<small>' + esc(label) + '</small>' : '') + '</span></div>';
  }
  function catPill(h) { var c = category(h.category); return '<span class="pill cat" style="--c:' + c.color + '">' + esc(c.name) + '</span>'; }
  function emptyCard(icon, title, text, btn) {
    return '<div class="card empty">' + ic(icon) + '<h3>' + esc(title) + '</h3><p>' + esc(text) + '</p>' + (btn || '') + '</div>';
  }
  function rowHtml(h, key, o) {
    o = o || {};
    var c = A.count(state, h, key), done = c >= h.target, fid = 'chk-' + h.id + '-' + key;
    var meta = '';
    if (!o.compact) {
      var n = A.streak(state, h, today), ws = D.startOfWeek(today), wk = A.rangeStats(state, ws, today, today, { habit: h });
      meta += '<span class="streak ' + (n >= 3 ? 'hot' : '') + '" title="Current streak">' + ic('flame') + plural(n, 'day') + '</span>' +
        '<span class="row" style="gap:8px" title="Progress this week"><span class="bar" aria-hidden="true"><i style="width:' + (wk.pct || 0) + '%"></i></span><span class="tiny">' + wk.done + '/' + wk.scheduled + ' this week</span></span>';
    }
    if (h.target > 1 && !o.readonly) {
      var f = 'stp-' + h.id + '-' + key;
      meta = '<span class="stepper"><button data-action="step" data-dir="-1" data-id="' + h.id + '" data-key="' + key + '" data-fid="' + f + '-" aria-label="Decrease ' + esc(h.name) + '"' + (c <= 0 ? ' disabled' : '') + '>' + ic('minus') + '</button>' +
        '<span aria-live="polite">' + c + '/' + h.target + (h.unit ? ' ' + esc(h.unit) : '') + '</span>' +
        '<button data-action="step" data-dir="1" data-id="' + h.id + '" data-key="' + key + '" data-fid="' + f + '+" aria-label="Increase ' + esc(h.name) + '"' + (done ? ' disabled' : '') + '>' + ic('plus') + '</button></span>' + meta;
    }
    return '<div class="hrow ' + (done ? 'done' : '') + '" style="--hc:' + h.color + '">' +
      '<span class="hicon">' + ic(h.icon) + '</span>' +
      '<div style="min-width:0"><div class="hname"><span>' + esc(h.name) + '</span>' + (o.compact ? '' : catPill(h)) + '</div><div class="hmeta">' + meta + '</div></div>' +
      (o.readonly ? '<span class="pill">' + (done ? 'Done' : 'Upcoming') + '</span>' :
        '<button class="check" role="checkbox" aria-checked="' + done + '" data-action="toggle" data-id="' + h.id + '" data-key="' + key + '" data-fid="' + fid + '" aria-label="' + esc(h.name) + ': mark as ' + (done ? 'not done' : 'complete') + '">' + ic('check') + '</button>') +
      '</div>';
  }

  /* ================================================================ Views */
  var VIEWS = {}, POST = {};

  /* ------------------------------------------------------------ Dashboard */
  function dailyMessage(t) {
    if (!t.scheduled) return 'No habits are scheduled today. Enjoy the rest day.';
    if (t.done === 0) return 'A fresh day. Start with one small win.';
    if (t.done === t.scheduled) return 'Perfect day! Every habit completed.';
    if (t.done / t.scheduled >= 0.5) return 'More than halfway there. Finish strong.';
    return 'Good start. Keep the momentum going.';
  }
  VIEWS.dashboard = function () {
    var hr = new Date().getHours(), greet = hr < 12 ? 'Good morning' : hr < 18 ? 'Good afternoon' : 'Good evening';
    var name = state.settings.name, t = A.dayStats(state, today, today), key = D.key(today);
    var head = '<section class="card welcome"><div><h2>' + greet + (name ? ', ' + esc(name) : '') + '</h2><div class="date">' + dstr(today) + '</div><p class="msg">' + dailyMessage(t) + '</p></div>' +
      (t.scheduled ? ring(t.pct, t.done + ' of ' + t.scheduled + ' done', '', t.pct === 100 ? 'var(--success-bg)' : '') : '') + '</section>';
    if (!state.habits.length) {
      return '<div class="stack">' + head + emptyCard('target', 'Create your first habit', 'Add a habit to start tracking, or explore HabitFlow with ready-made sample data.',
        '<div class="row wrap" style="justify-content:center"><button class="btn primary" data-action="newHabit">' + ic('plus') + 'New habit</button><button class="btn" data-action="resetSample">Load sample data</button></div>') + '</div>';
    }
    var ws = D.startOfWeek(today), wk = A.rangeStats(state, ws, today, today);
    var streaks = state.habits.map(function (h) { return { h: h, n: A.streak(state, h, today) }; }).sort(function (a, b) { return b.n - a.n; });
    var active = state.habits.filter(function (h) { return h.startDate <= key; }).length;
    function stat(label, icon, val, foot) {
      return '<div class="card stat"><div class="top">' + label + '<span class="bubble">' + ic(icon) + '</span></div><div class="val">' + val + '</div><div class="foot">' + foot + '</div></div>';
    }
    var stats = '<section class="grid g4" aria-label="Key statistics">' +
      stat('Active habits', 'list', active, plural(t.scheduled, 'habit') + ' scheduled today') +
      stat('Completed today', 'check', t.done + '<small> / ' + t.scheduled + '</small>', t.scheduled ? t.pct + '% of today’s habits' : 'Nothing scheduled') +
      stat('Longest current streak', 'flame', streaks[0].n + '<small> ' + (streaks[0].n === 1 ? 'day' : 'days') + '</small>', streaks[0].n ? esc(streaks[0].h.name) : 'Complete a habit to start one') +
      stat('Weekly completion', 'trend', pctTxt(wk.pct), wk.scheduled ? wk.done + ' of ' + wk.scheduled + ' check-ins this week' : 'No data yet') + '</section>';

    var due = state.habits.filter(function (h) { return A.status(state, h, today, today) !== 'off'; });
    var rest = state.habits.filter(function (h) { return A.status(state, h, today, today) === 'off'; });
    var tracker = '<section class="card" aria-labelledby="todayH"><div class="card-head"><div><h2 id="todayH">Today’s habits</h2><div class="sub">Tap the circle to check a habit off.</div></div><span class="pill ' + (t.scheduled && t.done === t.scheduled ? 'good' : '') + '">' + t.done + '/' + t.scheduled + ' done</span></div>' +
      (due.length ? '<div class="habit-list">' + due.map(function (h) { return rowHtml(h, key); }).join('') + '</div>' : '<p class="muted">Nothing scheduled today.</p>') +
      (rest.length ? '<div class="rest"><div class="lbl">Not scheduled today</div><div class="chiprow">' + rest.map(function (h) {
        return '<span class="minihabit" style="--hc:' + h.color + '" title="' + esc(h.startDate > key ? 'Starts ' + h.startDate : 'Rest day') + '"><span class="hicon">' + ic(h.icon) + '</span>' + esc(h.name) + '</span>';
      }).join('') + '</div></div>' : '') + '</section>';

    var sc = A.score(state, today), ov = A.overall(state, today), best = A.bestOverallStreak(state, today);
    function bar(l, v) { return '<div><div class="l"><span>' + l + '</span><b>' + v + '%</b></div><div class="bar wide"><i style="width:' + v + '%"></i></div></div>'; }
    var qi = (Math.floor((today - new Date(today.getFullYear(), 0, 0)) / 864e5) + ui.quote) % QUOTES.length;
    var side = '<div class="stack">' +
      '<section class="card"><div class="card-head"><h2>Productivity score</h2><span class="pill">' + sc.label + '</span></div><div class="row" style="align-items:baseline"><span class="score-num num">' + sc.score + '</span><span class="muted">/ 100</span></div>' +
      '<div class="score-bars">' + bar('Today', sc.today) + bar('Last 7 days', sc.week) + bar('Last 30 days', sc.month) + '</div>' +
      '<p class="hint" style="margin-top:12px">Score = 50% today + 30% last 7 days + 20% last 30 days. Overall completion: <b>' + pctTxt(ov.pct) + '</b>.</p></section>' +
      '<section class="card"><span class="quote-mark" aria-hidden="true">“</span><p class="quote">' + esc(QUOTES[qi]) + '</p><div style="margin-top:12px"><button class="btn sm ghost" data-action="newQuote">' + ic('reset') + 'Another quote</button></div></section>' +
      '<section class="card"><div class="card-head"><h2>Streak badges</h2><span class="sub">Best streak: ' + plural(best, 'day') + '</span></div><div class="badges">' +
      A.badgesFor(best).map(function (b) { return '<div class="badge ' + (b.earned ? 'earned' : '') + '" title="' + (b.earned ? 'Earned' : 'Locked') + '">' + ic(b.icon) + '<b>' + b.name + '</b><small>' + b.days + '-day streak</small></div>'; }).join('') + '</div></section></div>';

    return '<div class="stack">' + head + stats + '<div class="grid g21">' + tracker + side + '</div>' + weekCard() + analyticsPeek() + '</div>';
  };

  function weekCard() {
    var ws = D.add(D.startOfWeek(today), ui.weekOffset * 7), we = D.add(ws, 6), days = A.weekDays(state, ws, today);
    var hs = state.habits.filter(function (h) { return h.startDate <= D.key(we); });
    var html = '<section class="card" aria-labelledby="wkH"><div class="card-head"><div><h2 id="wkH">Weekly overview</h2><div class="sub">' + dshort(ws) + ' – ' + dshort(we) + ' ' + we.getFullYear() + (ui.weekOffset === 0 ? ' · this week' : '') + '</div></div>' +
      '<div class="row"><button class="btn icon sm" data-action="weekPrev" aria-label="Previous week">' + ic('left') + '</button><button class="btn sm" data-action="weekToday"' + (ui.weekOffset === 0 ? ' disabled' : '') + '>This week</button><button class="btn icon sm" data-action="weekNext" aria-label="Next week">' + ic('right') + '</button></div></div>';
    if (!hs.length) return html + '<p class="muted">No habits active during this week.</p></section>';
    html += '<div class="wk"><div class="wk-grid"><div></div>' + days.map(function (d, i) {
      return '<div class="wk-h ' + (d.key === D.key(today) ? 'today' : '') + '">' + DOW[i] + '<b>' + d.date.getDate() + '</b></div>';
    }).join('') + '<div class="wk-h">Rate</div>';
    hs.forEach(function (h) {
      var r = A.rangeStats(state, ws, we, today, { habit: h });
      html += '<div class="wk-name" style="--hc:' + h.color + '"><span class="hicon">' + ic(h.icon) + '</span><span title="' + esc(h.name) + '">' + esc(h.name) + '</span></div>';
      days.forEach(function (d) {
        var st = A.status(state, h, d.date, today), lbl = h.name + ', ' + dstr(d.date);
        if (st === 'off' || st === 'future') html += '<span class="wcell ' + st + '" style="--hc:' + h.color + '" role="img" aria-label="' + esc(lbl) + ': ' + (st === 'off' ? 'not scheduled' : 'upcoming') + '"></span>';
        else html += '<button class="wcell ' + st + '" style="--hc:' + h.color + '" data-action="toggle" data-id="' + h.id + '" data-key="' + d.key + '" data-fid="wk-' + h.id + '-' + d.key + '" aria-pressed="' + (st === 'done') + '" aria-label="' + esc(lbl) + ': ' + (st === 'done' ? 'completed, click to undo' : 'not completed, click to complete') + '">' + (st === 'done' ? ic('check') : '') + '</button>';
      });
      html += '<div class="wk-pct">' + pctTxt(r.pct) + '</div>';
    });
    html += '<div class="wk-foot wk-foot-lbl">Daily completion</div>' + days.map(function (d) { return '<div class="wk-foot wk-pct">' + pctTxt(d.pct) + '</div>'; }).join('');
    var tot = A.rangeStats(state, ws, we, today);
    html += '<div class="wk-foot wk-pct" style="color:var(--text)">' + pctTxt(tot.pct) + '</div></div></div>' +
      '<div class="legend" style="margin-top:14px"><span><i style="background:var(--accent)"></i>Completed</span><span><i style="background:var(--danger-soft);border:1px solid var(--danger)"></i>Missed</span><span><i style="border:1.5px dashed var(--accent)"></i>Due today</span><span><i style="background:var(--border-strong);height:2px;vertical-align:3px"></i>Not scheduled</span></div></section>';
    return html;
  }

  function rankList(items, empty) {
    if (!items.length) return '<p class="muted small">' + empty + '</p>';
    return items.map(function (x, i) {
      return '<div class="rank-row" style="--hc:' + x.habit.color + '"><span class="rank-no">' + (i + 1) + '</span><div style="min-width:0"><div class="hname" style="font-size:14px">' + esc(x.habit.name) + '</div><div class="bar wide" style="margin-top:6px"><i style="width:' + x.pct + '%"></i></div></div><span class="rank-pct">' + x.pct + '%</span></div>';
    }).join('');
  }
  function analyticsPeek() {
    var rk = A.rank(state, today, 30), best = rk.slice(0, 3), least = rk.length > 3 ? rk.slice(-3).reverse() : rk.length > 1 ? rk.slice(-1) : [];
    least = least.filter(function (x) { return best.indexOf(x) < 0; });
    return '<div class="grid g2"><section class="card"><div class="card-head"><div><h2>This week at a glance</h2><div class="sub">Daily completion rate</div></div><a class="btn sm ghost" href="#/analytics">Full analytics ' + ic('right') + '</a></div><div class="chart-box"><canvas id="chWeek" role="img" aria-label="Bar chart of daily completion this week"></canvas></div></section>' +
      '<section class="card"><div class="card-head"><div><h2>Habit consistency</h2><div class="sub">Last 30 days</div></div></div><div class="sub-title">Best performing</div>' + rankList(best, 'Check in for a few days to see rankings.') +
      '<div class="sub-title" style="margin-top:14px">Needs attention</div>' + rankList(least, 'Add more habits to compare.') + '</section></div>';
  }
  POST.dashboard = function () { if (state.habits.length) weekChart('chWeek'); };

  /* ---------------------------------------------------------------- Charts */
  function baseOpts() {
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    return { responsive: true, maintainAspectRatio: false, animation: reduce || !ui.animate ? false : { duration: 550 },
      plugins: { legend: { display: false }, tooltip: { backgroundColor: css('--text'), titleColor: css('--bg'), bodyColor: css('--bg'), padding: 10, cornerRadius: 8, displayColors: false } } };
  }
  function weekChart(id) {
    var el = document.getElementById(id); if (!el || !window.Chart) return;
    var ws = D.startOfWeek(today), days = A.weekDays(state, ws, today), acc = css('--accent');
    var o = baseOpts();
    o.scales = { y: { min: 0, max: 100, ticks: { stepSize: 25, color: css('--muted'), callback: function (v) { return v + '%'; } }, grid: { color: css('--border') }, border: { display: false } },
      x: { ticks: { color: css('--muted') }, grid: { display: false }, border: { display: false } } };
    o.plugins.tooltip.callbacks = { label: function (c) { var d = days[c.dataIndex]; return d.future ? 'Upcoming' : d.done + ' of ' + d.scheduled + ' habits (' + d.pct + '%)'; } };
    charts.push(new Chart(el, { type: 'bar', data: { labels: DOW, datasets: [{ data: days.map(function (d) { return d.pct; }), borderRadius: 8, maxBarThickness: 38,
      backgroundColor: days.map(function (d) { return d.key === D.key(today) ? acc : acc + '88'; }) }] }, options: o }));
  }
  function monthChart(id, y, m) {
    var el = document.getElementById(id); if (!el || !window.Chart) return;
    var days = A.monthDays(state, y, m, today), acc = css('--accent'), o = baseOpts();
    o.scales = { y: { min: 0, max: 100, ticks: { stepSize: 25, color: css('--muted'), callback: function (v) { return v + '%'; } }, grid: { color: css('--border') }, border: { display: false } },
      x: { ticks: { color: css('--muted'), maxTicksLimit: 10 }, grid: { display: false }, border: { display: false } } };
    o.plugins.tooltip.callbacks = { title: function (c) { return dstr(days[c[0].dataIndex].date); }, label: function (c) { var d = days[c.dataIndex]; return d.future ? 'Upcoming' : d.scheduled ? d.done + ' of ' + d.scheduled + ' habits (' + d.pct + '%)' : 'No habits scheduled'; } };
    charts.push(new Chart(el, { type: 'line', data: { labels: days.map(function (d) { return d.date.getDate(); }), datasets: [{ data: days.map(function (d) { return d.pct; }), borderColor: acc, backgroundColor: acc + '22', fill: true, tension: 0.35, pointRadius: 3, pointHoverRadius: 5, pointBackgroundColor: acc, borderWidth: 2.5, spanGaps: false }] }, options: o }));
  }
  function habitChart(id) {
    var el = document.getElementById(id); if (!el || !window.Chart) return;
    var rk = state.habits.map(function (h) { var r = A.habitRate(state, h, today, 30); return { h: h, pct: r.pct || 0, r: r }; }).sort(function (a, b) { return b.pct - a.pct; });
    var o = baseOpts(); o.indexAxis = 'y';
    o.scales = { x: { min: 0, max: 100, ticks: { stepSize: 25, color: css('--muted'), callback: function (v) { return v + '%'; } }, grid: { color: css('--border') }, border: { display: false } },
      y: { ticks: { color: css('--text') }, grid: { display: false }, border: { display: false } } };
    o.plugins.tooltip.callbacks = { label: function (c) { var x = rk[c.dataIndex]; return x.r.scheduled ? x.r.done + ' of ' + x.r.scheduled + ' check-ins (' + x.pct + '%)' : 'No data yet'; } };
    charts.push(new Chart(el, { type: 'bar', data: { labels: rk.map(function (x) { return x.h.name.length > 24 ? x.h.name.slice(0, 23) + '…' : x.h.name; }), datasets: [{ data: rk.map(function (x) { return x.pct; }), backgroundColor: rk.map(function (x) { return x.h.color; }), borderRadius: 6, barThickness: 16 }] }, options: o }));
  }

  /* --------------------------------------------------------------- Habits */
  function habitCard(h) {
    var n = A.streak(state, h, today), b = A.bestStreak(state, h, today), r = A.habitRate(state, h, today, 30), badge = A.topBadge(b);
    return '<article class="card hcard" style="--hc:' + h.color + '"><span class="hicon">' + ic(h.icon) + '</span><div style="min-width:0">' +
      '<div class="hname" style="font-size:16px"><span>' + esc(h.name) + '</span>' + catPill(h) + (badge ? '<span class="pill warn" title="Best streak badge">' + ic(badge.icon) + badge.name + '</span>' : '') + '</div>' +
      (h.description ? '<div class="desc">' + esc(h.description) + '</div>' : '') +
      '<div class="facts"><span class="pill">' + ic('calendar') + freqText(h) + '</span><span class="pill">' + ic('target') + targetText(h) + '</span><span class="pill">' + ic('clock') + 'Since ' + dshort(D.parse(h.startDate)) + ' ' + D.parse(h.startDate).getFullYear() + '</span></div>' +
      '<div class="hstats"><div><b>' + plural(n, 'day') + '</b>Current streak</div><div><b>' + plural(b, 'day') + '</b>Best streak</div><div><b>' + pctTxt(r.pct) + '</b>30-day rate</div></div></div>' +
      '<div class="actions row"><button class="btn sm" data-action="editHabit" data-id="' + h.id + '" data-fid="edit-' + h.id + '">' + ic('edit') + 'Edit</button><button class="btn sm warn-text" data-action="deleteHabit" data-id="' + h.id + '" aria-label="Delete ' + esc(h.name) + '">' + ic('trash') + 'Delete</button></div></article>';
  }
  function habitListHtml() {
    var q = ui.q.trim().toLowerCase();
    var list = state.habits.filter(function (h) { return (ui.cat === 'all' || h.category === ui.cat) && (!q || (h.name + ' ' + h.description).toLowerCase().indexOf(q) >= 0); });
    if (!state.habits.length) return emptyCard('list', 'No habits yet', 'Create your first habit to begin tracking.', '<button class="btn primary" data-action="newHabit">' + ic('plus') + 'New habit</button>');
    if (!list.length) return emptyCard('search', 'No matching habits', 'Try a different search or category.');
    return '<div class="stack">' + list.map(habitCard).join('') + '</div>';
  }
  VIEWS.habits = function () {
    return '<div class="stack"><div class="page-head"><div><p>' + plural(state.habits.length, 'habit') + ' · customise names, targets, schedules, colours and icons.</p></div><button class="btn primary" data-action="newHabit">' + ic('plus') + 'New habit</button></div>' +
      '<div class="toolbar"><input class="input" type="search" id="habitSearch" placeholder="Search habits…" value="' + esc(ui.q) + '" aria-label="Search habits" data-fid="habit-search"><select class="input" id="catFilter" aria-label="Filter by category"><option value="all">All categories</option>' +
      state.categories.map(function (c) { return '<option value="' + esc(c.id) + '"' + (ui.cat === c.id ? ' selected' : '') + '>' + esc(c.name) + '</option>'; }).join('') + '</select></div>' +
      '<div id="habitList">' + habitListHtml() + '</div></div>';
  };

  /* Habit form (create + edit) */
  function openHabitForm(id) {
    var h = id ? habit(id) : null, key = D.key(today);
    var d = h || { name: '', description: '', category: state.categories[0].id, icon: 'star', color: PALETTE[state.habits.length % PALETTE.length], frequency: 'daily', days: [0, 1, 2, 3, 4, 5, 6], target: 1, unit: '', startDate: key };
    var freqs = [['daily', 'Every day'], ['weekdays', 'Weekdays (Mon–Fri)'], ['weekends', 'Weekends'], ['custom', 'Custom days']];
    var html = '<form data-form="habit" data-id="' + (h ? h.id : '') + '" novalidate style="--hc:' + d.color + '"><div class="dlg-body"><div class="form-grid">' +
      '<div class="field full"><label for="fName">Habit name</label><input class="input" id="fName" name="title" maxlength="60" required value="' + esc(d.name) + '" placeholder="e.g. Meditate for 10 minutes" autocomplete="off"></div>' +
      '<div class="field full"><label for="fDesc">Description <span class="faint">(optional)</span></label><textarea class="input" id="fDesc" name="desc" maxlength="240" placeholder="Why does this habit matter to you?">' + esc(d.description) + '</textarea></div>' +
      '<div class="field"><label for="fCat">Category</label><select class="input" id="fCat" name="category">' + state.categories.map(function (c) { return '<option value="' + esc(c.id) + '"' + (d.category === c.id ? ' selected' : '') + '>' + esc(c.name) + '</option>'; }).join('') + '<option value="__new__">+ New category…</option></select></div>' +
      '<div class="field"><label for="fStart">Start date</label><input class="input" type="date" id="fStart" name="startDate" value="' + d.startDate + '"></div>' +
      '<div class="field full" id="newCatRow" hidden><label for="fNewCat">New category name and colour</label><div class="row"><input class="input" id="fNewCat" name="newCat" maxlength="30" placeholder="e.g. Creativity"><input class="input" type="color" name="newCatColor" value="#0ea5e9" aria-label="Category colour"></div></div>' +
      '<div class="field"><label for="fFreq">Frequency</label><select class="input" id="fFreq" name="frequency">' + freqs.map(function (f) { return '<option value="' + f[0] + '"' + (d.frequency === f[0] ? ' selected' : '') + '>' + f[1] + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label for="fTarget">Daily target</label><div class="row"><input class="input" type="number" id="fTarget" name="target" min="1" max="999" step="1" value="' + d.target + '" style="width:90px"><input class="input" name="unit" maxlength="16" value="' + esc(d.unit) + '" placeholder="unit (litres, pages…)" aria-label="Unit"></div></div>' +
      '<div class="field full" id="dayRow"' + (d.frequency === 'custom' ? '' : ' hidden') + '><span class="label">Days of the week</span><div class="daychips">' + DOW.map(function (n, i) {
        return '<label class="daychip"><input type="checkbox" name="day" value="' + i + '"' + (d.days.indexOf(i) >= 0 ? ' checked' : '') + ' aria-label="' + DOWF[i] + '"><span>' + n.slice(0, 2) + '</span></label>';
      }).join('') + '</div></div>' +
      '<div class="field full"><span class="label">Icon</span><div class="icon-grid" role="radiogroup" aria-label="Icon">' + HABIT_ICONS.map(function (n) {
        return '<label class="iconpick" title="' + n + '"><input type="radio" name="icon" value="' + n + '"' + (d.icon === n ? ' checked' : '') + ' aria-label="' + n + '"><span>' + ic(n) + '</span></label>';
      }).join('') + '</div></div>' +
      '<div class="field full"><span class="label">Colour</span><div class="swatches">' + PALETTE.map(function (c) {
        return '<label class="swatch" style="--c:' + c + '"><input type="radio" name="swatch" value="' + c + '"' + (d.color.toLowerCase() === c ? ' checked' : '') + ' aria-label="Colour ' + c + '"><span></span></label>';
      }).join('') + '<input class="input" type="color" name="color" value="' + d.color + '" aria-label="Custom colour"></div></div>' +
      '</div><p class="error" id="formErr" role="alert" style="margin-top:12px" hidden></p></div>' +
      '<div class="dlg-foot"><button type="button" class="btn" data-action="closeModal">Cancel</button><button type="submit" class="btn primary">' + (h ? 'Save changes' : 'Create habit') + '</button></div></form>';
    openModal(h ? 'Edit habit' : 'New habit', html);
    setTimeout(function () { var f = $('#fName'); if (f) f.focus(); }, 30);
  }
  function formError(form, msg) { var e = $('#formErr', form); e.textContent = msg; e.hidden = false; }
  function submitHabit(form) {
    var f = form.elements, id = form.dataset.id, name = f.title.value.trim();
    if (!name) return formError(form, 'Please give your habit a name.');
    if (state.habits.some(function (h) { return h.id !== id && h.name.toLowerCase() === name.toLowerCase(); })) return formError(form, 'You already have a habit called “' + name + '”. Choose a different name.');
    var freq = f.frequency.value, days = Array.prototype.filter.call(form.querySelectorAll('input[name="day"]'), function (x) { return x.checked; }).map(function (x) { return +x.value; });
    if (freq === 'custom' && !days.length) return formError(form, 'Pick at least one day of the week.');
    var target = parseInt(f.target.value, 10);
    if (!(target >= 1 && target <= 999)) return formError(form, 'The daily target must be a whole number between 1 and 999.');
    if (!D.isKey(f.startDate.value)) return formError(form, 'Please choose a valid start date.');
    var cat = f.category.value;
    if (cat === '__new__') {
      var cn = f.newCat.value.trim();
      if (!cn) return formError(form, 'Enter a name for the new category.');
      var ex = state.categories.filter(function (c) { return c.name.toLowerCase() === cn.toLowerCase(); })[0];
      if (ex) cat = ex.id; else { var cid = S.slug(cn), base = cid, i = 2; while (state.categories.some(function (c) { return c.id === cid; })) cid = base + '-' + i++; state.categories.push({ id: cid, name: cn, color: f.newCatColor.value }); cat = cid; }
    }
    var data = { name: name, description: f.desc.value.trim(), category: cat, icon: (form.querySelector('input[name="icon"]:checked') || {}).value || 'star', color: f.color.value, frequency: freq, days: S.daysFor(freq, days), target: target, unit: f.unit.value.trim(), startDate: f.startDate.value };
    if (id) { Object.assign(habit(id), data); toast('Habit updated'); }
    else { data.id = S.uid('h'); data.createdAt = D.key(today); state.habits.push(data); toast('Habit created'); }
    closeModal(); changed();
  }
  function deleteHabit(id) {
    var h = habit(id); if (!h) return;
    ask({ title: 'Delete “' + h.name + '”?', message: 'This permanently removes the habit and all of its history. Goals that track it will switch to “All habits”. This can’t be undone.', yes: 'Delete habit', danger: true }).then(function (ok) {
      if (!ok) return;
      state.habits = state.habits.filter(function (x) { return x.id !== id; });
      Object.keys(state.logs).forEach(function (k) { delete state.logs[k][id]; if (!Object.keys(state.logs[k]).length) delete state.logs[k]; });
      state.goals.forEach(function (g) { if (g.habitId === id) g.habitId = 'all'; });
      toast('Habit deleted'); changed();
    });
  }

  /* ------------------------------------------------------------- Calendar */
  function monthNav(y, m, prev, next, todayAct) {
    return '<div class="cal-head"><button class="btn icon sm" data-action="' + prev + '" aria-label="Previous month">' + ic('left') + '</button><h2 class="cal-title" aria-live="polite">' + MONTHS[m] + ' ' + y + '</h2><button class="btn icon sm" data-action="' + next + '" aria-label="Next month">' + ic('right') + '</button><button class="btn sm" data-action="' + todayAct + '">Today</button></div>';
  }
  VIEWS.calendar = function () {
    var y = ui.cal.y, m = ui.cal.m, sum = A.monthSummary(state, y, m, today), lead = D.dow(new Date(y, m, 1)), cells = '';
    for (var i = 0; i < lead; i++) cells += '<div class="cday pad" aria-hidden="true"></div>';
    sum.days.forEach(function (d) {
      var cls = d.future ? 'future' : !d.scheduled ? 'none' : d.done === d.scheduled ? 'perfect' : d.done === 0 ? 'missed' : 'good';
      var label = dstr(d.date) + ': ' + (d.future ? 'upcoming' : d.scheduled ? d.done + ' of ' + d.scheduled + ' habits completed' : 'no habits scheduled');
      cells += '<button class="cday ' + cls + (d.key === D.key(today) ? ' today' : '') + '" data-action="calDay" data-key="' + d.key + '" data-fid="cal-' + d.key + '" aria-label="' + esc(label) + '"><span class="dn">' + d.date.getDate() + '</span><span class="ds">' + (d.future || !d.scheduled ? '' : d.done + '/' + d.scheduled) + '</span></button>';
    });
    return '<div class="stack"><section class="card"><div class="card-head">' + monthNav(y, m, 'calPrev', 'calNext', 'calToday') + '</div>' +
      '<div class="mini-stats" style="margin-bottom:16px"><div><b>' + pctTxt(sum.stats.pct) + '</b><span>Monthly completion</span></div><div><b>' + sum.perfect + '</b><span>Perfect days</span></div><div><b>' + sum.good + '</b><span>Partial days</span></div><div><b>' + sum.missed + '</b><span>Missed days</span></div></div>' +
      '<div class="cal-grid" role="group" aria-label="' + MONTHS[m] + ' ' + y + '">' + DOW.map(function (n) { return '<div class="cal-dow">' + n + '</div>'; }).join('') + cells + '</div>' +
      '<div class="legend" style="margin-top:16px"><span><i style="background:var(--success-soft);border:1px solid var(--success-bg)"></i>All completed</span><span><i style="background:var(--warn-soft);border:1px solid #f59e0b"></i>Partly completed</span><span><i style="background:var(--danger-soft);border:1px solid var(--danger)"></i>Missed</span><span><i style="background:var(--surface);border:1px solid var(--border-strong)"></i>Upcoming / no habits</span></div>' +
      '<p class="hint" style="margin-top:10px">Select any day to review or edit its check-ins, including past days.</p></section></div>';
  };
  function openDay(key) { ui.dayKey = key; renderDayModal(); }
  function renderDayModal() {
    var key = ui.dayKey; if (!key) return;
    var date = D.parse(key), st = A.dayStats(state, date, today), list = state.habits.filter(function (h) { return A.isScheduled(h, date); });
    var body = '<div class="dlg-body day-list">' +
      (st.future ? '<div class="banner" style="margin-bottom:8px">' + ic('clock') + 'This day is still ahead. Check-ins unlock when it arrives.</div>' :
        '<p class="muted" style="margin-bottom:6px">' + (st.scheduled ? st.done + ' of ' + st.scheduled + ' habits completed (' + st.pct + '%)' : 'No habits were scheduled this day.') + '</p>') +
      (list.length ? '<div class="habit-list">' + list.map(function (h) { return rowHtml(h, key, { compact: true, readonly: st.future }); }).join('') + '</div>' : '') +
      '</div><div class="dlg-foot"><button class="btn primary" data-action="closeModal">Done</button></div>';
    keepFocus(function () { openModal(dstr(date), body); });
  }

  /* ------------------------------------------------------------ Analytics */
  VIEWS.analytics = function () {
    if (!state.habits.length) return emptyCard('chart', 'No data to analyse yet', 'Create a habit and check it off to see charts here.', '<button class="btn primary" data-action="newHabit">' + ic('plus') + 'New habit</button>');
    var ov = A.overall(state, today), y = ui.an.y, m = ui.an.m, ms = A.monthSummary(state, y, m, today), best = A.bestOverallStreak(state, today);
    var total = 0; Object.keys(state.logs).forEach(function (k) { state.habits.forEach(function (h) { if (A.isDone(state, h, k)) total++; }); });
    var rk = A.rank(state, today, 30), top = rk.slice(0, 3), low = rk.length > 1 ? rk.slice(-3).reverse().filter(function (x) { return top.indexOf(x) < 0; }) : [];
    return '<div class="stack"><section class="card"><div class="row wrap" style="gap:28px">' + ring(ov.pct, 'overall', '', 'var(--accent)').replace('class="ring ', 'class="ring big ').replace('--p:', '--size:132px;--th:13px;--p:') +
      '<div class="grow"><h2 style="font-size:18px;letter-spacing:-.02em">Overall completion</h2><p class="muted">' + (ov.scheduled ? ov.done + ' of ' + ov.scheduled + ' scheduled check-ins completed since you started tracking.' : 'Start checking habits off to build your history.') + '</p>' +
      '<div class="mini-stats" style="margin-top:14px"><div><b>' + total + '</b><span>Total check-ins</span></div><div><b>' + plural(best, 'day') + '</b><span>Best streak</span></div><div><b>' + state.habits.length + '</b><span>Habits tracked</span></div><div><b>' + pctTxt(A.score(state, today).month) + '</b><span>Last 30 days</span></div></div></div></div></section>' +
      '<div class="grid g2"><section class="card"><div class="card-head"><div><h2>Weekly completion</h2><div class="sub">Current week, Monday to Sunday</div></div></div><div class="chart-box"><canvas id="chWeek" role="img" aria-label="Weekly completion bar chart"></canvas></div></section>' +
      '<section class="card"><div class="card-head"><div><h2>Monthly consistency</h2><div class="sub">' + pctTxt(ms.stats.pct) + ' completion · ' + plural(ms.perfect, 'perfect day') + '</div></div><div class="row"><button class="btn icon sm" data-action="anPrev" aria-label="Previous month">' + ic('left') + '</button><b class="small" style="min-width:104px;text-align:center">' + MONTHS[m] + ' ' + y + '</b><button class="btn icon sm" data-action="anNext" aria-label="Next month">' + ic('right') + '</button></div></div><div class="chart-box"><canvas id="chMonth" role="img" aria-label="Monthly consistency line chart"></canvas></div></section></div>' +
      '<div class="grid g2"><section class="card"><div class="card-head"><div><h2>Completion by habit</h2><div class="sub">Last 30 days</div></div></div><div class="chart-box tall"><canvas id="chHabits" role="img" aria-label="Completion rate by habit"></canvas></div></section>' +
      '<section class="card"><div class="card-head"><h2>Best performing</h2></div>' + rankList(top, 'Not enough data yet.') + '<div class="card-head" style="margin-top:22px"><h2>Least consistent</h2></div>' + rankList(low, 'Add more habits to compare.') + '<p class="hint" style="margin-top:10px">Rankings use each habit’s completion rate over the last 30 days.</p></section></div></div>';
  };
  POST.analytics = function () { if (state.habits.length) { weekChart('chWeek'); monthChart('chMonth', ui.an.y, ui.an.m); habitChart('chHabits'); } };

  /* ---------------------------------------------------------------- Goals */
  function monthLabel(k) { var p = k.split('-'); return MONTHS[+p[1] - 1] + ' ' + p[0]; }
  VIEWS.goals = function () {
    var gs = state.goals.map(function (g) { return { g: g, p: A.goalProgress(state, g, today) }; }).sort(function (a, b) { return b.g.month < a.g.month ? -1 : b.g.month > a.g.month ? 1 : 0; });
    var won = gs.filter(function (x) { return x.p.pct >= 100; }).length;
    var html = '<div class="stack"><div class="page-head"><div><p>' + (gs.length ? won + ' of ' + gs.length + ' goals achieved. Set monthly goals and break them into milestones.' : 'Set a monthly goal and break it into milestones.') + '</p></div><button class="btn primary" data-action="newGoal">' + ic('plus') + 'New goal</button></div>';
    if (!gs.length) return html + emptyCard('flag', 'No goals yet', 'A goal might be “20 workouts this month” or “85% consistency”. Milestones celebrate the steps along the way.', '<button class="btn primary" data-action="newGoal">' + ic('plus') + 'Create a goal</button>') + '</div>';
    html += '<div class="grid g2">';
    gs.forEach(function (x) {
      var g = x.g, p = x.p, h = g.habitId === 'all' ? null : habit(g.habitId);
      var prog = g.metric === 'rate' ? p.value + '% of ' + g.target + '% target' : p.value + ' of ' + g.target + ' check-ins';
      html += '<article class="card goal"><div class="row" style="align-items:flex-start">' + ring(p.pct, '', '', p.pct >= 100 ? 'var(--success-bg)' : '') +
        '<div class="grow"><h3>' + esc(g.title) + '</h3><div class="facts"><span class="pill">' + ic('calendar') + monthLabel(g.month) + '</span><span class="pill">' + (h ? esc(h.name) : 'All habits') + '</span></div><p class="small muted" style="margin-top:8px">' + prog + '</p></div>' +
        '<div class="row"><button class="btn icon sm ghost" data-action="editGoal" data-id="' + g.id + '" aria-label="Edit goal ' + esc(g.title) + '">' + ic('edit') + '</button><button class="btn icon sm ghost warn-text" data-action="deleteGoal" data-id="' + g.id + '" aria-label="Delete goal ' + esc(g.title) + '">' + ic('trash') + '</button></div></div>' +
        '<div class="banner ' + (p.pct >= 100 ? 'success' : '') + '">' + ic(p.pct >= 100 ? 'trophy' : 'zap') + p.message + '</div>' +
        '<div><div class="sub-title">Milestones</div><div class="ms">' + (p.milestones.length ? p.milestones.map(function (m) {
          return '<div class="ms-item ' + (m.done ? 'done' : '') + '"><span class="ms-dot">' + ic('check') + '</span><span class="t">' + esc(m.title) + '</span><span class="v">' + m.value + (g.metric === 'rate' ? '%' : '') + '</span><button class="btn icon sm ghost" data-action="delMs" data-goal="' + g.id + '" data-id="' + m.id + '" aria-label="Remove milestone ' + esc(m.title) + '" style="padding:3px">' + ic('x') + '</button></div>';
        }).join('') : '<p class="small muted">No milestones yet. Add one below.</p>') + '</div></div>' +
        '<form class="inline-form" data-form="milestone" data-goal="' + g.id + '" novalidate><input class="input" name="title" maxlength="60" placeholder="New milestone" aria-label="Milestone title"><input class="input v" name="value" type="number" min="1" max="' + (g.metric === 'rate' ? 100 : 99999) + '" placeholder="' + (g.metric === 'rate' ? '%' : 'Count') + '" aria-label="Milestone value"><button class="btn sm" type="submit">' + ic('plus') + 'Add</button></form></article>';
    });
    return html + '</div></div>';
  };
  function openGoalForm(id) {
    var g = id ? state.goals.filter(function (x) { return x.id === id; })[0] : null;
    var d = g || { title: '', habitId: 'all', metric: 'completions', target: 20, month: D.monthKey(today) };
    var months = [], seen = {}; for (var i = -3; i <= 12; i++) { var dt = new Date(today.getFullYear(), today.getMonth() + i, 1), k = D.monthKey(dt); months.push(k); seen[k] = 1; }
    if (!seen[d.month]) months.unshift(d.month);
    var html = '<form data-form="goal" data-id="' + (g ? g.id : '') + '" novalidate><div class="dlg-body"><div class="form-grid">' +
      '<div class="field full"><label for="gTitle">Goal</label><input class="input" id="gTitle" name="title" maxlength="80" value="' + esc(d.title) + '" placeholder="e.g. Exercise 15 times in March" autocomplete="off"></div>' +
      '<div class="field"><label for="gHabit">Applies to</label><select class="input" id="gHabit" name="habitId"><option value="all">All habits</option>' + state.habits.map(function (h) { return '<option value="' + h.id + '"' + (d.habitId === h.id ? ' selected' : '') + '>' + esc(h.name) + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label for="gMonth">Month</label><select class="input" id="gMonth" name="month">' + months.map(function (k) { return '<option value="' + k + '"' + (d.month === k ? ' selected' : '') + '>' + monthLabel(k) + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label for="gMetric">Measure</label><select class="input" id="gMetric" name="metric"><option value="completions"' + (d.metric === 'completions' ? ' selected' : '') + '>Completed check-ins</option><option value="rate"' + (d.metric === 'rate' ? ' selected' : '') + '>Completion rate (%)</option></select></div>' +
      '<div class="field"><label for="gTarget">Target</label><input class="input" id="gTarget" name="target" type="number" min="1" max="99999" value="' + d.target + '"></div>' +
      '</div><p class="error" id="formErr" role="alert" style="margin-top:12px" hidden></p></div><div class="dlg-foot"><button type="button" class="btn" data-action="closeModal">Cancel</button><button class="btn primary" type="submit">' + (g ? 'Save goal' : 'Create goal') + '</button></div></form>';
    openModal(g ? 'Edit goal' : 'New goal', html);
    setTimeout(function () { var f = $('#gTitle'); if (f) f.focus(); }, 30);
  }
  function submitGoal(form) {
    var f = form.elements, id = form.dataset.id, title = f.title.value.trim(), metric = f.metric.value, target = parseInt(f.target.value, 10);
    if (!title) return formError(form, 'Please name your goal.');
    if (!(target >= 1) || (metric === 'rate' && target > 100)) return formError(form, metric === 'rate' ? 'A completion-rate target must be between 1 and 100.' : 'The target must be a whole number of at least 1.');
    var data = { title: title, habitId: f.habitId.value, metric: metric, target: target, month: f.month.value };
    if (id) { Object.assign(state.goals.filter(function (x) { return x.id === id; })[0], data); toast('Goal updated'); }
    else { data.id = S.uid('g'); data.milestones = []; state.goals.push(data); toast('Goal created'); }
    closeModal(); changed();
  }

  /* -------------------------------------------------------------- Reports */
  function sym(st) { return { done: '✓', missed: '✗', partial: '◐', pending: '·', off: '–', future: '' }[st]; }
  function reportHtml() {
    var weekly = ui.repMode === 'weekly', from, to, title, range;
    if (weekly) { from = D.add(D.startOfWeek(today), ui.repWeek * 7); to = D.add(from, 6); title = 'Weekly report'; range = dshort(from) + ' – ' + dshort(to) + ' ' + to.getFullYear(); }
    else { from = new Date(ui.rep.y, ui.rep.m, 1); to = new Date(ui.rep.y, ui.rep.m, D.daysInMonth(ui.rep.y, ui.rep.m)); title = 'Monthly report'; range = MONTHS[ui.rep.m] + ' ' + ui.rep.y; }
    var r = A.report(state, from, to, today), per = weekly ? 'week' : 'month';
    var maxStreak = state.habits.reduce(function (m, h) { return Math.max(m, A.streak(state, h, today)); }, 0);
    var ins = [];
    if (r.total.pct == null) ins.push('No habits were scheduled in this ' + per + '.');
    else {
      ins.push('You completed <b>' + r.total.done + ' of ' + r.total.scheduled + '</b> scheduled check-ins (<b>' + r.total.pct + '%</b>).');
      if (r.delta != null) ins.push(r.delta === 0 ? 'That matches the previous ' + per + '.' : 'That is <b>' + Math.abs(r.delta) + ' points ' + (r.delta > 0 ? 'higher' : 'lower') + '</b> than the previous ' + per + '.');
      if (r.perfect) ins.push(plural(r.perfect, 'day') + ' with every habit completed.');
      if (r.best && r.best.pct > 0) ins.push('Best day: <b>' + dstr(r.best.date) + '</b> (' + r.best.pct + '%).');
      if (r.top) ins.push('Strongest habit: <b>' + esc(r.top.habit.name) + '</b> (' + r.top.pct + '%).');
      if (r.bottom && r.bottom.pct < 100) ins.push('Most room to grow: <b>' + esc(r.bottom.habit.name) + '</b> (' + r.bottom.pct + '%).');
    }
    var bars = '<div class="dbars" role="img" aria-label="Daily completion">' + r.days.map(function (d) { return '<i class="' + (d.pct == null ? 'nil' : '') + '" style="height:' + (d.pct == null ? 2 : Math.max(2, d.pct)) + '%" title="' + dstr(d.date) + ': ' + pctTxt(d.pct) + '"></i>'; }).join('') + '</div>' +
      '<div class="dlabels">' + r.days.map(function (d, i) { return '<span>' + (weekly ? DOW[i] + '<br>' + pctTxt(d.pct) : (d.date.getDate() % 5 === 1 || d.date.getDate() === 1 ? d.date.getDate() : '')) + '</span>'; }).join('') + '</div>';
    var table;
    if (!r.habits.length) table = '<p class="muted">No habit activity in this period.</p>';
    else if (weekly) {
      table = '<div class="tbl-wrap"><table class="rtable"><thead><tr><th>Habit</th>' + DOW.map(function (n) { return '<th class="c">' + n + '</th>'; }).join('') + '<th class="c">Rate</th></tr></thead><tbody>' +
        r.habits.map(function (x) { return '<tr><td>' + esc(x.habit.name) + '</td>' + x.cells.map(function (c) { return '<td class="c"><span class="sym ' + c + '">' + sym(c) + '</span></td>'; }).join('') + '<td class="c"><b>' + pctTxt(x.pct) + '</b></td></tr>'; }).join('') + '</tbody></table>' +
        '<p class="hint" style="margin-top:8px">✓ completed · ✗ missed · ◐ partly done · – not scheduled</p>';
    } else {
      table = '<div class="tbl-wrap"><table class="rtable"><thead><tr><th>Habit</th><th class="c">Check-ins</th><th class="c">Rate</th><th class="c">Streak</th><th class="c">Best streak</th></tr></thead><tbody>' +
        r.habits.map(function (x) { return '<tr><td>' + esc(x.habit.name) + '</td><td class="c">' + x.done + '/' + x.scheduled + '</td><td class="c"><b>' + pctTxt(x.pct) + '</b></td><td class="c">' + plural(x.streak, 'day') + '</td><td class="c">' + plural(x.best, 'day') + '</td></tr>'; }).join('') + '</tbody></table></div>';
    }
    var goals = '';
    if (!weekly) {
      var mk = ui.rep.y + '-' + (ui.rep.m < 9 ? '0' : '') + (ui.rep.m + 1), gl = state.goals.filter(function (g) { return g.month === mk; });
      if (gl.length) goals = '<h3>Goals</h3><div class="tbl-wrap"><table class="rtable"><tbody>' + gl.map(function (g) { var p = A.goalProgress(state, g, today); return '<tr><td>' + esc(g.title) + '</td><td class="c">' + p.value + (g.metric === 'rate' ? '%' : '') + ' / ' + g.target + (g.metric === 'rate' ? '%' : '') + '</td><td class="c"><b>' + p.pct + '%</b></td></tr>'; }).join('') + '</tbody></table>';
    }
    return '<div class="report-wrap"><article class="card report" id="report"><header class="report-head"><div><div class="brand"><span class="brand-mark"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>HabitFlow</div></div><div style="text-align:right"><h2>' + title + '</h2><div class="muted">' + range + (state.settings.name ? ' · ' + esc(state.settings.name) : '') + '</div></div></header>' +
      '<div class="kpis"><div><b>' + pctTxt(r.total.pct) + '</b><span>Completion rate' + (r.delta != null ? ' (' + (r.delta >= 0 ? '+' : '') + r.delta + ' pts)' : '') + '</span></div><div><b>' + r.total.done + '/' + r.total.scheduled + '</b><span>Check-ins completed</span></div><div><b>' + r.perfect + '/' + r.activeDays + '</b><span>Perfect days</span></div><div><b>' + plural(maxStreak, 'day') + '</b><span>Longest current streak</span></div></div>' +
      '<h3>Daily completion</h3>' + bars + '<h3>Habits</h3>' + table + goals + '<h3>Insights</h3><ul class="insights">' + ins.map(function (i) { return '<li>' + i + '</li>'; }).join('') + '</ul>' +
      '<footer class="report-foot"><span>Generated by HabitFlow</span><span>' + dstr(today) + '</span></footer></article></div>';
  }
  VIEWS.reports = function () {
    var weekly = ui.repMode === 'weekly';
    var label = weekly ? (function () { var f = D.add(D.startOfWeek(today), ui.repWeek * 7); return dshort(f) + ' – ' + dshort(D.add(f, 6)); })() : MONTHS[ui.rep.m] + ' ' + ui.rep.y;
    return '<div class="stack"><div class="row wrap between no-print"><div class="seg" role="group" aria-label="Report type"><button data-action="repMode" data-mode="weekly" aria-pressed="' + weekly + '">Weekly</button><button data-action="repMode" data-mode="monthly" aria-pressed="' + !weekly + '">Monthly</button></div>' +
      '<div class="row"><button class="btn icon sm" data-action="repPrev" aria-label="Previous period">' + ic('left') + '</button><b class="small" style="min-width:128px;text-align:center">' + label + '</b><button class="btn icon sm" data-action="repNext" aria-label="Next period">' + ic('right') + '</button><button class="btn sm" data-action="repToday">Current</button></div>' +
      '<button class="btn primary" data-action="printReport">' + ic('printer') + 'Print / save as PDF</button></div>' + reportHtml() + '</div>';
  };

  /* ------------------------------------------------------- Settings & data */
  VIEWS.data = function () {
    var dark = state.settings.theme === 'dark', used = {};
    state.habits.forEach(function (h) { used[h.category] = (used[h.category] || 0) + 1; });
    var storageNote = S.isAvailable() ? 'Your data is saved automatically in this browser on this device.' : 'Local storage is blocked in this browser. Export a backup to keep your data.';
    var logs = Object.keys(state.logs).length;
    return '<div class="stack"><div class="grid g2">' +
      '<section class="card"><div class="card-head"><h2>Profile &amp; appearance</h2></div><div class="stack">' +
      '<div class="field"><label for="setName">Your name</label><input class="input" id="setName" maxlength="30" value="' + esc(state.settings.name) + '" placeholder="Used in your greeting" autocomplete="given-name"></div>' +
      '<div class="field"><span class="label">Theme</span><div class="seg" role="group" aria-label="Theme" style="align-self:flex-start"><button data-action="setTheme" data-theme-val="light" aria-pressed="' + !dark + '">' + ic('sun') + 'Light</button><button data-action="setTheme" data-theme-val="dark" aria-pressed="' + dark + '">' + ic('moon') + 'Dark</button></div></div></div></section>' +
      '<section class="card"><div class="card-head"><h2>Categories</h2></div><div>' + state.categories.map(function (c) {
        return '<div class="cat-row"><input class="input" type="color" value="' + c.color + '" data-cat-color="' + esc(c.id) + '" aria-label="Colour for ' + esc(c.name) + '"><input class="input" value="' + esc(c.name) + '" maxlength="30" data-cat-name="' + esc(c.id) + '" aria-label="Category name"><button class="btn icon sm ghost warn-text" data-action="delCat" data-id="' + esc(c.id) + '" aria-label="Delete category ' + esc(c.name) + '" title="' + (used[c.id] ? used[c.id] + ' habit(s) use this category' : 'Delete category') + '">' + ic('trash') + '</button></div>';
      }).join('') + '</div><form class="inline-form" data-form="category" style="margin-top:10px" novalidate><input class="input" type="color" name="color" value="#0ea5e9" style="width:52px;padding:3px;flex:none" aria-label="New category colour"><input class="input" name="name" maxlength="30" placeholder="New category name" aria-label="New category name"><button class="btn sm" type="submit">' + ic('plus') + 'Add</button></form></section></div>' +
      '<section class="card"><div class="card-head"><div><h2>Your data</h2><div class="sub">' + storageNote + ' ' + plural(state.habits.length, 'habit') + ', ' + plural(logs, 'day') + ' of history.</div></div></div><div class="data-actions">' +
      '<div class="card"><h3>Export backup</h3><p>Download all habits, history and goals as a JSON file you can keep or move to another device.</p><button class="btn primary" data-action="export">' + ic('download') + 'Export JSON</button></div>' +
      '<div class="card"><h3>Import backup</h3><p>Restore from a HabitFlow JSON file. This replaces your current data after you confirm.</p><button class="btn" data-action="import">' + ic('upload') + 'Import JSON</button></div>' +
      '<div class="card"><h3>Reset to sample data</h3><p>Replace everything with the built-in demo habits and 90 days of example history.</p><button class="btn" data-action="resetSample">' + ic('reset') + 'Reset to sample data</button></div></div></section>' +
      '<section class="card danger-zone"><div class="card-head"><div><h2>Start fresh</h2><div class="sub">Remove all habits, history and goals and begin with a clean slate. Export a backup first if you might want it back.</div></div><button class="btn danger" data-action="resetEmpty">' + ic('trash') + 'Erase all data</button></div></section></div>';
  };

  /* ================================================================ Events */
  document.addEventListener('click', function (e) {
    if (e.target === modal && !ui.locked) { closeModal(); return; }
    if (e.target.closest('.nav a')) closeMenu();
    var t = e.target.closest('[data-action]'); if (!t || t.disabled) return;
    var a = t.dataset.action, id = t.dataset.id, key = t.dataset.key;
    switch (a) {
      case 'toggle': ui.lastFid = t.dataset.fid; toggleHabit(id, key); break;
      case 'step': ui.lastFid = null; stepHabit(id, key, +t.dataset.dir); break;
      case 'newHabit': openHabitForm(); break;
      case 'editHabit': openHabitForm(id); break;
      case 'deleteHabit': deleteHabit(id); break;
      case 'weekPrev': ui.weekOffset--; render(); break; case 'weekNext': ui.weekOffset++; render(); break; case 'weekToday': ui.weekOffset = 0; render(); break;
      case 'calPrev': shift(ui.cal, -1); render(); break; case 'calNext': shift(ui.cal, 1); render(); break;
      case 'calToday': ui.cal = { y: today.getFullYear(), m: today.getMonth() }; render(); break;
      case 'calDay': openDay(key); break;
      case 'anPrev': shift(ui.an, -1); ui.animate = true; render(); break; case 'anNext': shift(ui.an, 1); ui.animate = true; render(); break;
      case 'repMode': ui.repMode = t.dataset.mode; render(); break;
      case 'repPrev': if (ui.repMode === 'weekly') ui.repWeek--; else shift(ui.rep, -1); render(); break;
      case 'repNext': if (ui.repMode === 'weekly') ui.repWeek++; else shift(ui.rep, 1); render(); break;
      case 'repToday': ui.repWeek = 0; ui.rep = { y: today.getFullYear(), m: today.getMonth() }; render(); break;
      case 'printReport': window.print(); break;
      case 'newGoal': openGoalForm(); break;
      case 'editGoal': openGoalForm(id); break;
      case 'deleteGoal': ask({ title: 'Delete this goal?', message: 'The goal and its milestones will be removed. Your habit history is not affected.', yes: 'Delete goal', danger: true }).then(function (ok) { if (ok) { state.goals = state.goals.filter(function (g) { return g.id !== id; }); toast('Goal deleted'); changed(); } }); break;
      case 'delMs': state.goals.forEach(function (g) { if (g.id === t.dataset.goal) g.milestones = g.milestones.filter(function (m) { return m.id !== id; }); }); changed(); break;
      case 'theme': setTheme(state.settings.theme === 'dark' ? 'light' : 'dark'); break;
      case 'setTheme': setTheme(t.dataset.themeVal); break;
      case 'newQuote': ui.quote++; render(); break;
      case 'export': exportData(); break;
      case 'import': $('#importFile').click(); break;
      case 'resetSample': resetData('sample'); break;
      case 'resetEmpty': resetData('empty'); break;
      case 'delCat': deleteCategory(id); break;
      case 'closeModal': closeModal(); break;
      case 'openMenu': document.body.classList.add('menu-open'); break;
      case 'closeMenu': closeMenu(); break;
      case 'confirmYes': answer(true); break; case 'confirmNo': answer(false); break;
    }
  });
  function closeMenu() { document.body.classList.remove('menu-open'); }
  function shift(o, n) { var d = new Date(o.y, o.m + n, 1); o.y = d.getFullYear(); o.m = d.getMonth(); }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });

  document.addEventListener('submit', function (e) {
    var f = e.target.closest('form[data-form]'); if (!f) return; e.preventDefault();
    switch (f.dataset.form) {
      case 'habit': submitHabit(f); break;
      case 'goal': submitGoal(f); break;
      case 'welcome': finishWelcome(f, e.submitter); break;
      case 'milestone': {
        var title = f.elements.title.value.trim(), val = parseInt(f.elements.value.value, 10), g = state.goals.filter(function (x) { return x.id === f.dataset.goal; })[0];
        if (!title || !(val >= 1)) { toast('Enter a milestone name and a value of at least 1.', 'error'); break; }
        g.milestones.push({ id: S.uid('m'), title: title, value: val }); toast('Milestone added'); changed(); break;
      }
      case 'category': {
        var n = f.elements.name.value.trim();
        if (!n) { toast('Enter a category name.', 'error'); break; }
        if (state.categories.some(function (c) { return c.name.toLowerCase() === n.toLowerCase(); })) { toast('That category already exists.', 'error'); break; }
        var cid = S.slug(n), base = cid, i = 2; while (state.categories.some(function (c) { return c.id === cid; })) cid = base + '-' + i++;
        state.categories.push({ id: cid, name: n, color: f.elements.color.value }); toast('Category added'); changed(); break;
      }
    }
  });

  document.addEventListener('input', function (e) {
    var t = e.target;
    if (t.id === 'habitSearch') { ui.q = t.value; $('#habitList').innerHTML = habitListHtml(); }
    else if (t.name === 'color' && t.closest('[data-form="habit"]')) { t.closest('form').style.setProperty('--hc', t.value); syncSwatch(t.closest('form')); }
  });
  function syncSwatch(form) {
    var v = form.elements.color.value.toLowerCase();
    Array.prototype.forEach.call(form.querySelectorAll('input[name="swatch"]'), function (r) { r.checked = r.value === v; });
  }
  document.addEventListener('change', function (e) {
    var t = e.target;
    if (t.id === 'catFilter') { ui.cat = t.value; render(); }
    else if (t.id === 'fCat') { $('#newCatRow').hidden = t.value !== '__new__'; if (t.value === '__new__') $('#fNewCat').focus(); }
    else if (t.id === 'fFreq') { $('#dayRow').hidden = t.value !== 'custom'; }
    else if (t.name === 'swatch') { var fm = t.closest('form'); fm.elements.color.value = t.value; fm.style.setProperty('--hc', t.value); }
    else if (t.id === 'setName') { state.settings.name = t.value.trim().slice(0, 30); persist(); toast('Name saved'); }
    else if (t.dataset.catColor) { category(t.dataset.catColor).color = t.value; persist(); render(); }
    else if (t.dataset.catName) {
      var c = category(t.dataset.catName), n = t.value.trim();
      if (!n || state.categories.some(function (x) { return x !== c && x.name.toLowerCase() === n.toLowerCase(); })) { toast(!n ? 'A category needs a name.' : 'That category name is already used.', 'error'); t.value = c.name; return; }
      c.name = n; persist(); toast('Category renamed');
    }
    else if (t.id === 'importFile') importFile(t);
  });

  function setTheme(v) { state.settings.theme = v === 'dark' ? 'dark' : 'light'; document.documentElement.setAttribute('data-theme', state.settings.theme); persist(); ui.animate = false; render(); }
  function deleteCategory(id) {
    var c = category(id), n = state.habits.filter(function (h) { return h.category === id; }).length;
    if (state.categories.length <= 1) return toast('Keep at least one category.', 'error');
    if (n) return toast('“' + c.name + '” is used by ' + plural(n, 'habit') + '. Move or delete them first.', 'error');
    ask({ title: 'Delete category “' + c.name + '”?', message: 'No habits use it, so nothing else changes.', yes: 'Delete category', danger: true }).then(function (ok) { if (ok) { state.categories = state.categories.filter(function (x) { return x.id !== id; }); toast('Category deleted'); changed(); } });
  }

  /* ---------------------------------------------------- Export / import / reset */
  function exportData() {
    var blob = new Blob([S.exportJSON(state)], { type: 'application/json' }), a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'habitflow-backup-' + D.key(today) + '.json';
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 1500);
    toast('Backup downloaded');
  }
  function importFile(input) {
    var file = input.files && input.files[0]; input.value = ''; if (!file) return;
    if (file.size > 10 * 1024 * 1024) return toast('That file is too large to be a HabitFlow backup.', 'error');
    var rd = new FileReader();
    rd.onerror = function () { toast('The file could not be read.', 'error'); };
    rd.onload = function () {
      var next;
      try { next = S.validate(JSON.parse(rd.result)); } catch (err) { toast(err instanceof SyntaxError ? 'That file isn’t valid JSON.' : err.message, 'error'); return; }
      ask({ title: 'Import this backup?', message: 'The file contains ' + plural(next.habits.length, 'habit') + ', ' + plural(Object.keys(next.logs).length, 'day') + ' of history and ' + plural(next.goals.length, 'goal') + '. Importing replaces all of your current data.', yes: 'Replace my data' }).then(function (ok) {
        if (!ok) return;
        next.settings.theme = state.settings.theme; state = next; syncAchievements(true); persist(); toast('Backup imported'); render({ enter: true });
      });
    };
    rd.readAsText(file);
  }
  function resetData(mode) {
    var sample = mode === 'sample';
    ask({ title: sample ? 'Reset to sample data?' : 'Erase all data?', message: sample ? 'This replaces all of your habits, history and goals with the built-in demo data. This can’t be undone. Export a backup first if you want to keep your data.' : 'This permanently deletes all habits, history and goals. This can’t be undone. Export a backup first if you might want it back.', yes: sample ? 'Reset to sample data' : 'Erase everything', danger: true }).then(function (ok) {
      if (!ok) return;
      var nm = state.settings.name, th = state.settings.theme;
      state = sample ? S.sampleState(nm || 'Alex', th) : S.emptyState(nm, th);
      state.achieved = {}; syncAchievements(true); persist();
      ui.weekOffset = 0; ui.repWeek = 0; ui.q = ''; ui.cat = 'all';
      toast(sample ? 'Sample data loaded' : 'All data erased'); render({ enter: true });
    });
  }

  /* ---------------------------------------------------------------- Welcome */
  function showWelcome() {
    ui.locked = true;
    openModal('Welcome to HabitFlow', '<form data-form="welcome" novalidate><div class="dlg-body"><p class="muted" style="margin-bottom:16px">Build better habits. Track your progress. Transform your life. Everything stays on your device, with no account needed.</p>' +
      '<div class="field"><label for="wName">What should we call you?</label><input class="input" id="wName" name="name" maxlength="30" placeholder="Your first name" autocomplete="given-name"></div></div>' +
      '<div class="dlg-foot"><button class="btn" type="submit" name="mode" value="empty">Start with a clean slate</button><button class="btn primary" type="submit" name="mode" value="sample">Explore with sample data</button></div></form>');
    setTimeout(function () { var f = $('#wName'); if (f) f.focus(); }, 30);
  }
  function finishWelcome(form, submitter) {
    var nm = form.elements.name.value.trim().slice(0, 30), th = state.settings.theme, sample = !submitter || submitter.value === 'sample';
    state = sample ? S.sampleState(nm || 'Alex', th) : S.emptyState(nm, th);
    firstRun = false; syncAchievements(true); persist(); closeModal(); render({ enter: true });
    if (!sample) toast('All set. Create your first habit to begin.');
  }

  /* ------------------------------------------------------------------ Boot */
  window.addEventListener('hashchange', function () { ui.animate = true; closeMenu(); render({ enter: true }); window.scrollTo(0, 0); view.focus({ preventScroll: true }); });
  if (!location.hash) history.replaceState(null, '', '#/dashboard');
  render({ enter: true });
  if (firstRun) showWelcome(); else persist();
  setInterval(function () { if (D.key(D.today()) !== D.key(today) && !modal.open) render(); }, 60000);   // roll over at midnight
})();
