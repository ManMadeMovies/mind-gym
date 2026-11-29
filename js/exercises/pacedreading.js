// READING: Paced Reading. A highlight sweeps through a short passage at a set speed (like running a
// finger under the words), then 4 questions check you understood it. Speed goes up only while
// comprehension stays high.
Exercises.push({
  id: 'pacedreading',
  name: 'Paced Reading',
  domain: 'reading',
  maxLevel: 20,
  blurb: 'Read faster without losing the meaning.',
  howTo: [
    'A short story appears. A highlight moves through it at a set speed: keep your eyes on it.',
    'When it reaches the end, the text disappears and you answer 4 questions.',
    'Speed only goes up while you keep understanding what you read.',
  ],
  params(L) {
    return {
      wpm: 140 + 15 * (L - 1),
      chunk: L <= 6 ? 3 : L <= 13 ? 4 : 5,
      hidePast: L >= 12,
    };
  },
  describe(L) { const p = this.params(L); return `${p.wpm} words per minute${p.hidePast ? ', read text fades away' : ''}`; },

  pickPassage() {
    const seen = Store.data.readingSeen || (Store.data.readingSeen = {});
    const all = ReadingData.passages;
    const fresh = all.filter((p) => !seen[p.id]);
    const choice = fresh.length ? UI.pick(fresh) : all.slice().sort((a, b) => seen[a.id] - seen[b.id])[0];
    seen[choice.id] = Date.now();
    return choice;
  },

  async run(stage, L, ctx) {
    const p = this.params(L);
    const passage = this.pickPassage();
    const words = passage.text.split(/\s+/);
    const msPerChunk = (p.chunk * 60000) / p.wpm;
    const textEl = UI.el('div', { class: 'read-text' });
    const spans = words.map((w) => UI.el('span', { class: 'rw' }, w + ' '));
    textEl.append(...spans);
    stage.append(UI.el('h2', { class: 'read-title' }, passage.title), UI.el('div', { class: 'read-wrap' }, textEl));
    const chunks = Math.ceil(words.length / p.chunk);
    for (let c = 0; c < chunks && !ctx.aborted; c++) {
      ctx.progress((c / chunks) * 0.6); ctx.info(`${p.wpm} wpm`);
      for (let k = 0; k < words.length; k++) {
        const ci = Math.floor(k / p.chunk);
        spans[k].className = ci === c ? 'rw now' : ci < c ? (p.hidePast ? 'rw gone' : 'rw past') : 'rw';
      }
      const now = spans[c * p.chunk];
      if (now && textEl.parentElement) {
        const wrap = textEl.parentElement;
        const top = now.offsetTop - wrap.clientHeight * 0.35;
        if (Math.abs(wrap.scrollTop - top) > 20) wrap.scrollTo({ top, behavior: 'smooth' });
      }
      await ctx.wait(msPerChunk);
    }
    if (ctx.aborted) return null;
    stage.replaceChildren();

    let correct = 0;
    const qs = passage.questions;
    const qEl = UI.el('div', { class: 'read-q' });
    const opts = UI.el('div', { class: 'read-opts' });
    stage.append(UI.el('div', { class: 'stage-main col' }, qEl, opts));
    for (let i = 0; i < qs.length && !ctx.aborted; i++) {
      ctx.progress(0.6 + (i / qs.length) * 0.4); ctx.info(`Question ${i + 1}/${qs.length}`);
      const q = qs[i];
      const order = UI.shuffle(q.options.map((o, k) => ({ o, right: k === 0 })));
      qEl.textContent = q.q;
      const buttons = order.map((x, k) => {
        const b = UI.el('button', { class: 'btn read-opt' }, UI.el('small', {}, `${k + 1}`), ' ', x.o);
        return { el: b, value: k };
      });
      opts.replaceChildren(...buttons.map((b) => b.el));
      const keys = {}; order.forEach((_, k) => { keys[String(k + 1)] = k; });
      const ans = await ctx.respond({ keys, buttons });
      if (ctx.aborted) break;
      const ok = order[ans.value] && order[ans.value].right;
      if (ok) correct++;
      ctx.feedback(ok);
      buttons.forEach((b, k) => { if (order[k].right) b.el.classList.add('good'); else if (k === ans.value) b.el.classList.add('bad'); });
      await ctx.wait(ok ? 600 : 1500);
    }
    if (ctx.aborted) return null;
    return {
      acc: correct / qs.length,
      speedOk: true,
      score: p.wpm,
      scoreLabel: `${p.wpm} wpm`,
      scoreName: 'reading speed',
      note: `"${passage.title}": ${correct} of ${qs.length} questions right.`,
    };
  },
});
