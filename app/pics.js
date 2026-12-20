// © 2026 MrtnsTrades · CRT Trading Course™ · All rights reserved. See LICENSE.
// Shows the lesson pictures (window.PICS) and translates the words on them.
// Labels with a coloured box get a box that fits the new text; text that would run off the picture is made smaller.
(function () {
  const roundRect = (x, y, w, h, r) => `M${x + r} ${y + h}H${x + w - r}Q${x + w} ${y + h} ${x + w} ${y + h - r}V${y + r}Q${x + w} ${y} ${x + w - r} ${y}H${x + r}Q${x} ${y} ${x} ${y + r}V${y + h - r}Q${x} ${y + h} ${x + r} ${y + h}Z`;
  function fit(svg) {
    const vb = svg.viewBox.baseVal, tr = window.I18N ? window.I18N.tr : s => s;
    const items = [...svg.querySelectorAll('text')].map(t => {
      const patch = t.parentNode.querySelector(':scope > g > path');
      const it = { t, patch, p0: patch ? patch.getBBox() : null, fs: parseFloat(t.style.fontSize) || 12 };
      const out = tr(t.textContent); if (out !== t.textContent) t.textContent = out;
      return it;
    });
    const pad = it => it.patch ? 0.35 * it.fs : 0;                      // the label box padding the pictures were drawn with
    const shrink = it => { it.fs *= 0.92; it.t.style.fontSize = it.fs + 'px'; };
    const box = it => { const b = it.t.getBBox(), q = pad(it); return { x: b.x - q, y: b.y, r: b.x + b.width + q, b: b.y + b.height }; };
    for (const it of items) for (let k = 0; k < 8; k++) { const r = box(it); if (r.x >= vb.x + 2 && r.r <= vb.x + vb.width - 2) break; shrink(it); }
    for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) for (let k = 0; k < 8; k++) {
      const a = box(items[i]), c = box(items[j]), v = Math.min(a.b, c.b) - Math.max(a.y, c.y);
      if (v < 0.5 * Math.min(a.b - a.y, c.b - c.y) || a.r + 3 <= c.x || c.r + 3 <= a.x) break;   // labels on one line that touch: make both smaller
      shrink(items[i]); shrink(items[j]);
    }
    for (const it of items) if (it.patch) { const b = it.t.getBBox(), q = pad(it); it.patch.setAttribute('d', roundRect(b.x - q, it.p0.y, b.width + 2 * q, it.p0.height, Math.min(4.5, it.p0.height / 2))); }
  }
  // fill every <div class="pic" data-pic="name.png"> inside el
  window.showPics = el => el.querySelectorAll('.pic[data-pic]').forEach(d => {
    const svg = (window.PICS || {})[d.dataset.pic]; if (!svg) return;
    d.innerHTML = svg; try { fit(d.querySelector('svg')); } catch (e) { /* the picture still shows in English */ }
  });
})();
