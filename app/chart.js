// © 2026 MrtnsTrades · CRT Trading Course™ · All rights reserved. See LICENSE.
// Tiny candlestick chart on a <canvas>, made for the exams.
// Draws candles, horizontal lines, zones (boxes), markers and a highlight,
// and reports what the student clicks: a candle, a price, or a dragged box.
(function () {
  const C = {
    bg: '#131722', grid: '#1e222d', text: '#9aa1b1', up: '#26a69a', dn: '#ef5350',
    cross: 'rgba(255,255,255,0.35)', hl: 'rgba(255,183,77,0.18)', hlEdge: '#ffb74d', user: '#ffffff'
  };

  class Chart {
    constructor(canvas) {
      this.cv = canvas;
      this.ctx = canvas.getContext('2d');
      this.candles = [];
      this.visible = 0;      // how many candles are shown (replay)
      this.slots = 0;        // fixed x-scale so the chart doesn't jump during replay
      this.lines = [];       // {price, color, dash, label, width}
      this.zones = [];       // {top, bot, i0, i1, color, label}
      this.marks = [];       // {i, price, text, color, up}
      this.highlight = null; // candle index
      this.userLines = [];   // lines the student placed
      this.userBox = null;   // box the student is dragging / dragged
      this.mode = null;      // 'candle' | 'price' | 'box' | null
      this.onPick = null;
      this.mouse = null;
      this.drag = null;
      this.pad = { l: 8, r: 74, t: 14, b: 14 };
      const ro = new ResizeObserver(() => this.resize());
      ro.observe(canvas.parentElement);
      canvas.addEventListener('mousemove', e => this.move(e));
      canvas.addEventListener('mouseleave', () => { this.mouse = null; this.draw(); });
      canvas.addEventListener('mousedown', e => this.down(e));
      window.addEventListener('mouseup', e => this.up(e));
      this.resize();
    }

    setData(candles, opts = {}) {
      this.candles = candles;
      this.visible = opts.visible ?? candles.length;
      this.slots = candles.length + (opts.extra ?? 12);
      this.lines = []; this.zones = []; this.marks = []; this.userLines = [];
      this.highlight = null; this.userBox = null;
      this.fixedRange = opts.range || null;
      this.dec = opts.dec ?? 2;            // price decimals (EUR/USD needs 5)
      this.xlabels = opts.xlabels || [];   // [{i, text}] clock along the bottom
      this.title = opts.title || '';       // big label top-left, e.g. '4H chart'
      this.vlines = [];                    // [{i, label, color}]
      this.segs = [];                      // [{i0, i1, price, color, label}] short horizontal lines (e.g. one 4H range at a time)
      this.pad.b = this.xlabels.length ? 30 : 14;
      this.draw();
    }

    resize() {
      const r = this.cv.parentElement.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      this.W = Math.max(300, r.width); this.H = Math.max(240, r.height);
      this.cv.width = this.W * dpr; this.cv.height = this.H * dpr;
      this.cv.style.width = this.W + 'px'; this.cv.style.height = this.H + 'px';
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.draw();
    }

    // ---- scales
    range() {
      if (this.fixedRange) return this.fixedRange;
      if (!this.candles.length && !this.lines.length) return [0, 1];
      let lo = Infinity, hi = -Infinity;
      for (const c of this.candles) { lo = Math.min(lo, c.l); hi = Math.max(hi, c.h); }
      for (const l of this.lines) { lo = Math.min(lo, l.price); hi = Math.max(hi, l.price); }
      for (const z of this.zones) { lo = Math.min(lo, z.bot); hi = Math.max(hi, z.top); }
      for (const l of this.segs || []) { lo = Math.min(lo, l.price); hi = Math.max(hi, l.price); }
      const p = (hi - lo) * 0.08 || 1;
      return [lo - p, hi + p];
    }
    x(i) { const w = (this.W - this.pad.l - this.pad.r) / this.slots; return this.pad.l + w * (i + 0.5); }
    cw() { return (this.W - this.pad.l - this.pad.r) / this.slots; }
    y(p) { const [lo, hi] = this.range(); return this.pad.t + (hi - p) / (hi - lo) * (this.H - this.pad.t - this.pad.b); }
    p(y) { const [lo, hi] = this.range(); return hi - (y - this.pad.t) / (this.H - this.pad.t - this.pad.b) * (hi - lo); }
    i(x) { return Math.round((x - this.pad.l) / this.cw() - 0.5); }
    pxDist(p1, p2) { return Math.abs(this.y(p1) - this.y(p2)); }

    // ---- input
    pos(e) { const r = this.cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
    move(e) {
      this.mouse = this.pos(e);
      if (this.drag) {
        const a = this.drag, b = this.mouse;
        this.userBox = { i0: Math.min(this.i(a.x), this.i(b.x)), i1: Math.max(this.i(a.x), this.i(b.x)), top: Math.max(this.p(a.y), this.p(b.y)), bot: Math.min(this.p(a.y), this.p(b.y)) };
      }
      this.draw();
    }
    down(e) {
      if (!this.mode) return;
      const m = this.pos(e);
      if (this.mode === 'box') { this.drag = m; this.userBox = null; return; }
      if (this.mode === 'candle') {
        const i = Math.max(0, Math.min(this.visible - 1, this.i(m.x)));
        this.onPick && this.onPick({ type: 'candle', i });
      } else if (this.mode === 'price') {
        this.onPick && this.onPick({ type: 'price', price: this.p(m.y) });
      }
    }
    up() {
      if (this.mode === 'box' && this.drag) {
        this.drag = null;
        if (this.userBox && this.userBox.top - this.userBox.bot > 0) this.onPick && this.onPick({ type: 'box', box: this.userBox });
        this.draw();
      }
    }

    // ---- drawing
    draw() {
      const g = this.ctx, W = this.W, H = this.H;
      if (!W) return;
      // colours follow the light / dark theme
      const cs = getComputedStyle(document.documentElement), light = document.documentElement.dataset.theme === 'light';
      const v = (k, d) => (cs.getPropertyValue(k).trim() || d);
      C.bg = v('--chart-bg', '#131722'); C.grid = v('--chart-grid', '#1e222d'); C.text = v('--chart-text', '#9aa1b1');
      C.cross = light ? 'rgba(0,0,0,0.35)' : 'rgba(255,255,255,0.35)'; C.user = light ? '#121212' : '#ffffff';
      const col = c => (light && /^#f{3,6}$/i.test(c) ? '#121212' : c);
      g.fillStyle = C.bg; g.fillRect(0, 0, W, H);
      const [lo, hi] = this.range();
      // grid + price scale
      const step = niceStep((hi - lo) / 7);
      if (!this.candles.length) { g.fillStyle = C.text; g.font = '15px Inter, system-ui, sans-serif'; g.textAlign = 'center'; g.fillText(window.I18N ? window.I18N.tr('No chart for this question') : 'No chart for this question', W / 2, H / 2); g.textAlign = 'left'; return; }
      g.font = '12px Figtree, system-ui, sans-serif'; g.textBaseline = 'middle';
      for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) {
        const yy = this.y(v);
        g.strokeStyle = C.grid; g.lineWidth = 1; g.beginPath(); g.moveTo(this.pad.l, yy); g.lineTo(W - this.pad.r, yy); g.stroke();
        g.fillStyle = C.text; g.fillText(v.toFixed(this.dec), W - this.pad.r + 8, yy);
      }
      // time labels + vertical lines
      g.font = '12px Figtree, system-ui, sans-serif';
      for (const t of this.xlabels || []) { const xx = this.x(t.i); g.strokeStyle = C.grid; g.beginPath(); g.moveTo(xx, this.pad.t); g.lineTo(xx, H - this.pad.b); g.stroke(); g.fillStyle = C.text; g.textAlign = 'center'; g.fillText(t.text, xx, H - 14); g.textAlign = 'left'; }
      for (const v of this.vlines || []) { const xx = this.x(v.i) - this.cw() / 2; g.strokeStyle = v.color; g.lineWidth = 1.5; g.setLineDash([5, 4]); g.beginPath(); g.moveTo(xx, this.pad.t); g.lineTo(xx, H - this.pad.b); g.stroke(); g.setLineDash([]); if (v.label) tagAt(g, xx + 4, this.pad.t + 14, v.label, v.color, 'left'); }
      // segments
      for (const sg of this.segs || []) {
        const x0 = this.x(sg.i0) - this.cw() / 2, x1 = this.x(sg.i1) + this.cw() / 2, yy = Math.round(this.y(sg.price)) + 0.5;
        g.strokeStyle = sg.color; g.lineWidth = 1.5; g.setLineDash([]); g.beginPath(); g.moveTo(x0, yy); g.lineTo(x1, yy); g.stroke();
        if (sg.label) { g.font = '600 10px Inter, sans-serif'; g.fillStyle = sg.color; g.textAlign = 'left'; g.fillText(window.I18N ? window.I18N.tr(sg.label) : sg.label, x0 + 3, yy - 4); }
      }
      // zones
      for (const z of this.zones) {
        const x0 = z.i0 == null ? this.pad.l : this.x(z.i0) - this.cw() / 2;
        const x1 = z.i1 == null ? W - this.pad.r : this.x(z.i1) + this.cw() / 2;
        g.fillStyle = hexA(z.color, 0.22); g.fillRect(x0, this.y(z.top), x1 - x0, this.y(z.bot) - this.y(z.top));
        g.strokeStyle = hexA(z.color, 0.8); g.lineWidth = 1; g.setLineDash(z.dash ? [6, 4] : []);
        g.strokeRect(x0, this.y(z.top), x1 - x0, this.y(z.bot) - this.y(z.top)); g.setLineDash([]);
        if (z.label) { g.fillStyle = z.color; g.font = 'bold 12px Figtree, system-ui'; g.fillText(z.label, x0 + 6, this.y(z.top) + 10); }
      }
      // highlight
      if (this.highlight != null && this.highlight < this.visible) {
        const c = this.candles[this.highlight], xx = this.x(this.highlight), w = this.cw();
        g.fillStyle = C.hl; g.fillRect(xx - w * 0.75, this.y(c.h) - 8, w * 1.5, this.y(c.l) - this.y(c.h) + 16);
        g.strokeStyle = C.hlEdge; g.lineWidth = 2; g.strokeRect(xx - w * 0.75, this.y(c.h) - 8, w * 1.5, this.y(c.l) - this.y(c.h) + 16);
      }
      // candles
      const w = Math.max(2, this.cw() * 0.62);
      for (let i = 0; i < this.visible; i++) {
        const c = this.candles[i], col = c.c >= c.o ? C.up : C.dn, xx = this.x(i);
        g.strokeStyle = col; g.lineWidth = Math.max(1, w / 6);
        g.beginPath(); g.moveTo(xx, this.y(c.h)); g.lineTo(xx, this.y(c.l)); g.stroke();
        const y0 = this.y(Math.max(c.o, c.c)), y1 = this.y(Math.min(c.o, c.c));
        g.fillStyle = col; g.fillRect(xx - w / 2, y0, w, Math.max(1.5, y1 - y0));
      }
      // lines
      const taken = []; // label spots already used, so labels at the same price sit side by side
      for (const l of [...this.lines, ...this.userLines]) {
        const yy = this.y(l.price);
        g.strokeStyle = col(l.color); g.lineWidth = l.width || 2; g.setLineDash(l.dash ? [7, 5] : []);
        g.beginPath(); g.moveTo(l.i0 != null ? this.x(l.i0) : this.pad.l, yy); g.lineTo(W - this.pad.r, yy); g.stroke(); g.setLineDash([]);
        if (l.label) {
          let xr = W - this.pad.r - 6;
          for (const t of taken) if (Math.abs(t.y - yy) < 20) xr = Math.min(xr, t.x0 - 6);
          taken.push({ y: yy, x0: tagAt(g, xr, yy, l.label, col(l.color), 'right') });
        }
      }
      // marks
      for (const m of this.marks) {
        const xx = this.x(m.i), yy = this.y(m.price);
        g.fillStyle = m.color; g.beginPath();
        if (m.up) { g.moveTo(xx, yy + 4); g.lineTo(xx - 7, yy + 16); g.lineTo(xx + 7, yy + 16); }
        else { g.moveTo(xx, yy - 4); g.lineTo(xx - 7, yy - 16); g.lineTo(xx + 7, yy - 16); }
        g.fill();
        if (m.text) tagAt(g, xx, m.up ? yy + 30 : yy - 30, m.text, m.color, 'center');
      }
      // student box
      if (this.userBox) {
        const b = this.userBox, x0 = this.x(b.i0) - this.cw() / 2, x1 = this.x(b.i1) + this.cw() / 2;
        g.fillStyle = light ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.12)'; g.fillRect(x0, this.y(b.top), x1 - x0, this.y(b.bot) - this.y(b.top));
        g.strokeStyle = C.user; g.lineWidth = 2; g.setLineDash([5, 4]); g.strokeRect(x0, this.y(b.top), x1 - x0, this.y(b.bot) - this.y(b.top)); g.setLineDash([]);
      }
      // ownership watermark
      g.font = '12px Figtree, system-ui, sans-serif'; g.fillStyle = 'rgba(154,161,177,0.35)'; g.textBaseline = 'alphabetic';
      g.fillText('CRT Trading Course™ · © MrtnsTrades', this.pad.l + 10, H - this.pad.b - 8); g.textBaseline = 'middle';
      if (this.title) { g.font = 'bold 22px Figtree, system-ui, sans-serif'; g.fillStyle = light ? '#8A6A1F' : '#D4AF54'; g.textBaseline = 'top'; g.fillText(window.I18N ? window.I18N.tr(this.title) : this.title, this.pad.l + 12, this.pad.t + 6); g.textBaseline = 'middle'; }
      // crosshair
      if (this.mouse && this.mode) {
        const m = this.mouse;
        g.strokeStyle = C.cross; g.lineWidth = 1; g.setLineDash([4, 4]);
        g.beginPath(); g.moveTo(this.pad.l, m.y); g.lineTo(W - this.pad.r, m.y); g.moveTo(m.x, this.pad.t); g.lineTo(m.x, H - this.pad.b); g.stroke(); g.setLineDash([]);
        tagAt(g, W - this.pad.r + 2, m.y, this.p(m.y).toFixed(this.dec), light ? '#555D6B' : '#434651', 'left');
      }
    }
  }

  function niceStep(raw) {
    const p = Math.pow(10, Math.floor(Math.log10(raw))), n = raw / p;
    return (n < 1.5 ? 1 : n < 3 ? 2 : n < 7 ? 5 : 10) * p;
  }
  function hexA(hex, a) {
    const h = hex.replace('#', ''); const n = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h, 16);
    return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`;
  }
  function tagAt(g, x, y, text, color, align) {
    if (window.I18N) text = window.I18N.tr(text);
    g.font = 'bold 12px Figtree, system-ui, sans-serif';
    const tw = g.measureText(text).width + 12, h = 20;
    const x0 = align === 'right' ? x - tw : align === 'center' ? x - tw / 2 : x;
    g.fillStyle = color; roundRect(g, x0, y - h / 2, tw, h, 5); g.fill();
    g.fillStyle = /^#f{3,6}$/i.test(color) ? '#111' : '#fff'; g.textBaseline = 'middle'; g.fillText(text, x0 + 6, y + 1);
    return x0;
  }
  function roundRect(g, x, y, w, h, r) {
    g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
  }

  window.Chart = Chart;
})();
