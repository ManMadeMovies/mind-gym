// FOCUS: Color Clash (Stroop + rule switching). Name the INK colour, not the word.
Exercises.push({
  id: 'stroop',
  name: 'Color Clash',
  domain: 'focus',
  maxLevel: 20,
  blurb: 'Override the automatic urge to read, and do what the rule says.',
  howTo: [
    'A colour word appears, printed in some ink colour.',
    'Pick the INK colour (buttons, or keys 1-4).',
    'At higher levels a cue says INK or WORD: then follow the cue.',
  ],
  COLORS: [
    { name: 'RED', css: '#e34948' },
    { name: 'BLUE', css: '#3987e5' },
    { name: 'GREEN', css: '#0ca30c' },
    { name: 'YELLOW', css: '#eda100' },
  ],
  params(L) {
    return {
      incong: UI.lerp(0.4, 0.85, (L - 1) / 10),
      limit: Math.round(UI.lerp(3000, 1100, (L - 1) / 19)),
      switching: L >= 11 ? UI.lerp(0.25, 0.5, (L - 11) / 9) : 0,
      shuffleButtons: L >= 7,
      trials: 30,
    };
  },
  describe(L) { const p = this.params(L); return `${(p.limit / 1000).toFixed(1)} s per word${p.switching ? ', with INK/WORD rule switches' : ''}`; },

  async run(stage, L, ctx) {
    const p = this.params(L);
    const cue = UI.el('div', { class: 'stroop-cue' });
    const word = UI.el('div', { class: 'stroop-word' });
    const row = UI.el('div', { class: 'answer-row four' });
    stage.append(UI.el('div', { class: 'stage-main col' }, cue, word), row);
    let order = this.COLORS.map((_, i) => i);
    const buildButtons = () => {
      row.replaceChildren();
      return order.map((ci, pos) => {
        const b = UI.el('button', { class: 'btn color-btn' }, UI.el('small', {}, pos + 1), ' ', this.COLORS[ci].name);
        row.append(b);
        return { el: b, value: ci };
      });
    };
    let buttons = buildButtons();
    let correct = 0; const rts = [];
    for (let i = 0; i < p.trials && !ctx.aborted; i++) {
      ctx.progress(i / p.trials); ctx.info(`${i + 1}/${p.trials}`);
      if (p.shuffleButtons && i % 10 === 0 && i > 0) { order = UI.shuffle(order); buttons = buildButtons(); }
      word.textContent = '+'; word.style.color = ''; cue.textContent = '';
      await ctx.wait(300 + UI.rand(300));
      if (ctx.aborted) break;
      const ink = UI.rand(4);
      const w = Math.random() < p.incong ? (ink + 1 + UI.rand(3)) % 4 : ink;
      const rule = p.switching && Math.random() < p.switching ? 'WORD' : 'INK';
      if (p.switching) cue.textContent = rule;
      cue.className = `stroop-cue ${rule === 'WORD' ? 'cue-word' : 'cue-ink'}`;
      word.textContent = this.COLORS[w].name; word.style.color = this.COLORS[ink].css;
      const keys = {}; order.forEach((ci, pos) => { keys[String(pos + 1)] = ci; });
      const ans = await ctx.respond({ timeout: p.limit, keys, buttons });
      if (ctx.aborted) break;
      const target = rule === 'INK' ? ink : w;
      const ok = ans.value === target;
      if (ok) { correct++; rts.push(ans.rt); }
      ctx.feedback(ok);
      word.style.color = ''; word.textContent = ok ? '✓' : ans.value == null ? 'too slow' : '✗';
      await ctx.wait(250);
    }
    if (ctx.aborted) return null;
    const rt = UI.median(rts);
    return { acc: correct / p.trials, rt, speedOk: rt <= p.limit * 0.7, score: Math.round(rt), scoreLabel: `${correct}/${p.trials}`, scoreName: 'correct' };
  },
});
