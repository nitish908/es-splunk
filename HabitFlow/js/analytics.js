/* HabitFlow — analytics.js
   Pure calculation helpers: schedules, streaks, completion rates, scores, badges, goals, reports. */
(function (global) {
  'use strict';
  var HF = global.HF, D = HF.Dates;
  var A = HF.Analytics = {};

  /* ----------------------------------------------------------- Single day */
  A.isScheduled = function (h, date) {
    return D.key(date) >= h.startDate && h.days.indexOf(D.dow(date)) >= 0;
  };
  A.count = function (s, h, key) { var l = s.logs[key]; return (l && l[h.id]) || 0; };
  A.isDone = function (s, h, key) { return A.count(s, h, key) >= h.target; };

  /* 'off' (not scheduled) | 'future' | 'done' | 'partial' | 'pending' (today, not done) | 'missed' */
  A.status = function (s, h, date, today) {
    if (!A.isScheduled(h, date)) return 'off';
    if (date > today) return 'future';
    var c = A.count(s, h, D.key(date));
    if (c >= h.target) return 'done';
    if (D.key(date) === D.key(today)) return c > 0 ? 'partial' : 'pending';
    return c > 0 ? 'partial' : 'missed';
  };

  A.dayStats = function (s, date, today) {
    var sc = 0, dn = 0, pa = 0, future = date > today;
    s.habits.forEach(function (h) {
      var st = A.status(s, h, date, today);
      if (st === 'off') return;
      sc++;
      if (st === 'done') dn++; else if (st === 'partial') pa++;
    });
    return { date: date, key: D.key(date), scheduled: sc, done: dn, partial: pa, future: future,
      pct: sc && !future ? Math.round(dn / sc * 100) : null };
  };

  /* ---------------------------------------------------------------- Ranges
     opts.habit: restrict to one habit · opts.skipPendingToday: ignore today's unfinished check-ins */
  A.rangeStats = function (s, from, to, today, opts) {
    opts = opts || {};
    var end = to > today ? today : to, sc = 0, dn = 0;
    var habits = opts.habit ? [opts.habit] : s.habits;
    for (var d = from; d <= end; d = D.add(d, 1)) {
      habits.forEach(function (h) {
        var st = A.status(s, h, d, today);
        if (st === 'off' || st === 'future') return;
        if (opts.skipPendingToday && (st === 'pending' || (st === 'partial' && D.key(d) === D.key(today)))) return;
        sc++; if (st === 'done') dn++;
      });
    }
    return { scheduled: sc, done: dn, pct: sc ? Math.round(dn / sc * 100) : null };
  };

  A.habitRate = function (s, h, today, days) {
    var from = D.add(today, -(days - 1)), st = D.parse(h.startDate);
    if (st > from) from = st;
    return A.rangeStats(s, from, today, today, { habit: h, skipPendingToday: true });
  };

  A.overall = function (s, today) {
    if (!s.habits.length) return { scheduled: 0, done: 0, pct: null };
    var first = s.habits.reduce(function (m, h) { return h.startDate < m ? h.startDate : m; }, D.key(today));
    return A.rangeStats(s, D.parse(first), today, today, { skipPendingToday: true });
  };

  /* --------------------------------------------------------------- Streaks */
  A.streak = function (s, h, today) {
    var n = 0;
    for (var i = 0; i < 4000; i++) {
      var date = D.add(today, -i);
      if (D.key(date) < h.startDate) break;
      var st = A.status(s, h, date, today);
      if (st === 'off') continue;
      if (st === 'done') n++;
      else if (i === 0) continue;          // today still in progress: doesn't break the streak
      else break;
    }
    return n;
  };
  A.bestStreak = function (s, h, today) {
    var best = 0, run = 0, from = D.parse(h.startDate);
    for (var d = from; d <= today; d = D.add(d, 1)) {
      var st = A.status(s, h, d, today);
      if (st === 'off') continue;
      if (st === 'done') { run++; if (run > best) best = run; }
      else if (D.key(d) === D.key(today)) continue;
      else run = 0;
    }
    return best;
  };

  /* ----------------------------------------------------------- Week / month */
  A.weekDays = function (s, weekStart, today) {
    var out = []; for (var i = 0; i < 7; i++) out.push(A.dayStats(s, D.add(weekStart, i), today)); return out;
  };
  A.monthDays = function (s, y, m, today) {
    var out = [], n = D.daysInMonth(y, m);
    for (var i = 1; i <= n; i++) out.push(A.dayStats(s, new Date(y, m, i), today));
    return out;
  };
  A.monthSummary = function (s, y, m, today) {
    var days = A.monthDays(s, y, m, today), r = { perfect: 0, good: 0, missed: 0, active: 0, days: days };
    days.forEach(function (d) {
      if (d.future || !d.scheduled) return;
      r.active++;
      if (d.done === d.scheduled) r.perfect++; else if (d.done === 0) r.missed++; else r.good++;
    });
    r.stats = A.rangeStats(s, new Date(y, m, 1), new Date(y, m, D.daysInMonth(y, m)), today);
    return r;
  };

  /* ------------------------------------------------------------ Rankings */
  A.rank = function (s, today, days) {
    return s.habits.map(function (h) { var r = A.habitRate(s, h, today, days); return { habit: h, pct: r.pct, scheduled: r.scheduled, done: r.done }; })
      .filter(function (x) { return x.scheduled > 0; })
      .sort(function (a, b) { return b.pct - a.pct || b.done - a.done; });
  };

  /* ----------------------------------------------------- Productivity score */
  A.score = function (s, today) {
    var t = A.dayStats(s, today, today);
    var wk = A.rangeStats(s, D.add(today, -6), today, today, { skipPendingToday: true }).pct;
    var mo = A.rangeStats(s, D.add(today, -29), today, today, { skipPendingToday: true }).pct;
    var todayPct = t.scheduled ? t.done / t.scheduled * 100 : (wk == null ? 0 : wk);
    var week = wk == null ? todayPct : wk, month = mo == null ? week : mo;
    var score = Math.round(todayPct * 0.5 + week * 0.3 + month * 0.2);
    var label = score >= 85 ? 'Excellent' : score >= 70 ? 'Strong' : score >= 50 ? 'Building momentum' : score > 0 ? 'Getting started' : 'Ready when you are';
    return { score: score, today: Math.round(todayPct), week: Math.round(week), month: Math.round(month), label: label };
  };

  /* ---------------------------------------------------------------- Badges */
  A.BADGES = [
    { days: 3, name: 'Spark', icon: 'zap' }, { days: 7, name: 'Week Warrior', icon: 'flame' },
    { days: 14, name: 'Two-Week Titan', icon: 'award' }, { days: 30, name: 'Monthly Master', icon: 'trophy' },
    { days: 60, name: 'Iron Will', icon: 'target' }, { days: 100, name: 'Centurion', icon: 'star' }
  ];
  A.bestOverallStreak = function (s, today) {
    return s.habits.reduce(function (m, h) { return Math.max(m, A.bestStreak(s, h, today)); }, 0);
  };
  A.badgesFor = function (best) {
    return A.BADGES.map(function (b) { return { days: b.days, name: b.name, icon: b.icon, earned: best >= b.days }; });
  };
  A.topBadge = function (best) {
    var t = null; A.BADGES.forEach(function (b) { if (best >= b.days) t = b; }); return t;
  };

  /* ----------------------------------------------------------------- Goals */
  A.goalProgress = function (s, g, today) {
    var p = g.month.split('-'), y = +p[0], m = +p[1] - 1;
    var from = new Date(y, m, 1), to = new Date(y, m, D.daysInMonth(y, m));
    var habit = null;
    if (g.habitId !== 'all') habit = s.habits.filter(function (h) { return h.id === g.habitId; })[0] || null;
    var st = A.rangeStats(s, from, to, today, { habit: habit });
    var value = g.metric === 'rate' ? (st.pct || 0) : st.done;
    var pct = Math.min(100, Math.round(value / g.target * 100));
    var curMonth = D.monthKey(today);
    var status = pct >= 100 ? 'complete' : g.month < curMonth ? 'ended' : g.month > curMonth ? 'upcoming' : 'active';
    return {
      value: value, target: g.target, pct: pct, status: status, message: A.goalMessage(pct, status),
      milestones: g.milestones.slice().sort(function (a, b) { return a.value - b.value; })
        .map(function (m2) { return { id: m2.id, title: m2.title, value: m2.value, done: value >= m2.value }; })
    };
  };
  A.goalMessage = function (pct, status) {
    if (pct >= 100) return 'Goal achieved. Outstanding work!';
    if (status === 'ended') return 'This month has ended. Carry the lessons forward.';
    if (status === 'upcoming') return 'Coming up. Get ready.';
    if (pct >= 75) return 'Almost there. Finish strong.';
    if (pct >= 50) return 'Past the halfway mark. Keep going.';
    if (pct >= 25) return 'Great start. The momentum is building.';
    return 'Every journey starts with one check-in.';
  };

  /* --------------------------------------------------------------- Reports */
  A.report = function (s, from, to, today) {
    var len = D.diff(from, to) + 1, prevTo = D.add(from, -1), prevFrom = D.add(prevTo, -(len - 1));
    var days = [], d;
    for (d = from; d <= to; d = D.add(d, 1)) days.push(A.dayStats(s, d, today));
    var total = A.rangeStats(s, from, to, today), prev = A.rangeStats(s, prevFrom, prevTo, today);
    var elapsed = days.filter(function (x) { return !x.future && x.scheduled; });
    var perfect = elapsed.filter(function (x) { return x.done === x.scheduled; }).length;
    var best = null, worst = null;
    elapsed.forEach(function (x) {
      if (!best || x.pct > best.pct) best = x;
      if (!worst || x.pct < worst.pct) worst = x;
    });
    var habits = s.habits.map(function (h) {
      var r = A.rangeStats(s, from, to, today, { habit: h });
      var cells = days.map(function (x) { return A.status(s, h, x.date, today); });
      return { habit: h, scheduled: r.scheduled, done: r.done, pct: r.pct, cells: cells, streak: A.streak(s, h, today), best: A.bestStreak(s, h, today) };
    }).filter(function (x) { return x.scheduled > 0; });
    var ranked = habits.slice().sort(function (a, b) { return b.pct - a.pct; });
    return { from: from, to: to, days: days, total: total, prev: prev, perfect: perfect, activeDays: elapsed.length,
      best: best, worst: worst, habits: habits, top: ranked[0] || null, bottom: ranked.length > 1 ? ranked[ranked.length - 1] : null,
      delta: total.pct != null && prev.pct != null ? total.pct - prev.pct : null };
  };
})(window);
