// FOCUS: Hold Fire (go / no-go). React fast to GO, freeze on STOP. Trains sustained attention + impulse control.
Exercises.push({
  id: 'gonogo',
  name: 'Hold Fire',
  domain: 'focus',
  maxLevel: 20,
  blurb: 'Stay alert and stop yourself from reacting on autopilot.',
  howTo: [
    'Shapes flash one at a time.',
    'Press SPACE (or tap the box) as fast as you can for the GO shape.',
    'Do NOT press for the STOP shape. Stopping yourself is the point.',
  ],
  params(L) {
    const band = L <= 6 ? 0 : L <= 13 ? 1 : 2;
    const t = band === 0 ? (L - 1) / 5 : band === 1 ? (L - 7) / 6 : (L - 14) / 6;
    return {
      band,
      show: Math.round(UI.lerp(1000, 500, t)),
      gap: Math.round(UI.lerp(800, 350, t)),
      nogo: UI.lerp(0.22, 0.35, (L - 1) / 19),
      trials: 40,
    };
  },
  shapes(band) {
    if (band === 0) return { go: { cls: 'circle green', label: 'green circle' }, stop: { cls: 'circle red', label: 'red circle' } };
    if (band === 1) return { go: { cls: 'circle blue', label: 'blue circle' }, stop: { cls: 'square blue', label: 'blue square' } };
    return { go: { cls: 'circle blue', label: 'plain circle' }, stop: { cls: 'circle blue dot', label: 'circle with a dot' } };
  },
  describe(L) { const p = this.params(L), s = this.shapes(p.band); return `GO = ${s.go.label}, STOP = ${s.stop.label}`; },

  async run(stage, L, ctx) {
    const p = this.params(L), s = this.shapes(p.band);
    const box = UI.el('div', { class: 'gng-box' });
    const legend = UI.el('div', { class: 'gng-legend' },
      UI.el('span', {}, UI.el('i', { class: `shape sm ${s.go.cls}` }), ' GO'),
      UI.el('span', {}, UI.el('i', { class: `shape sm ${s.stop.cls}` }), ' STOP'));
    stage.append(legend, UI.el('div', { class: 'stage-main' }, box));
    // build a sequence with a fixed number of STOP trials, never more than 2 STOPs in a row
    const nStop = Math.round(p.trials * p.nogo);
    let seq = UI.shuffle(Array.from({ length: p.trials }, (_, i) => i < nStop));
    for (let i = 2; i < seq.length; i++) if (seq[i] && seq[i - 1] && seq[i - 2]) { const j = seq.findIndex((x, k) => !x && k > i); if (j > 0) { seq[i] = false; seq[j] = true; } }
    let hits = 0, gos = 0, cr = 0, stops = 0, falseAlarms = 0;
    const rts = [];
    for (let i = 0; i < seq.length && !ctx.aborted; i++) {
      ctx.progress(i / seq.length); ctx.info(`${i + 1}/${seq.length}`);
      box.replaceChildren();
      await ctx.wait(p.gap + UI.rand(250));
      if (ctx.aborted) break;
      const isStop = seq[i];
      box.replaceChildren(UI.el('i', { class: `shape ${isStop ? s.stop.cls : s.go.cls}` }));
      const ans = await ctx.respond({ timeout: p.show, keys: { ' ': 'P', Enter: 'P' }, any: { el: stage, value: 'P' } });
      if (ctx.aborted) break;
      const pressed = ans.value === 'P';
      if (isStop) { stops++; if (!pressed) cr++; else { falseAlarms++; ctx.feedback(false); } }
      else { gos++; if (pressed) { hits++; rts.push(ans.rt); ctx.feedback(true); } else ctx.feedback(false); }
      if (pressed) { box.replaceChildren(); await ctx.wait(Math.max(0, p.show - ans.rt) * 0.3); }
    }
    if (ctx.aborted) return null;
    const hitRate = gos ? hits / gos : 1, crRate = stops ? cr / stops : 1;
    const rt = UI.median(rts);
    return {
      acc: (hitRate + crRate) / 2,
      rt,
      speedOk: rt <= p.show * 0.75,
      score: Math.round(crRate * 100),
      scoreLabel: `${cr}/${stops}`,
      scoreName: 'stops held',
      note: `Caught ${hits}/${gos} GO shapes. Pressed by mistake ${falseAlarms} time${falseAlarms === 1 ? '' : 's'}.`,
      metrics: { hitRate, crRate },
    };
  },
});
