// Tiny SVG charts with hover tooltips. Single series each, so the title names the series.
const Charts = (() => {
  const NS = 'http://www.w3.org/2000/svg';
  const svg = (tag, attrs = {}) => { const n = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v); return n; };

  let tip = null;
  function tooltip() {
    if (!tip) { tip = UI.el('div', { class: 'chart-tip', role: 'status' }); document.body.append(tip); }
    return tip;
  }
  function showTip(e, html) {
    const t = tooltip(); t.innerHTML = html; t.style.display = 'block';
    const x = Math.min(window.innerWidth - t.offsetWidth - 8, e.clientX + 12);
    t.style.left = `${x}px`; t.style.top = `${e.clientY - t.offsetHeight - 10}px`;
  }
  function hideTip() { if (tip) tip.style.display = 'none'; }

  // bars: [{label, value, tip}], opts: {height, goal, unit}
  function bars(data, opts = {}) {
    const W = 640, H = opts.height || 190, pad = { l: 34, r: 8, t: 22, b: 24 };
    const max = Math.max(opts.goal || 0, ...data.map((d) => d.value), 1);
    const nice = Math.ceil(max / 5) * 5;
    const s = svg('svg', { viewBox: `0 0 ${W} ${H}`, class: 'chart', role: 'img', 'aria-label': opts.label || 'bar chart' });
    const iw = W - pad.l - pad.r, ih = H - pad.t - pad.b;
    const y = (v) => pad.t + ih - (v / nice) * ih;
    for (const g of [0, nice / 2, nice]) {
      s.append(svg('line', { x1: pad.l, x2: W - pad.r, y1: y(g), y2: y(g), class: 'grid' }));
      const t = svg('text', { x: pad.l - 6, y: y(g) + 4, class: 'axis', 'text-anchor': 'end' }); t.textContent = Math.round(g); s.append(t);
    }
    const bw = iw / data.length;
    data.forEach((d, i) => {
      const h = Math.max(0, ih - (y(d.value) - pad.t));
      const x = pad.l + i * bw + 2, w = Math.max(2, bw - 4);
      if (h > 0) {
        const r = Math.min(4, w / 2, h);
        // rounded top, square at the baseline
        const top = y(d.value), base = pad.t + ih;
        s.append(svg('path', { class: 'bar', d: `M${x},${base} V${top + r} Q${x},${top} ${x + r},${top} H${x + w - r} Q${x + w},${top} ${x + w},${top + r} V${base} Z` }));
      }
      if (data.length <= 14 || i % 2 === 0) { const t = svg('text', { x: x + w / 2, y: H - 6, class: 'axis', 'text-anchor': 'middle' }); t.textContent = d.label; s.append(t); }
      const hit = svg('rect', { x: pad.l + i * bw, y: pad.t, width: bw, height: ih, class: 'hit' });
      hit.addEventListener('pointermove', (e) => showTip(e, d.tip || `${d.label}: ${d.value}${opts.unit || ''}`));
      hit.addEventListener('pointerleave', hideTip);
      s.append(hit);
    });
    if (opts.goal) {
      s.append(svg('line', { x1: pad.l, x2: W - pad.r, y1: y(opts.goal), y2: y(opts.goal), class: 'goal' }));
      const t = svg('text', { x: W - pad.r, y: y(opts.goal) - 4, class: 'axis', 'text-anchor': 'end' }); t.textContent = `goal ${opts.goal}`; s.append(t);
    }
    return s;
  }

  // line: [{y, tip}] in order, opts: {height, min, max, label}
  function line(data, opts = {}) {
    const W = 640, H = opts.height || 140, pad = { l: 30, r: 12, t: 10, b: 14 };
    const s = svg('svg', { viewBox: `0 0 ${W} ${H}`, class: 'chart', role: 'img', 'aria-label': opts.label || 'line chart' });
    if (!data.length) return s;
    const lo = opts.min ?? Math.min(...data.map((d) => d.y)), hi = Math.max(opts.max ?? 0, ...data.map((d) => d.y), lo + 1);
    const iw = W - pad.l - pad.r, ih = H - pad.t - pad.b;
    const x = (i) => pad.l + (data.length === 1 ? iw / 2 : (i / (data.length - 1)) * iw);
    const y = (v) => pad.t + ih - ((v - lo) / (hi - lo)) * ih;
    for (const g of [lo, hi]) {
      s.append(svg('line', { x1: pad.l, x2: W - pad.r, y1: y(g), y2: y(g), class: 'grid' }));
      const t = svg('text', { x: pad.l - 6, y: y(g) + 4, class: 'axis', 'text-anchor': 'end' }); t.textContent = Math.round(g); s.append(t);
    }
    s.append(svg('path', { class: 'line', d: data.map((d, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(d.y).toFixed(1)}`).join(' ') }));
    const last = data[data.length - 1];
    s.append(svg('circle', { class: 'dot', cx: x(data.length - 1), cy: y(last.y), r: 4.5 }));
    const cross = svg('line', { class: 'cross', y1: pad.t, y2: pad.t + ih, x1: 0, x2: 0, visibility: 'hidden' });
    const mark = svg('circle', { class: 'dot', r: 4.5, visibility: 'hidden' });
    s.append(cross, mark);
    const hit = svg('rect', { x: pad.l, y: 0, width: iw, height: H, class: 'hit' });
    hit.addEventListener('pointermove', (e) => {
      const r = s.getBoundingClientRect();
      const px = ((e.clientX - r.left) / r.width) * W;
      const i = data.length === 1 ? 0 : Math.round(((px - pad.l) / iw) * (data.length - 1));
      const d = data[Math.max(0, Math.min(data.length - 1, i))], k = data.indexOf(d);
      cross.setAttribute('x1', x(k)); cross.setAttribute('x2', x(k)); cross.setAttribute('visibility', 'visible');
      mark.setAttribute('cx', x(k)); mark.setAttribute('cy', y(d.y)); mark.setAttribute('visibility', 'visible');
      showTip(e, d.tip || String(d.y));
    });
    hit.addEventListener('pointerleave', () => { hideTip(); cross.setAttribute('visibility', 'hidden'); mark.setAttribute('visibility', 'hidden'); });
    s.append(hit);
    return s;
  }

  return { bars, line, hideTip };
})();
