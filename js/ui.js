// Small UI toolkit: element builder, timing, input, sound, and the exercise runner.
// Every exercise file pushes its definition into this list.
const Exercises = [];
const UI = (() => {
  function el(tag, attrs = {}, ...kids) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === 'class') n.className = v;
      else if (k === 'style' && typeof v === 'object') Object.assign(n.style, v);
      else if (k.startsWith('on') && typeof v === 'function') n.addEventListener(k.slice(2), v);
      else if (k === 'html') n.innerHTML = v;
      else n.setAttribute(k, v === true ? '' : v);
    }
    for (const kid of kids.flat()) {
      if (kid == null || kid === false) continue;
      n.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
    }
    return n;
  }

  const rand = (n) => Math.floor(Math.random() * n);
  const pick = (arr) => arr[rand(arr.length)];
  function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rand(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const lerp = (a, b, t) => a + (b - a) * Math.max(0, Math.min(1, t));
  const median = (xs) => { if (!xs.length) return 0; const s = xs.slice().sort((a, b) => a - b); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
  const mean = (xs) => xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0;

  // ---- sound (tiny synthesized clicks; no files) ----
  let actx = null;
  function beep(kind) {
    if (!Store.settings.sound) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const o = actx.createOscillator(), g = actx.createGain();
      const f = { good: 880, bad: 220, tick: 660, up: 1046 }[kind] || 440;
      o.frequency.value = f; o.type = kind === 'bad' ? 'square' : 'sine';
      g.gain.setValueAtTime(0.0001, actx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.12, actx.currentTime + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + (kind === 'up' ? 0.35 : 0.12));
      o.connect(g).connect(actx.destination); o.start(); o.stop(actx.currentTime + 0.4);
    } catch (e) { /* sound is optional */ }
  }

  // ---- run context handed to each exercise ----
  function makeCtx(stage, bar, info) {
    const cleanups = [];
    const ctx = {
      aborted: false,
      stage,
      wait(ms) { return new Promise((r) => { const id = setTimeout(r, ms); cleanups.push(() => { clearTimeout(id); r(); }); }); },
      // Exact-ish display timing for very short flashes: waits whole animation frames.
      waitFrames(ms) {
        return new Promise((r) => {
          const start = performance.now();
          const step = (now) => { if (ctx.aborted || now - start >= ms - 4) r(); else requestAnimationFrame(step); };
          requestAnimationFrame(step);
        });
      },
      on(target, ev, fn, opts) { target.addEventListener(ev, fn, opts); cleanups.push(() => target.removeEventListener(ev, fn, opts)); },
      progress(f) { bar.style.width = `${Math.round(Math.max(0, Math.min(1, f)) * 100)}%`; },
      info(t) { info.textContent = t; },
      feedback(good) {
        beep(good ? 'good' : 'bad');
        stage.classList.remove('fb-good', 'fb-bad'); void stage.offsetWidth;
        stage.classList.add(good ? 'fb-good' : 'fb-bad');
      },
      // Wait for one answer from keys and/or buttons. Resolves {value, rt} or {value:null, rt} on timeout.
      respond({ timeout = 0, keys = {}, buttons = [], any = null } = {}) {
        return new Promise((resolve) => {
          const t0 = performance.now();
          let done = false, timer = null;
          const local = [];
          const finish = (value) => {
            if (done) return; done = true;
            clearTimeout(timer); local.forEach((f) => f());
            resolve({ value, rt: performance.now() - t0 });
          };
          const kd = (e) => {
            if (e.repeat) return;
            const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
            if (k in keys) { e.preventDefault(); finish(keys[k]); }
            else if (k === ' ' && ' ' in keys) { e.preventDefault(); finish(keys[' ']); }
          };
          document.addEventListener('keydown', kd);
          local.push(() => document.removeEventListener('keydown', kd));
          for (const { el: b, value } of buttons) {
            const h = (e) => { e.preventDefault(); finish(value); };
            b.addEventListener('pointerdown', h);
            local.push(() => b.removeEventListener('pointerdown', h));
          }
          if (any) {
            const h = (e) => { if (e.target.closest('button.quit')) return; e.preventDefault(); finish(any.value); };
            any.el.addEventListener('pointerdown', h);
            local.push(() => any.el.removeEventListener('pointerdown', h));
          }
          if (timeout > 0) timer = setTimeout(() => finish(null), timeout);
          cleanups.push(() => finish(null));
        });
      },
      _cleanup() { ctx.aborted = true; while (cleanups.length) { try { cleanups.pop()(); } catch (e) { /* ignore */ } } },
    };
    return ctx;
  }

  // ---- the exercise runner: intro -> countdown -> play -> result ----
  // opts: { onFinish(outcome), stepLabel }
  function runExercise(def, opts = {}) {
    const app = document.getElementById('app');
    const s = Store.ex(def.id);
    const level = s.level;
    app.replaceChildren(
      el('section', { class: 'card intro' },
        opts.stepLabel ? el('div', { class: 'step-label' }, opts.stepLabel) : null,
        el('div', { class: `domain-tag d-${def.domain}` }, Screens.DOMAIN_NAMES[def.domain]),
        el('h1', {}, def.name),
        el('p', { class: 'lead' }, def.blurb),
        el('div', { class: 'howto' }, el('h3', {}, 'How to play'), el('ul', {}, def.howTo.map((h) => el('li', {}, h)))),
        el('p', { class: 'level-line' }, `Level ${level} of ${def.maxLevel}`, def.describe ? ` — ${def.describe(level)}` : ''),
        el('div', { class: 'row' },
          el('button', { class: 'btn primary big', id: 'go' }, 'Start'),
          opts.onSkip ? el('button', { class: 'btn', onclick: opts.onSkip }, 'Skip') : null,
          el('button', { class: 'btn', onclick: () => (opts.onQuit ? opts.onQuit() : Screens.home()) }, opts.onQuit ? 'End workout' : 'Back'))));
    const go = document.getElementById('go');
    go.focus();
    go.addEventListener('click', () => play(def, level, opts));
  }

  async function play(def, level, opts) {
    const app = document.getElementById('app');
    const bar = el('div', { class: 'bar-fill' });
    const info = el('div', { class: 'play-info' });
    const stage = el('div', { class: 'stage' });
    let ctx = null;
    const quit = el('button', { class: 'btn quit', onclick: () => { if (ctx) ctx._cleanup(); document.body.classList.remove('playing'); runExercise(def, opts); } }, '✕');
    app.replaceChildren(el('section', { class: 'play' },
      el('div', { class: 'play-top' }, el('div', { class: 'play-name' }, `${def.name} · L${level}`), info, quit),
      el('div', { class: 'bar' }, bar), stage));
    document.body.classList.add('playing');

    // countdown
    for (const n of ['3', '2', '1']) {
      stage.replaceChildren(el('div', { class: 'countdown' }, n));
      beep('tick');
      await new Promise((r) => setTimeout(r, 600));
      if (!document.body.contains(stage)) return;
    }
    stage.replaceChildren();

    ctx = makeCtx(stage, bar, info);
    const onLeave = () => ctx._cleanup();
    document.addEventListener('mindgym:leave', onLeave);
    const t0 = Date.now();
    let result;
    try {
      result = await def.run(stage, level, ctx);
      document.removeEventListener('mindgym:leave', onLeave);
    } catch (e) {
      console.error(e);
      ctx._cleanup();
      document.body.classList.remove('playing');
      app.replaceChildren(el('section', { class: 'card' }, el('h2', {}, 'Something went wrong'), el('pre', {}, String(e && e.stack || e)),
        el('button', { class: 'btn', onclick: () => Screens.home() }, 'Home')));
      return;
    }
    const aborted = ctx.aborted;
    ctx._cleanup();
    document.body.classList.remove('playing');
    if (aborted || !result) return;

    const seconds = (Date.now() - t0) / 1000;
    result.seconds = Math.round(seconds);
    Store.addUsage(seconds);
    const outcome = def.custom ? def.finish(result, level) : Adaptive.update(def, result);
    if (opts.session) opts.session.items.push(outcome.record);
    Store.save();
    if (outcome.to > outcome.from) beep('up');
    showResult(def, result, outcome, opts);
  }

  function showResult(def, result, outcome, opts) {
    const app = document.getElementById('app');
    const v = outcome.verdict;
    const badge = { excel: '🌟 Excellent', hold: '✅ Good', tough: '💪 Tough', struggle: '🧗 Hard one' }[v] || '';
    app.replaceChildren(el('section', { class: 'card result' },
      el('div', { class: `domain-tag d-${def.domain}` }, def.name),
      el('div', { class: `verdict v-${v}` }, badge),
      el('div', { class: 'stats' },
        stat(`${Math.round(result.acc * 100)}%`, 'accuracy'),
        result.scoreLabel ? stat(result.scoreLabel, result.scoreName || 'score') : null,
        result.rt ? stat(`${Math.round(result.rt)} ms`, 'typical response') : null),
      result.note ? el('p', { class: 'note' }, result.note) : null,
      el('p', { class: 'lead' }, outcome.message),
      result.extra || null,
      el('div', { class: 'row' },
        opts.onFinish
          ? el('button', { class: 'btn primary big', id: 'next', onclick: () => opts.onFinish(outcome) }, opts.nextLabel || 'Next')
          : el('button', { class: 'btn primary big', id: 'next', onclick: () => runExercise(def, opts) }, 'Play again'),
        el('button', { class: 'btn', onclick: () => (opts.onQuit ? opts.onQuit() : Screens.home()) }, opts.onQuit ? 'End workout' : 'Home'))));
    const n = document.getElementById('next');
    setTimeout(() => n && n.focus(), 300);
  }

  function stat(big, small) { return el('div', { class: 'stat' }, el('div', { class: 'stat-big' }, big), el('div', { class: 'stat-small' }, small)); }

  function fmtMin(seconds) {
    const m = Math.round(seconds / 60);
    if (seconds > 0 && m === 0) return '<1 min';
    return `${m} min`;
  }

  return { el, rand, pick, shuffle, lerp, median, mean, beep, runExercise, stat, fmtMin };
})();
