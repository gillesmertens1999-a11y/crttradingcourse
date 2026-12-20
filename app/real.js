// © 2026 MrtnsTrades · CRT Trading Course™ · All rights reserved. See LICENSE.
// Real-chart practice: finds real CRT setups in real 5-minute data, with the same rules as the indicator:
// 4H sweep + close back inside → 15m supply/demand zones → bounce or breakout + retest on the 5m.
(function (root) {
  const MARKETS = [
    { id: 'gold', name: 'Gold', sym: 'GC=F', dec: 1 },
    { id: 'eurusd', name: 'EUR/USD', sym: 'EURUSD=X', dec: 5 },
    { id: 'nasdaq', name: 'Nasdaq', sym: 'NQ=F', dec: 2 }
  ];
  const H = 3600e3;
  const nyFmt = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric' });
  const nyOffsetCache = new Map();
  // hours to add to UTC to get New York time (−5 in winter, −4 in summer), cached per UTC day
  function nyOffset(t) {
    const day = Math.floor(t / 86400e3);
    if (nyOffsetCache.has(day)) return nyOffsetCache.get(day);
    const probe = day * 86400e3 + 12 * H;
    const p = Object.fromEntries(nyFmt.formatToParts(new Date(probe)).map(x => [x.type, x.value]));
    const asUTC = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour);
    const off = Math.round((asUTC - probe) / H);
    nyOffsetCache.set(day, off); return off;
  }
  // group candles into buckets; key(t) gives the bucket start time
  function group(b, key) {
    const out = [];
    for (const c of b) {
      const k = key(c.t), last = out[out.length - 1];
      if (last && last.t === k) { last.h = Math.max(last.h, c.h); last.l = Math.min(last.l, c.l); last.c = c.c; last.end = c.t; last.n++; }
      else out.push({ t: k, o: c.o, h: c.h, l: c.l, c: c.c, end: c.t, n: 1 });
    }
    return out;
  }
  // 4H candles start at 18:00 New York (the futures day), then 22, 02, 06, 10, 14
  const key4h = t => { const o = nyOffset(t) * H, ny = t + o, start = Math.floor((ny - 18 * H) / (4 * H)) * 4 * H + 18 * H; return start - o; };
  const key15 = t => Math.floor(t / (15 * 60e3)) * 15 * 60e3;
  function atr(b, n = 14) {
    const out = []; let sum = 0; const q = [];
    for (let i = 0; i < b.length; i++) {
      const tr = i ? Math.max(b[i].h - b[i].l, Math.abs(b[i].h - b[i - 1].c), Math.abs(b[i].l - b[i - 1].c)) : b[i].h - b[i].l;
      q.push(tr); sum += tr; if (q.length > n) sum -= q.shift();
      out.push(q.length === n ? sum / n : NaN);
    }
    return out;
  }
  // 15m zones: 1–3 small base candles, then an impulse candle of at least 1.5× ATR that closes beyond the base
  function zones(b15) {
    const a = atr(b15), out = [];
    for (let j = 4; j < b15.length; j++) {
      const A = a[j - 1]; if (!(A > 0)) continue;
      const imp = b15[j]; if (imp.h - imp.l < 1.5 * A) continue;
      let n = 0, hi = -Infinity, lo = Infinity, bt = -Infinity, bb = Infinity;
      for (let i = j - 1; i >= Math.max(0, j - 3); i--) {
        const c = b15[i], r = c.h - c.l, body = Math.abs(c.c - c.o);
        if (r > 0 && body <= r * 0.5 && r <= A) { n++; hi = Math.max(hi, c.h); lo = Math.min(lo, c.l); bt = Math.max(bt, c.o, c.c); bb = Math.min(bb, c.o, c.c); } else break;
      }
      if (!n) continue;
      const baseStart = b15[j - n].t;
      if (imp.c > imp.o && imp.c > hi && bt > lo) out.push({ demand: true, top: bt, bot: lo, baseStart, made: imp.t + 15 * 60e3 });
      if (imp.c < imp.o && imp.c < lo && hi > bb) out.push({ demand: false, top: hi, bot: bb, baseStart, made: imp.t + 15 * 60e3 });
    }
    // a zone dies when a 15m candle closes through its far edge
    for (const z of out) {
      z.dead = Infinity;
      for (const c of b15) if (c.t >= z.made && (z.demand ? c.c < z.bot : c.c > z.top)) { z.dead = c.t + 15 * 60e3; break; }
    }
    return out;
  }
  const alive = (z, t) => z.made <= t && t < z.dead;

  // all real setups in the data
  function scan(b5) {
    const h4 = group(b5, key4h).filter(c => c.n >= 30); // skip broken 4H candles around market closes
    const b15 = group(b5, key15), zs = zones(b15), a5 = atr(b5), idx = new Map(b5.map((c, i) => [c.t, i]));
    const found = [];
    for (let k = 1; k < h4.length; k++) {
      const C1 = h4[k - 1], C2 = h4[k];
      if (C2.t - C1.t > 4 * H + 60e3) continue;            // not back to back (weekend gap)
      for (const bull of [true, false]) {
        const swept = bull ? C2.l < C1.l && C2.o >= C1.l && C2.c >= C1.l && C2.c <= C1.h : C2.h > C1.h && C2.o <= C1.h && C2.c <= C1.h && C2.c >= C1.l;
        if (!swept) continue;
        const confIdx = (idx.get(C2.end) ?? -1) + 1;          // first 5m candle after the 4H close
        if (confIdx <= 0 || confIdx >= b5.length - 40) continue;
        const far = bull ? C1.h : C1.l;
        let entry = -1, zone = null, state = 'watch', pz = null, retest = -1, touch = null, touchBar = -1;
        for (let i = confIdx; i < Math.min(b5.length, confIdx + 30); i++) {
          const c = b5[i], p = b5[i - 1];
          if (bull ? c.h >= far : c.l <= far) break;           // target reached before an entry: no trade
          const live = zs.filter(z => alive(z, c.t));
          if (state === 'watch') {
            const cross = live.filter(z => z.demand !== bull && (bull ? c.c > z.top && p.c <= z.top : c.c < z.bot && p.c >= z.bot));
            if (cross.length) { pz = cross[0]; state = 'broken'; continue; }
            if (!touch) { touch = live.find(z => z.demand === bull && c.l <= z.top && c.h >= z.bot) || null; touchBar = i; }
            if (touch) {
              if (bull ? c.c < touch.bot : c.c > touch.top) touch = null;
              else if (bull ? c.c > touch.top : c.c < touch.bot) { entry = i; zone = touch; break; }
              else if (i - touchBar >= 3) touch = null;
            }
          } else {
            const brk = bull ? c.c > pz.top : c.c < pz.bot, tch = bull ? c.l <= pz.top : c.h >= pz.bot, fail = bull ? c.c < pz.bot : c.c > pz.top;
            if (fail) { state = 'watch'; pz = null; continue; }
            if (state === 'broken' && tch) { if (brk) { entry = i; zone = pz; break; } state = 'retest'; retest = i; }
            else if (state === 'retest') { if (brk) { entry = i; zone = pz; break; } if (i - retest >= 3) state = 'broken'; }
          }
        }
        if (entry < 0) continue;
        const e = b5[entry].c, A = a5[entry] || 0, stop = bull ? zone.bot - 0.1 * A : zone.top + 0.1 * A;
        if ((bull ? e >= far || stop >= e : e <= far || stop <= e)) continue;
        found.push({ bull, C1, C2, confIdx, entry, zone, stop });
      }
    }
    return found;
  }

  // turn one setup into the chart + answers the practice exercise needs
  function scenario(b5, s, market) {
    const idx = new Map(b5.map((c, i) => [c.t, i]));
    const c1i = idx.get(C1Start(b5, s.C1.t)) ?? s.confIdx - 96;
    let zi0 = b5.findIndex(c => c.t >= s.zone.baseStart), zi1 = b5.findIndex(c => c.t >= s.zone.made) - 1;
    if (s.entry - zi0 > 220) return null;                          // zone too far back to show on one chart
    const from = Math.max(0, Math.min(c1i - 12, zi0 - 8)), to = Math.min(b5.length, s.entry + 70);
    const d = b5.slice(from, to).map(c => ({ o: c.o, h: c.h, l: c.l, c: c.c }));
    const sh = i => i - from;
    let sweepIdx = sh(s.confIdx - 1);
    for (let i = sh(idx.get(C1Start(b5, s.C2.t)) ?? s.confIdx - 48); i < sh(s.confIdx); i++) if (i >= 0 && (s.bull ? d[i].l <= d[sweepIdx].l : d[i].h >= d[sweepIdx].h)) sweepIdx = i;
    return {
      real: true, dec: market.dec, d, dir: s.bull ? 'BUY' : 'SELL', sweepIdx, view: sh(s.confIdx), entryIdx: sh(s.entry),
      zone: { top: s.zone.top, bot: s.zone.bot, i0: Math.max(0, sh(zi0)), i1: Math.max(0, sh(zi1)) },
      lo: s.C1.l, hi: s.C1.h, mid: (s.C1.h + s.C1.l) / 2, when: b5[s.entry].t, market: market.name
    };
  }
  function C1Start(b5, t) { const c = b5.find(x => x.t >= t); return c ? c.t : t; }

  root.REAL = { MARKETS, scan, scenario, group, key4h, zones };
})(typeof window !== 'undefined' ? window : globalThis);
