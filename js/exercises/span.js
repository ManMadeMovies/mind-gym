// MEMORY: Pattern Span (Corsi blocks). Remember a sequence of places and tap it back; later in reverse.
Exercises.push({
  id: 'span',
  name: 'Pattern Span',
  domain: 'memory',
  maxLevel: 18,
  blurb: 'Short-term memory span: how long a sequence can you hold?',
  howTo: [
    'Tiles light up one at a time. Watch the order.',
    'Then tap the tiles in the same order.',
    'From level 13 you tap them BACKWARDS (last one first).',
  ],
  params(L) {
    if (L <= 12) return { len: 3 + Math.floor((L - 1) / 2), back: false, flash: L % 2 ? 700 : 500, trials: 6 };
    return { len: 4 + Math.floor((L - 13) / 2), back: true, flash: L % 2 ? 700 : 500, trials: 6 };
  },
  describe(L) { const p = this.params(L); return `${p.len} tiles, ${p.back ? 'backwards' : 'forwards'}`; },

  async run(stage, L, ctx) {
    const p = this.params(L);
    const grid = UI.el('div', { class: 'span-grid' });
    const tiles = [];
    for (let i = 0; i < 16; i++) { const t = UI.el('button', { class: 'span-tile' }); grid.append(t); tiles.push(t); }
    const msg = UI.el('div', { class: 'span-msg' });
    stage.append(msg, UI.el('div', { class: 'stage-main' }, grid));
    let total = 0, perfect = 0;
    for (let i = 0; i < p.trials && !ctx.aborted; i++) {
      ctx.progress(i / p.trials); ctx.info(`${i + 1}/${p.trials}`);
      grid.classList.add('watching');
      msg.textContent = 'Watch…';
      await ctx.wait(700);
      const seq = UI.shuffle(tiles.map((_, k) => k)).slice(0, p.len);
      for (const k of seq) {
        if (ctx.aborted) break;
        tiles[k].classList.add('on'); UI.beep('tick');
        await ctx.wait(p.flash);
        tiles[k].classList.remove('on');
        await ctx.wait(250);
      }
      if (ctx.aborted) break;
      grid.classList.remove('watching');
      msg.textContent = p.back ? 'Your turn — tap them BACKWARDS' : 'Your turn — tap them in order';
      const want = p.back ? seq.slice().reverse() : seq;
      let got = 0, failed = false;
      for (let step = 0; step < want.length; step++) {
        const ans = await ctx.respond({ buttons: tiles.map((t, k) => ({ el: t, value: k })) });
        if (ctx.aborted) break;
        const t = tiles[ans.value];
        if (ans.value === want[step]) { got++; t.classList.add('hit'); setTimeout(() => t.classList.remove('hit'), 250); }
        else { failed = true; t.classList.add('miss'); tiles[want[step]].classList.add('show'); break; }
      }
      if (ctx.aborted) break;
      total += got / want.length;
      if (!failed) perfect++;
      ctx.feedback(!failed);
      msg.textContent = failed ? `Got ${got} of ${want.length}` : 'Perfect!';
      await ctx.wait(failed ? 1100 : 600);
      tiles.forEach((t) => t.classList.remove('miss', 'show', 'hit'));
    }
    if (ctx.aborted) return null;
    return { acc: total / p.trials, speedOk: true, score: p.len, scoreLabel: `${perfect}/${p.trials}`, scoreName: 'perfect sequences' };
  },
});
