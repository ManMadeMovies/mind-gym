// FOCUS: Arrow Focus (Eriksen flanker task). Answer the MIDDLE arrow, ignore the rest.
Exercises.push({
  id: 'flanker',
  name: 'Arrow Focus',
  domain: 'focus',
  maxLevel: 20,
  blurb: 'Lock onto one thing and ignore the noise around it.',
  howTo: [
    'A row of arrows appears. Only the MIDDLE arrow matters.',
    'Press ← or → (or tap the buttons) for the way the middle arrow points.',
    'The arrows around it often point the wrong way on purpose.',
  ],
  params(L) {
    return {
      side: L < 8 ? 2 : L < 15 ? 3 : 4,
      incong: UI.lerp(0.3, 0.7, (L - 1) / 12),
      neutral: L < 6 ? 0.25 : 0.1,
      limit: Math.round(UI.lerp(2000, 650, (L - 1) / 19)),
      jitter: L >= 10,
      mixed: L >= 16,
      trials: 30,
    };
  },
  describe(L) { const p = this.params(L); return `${p.side * 2 + 1} arrows, ${(p.limit / 1000).toFixed(2)} s to answer`; },

  async run(stage, L, ctx) {
    const p = this.params(L);
    const display = UI.el('div', { class: 'flank-display' });
    const left = UI.el('button', { class: 'btn huge' }, '←');
    const right = UI.el('button', { class: 'btn huge' }, '→');
    stage.append(UI.el('div', { class: 'stage-main' }, display), UI.el('div', { class: 'answer-row' }, left, right));
    const keys = { ArrowLeft: 'L', a: 'L', f: 'L', ArrowRight: 'R', l: 'R', j: 'R' };
    const rts = { cong: [], incong: [], neutral: [] };
    const allRt = [];
    let correct = 0;
    for (let i = 0; i < p.trials && !ctx.aborted; i++) {
      ctx.progress(i / p.trials); ctx.info(`${i + 1}/${p.trials}`);
      display.replaceChildren(UI.el('span', { class: 'fix' }, '+'));
      await ctx.wait(350 + UI.rand(350));
      if (ctx.aborted) break;
      const target = Math.random() < 0.5 ? 'L' : 'R';
      const r = Math.random();
      const kind = r < p.incong ? 'incong' : r < p.incong + p.neutral ? 'neutral' : 'cong';
      const other = target === 'L' ? 'R' : 'L';
      const glyph = (d) => (d === 'L' ? '←' : d === 'R' ? '→' : '–');
      const row = [];
      for (let k = -p.side; k <= p.side; k++) {
        let d;
        if (k === 0) d = target;
        else if (kind === 'neutral') d = 'N';
        else if (kind === 'incong') d = p.mixed && Math.random() < 0.25 ? target : other;
        else d = p.mixed && Math.random() < 0.25 ? other : target;
        row.push(UI.el('span', { class: k === 0 ? 'arrow mid' : 'arrow' }, glyph(d)));
      }
      const line = UI.el('div', { class: 'arrow-row' }, row);
      if (p.jitter) line.style.transform = `translate(${UI.rand(120) - 60}px, ${UI.rand(100) - 50}px)`;
      display.replaceChildren(line);
      const ans = await ctx.respond({ timeout: p.limit, keys, buttons: [{ el: left, value: 'L' }, { el: right, value: 'R' }] });
      if (ctx.aborted) break;
      const ok = ans.value === target;
      if (ok) { correct++; rts[kind].push(ans.rt); allRt.push(ans.rt); }
      ctx.feedback(ok);
      display.replaceChildren(UI.el('span', { class: ok ? 'mark good' : 'mark bad' }, ans.value == null ? 'too slow' : ok ? '✓' : '✗'));
      await ctx.wait(250);
    }
    if (ctx.aborted) return null;
    const rt = UI.median(allRt);
    const cost = rts.incong.length && rts.cong.length ? Math.round(UI.median(rts.incong) - UI.median(rts.cong)) : null;
    return {
      acc: correct / p.trials,
      rt,
      speedOk: rt <= p.limit * 0.7,
      score: Math.round(rt),
      scoreLabel: cost == null ? '—' : `${cost} ms`,
      scoreName: 'distraction cost',
      note: 'Distraction cost = how much slower you are when the arrows disagree. Smaller is better focus.',
      metrics: { cost },
    };
  },
});
