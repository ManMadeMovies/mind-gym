// READING: Word Flash. A word flashes for a split second; pick it from look-alikes.
// Trains fast, accurate word recognition (seeing the whole word at a glance).
Exercises.push({
  id: 'wordflash',
  name: 'Word Flash',
  domain: 'reading',
  maxLevel: 20,
  blurb: 'Recognise words at a glance instead of sounding them out.',
  howTo: [
    'Look at the + in the middle. A word flashes there for a moment.',
    'Pick the word you saw from four look-alikes (tap, or keys 1-4).',
    'Higher levels: shorter flashes and longer words.',
  ],
  params(L) {
    const band = L <= 6 ? 'short' : L <= 13 ? 'medium' : 'long';
    const t = band === 'short' ? (L - 1) / 5 : band === 'medium' ? (L - 7) / 6 : (L - 14) / 6;
    return { band, show: Math.round(UI.lerp(450, 90, t)), trials: 24 };
  },
  describe(L) { const p = this.params(L); return `${p.band} words, ${p.show} ms flash`; },

  async run(stage, L, ctx) {
    const p = this.params(L);
    const sets = UI.shuffle(ReadingData.wordSets[p.band]);
    const word = UI.el('div', { class: 'wf-word' });
    const opts = UI.el('div', { class: 'answer-row four' });
    stage.append(UI.el('div', { class: 'stage-main' }, word), opts);
    let correct = 0;
    const rts = [];
    for (let i = 0; i < p.trials && !ctx.aborted; i++) {
      ctx.progress(i / p.trials); ctx.info(`${i + 1}/${p.trials}`);
      opts.replaceChildren();
      word.textContent = '+'; word.className = 'wf-word fix';
      await ctx.wait(500 + UI.rand(300));
      if (ctx.aborted) break;
      const set = sets[i % sets.length];
      const target = UI.pick(set);
      word.textContent = target; word.className = 'wf-word';
      await ctx.waitFrames(p.show);
      word.textContent = '#'.repeat(Math.max(...set.map((w) => w.length))); word.className = 'wf-word mask';
      await ctx.wait(200);
      if (ctx.aborted) break;
      word.textContent = '?'; word.className = 'wf-word fix';
      const order = UI.shuffle(set);
      const buttons = order.map((w, k) => ({ el: UI.el('button', { class: 'btn wf-opt' }, UI.el('small', {}, k + 1), ' ', w), value: w }));
      opts.replaceChildren(...buttons.map((b) => b.el));
      const keys = {}; order.forEach((w, k) => { keys[String(k + 1)] = w; });
      const ans = await ctx.respond({ keys, buttons });
      if (ctx.aborted) break;
      const ok = ans.value === target;
      if (ok) { correct++; rts.push(ans.rt); }
      ctx.feedback(ok);
      buttons.forEach((b) => { if (b.value === target) b.el.classList.add('good'); else if (b.value === ans.value) b.el.classList.add('bad'); });
      if (!ok) { word.textContent = target; word.className = 'wf-word'; }
      await ctx.wait(ok ? 300 : 900);
    }
    if (ctx.aborted) return null;
    return { acc: correct / p.trials, rt: UI.median(rts), speedOk: true, score: p.show, scoreLabel: `${p.show} ms`, scoreName: 'flash length' };
  },
});
