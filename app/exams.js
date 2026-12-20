// © 2026 MrtnsTrades · CRT Trading Course™ · All rights reserved. See LICENSE.
// Chart exams. Each exam() call builds fresh charts (new random noise), so retakes differ.
// Task kinds:
//   choice  – pick an answer            {options, answer, why}
//   candle  – click a candle            {check({i})}
//   price   – click a price level       {check({price}, chart)}
//   box     – drag a box over a zone    {check({box})}
//   number  – type a number             {check(value)}
//   replay  – press Next candle, then BUY/SELL on the right candle {start, entry, side}
//   show    – just shows a result, not scored
// setup(chart, st) prepares the chart. reveal(chart, st) shows the right answer.
(function () {
  const BLUE = '#2962ff', GREEN = '#089981', RED = '#f23645', GOLD = '#ffb74d', WHITE = '#ffffff';
  const ok = msg => ({ ok: true, msg });
  const no = msg => ({ ok: false, msg });
  const seed = () => Math.floor(Math.random() * 1e9);

  function rng(s) { s = (s >>> 0) || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  function gauss(r) { return Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(2 * Math.PI * r()); }

  // price path through waypoints {index: price}, with noise, turned into candles
  function walk(wp, n, sd, vol) {
    const r = rng(sd), ks = Object.keys(wp).map(Number).sort((a, b) => a - b);
    const cl = [];
    for (let i = 0; i < n; i++) {
      let a = ks[0], b = ks[ks.length - 1];
      for (const k of ks) { if (k <= i) a = k; if (k >= i) { b = k; break; } }
      const base = a === b ? wp[a] : wp[a] + (wp[b] - wp[a]) * (i - a) / (b - a);
      cl.push(wp[i] != null ? wp[i] : base + gauss(r) * vol * 0.6);
    }
    return cl.map((c, i) => {
      const o = i ? cl[i - 1] : c - gauss(r) * vol * 0.3;
      return { o, c, h: Math.max(o, c) + Math.abs(gauss(r)) * vol * 0.6, l: Math.min(o, c) - Math.abs(gauss(r)) * vol * 0.6 };
    });
  }
  const K = (o, h, l, c) => ({ o, h, l, c });
  // make candle i the highest (or lowest) point of its neighbourhood
  function peak(d, i, isHigh, w = 3) {
    for (let j = Math.max(0, i - w); j <= Math.min(d.length - 1, i + w); j++) {
      if (j === i) continue;
      if (isHigh) { d[j].h = Math.min(d[j].h, d[i].h - 0.08); d[j].o = Math.min(d[j].o, d[j].h); d[j].c = Math.min(d[j].c, d[j].h); }
      else { d[j].l = Math.max(d[j].l, d[i].l + 0.08); d[j].o = Math.max(d[j].o, d[j].l); d[j].c = Math.max(d[j].c, d[j].l); }
    }
  }
  function fix(d) { for (const c of d) { c.h = Math.max(c.h, c.o, c.c); c.l = Math.min(c.l, c.o, c.c); } return d; }
  function chain(parts) { // join candle lists so each part starts where the last ended
    const out = [];
    for (const p of parts) for (const c of p) out.push(c);
    for (let i = 1; i < out.length; i++) out[i].o = out[i - 1].c;
    return fix(out);
  }
  function zoneOf(d, a, b, demand) {
    let top = -Infinity, bot = Infinity;
    for (let i = a; i <= b; i++) {
      if (demand) { top = Math.max(top, d[i].o, d[i].c); bot = Math.min(bot, d[i].l); }
      else { top = Math.max(top, d[i].h); bot = Math.min(bot, d[i].o, d[i].c); }
    }
    return { top, bot, i0: a, i1: b };
  }
  function boxCheck(b, z, name) {
    const zh = z.top - z.bot, bh = b.top - b.bot;
    const overlap = Math.max(0, Math.min(b.top, z.top) - Math.max(b.bot, z.bot));
    if (b.i1 < z.i0 - 1 || b.i0 > z.i1 + 6) return no(`That box is not around the ${name} candles. Look for the small “pause” candles right before the big move.`);
    if (overlap / zh < 0.5) return no(`Close, but your box misses most of the ${name} zone. Cover the small pause candles, from their lowest to their highest point.`);
    if (bh > 3 * zh + (z.slack ?? 0.4)) return no('Your box is much too tall. A zone is only the small pause, not the whole move.');
    return ok(`Yes! That is the ${name} zone: the pause right before the big move.`);
  }
  const small = (d, a, b, mid, s) => { for (let i = a; i <= b; i++) { const o = mid + (s() - 0.5) * 0.2, c = mid + (s() - 0.5) * 0.2; d[i] = K(o, Math.max(o, c) + 0.12 + s() * 0.1, Math.min(o, c) - 0.12 - s() * 0.1, c); } };

  // ---------------------------------------------------------------- 1. Basics
  function basics() {
    const d = fix(walk({ 0: 100, 10: 103, 20: 99.5, 30: 104, 39: 102 }, 40, seed(), 0.45));
    const k = 24 + Math.floor(Math.random() * 10);
    if (d[k].h - d[k].l < 0.6) { d[k].h += 0.3; d[k].l -= 0.3; }
    const green = d[k].c >= d[k].o;
    return {
      title: 'Exam 1: Basics', intro: 'Five small tasks about candles. Click on the chart when it asks you to.',
      tasks: [
        { kind: 'candle', q: 'Click any <b>green</b> candle (a candle where price went up).', setup: ch => ch.setData(d),
          check: p => d[p.i].c >= d[p.i].o ? ok('Yes! Green = it closed higher than it opened.') : no('That one is red: it closed lower than it opened. Try a green one.') },
        { kind: 'price', q: 'The yellow frame marks one candle. Click exactly on its <b>HIGH</b>: the very top of its wick.', setup: ch => { ch.highlight = k; ch.draw(); },
          check: (p, ch) => ch.pxDist(p.price, d[k].h) <= 10 ? ok('Correct, that is the high.') : no(p.price < d[k].h ? 'A bit too low. The high is the very TOP of the thin line.' : 'A bit too high. The high is where the wick ends.'),
          reveal: ch => ch.lines.push({ price: d[k].h, color: BLUE, label: 'HIGH' }) },
        { kind: 'price', q: 'Now click its <b>LOW</b>: the very bottom of its wick.',
          check: (p, ch) => ch.pxDist(p.price, d[k].l) <= 10 ? ok('Correct, that is the low.') : no(p.price > d[k].l ? 'A bit too high. The low is the very BOTTOM of the wick.' : 'A bit too low. The low is where the wick ends.'),
          reveal: ch => ch.lines.push({ price: d[k].l, color: BLUE, label: 'LOW' }) },
        { kind: 'choice', q: 'Is the marked candle <b>green</b> or <b>red</b>?', options: ['Green: price went up', 'Red: price went down'], answer: green ? 0 : 1,
          wrong: green ? [null, 'It is green: its close is higher than its open, so price went up. Red would mean it closed lower.'] : ['It is red: its close is lower than its open, so price went down. Green would mean it closed higher.', null],
          why: green ? 'It closed higher than it opened.' : 'It closed lower than it opened.' },
        { kind: 'choice', q: 'Your chart is on 5 minutes. How many 5m candles make one 1H candle?', options: ['6', '12', '60'], answer: 1, wrong: ['6 candles × 5 minutes = only 30 minutes. One hour has 60 minutes.', null, '60 would be 1-minute candles. With 5-minute candles it is 60 ÷ 5 = 12.'],
          why: '60 minutes ÷ 5 minutes = 12 candles.' }
      ]
    };
  }

  // ---------------------------------------------------------------- 2. Structure
  function structure() {
    const wp = { 0: 100, 8: 104, 14: 102, 22: 107, 28: 104.5, 36: 109, 44: 102.8, 50: 105.5, 58: 101.2 };
    const d = walk(wp, 60, seed(), 0.3);
    for (const i of [8, 22, 36, 50]) { d[i].h = wp[i] + 0.35; peak(d, i, true); }
    for (const i of [14, 28, 44, 58]) { d[i].l = wp[i] - 0.35; peak(d, i, false); }
    fix(d);
    const lvl = d[28].l;
    let brk = 37; while (brk < 59 && d[brk].c >= lvl) brk++;
    return {
      title: 'Exam 2: Market structure', intro: 'Read the stairs: higher highs, higher lows, and where the trend breaks.',
      tasks: [
        { kind: 'choice', q: 'Look at the <b>left part</b> of the chart, up to the highest point. What trend is it?', setup: ch => ch.setData(d),
          options: ['Up trend: higher highs + higher lows', 'Down trend: lower highs + lower lows', 'Sideways'], answer: 0, wrong: [null, 'A down trend needs LOWER highs and lower lows. Here every new high and every new low is higher than the one before.', 'Sideways means the highs and lows stay at about the same price. Here they keep climbing, like stairs going up.'],
          why: 'Every high and every low is higher than the one before: stairs going up.' },
        { kind: 'candle', q: 'Click the <b>last higher low</b> before the big drop (the last low of the up trend).',
          check: p => Math.abs(p.i - 28) <= 1 ? ok('Yes! That is the last higher low. If price closes under it, the up trend is over.') : no(p.i > 36 ? 'That is after the top. Look for the last LOW before the highest point.' : 'That is an older low. Find the LAST one before the top.'),
          reveal: ch => ch.marks.push({ i: 28, price: d[28].l, text: 'last HL', color: GREEN, up: true }) },
        { kind: 'candle', q: 'The dashed line is that higher low. Click the <b>first candle that CLOSED under it</b>: the structure break.',
          setup: ch => { ch.lines.push({ price: lvl, color: GOLD, dash: true, label: 'last HL', i0: 28 }); ch.draw(); },
          check: p => p.i === brk ? ok('Correct! That close under the last higher low breaks the up trend.') : no(p.i < brk ? 'That candle did not CLOSE under the line yet. Look a bit further right.' : 'Price had already closed under the line earlier. Find the FIRST close under it.'),
          reveal: ch => ch.marks.push({ i: brk, price: d[brk].l, text: 'BREAK', color: RED, up: true }) },
        { kind: 'choice', q: 'After the break, price makes a <b>lower high</b>. What is the trend now?', options: ['Still up', 'Down'], answer: 1, wrong: ['The up trend ended the moment a candle closed under the last higher low. After that price made a lower high: that is a down trend.', null],
          why: 'The stairs broke and the next high was lower: now it is a down trend.' }
      ]
    };
  }

  // ---------------------------------------------------------------- 3. Stops & CRT range
  function rangeExam() {
    const a = walk({ 0: 105, 6: 100.4, 10: 103, 16: 100.4, 20: 103.6, 26: 100.4, 30: 104, 35: 103.4 }, 36, seed(), 0.3);
    a[6].l = 100.0; a[16].l = 100.04; a[26].l = 99.98;
    for (const i of [6, 16, 26]) peak(a, i, false, 2);
    fix(a);
    const lowLvl = 99.98;
    const s = rng(seed());
    const b = walk({ 0: 103, 4: 105, 8: 104.6 }, 9, seed(), 0.9);
    b[8] = K(b[7].c, Math.max(b[7].c, 104.6) + 0.8, 101.2, 101.8);
    for (let i = 0; i < 8; i++) { b[i].h = Math.min(b[i].h, 106.8); b[i].l = Math.max(b[i].l, 102.2 + s() * 0.4); }
    fix(b);
    const C1 = b[8], mid = (C1.h + C1.l) / 2;
    return {
      title: 'Exam 3: Stops & the CRT range', intro: 'Find where the stop losses hide, then mark a CRT range yourself.',
      tasks: [
        { kind: 'price', q: 'Price bounced 3 times from the same low. Many traders bought there. Click the price where most of their <b>STOP LOSSES</b> are waiting.',
          setup: ch => ch.setData(a),
          check: p => p.price < lowLvl + 0.06 && p.price > lowLvl - 1.3 ? ok('Yes! The stops sit just UNDER the equal lows. That pile of stops is what big players hunt.') : no(p.price >= lowLvl + 0.06 ? 'Buyers put their stops BELOW the lows, not above them.' : 'Too far down. They sit just under the lows.'),
          reveal: ch => ch.zones.push({ top: lowLvl, bot: lowLvl - 0.5, color: RED, label: 'stops' }) },
        { kind: 'price', q: 'New chart. <b>Every candle here is 4H.</b> The framed candle is <b>Candle 1</b>. Click its <b>HIGH</b>.',
          setup: ch => { ch.setData(b, { extra: 4 }); ch.highlight = 8; ch.draw(); },
          check: (p, ch) => ch.pxDist(p.price, C1.h) <= 10 ? ok('Correct: the CRT HIGH.') : no('Not quite. The high is the very top of the wick.'),
          reveal: ch => ch.lines.push({ price: C1.h, color: BLUE, label: 'HIGH' }) },
        { kind: 'price', q: 'Click its <b>LOW</b>.',
          check: (p, ch) => ch.pxDist(p.price, C1.l) <= 10 ? ok('Correct: the CRT LOW.') : no('Not quite. The low is the very bottom of the wick.'),
          reveal: ch => ch.lines.push({ price: C1.l, color: BLUE, label: 'LOW' }) },
        { kind: 'price', q: 'Now click its <b>50%</b>: exactly in the middle between the high and the low.',
          setup: ch => { if (!ch.lines.length) { ch.lines.push({ price: C1.h, color: BLUE, label: 'HIGH' }, { price: C1.l, color: BLUE, label: 'LOW' }); ch.draw(); } },
          check: (p, ch) => ch.pxDist(p.price, mid) <= 12 ? ok('Correct: the 50%. That is your first target later.') : no(p.price > mid ? 'A bit too high. Exactly halfway between the two lines.' : 'A bit too low. Exactly halfway between the two lines.'),
          reveal: ch => ch.lines.push({ price: mid, color: BLUE, dash: true, label: '50%' }) }
      ]
    };
  }

  // ---------------------------------------------------------------- 4. Sweep & bias
  function sweepExam() {
    const pre = () => { const p = walk({ 0: 103.4, 4: 105.2, 8: 104.4 }, 9, seed(), 0.7); for (const c of p) { c.l = Math.max(c.l, 102.2); c.h = Math.min(c.h, 106.2); } return p; };
    const C1 = K(104.4, 105.0, 101.5, 102.0);
    const A = chain([pre(), [C1, K(102.0, 102.9, 100.9, 102.6), K(102.6, 104.3, 102.4, 104.0)]]);
    const B = chain([pre(), [K(104.4, 105.0, 101.5, 102.0), K(102.0, 102.3, 100.5, 100.8), K(100.8, 101.0, 99.6, 99.9)]]);
    const C = chain([pre(), [K(104.4, 105.0, 101.5, 102.0), K(102.0, 102.9, 100.9, 102.6), K(102.6, 103.1, 102.0, 102.4), K(102.4, 102.5, 101.5, 101.7)]]);
    const lines = ch => { ch.lines.push({ price: 105.0, color: BLUE, label: 'HIGH', i0: 9 }, { price: 101.5, color: BLUE, label: 'LOW', i0: 9 }); ch.highlight = 9; ch.draw(); };
    return {
      title: 'Exam 4: Sweep & bias', intro: 'Spot the sweep, tell it apart from a breakout, and read the bias.',
      tasks: [
        { kind: 'candle', q: '<b>4H candles.</b> Candle 1 is framed and its high and low are the blue lines. Click the candle that <b>swept the low</b>.',
          setup: ch => { ch.setData(A, { visible: 11, extra: 4 }); lines(ch); },
          check: p => p.i === 10 ? ok('Yes! Its wick went under the low: the stop hunt.') : no('Look for the candle whose wick pokes UNDER the lower blue line.'),
          reveal: ch => ch.marks.push({ i: 10, price: A[10].l, text: 'sweep', color: GOLD, up: true }) },
        { kind: 'choice', q: 'Did that candle <b>close back inside</b> the range (above the low line)?', options: ['Yes', 'No'], answer: 0, wrong: [null, 'Look at the body, not the wick: the body ended above the low line. Only the thin wick went under it, so it closed back inside.'],
          why: 'Its body ended above the low line. Only the wick went under.' },
        { kind: 'choice', q: 'So what is the <b>bias</b>?', options: ['BUY bias', 'SELL bias', 'No bias'], answer: 0, wrong: [null, 'A SELL bias comes from the HIGH being swept. Here the LOW was swept and price closed back inside, so the sellers\u2019 stops are gone: that points UP.', 'There is a bias: a sweep plus a close back inside is exactly the signal. Low swept + close back inside = BUY bias.'],
          why: 'Low swept + close back inside = the sellers\u2019 stops are gone. Look for buys.' },
        { kind: 'choice', q: 'New chart. Look at the candle after Candle 1. Is this a <b>sweep</b> or a <b>breakout</b>?', setup: ch => { ch.setData(B, { visible: 11, extra: 4 }); lines(ch); },
          options: ['Sweep → buy idea', 'Breakout → no buy'], answer: 1, wrong: ['A sweep needs the candle to CLOSE back inside the range. This candle closed UNDER the low line, so it is a real breakout down: no buy.', null],
          why: 'It CLOSED under the low. A close through the level is a real breakout, not a sweep.' },
        { kind: 'choice', q: 'Last chart. The white line is where price is now. Which half of the range is it in?', setup: ch => { ch.setData(C, { extra: 4 }); lines(ch); ch.lines.push({ price: 103.25, color: '#6b8cff', dash: true, label: '50%', i0: 9 }, { price: C[12].c, color: WHITE, label: 'price now', i0: 10 }); ch.draw(); },
          options: ['Cheap half → buys are better here', 'Expensive half → sells are better here'], answer: 0, wrong: [null, 'The expensive half is ABOVE the 50% line. The white line is BELOW the 50%, between the 50% and the LOW: that is the cheap half, where buys are better.'],
          why: 'Price is under the 50%: the cheap half. Good place for buys.' }
      ]
    };
  }

  // ---------------------------------------------------------------- 5. Supply & demand
  function zonesExam() {
    const s = rng(seed());
    const d = walk({ 0: 105.6, 6: 102.0, 11: 102.0, 12: 103.6, 16: 105.4, 19: 107.2, 23: 107.2, 24: 105.4, 30: 103.6 }, 31, seed(), 0.25);
    small(d, 7, 10, 101.85, s);
    d[11] = K(101.85, 103.5, 101.75, 103.4);
    small(d, 20, 23, 107.25, s);
    d[24] = K(107.25, 107.35, 105.3, 105.4);
    chain([d]);
    const dz = zoneOf(d, 7, 10, true), sz = zoneOf(d, 20, 23, false);
    return {
      title: 'Exam 5: Supply & demand', intro: 'Draw the zones yourself: click and drag a box on the chart.',
      tasks: [
        { kind: 'box', q: 'Click and drag a box over the <b>DEMAND</b> zone: the small pause candles right before the big jump <b>up</b>.',
          setup: ch => ch.setData(d), check: p => boxCheck(p.box, dz, 'demand'),
          reveal: ch => ch.zones.push({ ...dz, i1: null, color: GREEN, label: 'DEMAND' }) },
        { kind: 'box', q: 'Now drag a box over the <b>SUPPLY</b> zone: the pause right before the big drop <b>down</b>.',
          setup: ch => { ch.userBox = null; ch.draw(); }, check: p => boxCheck(p.box, sz, 'supply'),
          reveal: ch => ch.zones.push({ ...sz, i1: null, color: RED, label: 'SUPPLY' }) },
        { kind: 'choice', q: 'Later, a 15m candle <b>closes all the way through</b> the demand zone. What now?', options: ['The zone is still good, buy there', 'The zone is dead. Look for the next one'], answer: 1,
          wrong: ['A close all the way through the zone means the buyers who were waiting there are used up. It is not a floor anymore.', null],
          why: 'A close through the zone means the buyers there are gone.' }
      ]
    };
  }

  // ---------------------------------------------------------------- 6. Entries (replay)
  function entriesExam() {
    const A = chain([
      walk({ 0: 104.2, 8: 102.4 }, 9, seed(), 0.25).map(c => (c.l = Math.max(c.l, 102.0), c)),
      [K(102.3, 102.4, 101.95, 102.05), K(102.05, 102.15, 101.45, 101.6), K(101.6, 102.35, 101.5, 102.25)],
      walk({ 0: 102.4, 12: 105.0 }, 13, seed(), 0.25).map(c => (c.l = Math.max(c.l, 101.95), c))
    ]);
    const zA = { top: 101.9, bot: 101.3 };
    const B = chain([
      walk({ 0: 103.6, 6: 102.6 }, 7, seed(), 0.2).map(c => (c.l = Math.max(c.l, 102.4), c)),
      [K(102.6, 102.7, 102.15, 102.25), K(102.25, 102.3, 101.3, 101.4), K(101.4, 101.6, 101.1, 101.5), K(101.5, 102.05, 101.45, 101.95), K(101.95, 102.0, 101.4, 101.5)],
      walk({ 0: 101.4, 12: 99.6 }, 13, seed(), 0.2).map(c => (c.h = Math.min(c.h, 101.8), c))
    ]);
    const zB = { top: 102.3, bot: 101.9 };
    return {
      title: 'Exam 6: Entries', intro: 'Replay mode: press “Next candle” to see one candle at a time. Press BUY or SELL at the exact moment the entry happens.',
      tasks: [
        { kind: 'replay', side: 'BUY', start: 9, entry: 11,
          q: '<b>BUY bias is confirmed</b> (a low was swept and the big candle closed back inside). The green box is a 15m demand zone. Wait for a <b>bounce</b>: price dips into the zone and a candle <b>closes back above</b> it. Then press BUY.',
          setup: ch => { ch.setData(A, { visible: 9 }); ch.zones.push({ ...zA, color: GREEN, label: '15m DEMAND' }); ch.draw(); },
          reveal: ch => { ch.visible = Math.max(ch.visible, 12); ch.marks.push({ i: 11, price: A[11].l, text: 'BUY here', color: GREEN, up: true }); } },
        { kind: 'replay', side: 'SELL', start: 7, entry: 11,
          q: '<b>SELL bias is confirmed.</b> The green box is a 15m demand zone below price. Wait for a <b>breakdown + retest</b>: a candle closes below the zone, price comes back into it, and a candle <b>closes back below</b> it. Then press SELL.',
          setup: ch => { ch.setData(B, { visible: 7 }); ch.zones.push({ ...zB, color: GREEN, label: '15m DEMAND' }); ch.draw(); },
          reveal: ch => { ch.visible = Math.max(ch.visible, 12); ch.marks.push({ i: 11, price: B[11].h, text: 'SELL here', color: RED, up: false }); } },
        { kind: 'choice', q: 'For that SELL, where does your <b>stop</b> go?', options: ['Just above the zone', 'Just below your entry', 'No stop needed'], answer: 0, wrong: [null, 'For a SELL, price going UP is what hurts you, so the stop goes ABOVE your entry, not below it.', 'Never trade without a stop. One trade without a stop can wipe out many good ones.'],
          why: 'If price climbs back above the zone, the idea was wrong. So the stop goes just above it.' }
      ]
    };
  }

  // ---------------------------------------------------------------- 7. Risk & the plan
  function riskExam() {
    const d = chain([
      walk({ 0: 104.5, 10: 101.6, 14: 100.6 }, 15, seed(), 0.3).map(c => (c.h = Math.min(c.h, 105.4), c.l = Math.max(c.l, 100.2), c)),
      [K(100.6, 100.8, 99.6, 100.4), K(100.4, 100.75, 100.35, 100.6), K(100.6, 100.8, 100.45, 100.55), K(100.55, 100.75, 100.4, 100.65), K(100.65, 102.3, 100.6, 102.2)],
      walk({ 0: 102.3, 4: 101.8 }, 5, seed(), 0.25).map(c => (c.l = Math.max(c.l, 101.2), c)),
      [K(101.8, 101.9, 100.55, 100.62), K(100.62, 101.5, 100.58, 101.4)]
    ]);
    const eI = 26, entry = +d[eI].c.toFixed(2);
    const z = { ...zoneOf(d, 16, 19, true), i1: null };
    return {
      title: 'Exam 7: Risk & the plan', intro: 'Place your own stop and targets, and work out the R.',
      tasks: [
        { kind: 'price', keepOwn: true, q: 'The CRT low got swept, price made a new demand zone (green) and bounced from it. You are buying at the white <b>ENTRY</b> line. Click where your <b>STOP</b> goes.',
          setup: (ch, st) => { ch.setData(d, { range: [98.8, 106.8] }); ch.zones.push({ ...z, color: GREEN, label: '15m DEMAND' }); ch.lines.push({ price: 106, color: BLUE, label: 'CRT HIGH' }, { price: 100, color: BLUE, label: 'CRT LOW' }, { price: entry, color: WHITE, label: 'ENTRY', i0: eI }); ch.draw(); },
          check: (p, ch, st) => {
            if (p.price >= z.bot) return no(p.price >= entry ? 'A stop for a BUY must be BELOW your entry.' : 'Still inside or above the zone. Put it just UNDER the zone.');
            if (p.price < z.bot - 0.8) return no('Too far down. Just under the zone is enough. A far stop = a big loss.');
            st.stop = p.price; ch.userLines = [{ price: p.price, color: RED, label: 'STOP' }]; ch.draw();
            return ok('Good stop: just under the zone. If price goes there, the idea was wrong.');
          },
          reveal: (ch, st) => { st.stop = z.bot - 0.15; ch.userLines = [{ price: st.stop, color: RED, label: 'STOP' }]; } },
        { kind: 'price', q: 'Click <b>TP1</b>: the 50% of the range (exactly between the two blue lines).',
          check: (p, ch) => ch.pxDist(p.price, 103) <= 12 ? ok('Correct: TP1 = the 50% = 103.00.') : no('TP1 is the middle between CRT HIGH (106) and CRT LOW (100).'),
          reveal: ch => ch.lines.push({ price: 103, color: GREEN, dash: true, label: 'TP1' }) },
        { kind: 'price', q: 'Click <b>TP2</b>: the other side of the range.',
          check: (p, ch) => ch.pxDist(p.price, 106) <= 10 ? ok('Correct: TP2 = the CRT HIGH.') : no('You are buying from the low side, so TP2 is the other side: the CRT HIGH.'),
          reveal: ch => ch.lines.push({ price: 106, color: GREEN, label: 'TP2' }) },
        { kind: 'number', q: s => `How many <b>R</b> is TP2 with your stop? (TP2 − entry) ÷ (entry − stop) = (106 − ${entry}) ÷ (${entry} − ${s.stop.toFixed(2)}). Round to 1 decimal.`,
          check: (v, ch, st) => { const a = (106 - entry) / (entry - st.stop); return Math.abs(v - a) <= 0.25 ? ok(`Correct: ${a.toFixed(1)}R. You risk 1 to make ${a.toFixed(1)}.`) : no(`Not quite. Try again: ${(106 - entry).toFixed(2)} ÷ ${(entry - st.stop).toFixed(2)}.`); },
          answerText: st => ((106 - entry) / (entry - st.stop)).toFixed(1) + 'R' },
        { kind: 'choice', q: 'You risk <b>$50</b>. TP2 is <b>2.5R</b>. How much do you make if TP2 is hit?', options: ['$50', '$125', '$250'], answer: 1, wrong: ['$50 is only your risk (1R). TP2 is 2.5R, so you make 2.5 × $50.', null, '$250 would be 5R. TP2 is 2.5R: 2.5 × $50 = $125.'],
          why: '2.5 × $50 = $125.' },
        { kind: 'choice', q: 'You lost 3 trades today. What do you do?', options: ['Trade bigger to win it back', 'Stop for today'], answer: 1, wrong: ['Trading bigger after losses is how accounts blow up. Losing streaks are normal: stop and come back tomorrow.', null],
          why: 'Trading bigger after losses is how accounts blow up. Tomorrow is a new day.' }
      ]
    };
  }

  // ---------------------------------------------------------------- 8. Final exam
  function finalExam() {
    const all = chain([
      walk({ 0: 103.6, 8: 102.4, 13: 100.6 }, 14, seed(), 0.25).map(c => (c.l = Math.max(c.l, 100.2), c.h = Math.min(c.h, 104.6), c)),
      [K(100.6, 100.8, 99.5, 100.4)],                                                           // 14: sweep of the 4H low
      [K(100.4, 100.75, 100.35, 100.6), K(100.6, 100.8, 100.45, 100.55), K(100.55, 100.75, 100.4, 100.65), K(100.65, 100.8, 100.5, 100.6)], // 15-18: pause = new demand
      [K(100.6, 102.2, 100.55, 102.1)],                                                         // 19: jump up
      walk({ 0: 102.2, 4: 102.5, 8: 101.9 }, 9, seed(), 0.22).map(c => (c.l = Math.max(c.l, 101.3), c)), // 20-28
      [K(101.9, 102.0, 100.55, 100.62), K(100.62, 101.4, 100.58, 101.3)],                       // 29 dip into zone, 30 close back above
      walk({ 0: 101.4, 12: 104.0, 24: 106.4 }, 25, seed(), 0.25).map(c => (c.l = Math.max(c.l, 100.95), c))
    ]);
    const entryIdx = 30;
    const z = zoneOf(all, 15, 18, true);
    const view = 29;
    const lines = ch => ch.lines.push({ price: 106, color: BLUE, label: '4H HIGH' }, { price: 103, color: BLUE, dash: true, label: '4H 50%' }, { price: 100, color: BLUE, label: '4H LOW' });
    return {
      title: 'Final exam: the full setup', intro: 'Everything together, from bias to result. The blue lines are the 4H CRT range. 4H structure is UP.',
      tasks: [
        { kind: 'choice', q: '<b>4H structure: UP.</b> Price swept the 4H low (100.00) and the 4H candle closed back inside. What is your bias?',
          setup: ch => { ch.setData(all, { visible: view, range: [98.8, 106.9] }); lines(ch); ch.marks.push({ i: 14, price: all[14].l, text: 'sweep', color: GOLD, up: true }); ch.draw(); },
          options: ['BUY bias', 'SELL bias', 'No trade'], answer: 0, wrong: [null, 'A SELL would need the HIGH swept and a DOWN structure. Here the LOW was swept and the structure is UP.', 'All the checks agree (structure up, low swept, close back inside), so there is a clear BUY bias.'],
          why: 'Up structure + low swept + close back inside: everything points up.' },
        { kind: 'box', q: 'Drag a box over the new <b>15m DEMAND zone</b>: the small pause right after the sweep, before the jump up.',
          check: p => boxCheck(p.box, z, 'demand'), reveal: ch => { ch.userBox = null; ch.zones.push({ ...z, i1: null, color: GREEN, label: '15m DEMAND' }); },
          after: ch => { ch.userBox = null; if (!ch.zones.length) ch.zones.push({ ...z, i1: null, color: GREEN, label: '15m DEMAND' }); ch.draw(); } },
        { kind: 'replay', side: 'BUY', start: view, entry: entryIdx, q: 'Replay: press <b>Next candle</b>. When price dips into the demand zone and a candle <b>closes back above</b> it, press BUY.',
          reveal: ch => { ch.visible = Math.max(ch.visible, entryIdx + 1); ch.marks.push({ i: entryIdx, price: all[entryIdx].l, text: 'BUY here', color: GREEN, up: true }); } },
        { kind: 'price', keepOwn: true, q: s => `You bought at <b>${all[entryIdx].c.toFixed(2)}</b>. Click where your <b>STOP</b> goes.`,
          setup: (ch, st) => { st.entry = all[entryIdx].c; ch.visible = entryIdx + 1; ch.lines.push({ price: st.entry, color: WHITE, label: 'ENTRY', i0: entryIdx }); ch.draw(); },
          check: (p, ch, st) => {
            if (p.price >= z.bot) return no('A BUY stop goes just UNDER the zone.');
            if (p.price < z.bot - 0.8) return no('Too far down. Just under the zone is enough.');
            st.stop = p.price; ch.userLines = [{ price: p.price, color: RED, label: 'STOP' }]; ch.draw(); return ok('Good stop.');
          },
          reveal: (ch, st) => { st.stop = z.bot - 0.15; ch.userLines = [{ price: st.stop, color: RED, label: 'STOP' }]; } },
        { kind: 'price', q: 'Click your <b>TP2</b> target.',
          check: (p, ch, st) => { if (ch.pxDist(p.price, 106) <= 10) { st.tp = 106; return ok('Correct: the 4H HIGH.'); } return no('TP2 = the other side of the 4H range.'); },
          reveal: (ch, st) => { st.tp = 106; } },
        { kind: 'show', q: 'Let\u2019s play the rest of the chart and see what happened…',
          setup: (ch, st) => {
            ch.visible = all.length; ch.lines.push({ price: st.tp || 106, color: GREEN, label: 'TP2' });
            let res = 'Still open at the end of the chart.';
            for (let i = entryIdx + 1; i < all.length; i++) {
              if (all[i].l <= st.stop) { res = `Stop hit: −1R. That happens. The plan was still right.`; ch.marks.push({ i, price: all[i].l, text: 'STOP', color: RED, up: true }); break; }
              if (all[i].h >= (st.tp || 106)) { const r = ((st.tp || 106) - st.entry) / (st.entry - st.stop); res = `TP2 hit: <b>+${r.toFixed(1)}R</b>. Risk 1, made ${r.toFixed(1)}.`; ch.marks.push({ i, price: all[i].h, text: 'TP2 ✓', color: GREEN, up: false }); break; }
            }
            st.result = res; ch.draw();
          },
          text: st => st.result }
      ]
    };
  }

  window.EXAMS = { basics, structure, rangeExam, sweepExam, zonesExam, entriesExam, riskExam, finalExam };
  // shared helpers for exams2.js (new exams, practice mode, daily challenge)
  window.EXH = { rng, gauss, walk, K, peak, fix, chain, zoneOf, boxCheck, small, ok, no };
})();
