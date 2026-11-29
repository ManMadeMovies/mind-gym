// SPEED: Symbol Code (symbol-digit coding). Translate symbols to numbers as fast as you can for 60 s.
Exercises.push({
  id: 'symbols',
  name: 'Symbol Code',
  domain: 'speed',
  maxLevel: 20,
  blurb: 'Raw processing speed: look, match, answer, repeat.',
  howTo: [
    'The code key at the top links each symbol to a number.',
    'A symbol appears in the middle. Press its number (keys or buttons).',
    'You have 60 seconds. Go fast but stay accurate.',
  ],
  SETS: {
    easy: ['★', '●', '▲', '■', '♥', '♣', '☂', '☀', '♪'],
    tricky: ['◐', '◑', '◒', '◓', '◔', '◕', '◖', '◗', '◍'],
  },
  params(L) {
    return {
      n: Math.min(9, 3 + Math.ceil(L / 2)),
      target: Math.round(UI.lerp(20, 50, (L - 1) / 19)),   // correct answers per minute to count as "fast"
      reshuffle: L >= 12 ? 20 : 0,                         // seconds between key reshuffles
      tricky: L >= 16,
      seconds: 60,
    };
  },
  describe(L) { const p = this.params(L); return `${p.n} symbols, aim for ${p.target}+ per minute${p.reshuffle ? ', key changes every 20 s' : ''}`; },

  async run(stage, L, ctx) {
    const p = this.params(L);
    const pool = UI.shuffle(p.tricky ? this.SETS.tricky : this.SETS.easy).slice(0, p.n);
    let key = [];
    const keyRow = UI.el('div', { class: 'code-key' });
    const sym = UI.el('div', { class: 'code-sym' });
    const pad = UI.el('div', { class: 'num-pad' });
    const buttons = [];
    for (let d = 1; d <= p.n; d++) { const b = UI.el('button', { class: 'btn' }, d); pad.append(b); buttons.push({ el: b, value: d }); }
    stage.append(keyRow, UI.el('div', { class: 'stage-main' }, sym), pad);
    const newKey = () => {
      const digits = UI.shuffle(Array.from({ length: p.n }, (_, i) => i + 1));
      key = pool.map((s, i) => ({ s, d: digits[i] })).sort((a, b) => a.d - b.d);
      keyRow.replaceChildren(...key.map((k) => UI.el('div', { class: 'code-cell' }, UI.el('div', { class: 'code-s' }, k.s), UI.el('div', { class: 'code-d' }, k.d))));
      keyRow.classList.remove('flash'); void keyRow.offsetWidth; keyRow.classList.add('flash');
    };
    newKey();
    const keys = {}; for (let d = 1; d <= p.n; d++) keys[String(d)] = d;
    const start = performance.now();
    let lastShuffle = start, correct = 0, attempts = 0, prev = -1;
    const rts = [];
    while (!ctx.aborted) {
      const elapsed = (performance.now() - start) / 1000;
      const left = p.seconds - elapsed;
      if (left <= 0) break;
      ctx.progress(elapsed / p.seconds); ctx.info(`${Math.ceil(left)} s · ${correct} ✓`);
      if (p.reshuffle && (performance.now() - lastShuffle) / 1000 >= p.reshuffle) { newKey(); lastShuffle = performance.now(); }
      let idx; do { idx = UI.rand(key.length); } while (idx === prev && key.length > 1); prev = idx;
      sym.textContent = key[idx].s;
      const ans = await ctx.respond({ timeout: left * 1000, keys, buttons });
      if (ctx.aborted || ans.value == null) break;
      attempts++;
      const ok = ans.value === key[idx].d;
      if (ok) { correct++; rts.push(ans.rt); }
      ctx.feedback(ok);
      if (!ok) { sym.textContent = `${key[idx].s} = ${key[idx].d}`; await ctx.wait(500); }
    }
    if (ctx.aborted) return null;
    const perMin = Math.round(correct * 60 / p.seconds);
    return {
      acc: attempts ? correct / attempts : 0,
      rt: UI.median(rts),
      speedOk: perMin >= p.target,
      score: perMin,
      scoreLabel: `${perMin}/min`,
      scoreName: `speed (goal ${p.target})`,
      note: perMin >= p.target ? 'Fast enough for this level.' : `To level up you need ${p.target}+ correct per minute with 90%+ accuracy.`,
    };
  },
});
