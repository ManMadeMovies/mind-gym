// BONUS: Times Tables (1x1 to 10x10) by memory.
// Spaced retrieval practice with Leitner boxes: a few new facts at a time, quick answers move a
// fact up a box (seen less often), mistakes send it back to box 1 (seen again soon).
// 6x7 and 7x6 are the same fact, so there are 55 facts to learn, not 100.
Exercises.push({
  id: 'tables',
  name: 'Times Tables',
  domain: 'tables',
  maxLevel: 55,
  custom: true,
  blurb: 'Learn every fact up to 10 × 10 so you just know it, no counting.',
  howTo: [
    'Type the answer and press Enter (or ✓).',
    'A fast correct answer moves a fact up. Get it fast again on later days and it is "known by memory".',
    'New facts come in small batches of 3, only when the ones you are learning are going well.',
  ],
  BOX_DAYS: [0, 0, 1, 2, 5, 14],   // review gap (days) for boxes 0..5
  NEW_BATCH: 3,
  QUESTIONS: 25,

  allFacts() {
    const order = [1, 10, 2, 5, 3, 9, 4, 6, 7, 8];
    const rank = (n) => order.indexOf(n);
    const out = [];
    for (let a = 1; a <= 10; a++) for (let b = a; b <= 10; b++) out.push({ a, b, key: `${a}x${b}` });
    const diff = (f) => Math.max(rank(f.a), rank(f.b)) * 100 + Math.min(rank(f.a), rank(f.b)) * 10 - (f.a === f.b ? 5 : 0);
    return out.sort((x, y) => diff(x) - diff(y));
  },
  fact(key) { return Store.data.facts[key]; },
  known() { return Object.values(Store.data.facts).filter((f) => f.box >= 4).length; },
  describe() {
    const intro = Object.keys(Store.data.facts).length;
    return `${intro}/55 facts started, ${this.known()} known by memory`;
  },

  buildSession() {
    const now = Date.now();
    const facts = Store.data.facts;
    const all = this.allFacts();
    const started = all.filter((f) => facts[f.key]);
    const learning = started.filter((f) => facts[f.key].box <= 2).length;
    const fresh = [];
    if (!Store.data.tablesMeta.holdIntro && learning < 8) {
      // very first session: two batches, so there is enough to practise
      const batch = started.length === 0 ? this.NEW_BATCH * 2 : this.NEW_BATCH;
      for (const f of all) {
        if (fresh.length >= batch) break;
        if (!facts[f.key]) fresh.push(f);
      }
    }
    for (const f of fresh) facts[f.key] = { box: 1, due: now, seen: 0, right: 0, wrong: 0, avgMs: 0, lastMs: 0, intro: now };
    const pool = all.filter((f) => facts[f.key]);
    const due = pool.filter((f) => facts[f.key].due <= now).sort((x, y) => facts[x.key].box - facts[y.key].box || facts[x.key].due - facts[y.key].due);
    let queue = [];
    // new facts get asked twice
    for (const f of fresh) queue.push(f, f);
    for (const f of due) if (!fresh.includes(f)) queue.push(f);
    // top up with extra practice, weakest first, a few mastered ones for upkeep
    if (queue.length < this.QUESTIONS) {
      const extra = UI.shuffle(pool.filter((f) => !queue.includes(f)))
        .sort((x, y) => facts[x.key].box - facts[y.key].box);
      queue.push(...extra.slice(0, this.QUESTIONS - queue.length));
    }
    // early on there are only a few facts: repeat the weakest ones (max 3 times each) to reach a useful session
    const MIN = 15;
    for (let round = 0; queue.length < MIN && round < 2; round++) {
      for (const f of pool.slice().sort((x, y) => facts[x.key].box - facts[y.key].box)) {
        if (queue.length >= MIN) break;
        if (queue.filter((q) => q === f).length < 3) queue.push(f);
      }
    }
    queue = queue.slice(0, Math.max(this.QUESTIONS, fresh.length * 2));
    // spread the repeats of new facts apart
    const head = UI.shuffle(queue);
    for (let i = 1; i < head.length; i++) if (head[i] === head[i - 1]) { const j = (i + 3) % head.length; [head[i], head[j]] = [head[j], head[i]]; }
    return { queue: head, fresh };
  },

  async run(stage, L, ctx) {
    const { queue, fresh } = this.buildSession();
    const limit = Store.settings.fluencySeconds * 1000;
    if (fresh.length) {
      stage.append(UI.el('div', { class: 'stage-main col' },
        UI.el('h2', {}, 'New facts today'),
        UI.el('div', { class: 'new-facts' }, fresh.map((f) => UI.el('div', { class: 'new-fact' }, `${f.a} × ${f.b} = ${f.a * f.b}`))),
        UI.el('p', { class: 'muted' }, fresh.some((f) => f.a !== f.b) ? 'Flipped is the same fact: 3 × 4 = 4 × 3.' : ''),
        UI.el('p', { class: 'muted' }, 'Say each one out loud once, then press Enter or tap Go.'),
        UI.el('button', { class: 'btn primary big', id: 'factsgo' }, 'Go')));
      const go = stage.querySelector('#factsgo'); go.focus();
      await ctx.respond({ keys: { Enter: 1, ' ': 1 }, buttons: [{ el: go, value: 1 }] });
      if (ctx.aborted) return null;
      stage.replaceChildren();
    }
    const qEl = UI.el('div', { class: 'tt-q' });
    const aEl = UI.el('div', { class: 'tt-a' });
    const timer = UI.el('div', { class: 'tt-timer' }, UI.el('div', { class: 'tt-timer-fill' }));
    const pad = UI.el('div', { class: 'num-pad tt-pad' });
    const padBtns = [];
    for (const k of ['7', '8', '9', '4', '5', '6', '1', '2', '3', '⌫', '0', '✓']) { const b = UI.el('button', { class: k === '✓' ? 'btn primary' : 'btn' }, k); pad.append(b); padBtns.push({ el: b, value: k }); }
    stage.append(UI.el('div', { class: 'stage-main col' }, qEl, aEl, timer), pad);
    const keyMap = { Enter: '✓', Backspace: '⌫' }; for (let d = 0; d <= 9; d++) keyMap[String(d)] = String(d);

    const results = {};   // key -> first attempt {ok, ms}
    let asked = 0, firstRight = 0, fast = 0;
    const list = queue.slice();
    const rts = [];
    for (let i = 0; i < list.length && !ctx.aborted; i++) {
      const f = list[i];
      ctx.progress(i / list.length); ctx.info(`${i + 1}/${list.length}`);
      const [x, y] = Math.random() < 0.5 ? [f.a, f.b] : [f.b, f.a];
      qEl.textContent = `${x} × ${y}`;
      let typed = '';
      aEl.textContent = '?'; aEl.className = 'tt-a';
      const fill = timer.firstChild;
      fill.style.transition = 'none'; fill.style.width = '100%'; void fill.offsetWidth;
      fill.style.transition = `width ${limit}ms linear`; fill.style.width = '0%';
      const t0 = performance.now();
      while (!ctx.aborted) {
        const k = await ctx.respond({ keys: keyMap, buttons: padBtns });
        if (ctx.aborted) break;
        if (k.value === '⌫') typed = typed.slice(0, -1);
        else if (k.value === '✓') { if (typed) break; }
        else if (typed.length < 3) typed += k.value;
        aEl.textContent = typed || '?';
      }
      if (ctx.aborted) break;
      const ms = performance.now() - t0;
      fill.style.transition = 'none';
      const ok = Number(typed) === f.a * f.b;
      const first = !(f.key in results);
      if (first) { results[f.key] = { ok, ms }; asked++; if (ok) { firstRight++; rts.push(ms); if (ms <= limit) fast++; } }
      ctx.feedback(ok);
      if (ok) {
        aEl.textContent = `${typed} ${ms <= limit ? '⚡' : '✓'}`; aEl.className = 'tt-a good';
        await ctx.wait(ms <= limit ? 350 : 700);
      } else {
        aEl.className = 'tt-a bad';
        aEl.textContent = `${x} × ${y} = ${f.a * f.b}`;
        await ctx.wait(1600);
        // see it again a little later in this session (once)
        if (first) list.splice(Math.min(list.length, i + 4), 0, f);
      }
    }
    if (ctx.aborted) return null;
    return {
      acc: asked ? firstRight / asked : 0,
      rt: UI.median(rts),
      speedOk: true,
      score: this.known(),
      scoreLabel: `${fast}/${asked}`,
      scoreName: `fast (under ${Store.settings.fluencySeconds} s)`,
      detail: { results, freshCount: fresh.length },
    };
  },

  // Custom bookkeeping instead of the level engine.
  finish(result) {
    const now = Date.now(), day = 86400000;
    const facts = Store.data.facts;
    const limit = Store.settings.fluencySeconds * 1000;
    const before = this.known();
    for (const [key, r] of Object.entries(result.detail.results)) {
      const f = facts[key];
      f.seen++; f.lastMs = r.ms;
      f.avgMs = f.avgMs ? Math.round(f.avgMs * 0.7 + r.ms * 0.3) : Math.round(r.ms);
      if (r.ok) {
        f.right++;
        if (r.ms <= limit) f.box = Math.min(5, f.box + 1);
        f.due = now + this.BOX_DAYS[f.box] * day * (r.ms <= limit ? 1 : 0.5);
      } else {
        f.wrong++; f.box = 1; f.due = now;
      }
    }
    const meta = Store.data.tablesMeta;
    const verdict = Adaptive.judge({ acc: result.acc, speedOk: true });
    if (result.acc < 0.7) meta.holdIntro = true;
    else if (result.acc >= 0.85) meta.holdIntro = false;
    const after = this.known();
    meta.introduced = Object.keys(facts).length;
    const s = Store.ex(this.id);
    s.level = Math.max(1, after); s.best = Math.max(s.best || 1, after);
    const rec = { id: this.id, acc: result.acc, rt: result.rt, score: after, scoreLabel: result.scoreLabel, seconds: result.seconds, level: before, newLevel: after, verdict, t: now };
    s.history.push(rec);
    let message = `${after} of 55 facts known by memory.`;
    if (after > before) message = `+${after - before} known by memory! ${after} of 55 now.`;
    message += meta.holdIntro ? ' No new facts next time: let\'s lock in the current ones first.'
      : meta.introduced < 55 ? ' New facts will keep coming while this goes well.' : '';
    result.extra = this.masteryGrid();
    return { from: before, to: after, verdict, message, record: rec };
  },

  masteryGrid() {
    const facts = Store.data.facts;
    const g = UI.el('div', { class: 'tt-grid', role: 'table', 'aria-label': 'Times table mastery' });
    g.append(UI.el('div', { class: 'tt-cell head' }, '×'));
    for (let b = 1; b <= 10; b++) g.append(UI.el('div', { class: 'tt-cell head' }, b));
    for (let a = 1; a <= 10; a++) {
      g.append(UI.el('div', { class: 'tt-cell head' }, a));
      for (let b = 1; b <= 10; b++) {
        const key = `${Math.min(a, b)}x${Math.max(a, b)}`;
        const f = facts[key];
        const box = f ? f.box : 0;
        const label = !f ? 'not started' : box >= 4 ? 'known by memory' : box >= 2 ? 'getting there' : 'learning';
        g.append(UI.el('div', { class: `tt-cell box${box}`, title: `${a} × ${b} = ${a * b} · ${label}${f && f.avgMs ? ` · ~${(f.avgMs / 1000).toFixed(1)} s` : ''}` }, a * b));
      }
    }
    const legend = UI.el('div', { class: 'tt-legend' },
      [['box0', 'not started'], ['box1', 'learning'], ['box3', 'getting there'], ['box5', 'known by memory']]
        .map(([c, t]) => UI.el('span', {}, UI.el('i', { class: `tt-swatch ${c}` }), t)));
    return UI.el('div', { class: 'tt-wrap' }, g, legend);
  },
});
