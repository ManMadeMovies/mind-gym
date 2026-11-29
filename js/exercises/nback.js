// MEMORY: N-Back (single, then dual). Hold a moving window of recent items in working memory.
Exercises.push({
  id: 'nback',
  name: 'N-Back',
  domain: 'memory',
  maxLevel: 18,
  blurb: 'Working memory: keep the last few things in mind while new ones arrive.',
  howTo: [
    'A square lights up in the grid, one after another.',
    'Press A / tap "Place match" when the square is in the SAME place as N steps ago.',
    'Dual levels also show a letter: press L / tap "Letter match" when the letter matches N steps ago.',
  ],
  BANDS: [
    { n: 1, dual: false }, { n: 2, dual: false }, { n: 2, dual: true },
    { n: 3, dual: false }, { n: 3, dual: true }, { n: 4, dual: true },
  ],
  LETTERS: ['C', 'H', 'K', 'L', 'Q', 'R', 'S', 'T'],
  params(L) {
    const b = this.BANDS[Math.min(this.BANDS.length - 1, Math.floor((L - 1) / 3))];
    return { ...b, interval: [3000, 2600, 2200][(L - 1) % 3], trials: 20 + b.n };
  },
  describe(L) { const p = this.params(L); return `${p.dual ? 'dual ' : ''}${p.n}-back, ${(p.interval / 1000).toFixed(1)} s per step`; },

  makeSeq(len, n, size, rate) {
    const s = [];
    for (let i = 0; i < len; i++) {
      if (i >= n && Math.random() < rate) s.push(s[i - n]);
      else { let v; do { v = UI.rand(size); } while (i >= n && v === s[i - n]); s.push(v); }
    }
    return s;
  },

  async run(stage, L, ctx) {
    const p = this.params(L);
    const grid = UI.el('div', { class: 'nb-grid' });
    const cells = [];
    for (let i = 0; i < 9; i++) { const c = UI.el('div', { class: i === 4 ? 'nb-cell centre' : 'nb-cell' }); grid.append(c); cells.push(c); }
    const posBtn = UI.el('button', { class: 'btn big' }, 'Place match ', UI.el('small', {}, '(A)'));
    const letBtn = p.dual ? UI.el('button', { class: 'btn big' }, 'Letter match ', UI.el('small', {}, '(L)')) : null;
    const hint = UI.el('div', { class: 'nb-hint' }, `Match = same as ${p.n} step${p.n > 1 ? 's' : ''} back`);
    stage.append(hint, UI.el('div', { class: 'stage-main' }, grid), UI.el('div', { class: 'answer-row' }, posBtn, letBtn));
    const spots = [0, 1, 2, 3, 5, 6, 7, 8];
    const pos = this.makeSeq(p.trials, p.n, 8, 0.3);
    const let_ = p.dual ? this.makeSeq(p.trials, p.n, this.LETTERS.length, 0.3) : null;
    const tally = () => ({ hit: 0, miss: 0, fa: 0, cr: 0 });
    const tp = tally(), tl = tally();
    let pressed = { pos: false, let: false };
    const press = (which, btn) => {
      if (pressed[which]) return;
      pressed[which] = true;
      btn.classList.add('pressed');
    };
    ctx.on(document, 'keydown', (e) => {
      const k = e.key.toLowerCase();
      if (k === 'a') press('pos', posBtn);
      if (k === 'l' && p.dual) press('let', letBtn);
    });
    ctx.on(posBtn, 'pointerdown', (e) => { e.preventDefault(); press('pos', posBtn); });
    if (letBtn) ctx.on(letBtn, 'pointerdown', (e) => { e.preventDefault(); press('let', letBtn); });
    const score = (t, isMatch, did) => { if (isMatch) did ? t.hit++ : t.miss++; else did ? t.fa++ : t.cr++; };

    for (let i = 0; i < p.trials && !ctx.aborted; i++) {
      ctx.progress(i / p.trials); ctx.info(`${i + 1}/${p.trials}`);
      pressed = { pos: false, let: false };
      posBtn.classList.remove('pressed', 'good', 'bad'); if (letBtn) letBtn.classList.remove('pressed', 'good', 'bad');
      const cell = cells[spots[pos[i]]];
      cell.classList.add('on');
      if (p.dual) cell.textContent = this.LETTERS[let_[i]];
      await ctx.wait(600);
      cell.classList.remove('on'); cell.textContent = '';
      await ctx.wait(p.interval - 600);
      if (ctx.aborted) break;
      if (i >= p.n) {
        const mp = pos[i] === pos[i - p.n];
        score(tp, mp, pressed.pos);
        if (pressed.pos || mp) posBtn.classList.add(mp === pressed.pos ? 'good' : 'bad');
        if (p.dual) {
          const ml = let_[i] === let_[i - p.n];
          score(tl, ml, pressed.let);
          if (pressed.let || ml) letBtn.classList.add(ml === pressed.let ? 'good' : 'bad');
        }
      }
    }
    if (ctx.aborted) return null;
    const bal = (t) => { const hr = t.hit + t.miss ? t.hit / (t.hit + t.miss) : 1; const cr = t.fa + t.cr ? t.cr / (t.fa + t.cr) : 1; return (hr + cr) / 2; };
    const acc = p.dual ? (bal(tp) + bal(tl)) / 2 : bal(tp);
    const caught = tp.hit + tl.hit, total = tp.hit + tp.miss + tl.hit + tl.miss, fa = tp.fa + tl.fa;
    return {
      acc,
      speedOk: true,
      score: p.n,
      scoreLabel: `${caught}/${total}`,
      scoreName: 'matches caught',
      note: `${fa} false alarm${fa === 1 ? '' : 's'}. Accuracy counts both catching matches and not pressing on non-matches.`,
    };
  },
});
