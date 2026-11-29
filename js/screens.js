// Screens: home, workout, progress, settings, about.
const Screens = (() => {
  const { el } = UI;
  const DOMAIN_NAMES = { focus: 'Focus', speed: 'Processing speed', memory: 'Memory', reading: 'Reading', tables: 'Times tables' };
  const DOMAINS = ['focus', 'speed', 'memory', 'reading'];
  // Areas that go into the daily workout (reading is optional, see Settings).
  const workoutDomains = () => DOMAINS.filter((d) => d !== 'reading' || Store.settings.reading !== false);
  const app = () => document.getElementById('app');
  const byId = (id) => Exercises.find((e) => e.id === id);
  const DAY = 86400000;

  // ---------- stats helpers ----------
  function lastPlayed(id) { const h = Store.ex(id).history; return h.length ? h[h.length - 1].t : 0; }
  function allRecords() { return Exercises.flatMap((e) => Store.ex(e.id).history.map((r) => ({ ...r, id: e.id }))); }
  function weekStart(t) { const d = new Date(t); d.setHours(0, 0, 0, 0); const wd = (d.getDay() + 6) % 7; return d.getTime() - wd * DAY; }
  function streak() {
    const days = Store.data.days;
    let t = Date.now(), n = 0;
    if (!(days[Store.dayKey(t)] && days[Store.dayKey(t)].seconds > 0)) t -= DAY;   // today not done yet: count from yesterday
    while (days[Store.dayKey(t)] && days[Store.dayKey(t)].seconds > 0) { n++; t -= DAY; }
    return n;
  }
  function factsKnownAt(t) {
    const h = Store.ex('tables').history.filter((r) => r.t < t);
    return h.length ? h[h.length - 1].newLevel : 0;
  }
  function summary(from, to) {
    let seconds = 0, daysTrained = 0;
    for (let t = from; t < to; t += DAY) { const d = Store.data.days[Store.dayKey(t + DAY / 2)]; if (d && d.seconds > 0) { seconds += d.seconds; daysTrained++; } }
    const recs = allRecords().filter((r) => r.t >= from && r.t < to);
    const brain = recs.filter((r) => r.id !== 'tables');
    const acc = recs.length ? UI.mean(recs.map((r) => r.acc)) : null;
    const levelsUp = brain.reduce((s, r) => s + Math.max(0, r.newLevel - r.level), 0);
    const levelsDown = brain.reduce((s, r) => s + Math.max(0, r.level - r.newLevel), 0);
    const domainAcc = {};
    for (const d of [...DOMAINS, 'tables']) { const rs = recs.filter((r) => byId(r.id).domain === d); domainAcc[d] = rs.length ? UI.mean(rs.map((r) => r.acc)) : null; }
    return { seconds, daysTrained, plays: recs.length, acc, levelsUp, levelsDown, domainAcc, factsKnown: factsKnownAt(to), factsGained: factsKnownAt(to) - factsKnownAt(from) };
  }
  // A 0-100 index per area: average of how far along each of its games is.
  function domainIndex(domain) {
    const exs = Exercises.filter((e) => e.domain === domain);
    return Math.round(UI.mean(exs.map((e) => ((Store.ex(e.id).level - 1) / (e.maxLevel - 1)) * 100)));
  }
  const pct = (a) => (a == null ? '—' : `${Math.round(a * 100)}%`);
  const ago = (t) => { if (!t) return 'not played yet'; const d = Math.floor((Date.now() - t) / DAY); return d <= 0 ? 'played today' : d === 1 ? 'yesterday' : `${d} days ago`; };

  // ---------- home ----------
  function home() {
    Charts.hideTip();
    const today = Store.data.days[Store.dayKey()] || { seconds: 0 };
    const goal = Store.settings.dailyGoalMinutes;
    const doneMin = Math.round(today.seconds / 60);
    const plan = workoutPlan();
    const weekly = summary(weekStart(Date.now()), Date.now() + 1);
    app().replaceChildren(
      el('section', { class: 'hero card' },
        el('div', { class: 'hero-stats' },
          UI.stat(`${doneMin}/${goal}`, 'minutes today'),
          UI.stat(`${streak()}🔥`, 'day streak'),
          UI.stat(`${byId('tables').known()}/55`, 'facts known')),
        el('div', { class: 'goal-bar' }, el('div', { class: 'goal-fill', style: { width: `${Math.min(100, (doneMin / goal) * 100)}%` } })),
        el('h2', {}, today.seconds > 0 ? 'Nice — keep it going' : "Today's workout"),
        el('ol', { class: 'plan' }, plan.map((d) => el('li', {}, el('span', { class: `dot d-${d.domain}` }), d.name, el('span', { class: 'muted' }, ` · L${Store.ex(d.id).level}`)))),
        el('button', { class: 'btn primary big', onclick: () => workout(plan) }, today.seconds > 0 ? 'Another workout' : 'Start workout')),
      ...[...DOMAINS, 'tables'].map((dom) => el('section', { class: 'card' },
        el('h2', {}, el('span', { class: `dot d-${dom}` }), DOMAIN_NAMES[dom], dom !== 'tables' ? el('span', { class: 'muted small' }, ` · ${domainIndex(dom)}/100`) : null),
        el('div', { class: 'ex-list' }, Exercises.filter((e) => e.domain === dom).map((e) => el('button', { class: 'ex-card', onclick: () => UI.runExercise(e) },
          el('div', { class: 'ex-name' }, e.name),
          el('div', { class: 'ex-meta' }, e.id === 'tables' ? e.describe() : `Level ${Store.ex(e.id).level} · ${ago(lastPlayed(e.id))}`),
          el('div', { class: 'ex-blurb' }, e.blurb)))))),
      el('section', { class: 'card' },
        el('h2', {}, 'This week so far'),
        el('p', {}, `${UI.fmtMin(weekly.seconds)} on ${weekly.daysTrained} day${weekly.daysTrained === 1 ? '' : 's'}, ${weekly.plays} games, average accuracy ${pct(weekly.acc)}, ${weekly.levelsUp} level${weekly.levelsUp === 1 ? '' : 's'} gained.`),
        el('button', { class: 'btn', onclick: progress }, 'See full progress')),
      el('section', { class: 'card' }, el('button', { class: 'linkish', onclick: about }, 'How this works (and what the science says)')));
  }

  // ---------- workout ----------
  function workoutPlan() {
    const perDomain = Store.settings.workoutSize === 'long' ? 2 : 1;
    const out = [];
    for (const d of workoutDomains()) {
      const exs = Exercises.filter((e) => e.domain === d).sort((a, b) => lastPlayed(a.id) - lastPlayed(b.id));
      out.push(...exs.slice(0, perDomain));
    }
    out.push(byId('tables'));
    return out;
  }

  function workout(plan) {
    const session = { id: Date.now(), start: Date.now(), end: null, kind: 'workout', items: [] };
    let i = 0;
    const finish = () => {
      session.end = Date.now();
      if (session.items.length) { Store.data.sessions.push(session); Store.save(); }
      workoutSummary(session, plan);
    };
    const next = () => {
      if (i >= plan.length) return finish();
      const def = plan[i++];
      UI.runExercise(def, {
        session,
        stepLabel: `Workout · ${i} of ${plan.length}`,
        nextLabel: i >= plan.length ? 'Finish' : 'Next game',
        onFinish: next,
        onSkip: next,
        onQuit: finish,
      });
    };
    next();
  }

  function workoutSummary(session) {
    const mins = Math.round(session.items.reduce((s, r) => s + (r.seconds || 0), 0) / 60);
    app().replaceChildren(el('section', { class: 'card result' },
      el('h1', {}, session.items.length ? 'Workout done 🎉' : 'Workout ended'),
      el('p', { class: 'lead' }, `${session.items.length} game${session.items.length === 1 ? '' : 's'}, about ${mins} min of play. Streak: ${streak()} day${streak() === 1 ? '' : 's'}.`),
      el('table', { class: 'tbl' },
        el('thead', {}, el('tr', {}, el('th', {}, 'Game'), el('th', {}, 'Accuracy'), el('th', {}, 'Result'), el('th', {}, 'Level'))),
        el('tbody', {}, session.items.map((r) => {
          const d = byId(r.id);
          const lv = d.id === 'tables' ? `${r.newLevel}/55 known` : r.newLevel > r.level ? `${r.level} → ${r.newLevel} ⬆` : r.newLevel < r.level ? `${r.level} → ${r.newLevel} ⬇` : `${r.newLevel}`;
          return el('tr', {}, el('td', {}, d.name), el('td', {}, pct(r.acc)), el('td', {}, r.verdict), el('td', {}, lv));
        }))),
      el('div', { class: 'row' }, el('button', { class: 'btn primary big', onclick: home }, 'Home'), el('button', { class: 'btn', onclick: progress }, 'Progress'))));
  }

  // ---------- progress ----------
  function progress() {
    Charts.hideTip();
    const now = Date.now();
    const goal = Store.settings.dailyGoalMinutes;
    const ws = weekStart(now);
    const thisW = summary(ws, now + 1), lastW = summary(ws - 7 * DAY, ws);
    const days = [];
    for (let k = 13; k >= 0; k--) {
      const t = now - k * DAY, key = Store.dayKey(t), d = Store.data.days[key];
      const m = d ? Math.round(d.seconds / 6) / 10 : 0;
      days.push({ label: new Date(t).toLocaleDateString(undefined, { weekday: 'narrow' }), value: m, tip: `${new Date(t).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}: ${m} min${d ? `, ${d.exercises} games` : ''}` });
    }
    const row = (label, a, b, fmt = (x) => x) => el('tr', {}, el('td', {}, label), el('td', {}, fmt(a)), el('td', {}, fmt(b)));
    const weeks = [];
    for (let k = 0; k < 8; k++) { const f = ws - k * 7 * DAY; const s = summary(f, k === 0 ? now + 1 : f + 7 * DAY); if (s.plays || k === 0) weeks.push({ f, s }); }

    app().replaceChildren(
      el('section', { class: 'card' },
        el('h1', {}, 'Progress'),
        el('div', { class: 'hero-stats' },
          UI.stat(`${streak()}🔥`, 'day streak'),
          UI.stat(UI.fmtMin(thisW.seconds), 'this week'),
          UI.stat(`${thisW.daysTrained}/7`, 'days this week'),
          UI.stat(`${byId('tables').known()}/55`, 'facts known')),
        el('h3', {}, 'Minutes trained per day (last 14 days)'),
        Charts.bars(days, { goal, unit: ' min', label: 'Minutes trained per day' })),
      el('section', { class: 'card' },
        el('h2', {}, 'Weekly summary'),
        el('table', { class: 'tbl' },
          el('thead', {}, el('tr', {}, el('th', {}, ''), el('th', {}, 'This week'), el('th', {}, 'Last week'))),
          el('tbody', {},
            row('Time trained', thisW.seconds, lastW.seconds, UI.fmtMin),
            row('Days trained', thisW.daysTrained, lastW.daysTrained),
            row('Games played', thisW.plays, lastW.plays),
            row('Average accuracy', thisW.acc, lastW.acc, pct),
            row('Focus accuracy', thisW.domainAcc.focus, lastW.domainAcc.focus, pct),
            row('Speed accuracy', thisW.domainAcc.speed, lastW.domainAcc.speed, pct),
            row('Memory accuracy', thisW.domainAcc.memory, lastW.domainAcc.memory, pct),
            row('Reading comprehension', thisW.domainAcc.reading, lastW.domainAcc.reading, pct),
            row('Levels gained', thisW.levelsUp, lastW.levelsUp),
            row('Levels eased off', thisW.levelsDown, lastW.levelsDown),
            row('Times-table facts learned', thisW.factsGained, lastW.factsGained))),
        el('p', { class: 'muted' }, weekText(thisW, lastW))),
      el('section', { class: 'card' },
        el('h2', {}, 'Area scores'),
        el('p', { class: 'muted' }, 'How far along each area is (0 = everything at level 1, 100 = everything maxed).'),
        el('div', { class: 'domain-bars' }, DOMAINS.map((d) => el('div', { class: 'dbar' },
          el('span', { class: 'dbar-label' }, DOMAIN_NAMES[d]),
          el('span', { class: 'dbar-track' }, el('span', { class: `dbar-fill d-${d}`, style: { width: `${Math.max(1, domainIndex(d))}%` } })),
          el('span', { class: 'dbar-val' }, domainIndex(d)))))),
      ...Exercises.filter((e) => e.id !== 'tables').map((e) => {
        const s = Store.ex(e.id), h = s.history;
        return el('section', { class: 'card' },
          el('h3', {}, el('span', { class: `dot d-${e.domain}` }), e.name, el('span', { class: 'muted small' }, ` · level ${s.level} (best ${s.best}) of ${e.maxLevel}`)),
          h.length
            ? [Charts.line(h.slice(-40).map((r) => ({ y: r.newLevel, tip: `${new Date(r.t).toLocaleDateString()}<br>Level ${r.level}${r.newLevel !== r.level ? ` → ${r.newLevel}` : ''}<br>Accuracy ${pct(r.acc)}${r.scoreLabel ? `<br>${r.scoreLabel}` : ''}` })), { min: 1, max: Math.max(5, s.best + 1), label: `${e.name} level over time` }),
              el('p', { class: 'muted small' }, `Level after each of your last ${Math.min(40, h.length)} sessions. Last 5 accuracy: ${h.slice(-5).map((r) => pct(r.acc)).join(', ')}.`)]
            : el('p', { class: 'muted' }, 'Not played yet.'));
      }),
      el('section', { class: 'card' },
        el('h2', {}, el('span', { class: 'dot d-tables' }), 'Times tables'),
        el('p', {}, byId('tables').describe()),
        byId('tables').masteryGrid(),
        tablesChart()),
      el('section', { class: 'card' },
        el('h2', {}, 'Past weeks'),
        el('table', { class: 'tbl' },
          el('thead', {}, el('tr', {}, el('th', {}, 'Week of'), el('th', {}, 'Time'), el('th', {}, 'Days'), el('th', {}, 'Accuracy'), el('th', {}, 'Levels +'), el('th', {}, 'Facts +'))),
          el('tbody', {}, weeks.map(({ f, s }) => el('tr', {},
            el('td', {}, new Date(f).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })),
            el('td', {}, UI.fmtMin(s.seconds)), el('td', {}, s.daysTrained), el('td', {}, pct(s.acc)), el('td', {}, s.levelsUp), el('td', {}, s.factsGained)))))),
      el('section', { class: 'card' },
        el('h2', {}, 'Daily log (last 14 days)'),
        dailyLog()));
  }

  function tablesChart() {
    const h = Store.ex('tables').history;
    if (h.length < 2) return el('p', { class: 'muted small' }, 'A chart of facts known over time appears after a couple of sessions.');
    return el('div', {}, el('h3', {}, 'Facts known by memory, per session'),
      Charts.line(h.slice(-60).map((r) => ({ y: r.newLevel, tip: `${new Date(r.t).toLocaleDateString()}<br>${r.newLevel}/55 known<br>Accuracy ${pct(r.acc)}` })), { min: 0, max: 55, label: 'Facts known over time' }));
  }

  function dailyLog() {
    const rows = [];
    for (let k = 0; k < 14; k++) {
      const t = Date.now() - k * DAY, key = Store.dayKey(t), d = Store.data.days[key];
      if (!d) continue;
      const from = new Date(t).setHours(0, 0, 0, 0);
      const recs = allRecords().filter((r) => r.t >= from && r.t < from + DAY);
      rows.push(el('tr', {},
        el('td', {}, new Date(t).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })),
        el('td', {}, UI.fmtMin(d.seconds)), el('td', {}, recs.length),
        el('td', {}, pct(recs.length ? UI.mean(recs.map((r) => r.acc)) : null)),
        el('td', {}, recs.filter((r) => r.id !== 'tables' && r.newLevel > r.level).map((r) => byId(r.id).name).join(', ') || '—')));
    }
    if (!rows.length) return el('p', { class: 'muted' }, 'Nothing yet. Your first workout will show up here.');
    return el('table', { class: 'tbl' }, el('thead', {}, el('tr', {}, el('th', {}, 'Day'), el('th', {}, 'Time'), el('th', {}, 'Games'), el('th', {}, 'Accuracy'), el('th', {}, 'Levelled up'))), el('tbody', {}, rows));
  }

  function weekText(a, b) {
    if (!a.plays && !b.plays) return 'Train a few days and this turns into a summary of how your week went.';
    const bits = [];
    if (b.seconds) bits.push(a.seconds >= b.seconds ? `You've trained ${UI.fmtMin(a.seconds - b.seconds)} more than last week.` : `${UI.fmtMin(b.seconds - a.seconds)} behind last week's time so far.`);
    if (a.levelsUp) bits.push(`${a.levelsUp} level-up${a.levelsUp === 1 ? '' : 's'} this week.`);
    if (a.levelsDown) bits.push(`${a.levelsDown} time${a.levelsDown === 1 ? '' : 's'} the app eased off to keep things learnable — that's normal.`);
    if (a.factsGained) bits.push(`${a.factsGained} new times-table fact${a.factsGained === 1 ? '' : 's'} known by memory.`);
    const worst = DOMAINS.filter((d) => a.domainAcc[d] != null).sort((x, y) => a.domainAcc[x] - a.domainAcc[y])[0];
    if (worst && a.domainAcc[worst] < 0.8) bits.push(`${DOMAIN_NAMES[worst]} is your hardest area right now.`);
    return bits.join(' ');
  }

  // ---------- settings ----------
  function settings() {
    const s = Store.settings;
    const choice = (label, key, options, fmt = (x) => x) => el('label', { class: 'setting' }, el('span', {}, label),
      el('select', { onchange: (e) => { const v = e.target.value; s[key] = typeof options[0] === 'number' ? Number(v) : v; Store.save(); } },
        options.map((o) => el('option', { value: o, selected: s[key] === o }, fmt(o)))));
    const fileIn = el('input', { type: 'file', accept: '.json,application/json', style: { display: 'none' }, onchange: async (e) => {
      const f = e.target.files[0]; if (!f) return;
      try { Store.importJson(await f.text()); alert('Backup loaded.'); home(); } catch (err) { alert(`Could not load that file: ${err.message}`); }
    } });
    app().replaceChildren(el('section', { class: 'card' },
      el('h1', {}, 'Settings'),
      choice('Daily goal', 'dailyGoalMinutes', [5, 10, 15, 20, 30], (m) => `${m} minutes`),
      choice('Workout size', 'workoutSize', ['standard', 'long'], (v) => (v === 'long' ? 'Long (2 games per area + tables)' : 'Standard (1 game per area + tables)')),
      el('label', { class: 'setting' }, el('span', {}, 'Include reading in the daily workout'), el('input', { type: 'checkbox', checked: s.reading !== false, onchange: (e) => { s.reading = e.target.checked; Store.save(); } })),
      choice('Times-table "fast" answer', 'fluencySeconds', [2, 3, 4, 5, 6], (x) => `under ${x} seconds`),
      el('label', { class: 'setting' }, el('span', {}, 'Sound'), el('input', { type: 'checkbox', checked: s.sound, onchange: (e) => { s.sound = e.target.checked; Store.save(); } }))),
    el('section', { class: 'card' },
      el('h2', {}, 'Your data'),
      el('p', {}, 'Everything is saved only in this browser on this device. Nothing is uploaded anywhere. To move your progress between your PC and phone, download a backup on one and load it on the other.'),
      el('div', { class: 'row' },
        el('button', { class: 'btn', onclick: () => {
          const blob = new Blob([Store.exportJson()], { type: 'application/json' });
          const a = el('a', { href: URL.createObjectURL(blob), download: `mind-gym-backup-${Store.dayKey()}.json` });
          document.body.append(a); a.click(); a.remove();
        } }, 'Download backup'),
        el('button', { class: 'btn', onclick: () => fileIn.click() }, 'Load backup'), fileIn,
        el('button', { class: 'btn danger', onclick: () => { if (confirm('Delete ALL progress on this device? This cannot be undone.')) { Store.reset(); home(); } } }, 'Reset everything'))));
  }

  // ---------- about ----------
  function about() {
    app().replaceChildren(el('section', { class: 'card prose' },
      el('h1', {}, 'How this works'),
      el('h3', {}, 'The areas'),
      el('ul', {},
        el('li', {}, el('b', {}, 'Focus: '), 'Arrow Focus (flanker task: ignore distractions), Hold Fire (go/no-go: stop impulsive reactions), Color Clash (Stroop: override automatic reading, plus rule switching).'),
        el('li', {}, el('b', {}, 'Processing speed: '), 'Symbol Code (symbol-digit coding, a classic speed test) and Quick Flash (a useful-field-of-view drill, like the speed training in the long-running ACTIVE study).'),
        el('li', {}, el('b', {}, 'Memory: '), 'N-Back (working memory, single then dual) and Pattern Span (Corsi blocks, forwards then backwards).'),
        el('li', {}, el('b', {}, 'Reading (optional): '), 'Paced Reading (a highlight sweeps through a short story at a set speed, then 4 questions check you understood it; speed only rises while understanding stays high) and Word Flash (recognise a briefly flashed word among look-alikes). Turn it on or off for the daily workout in Settings.'),
        el('li', {}, el('b', {}, 'Times tables: '), 'spaced retrieval practice with flashcard-style boxes. You learn 3 facts at a time; quick correct answers push a fact to longer gaps (1, 2, 5, then 14 days); a mistake brings it back to the start.')),
      el('h3', {}, 'How difficulty adjusts'),
      el('ul', {},
        el('li', {}, '90%+ accuracy and fast enough = an "excellent" session. Two in a row = up one level.'),
        el('li', {}, '75-90% = stay put. This is the zone where you learn the most.'),
        el('li', {}, '65-75% twice in a row, or under 65% once = back off one level.'),
        el('li', {}, 'Levels only ever move one step at a time. Your first 3 sessions of a game can level up faster if you are near-perfect, so you don\'t start too easy.')),
      el('h3', {}, 'What to expect (honestly)'),
      el('p', {}, 'Programs like LearningRx train the same kinds of skills one-on-one with a trainer. Research generally finds that you clearly get better at the trained tasks. How much that carries over to everyday focus and memory is debated: speed-of-processing training has some of the best long-term evidence, while n-back working-memory training shows smaller and more argued-over transfer. Memorising times tables with spaced, self-tested practice is well supported.'),
      el('p', {}, 'What helps most: short sessions, most days. 10 minutes a day beats an hour once a week.'),
      el('button', { class: 'btn', onclick: home }, 'Back')));
  }

  return { home, progress, settings, about, workout, DOMAIN_NAMES, summary, streak };
})();
