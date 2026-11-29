// SPEED: Quick Flash (useful-field-of-view style). Take in the centre AND the edge in one brief glance.
// Modelled on the speed-of-processing training used in the ACTIVE study.
Exercises.push({
  id: 'flash',
  name: 'Quick Flash',
  domain: 'speed',
  maxLevel: 20,
  blurb: 'Take in more in less time: the centre and the edges in one glance.',
  howTo: [
    'Keep your eyes on the centre. A picture and a ★ flash for a split second.',
    'First: which picture was in the centre?',
    'Then: tap where the ★ was. Shorter flashes = higher levels.',
  ],
  CENTRES: [['🚗', '🚚'], ['🍎', '🍐'], ['🐱', '🐶']],
  params(L) {
    return {
      show: Math.round(UI.lerp(500, 50, (L - 1) / 19)),
      spots: L <= 4 ? 4 : 8,
      clutter: L >= 9 ? (L >= 15 ? 2 : 1) : 0,
      trials: 20,
    };
  },
  describe(L) { const p = this.params(L); return `${p.show} ms flash, ${p.spots} places${p.clutter ? ', with clutter' : ''}`; },

  async run(stage, L, ctx) {
    const p = this.params(L);
    const pair = this.CENTRES[UI.rand(this.CENTRES.length)];
    const field = UI.el('div', { class: 'flash-field' });
    const q = UI.el('div', { class: 'flash-q' });
    stage.append(UI.el('div', { class: 'stage-main col' }, field, q));
    const angles = Array.from({ length: p.spots }, (_, i) => (i * 360) / p.spots - 90);
    const at = (deg, r) => ({ left: `${50 + r * Math.cos((deg * Math.PI) / 180)}%`, top: `${50 + r * Math.sin((deg * Math.PI) / 180)}%` });
    let both = 0, centreRight = 0, edgeRight = 0;
    const rts = [];
    for (let i = 0; i < p.trials && !ctx.aborted; i++) {
      ctx.progress(i / p.trials); ctx.info(`${i + 1}/${p.trials}`);
      q.replaceChildren(UI.el('span', { class: 'muted' }, 'eyes on the +'));
      field.replaceChildren(UI.el('div', { class: 'flash-item centre' }, '+'));
      await ctx.wait(700 + UI.rand(400));
      if (ctx.aborted) break;
      const c = UI.rand(2), spot = UI.rand(p.spots);
      const items = [UI.el('div', { class: 'flash-item centre' }, pair[c])];
      angles.forEach((a, k) => {
        if (k === spot) items.push(UI.el('div', { class: 'flash-item star', style: at(a, 42) }, '★'));
        else if (p.clutter) items.push(UI.el('div', { class: 'flash-item junk', style: at(a, 42) }, '☆'));
      });
      if (p.clutter > 1) angles.forEach((a) => items.push(UI.el('div', { class: 'flash-item junk', style: at(a + 180 / p.spots, 24) }, '☆')));
      field.replaceChildren(...items);
      await ctx.waitFrames(p.show);
      // mask
      const mask = [];
      for (let k = 0; k < 40; k++) mask.push(UI.el('div', { class: 'flash-item mask', style: { left: `${UI.rand(100)}%`, top: `${UI.rand(100)}%` } }, UI.pick(['▓', '▒', '░', '#'])));
      field.replaceChildren(...mask);
      await ctx.wait(250);
      if (ctx.aborted) break;
      field.replaceChildren();
      // question 1: centre
      const b1 = UI.el('button', { class: 'btn huge' }, pair[0]), b2 = UI.el('button', { class: 'btn huge' }, pair[1]);
      q.replaceChildren(UI.el('div', {}, 'What was in the centre?'), UI.el('div', { class: 'answer-row' }, b1, b2));
      const a1 = await ctx.respond({ keys: { 1: 0, 2: 1, ArrowLeft: 0, ArrowRight: 1 }, buttons: [{ el: b1, value: 0 }, { el: b2, value: 1 }] });
      if (ctx.aborted) break;
      rts.push(a1.rt);
      // question 2: where was the star
      q.replaceChildren(UI.el('div', {}, 'Where was the ★?'));
      const spotsBtns = angles.map((a, k) => { const b = UI.el('button', { class: 'spot-btn', style: at(a, 42) }, '?'); field.append(b); return { el: b, value: k }; });
      field.append(UI.el('div', { class: 'flash-item centre muted' }, '+'));
      const a2 = await ctx.respond({ buttons: spotsBtns });
      if (ctx.aborted) break;
      const okC = a1.value === c, okE = a2.value === spot;
      if (okC) centreRight++; if (okE) edgeRight++;
      if (okC && okE) both++;
      ctx.feedback(okC && okE);
      spotsBtns[spot].el.textContent = '★'; spotsBtns[spot].el.classList.add('right');
      if (!okE && a2.value != null) spotsBtns[a2.value].el.classList.add('wrong');
      q.replaceChildren(UI.el('div', {}, okC ? 'centre ✓' : `centre ✗ (it was ${pair[c]})`, ' · ', okE ? 'star ✓' : 'star ✗'));
      await ctx.wait(650);
    }
    if (ctx.aborted) return null;
    return {
      acc: both / p.trials,
      speedOk: true,
      score: p.show,
      scoreLabel: `${p.show} ms`,
      scoreName: 'flash length',
      note: `Centre right ${centreRight}/${p.trials}, star right ${edgeRight}/${p.trials}.`,
    };
  },
});
