// © 2026 MrtnsTrades · CRT Trading Course™ · All rights reserved. See LICENSE.
// Backtest mode: scroll through 60 days of real 5-minute candles, mark where you would BUY or SELL,
// then compare with where the course rules (the same scan as Real charts) found an entry.
(function () {
  const BT = {};
  const WIN = 96, STEP = 48, NEAR = 6;              // 8 hours on screen, move 4 hours, a mark within 30 minutes counts
  const GREEN = '#089981', RED = '#f23645', BLUE = '#2962ff', GOLD = '#ffb74d', GREY = '#8a8f9c';
  const cache = {};                                 // market id → { bars, setups, zones, h4 }
  const t = s => (window.t ? window.t(s) : s);

  async function load(m) {
    if (cache[m.id]) return cache[m.id];
    const raw = (window.__realData && window.__realData[m.sym]) || (window.market ? await window.market.get(m.sym) : null);
    if (!raw) throw new Error('Backtest mode only works in the installed app.');
    const bars = raw.map(([tt, o, h, l, c]) => ({ t: tt, o, h, l, c }));
    const R = window.REAL, h4 = R.group(bars, R.key4h).filter(c => c.n >= 30);
    const zones = R.zones(R.group(bars, t15 => Math.floor(t15 / 9e5) * 9e5));
    const setups = R.scan(bars).map(s => ({ i: s.entry, bull: s.bull, sweep: s.C2, range: s.C1 }));
    return (cache[m.id] = { bars, setups, zones, h4 });
  }

  const hm = ts => new Date(ts).toLocaleTimeString(window.I18N ? window.I18N.locale() : [], { hour: '2-digit', minute: '2-digit' });
  const day = ts => new Date(ts).toLocaleDateString(window.I18N ? window.I18N.locale() : [], { weekday: 'short', day: 'numeric', month: 'short' });

  BT.page = ctx => {
    const { view, P, esc } = ctx;
    const st = P.backtest || { setups: 0, hits: 0, extra: 0 };
    const pct = st.setups ? Math.round(st.hits / st.setups * 100) : 0;
    view.innerHTML = `<div class="head"><div><div class="kick">Backtest</div><h1>Backtest on real charts</h1>
      <div class="lead">Scroll through the last 60 days of real 5-minute candles, like you are watching it live. Mark every place where you would BUY or SELL with the course rules. Then press <b>Check</b> to see where the rules really found an entry.</div></div></div>
      <div class="stats"><div><b>${st.setups}</b><span>setups checked</span></div><div><b>${pct}%</b><span>found by you</span></div><div><b>${st.extra}</b><span>marks with no setup</span></div></div>
      <div class="row">${window.REAL.MARKETS.map(m => `<button class="btn gold" data-m="${m.id}">${esc(m.name)}</button>`).join('')}</div>
      <p class="hint">Blue lines = the high and low of the 4H candle before (the CRT range). Green and red boxes = the newest 15m demand and supply zone that is still valid (like the indicator). Needs internet the first time.</p>`;
    view.querySelectorAll('[data-m]').forEach(b => b.onclick = () => start(ctx, window.REAL.MARKETS.find(m => m.id === b.dataset.m)));
  };

  async function start(ctx, m) {
    const { view, esc, go } = ctx;
    view.innerHTML = `<div class="head"><div><div class="kick">Backtest · ${esc(m.name)}</div><h1>Loading real charts…</h1></div></div>`;
    let D;
    try { D = await load(m); } catch (e) {
      view.innerHTML = `<div class="head"><div><div class="kick">Backtest · ${esc(m.name)}</div><h1>Couldn't load the chart</h1><div class="lead">${esc(e.message || e)}. Check your internet connection and try again.</div></div></div><button class="btn" id="bk">Back</button>`;
      view.querySelector('#bk').onclick = () => go('backtest'); return;
    }
    const { bars, setups, zones, h4 } = D;
    const S = { pos: Math.min(bars.length, WIN + 24), side: null, marks: [], checkedTo: 0, found: 0, missed: 0, extra: 0, notes: [] };

    view.innerHTML = `<div class="exam"><div class="chartbox"><canvas id="cv"></canvas></div><div class="panel" id="panel"></div></div>`;
    const chart = new window.Chart(view.querySelector('#cv'));
    window.__chart = chart; window.__bt = { S, D };          // handy for automated tests
    const panel = view.querySelector('#panel');

    function draw() {
      const from = Math.max(0, S.pos - WIN), slice = bars.slice(from, S.pos), last = slice[slice.length - 1];
      const lo = Math.min(...slice.map(c => c.l)), hi = Math.max(...slice.map(c => c.h)), pad = (hi - lo) * 0.6;
      const xl = []; slice.forEach((c, i) => { const d = new Date(c.t); if (i > 4 && d.getMinutes() === 0 && d.getHours() % 2 === 0) xl.push({ i, text: hm(c.t) }); });
      chart.setData(slice.map(c => ({ o: c.o, h: c.h, l: c.l, c: c.c })), { dec: m.dec, xlabels: xl, title: `${m.name} · 5m · ${day(last.t)}`, extra: 4 });
      // the CRT range for each part of the screen: the high and low of the 4H candle before it
      let first = true;
      for (let k = 1; k < h4.length; k++) {
        const C2 = h4[k], C1 = h4[k - 1]; if (C2.end < slice[0].t || C2.t > last.t) continue;
        const i0 = Math.max(0, slice.findIndex(c => c.t >= C2.t)), j = slice.findIndex(c => c.t > C2.end), i1 = j < 0 ? slice.length - 1 : j - 1;
        for (const [p, lab] of [[C1.h, '4H HIGH'], [C1.l, '4H LOW']]) if (p > lo - pad && p < hi + pad) chart.segs.push({ i0, i1, price: p, color: BLUE, label: first || i1 - i0 > 20 ? lab : '' });
        first = false;
      }
      const live = zones.filter(z => z.made <= last.t && last.t < z.dead);   // like the indicator: the newest valid zone per side
      for (const z of [true, false].map(dem => live.filter(z => z.demand === dem).pop()).filter(Boolean)) if (z.bot < hi + pad && z.top > lo - pad) {
        const i0 = Math.max(0, slice.findIndex(c => c.t >= z.made));
        chart.zones.push({ top: z.top, bot: z.bot, i0, i1: slice.length - 1, color: z.demand ? GREEN : RED, label: z.demand ? '15m DEMAND' : '15m SUPPLY' });
      }
      chart.vlines = slice.map((c, i) => [c, i]).filter(([c]) => h4.some(k => k.t === c.t)).map(([, i]) => ({ i, color: '#5d606b', label: '' }));
      for (const mk of S.marks) if (mk.i >= from && mk.i < S.pos) {
        const c = bars[mk.i], col = mk.res === 'hit' ? GREEN : mk.res === 'extra' ? GREY : mk.bull ? GREEN : RED;
        chart.marks.push({ i: mk.i - from, price: mk.bull ? c.l : c.h, up: mk.bull, color: col, text: (mk.bull ? 'BUY' : 'SELL') + (mk.res === 'hit' ? ' ✓' : mk.res === 'extra' ? ' ✗' : '') });
      }
      for (const s of setups) if (s.shown && !s.hit && s.i >= from && s.i < S.pos) {
        const c = bars[s.i]; chart.marks.push({ i: s.i - from, price: s.bull ? c.l : c.h, up: s.bull, color: GOLD, text: t('missed') + ': ' + (s.bull ? 'BUY' : 'SELL') });
      }
      chart.mode = S.side ? 'candle' : null;
      chart.draw();
      side();
    }

    function side() {
      const from = Math.max(0, S.pos - WIN), open = S.marks.filter(x => !x.res).length;
      panel.innerHTML = `<div class="kick">Backtest · ${esc(m.name)}</div>
        <div class="q">${S.side ? `Click the candle where you would <b>${S.side}</b>.` : 'Move through the chart. When you see a setup, choose BUY or SELL and click the entry candle.'}</div>
        <div class="row"><button class="btn" id="back4">◀ 4h</button><button class="btn" id="fwd1">▶ 1h</button><button class="btn gold" id="fwd4">▶ 4h</button></div>
        <div class="row"><button class="btn ${S.side === 'BUY' ? 'gold' : ''}" id="mb">▲ Mark BUY</button><button class="btn ${S.side === 'SELL' ? 'gold' : ''}" id="ms">▼ Mark SELL</button></div>
        <button class="btn gold" id="chk">Check up to here${open ? ' (' + open + ')' : ''}</button>
        ${S.notes.length ? `<div class="fb info">${S.notes.slice(-4).join('<br>')}</div>` : ''}
        <div class="btscore"><span><b>${S.found}</b> found</span><span><b>${S.missed}</b> missed</span><span><b>${S.extra}</b> no setup</span></div>
        <p class="hint">${Math.round(S.pos / bars.length * 100)}% of 60 days · click a mark again to remove it</p>
        <button class="btn" id="bk">Back</button>`;
      const q = id => panel.querySelector(id);
      q('#back4').onclick = () => { S.pos = Math.max(WIN, S.pos - STEP); draw(); };
      q('#fwd1').onclick = () => { S.pos = Math.min(bars.length, S.pos + 12); draw(); };
      q('#fwd4').onclick = () => { S.pos = Math.min(bars.length, S.pos + STEP); draw(); };
      q('#mb').onclick = () => { S.side = S.side === 'BUY' ? null : 'BUY'; draw(); };
      q('#ms').onclick = () => { S.side = S.side === 'SELL' ? null : 'SELL'; draw(); };
      q('#chk').onclick = check;
      q('#bk').onclick = () => go('backtest');
    }

    chart.onPick = p => {
      if (!S.side) return;
      const from = Math.max(0, S.pos - WIN), i = from + p.i;
      if (i < S.checkedTo) { S.notes.push(t('That part is already checked. Move forward.')); return side(); }
      const old = S.marks.findIndex(x => !x.res && Math.abs(x.i - i) <= 1);
      if (old >= 0) S.marks.splice(old, 1); else S.marks.push({ i, bull: S.side === 'BUY' });
      window.FEATURES && window.FEATURES.sound && window.FEATURES.sound('tick');
      draw();
    };

    function check() {
      const to = S.pos, P = ctx.P, open = S.marks.filter(x => !x.res && x.i < to);
      const due = setups.filter(s => !s.shown && s.i < to - 2 && s.i >= S.checkedTo);
      let f = 0, mi = 0;
      for (const s of due) {
        s.shown = true;
        const mk = open.find(x => !x.res && x.bull === s.bull && Math.abs(x.i - s.i) <= NEAR);
        if (mk) { mk.res = 'hit'; s.hit = true; f++; } else mi++;
        const how = `${s.bull ? 'BUY' : 'SELL'} · ${t('4H sweep at')} ${hm(s.sweep.t)}–${hm(s.sweep.end)}, ${t('entry at')} ${hm(bars[s.i].t)}`;
        S.notes.push((mk ? '✓ ' : '✗ ' + t('Missed') + ': ') + how);
      }
      const ex = open.filter(x => !x.res); ex.forEach(x => { x.res = 'extra'; });
      if (!due.length && !ex.length) S.notes.push(t('No setups here yet. Keep going.'));
      if (ex.length) S.notes.push(t('Marks with no setup') + ': ' + ex.length + '. ' + t('Was there a 4H sweep + close back inside first?'));
      S.found += f; S.missed += mi; S.extra += ex.length; S.checkedTo = to;
      const b = P.backtest = P.backtest || { setups: 0, hits: 0, extra: 0 };
      b.setups += due.length; b.hits += f; b.extra += ex.length;
      if (window.FEATURES) { window.FEATURES.track(P, 'backtest', 'candle', f > 0 || (!due.length && !ex.length)); if (f && window.FEATURES.sound) window.FEATURES.sound('ok'); }
      ctx.save(); if (f) ctx.addXP(10 * f, 'backtest setup found');
      S.side = null; draw();
    }

    draw();
  }

  window.BACKTEST = BT;
})();
