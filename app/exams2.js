// © 2026 MrtnsTrades · CRT Trading Course™ · All rights reserved. See LICENSE.
// New exams (candles, sessions, top-down, psychology, news, plan) + the practice-trade generator.
(function () {
  const { rng, walk, K, fix, chain, zoneOf, boxCheck, small, ok, no } = window.EXH;
  const BLUE = '#2962ff', GREEN = '#089981', RED = '#f23645', GOLD = '#ffb74d', WHITE = '#ffffff', PURPLE = '#9575cd';
  const seed = () => Math.floor(Math.random() * 1e9);
  const clamp = (arr, lo, hi) => arr.map(c => { if (lo != null) c.l = Math.max(c.l, lo); if (hi != null) c.h = Math.min(c.h, hi); return c; });
  const clock = (n, startMin, stepMin, every) => {
    const out = [];
    for (let i = 0; i < n; i += every) { const m = (startMin + i * stepMin) % 1440; out.push({ i, text: String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0') }); }
    return out;
  };
  const isBullEngulf = (d, i) => i > 0 && d[i].c > d[i].o && d[i - 1].c < d[i - 1].o && d[i].c >= d[i - 1].o && d[i].o <= d[i - 1].c;
  const isInside = (d, i) => i > 0 && d[i].h <= d[i - 1].h && d[i].l >= d[i - 1].l;

  // ---------------------------------------------------------------- Candle types
  function candlesExam() {
    const A = chain([clamp(walk({ 0: 105, 9: 101.4 }, 10, seed(), 0.25), 101.2), [K(101.4, 101.55, 99.6, 101.45)], clamp(walk({ 0: 101.6, 8: 103.8 }, 9, seed(), 0.25), 101.2)]);
    const B = chain([clamp(walk({ 0: 99, 9: 102.6 }, 10, seed(), 0.25), null, 102.8), [K(102.6, 104.4, 102.5, 102.55)], clamp(walk({ 0: 102.4, 8: 100.4 }, 9, seed(), 0.25), null, 102.8)]);
    const Cd = walk({ 0: 100, 11: 100.5, 19: 103.2 }, 20, seed(), 0.3);
    Cd[12] = K(100.5, 102.45, 100.45, 102.4); chain([Cd]);
    // bullish engulfing, only one on the chart
    let D = chain([walk({ 0: 104.5, 8: 101.6 }, 9, seed(), 0.22), [K(101.6, 101.7, 100.7, 100.8), K(100.8, 102.0, 100.7, 101.9)], walk({ 0: 102.0, 8: 103.6 }, 9, seed(), 0.22)]);
    for (let pass = 0; pass < 6; pass++) { let bad = false; for (let i = 1; i < D.length; i++) if (i !== 10 && isBullEngulf(D, i)) { D[i].c = D[i].o + (D[i - 1].o - D[i].o) * 0.5; bad = true; } D = chain([D]); if (!bad) break; }
    // inside bar, only one on the chart
    let E = walk({ 0: 100, 10: 101, 19: 99.6 }, 20, seed(), 0.3);
    E[11] = K(E[10].c, E[10].c + 1.2, E[10].c - 1.0, E[10].c + 0.8);
    E[12] = K(E[10].c + 0.8, E[10].c + 1.0, E[10].c - 0.1, E[10].c + 0.4);
    E = chain([E]);
    for (let i = 1; i < E.length; i++) if (i !== 12 && isInside(E, i)) E[i].h = E[i - 1].h + 0.1;
    const F = chain([clamp(walk({ 0: 99, 9: 101.8 }, 10, seed(), 0.22), null, 102), [K(101.8, 103.9, 101.7, 103.7), K(103.7, 104.3, 103.4, 103.9), K(103.8, 104.0, 101.5, 101.7)], clamp(walk({ 0: 101.6, 7: 100.2 }, 8, seed(), 0.22), null, 102.5)]);
    const frame = (ch, i) => { ch.highlight = i; ch.draw(); };
    return {
      title: 'Exam: Candle types', intro: 'Name the candles and find the patterns on the chart.',
      tasks: [
        { kind: 'choice', q: 'What is the framed candle?', setup: ch => { ch.setData(A); frame(ch, 10); }, options: ['Hammer', 'Shooting star', 'Doji', 'Marubozu'], answer: 0,
          wrong: [null, 'A shooting star has its long wick UP, after a rise. This one has its long wick DOWN after a drop.', 'A doji has wicks on both sides and no real direction. This one has one long wick DOWN and its body at the top.', 'A marubozu is a big body with no wicks. This one is mostly wick.'],
          why: 'Long wick down after a drop, small body on top: a hammer. Buyers rejected the low prices.' },
        { kind: 'choice', q: 'And this one?', setup: ch => { ch.setData(B); frame(ch, 10); }, options: ['Hammer', 'Shooting star', 'Bullish engulfing'], answer: 1,
          wrong: ['A hammer has its long wick DOWN after a drop. This one has its long wick UP after a rise.', null, 'Engulfing is about two bodies. This is one candle with a long upper wick.'],
          why: 'Long wick up after a rise, small body at the bottom: a shooting star. Sellers rejected the high prices.' },
        { kind: 'choice', q: 'What kind of candle is framed now?', setup: ch => { ch.setData(Cd); frame(ch, 12); }, options: ['Doji: undecided', 'Marubozu: strong, one side in full control', 'Hammer'], answer: 1,
          wrong: ['A doji has a TINY body. This one has a big body.', null, 'A hammer has a long lower wick and a small body. This one is almost all body.'],
          why: 'A big body with almost no wicks: a marubozu. Buyers were in control the whole candle.' },
        { kind: 'candle', q: 'Click the <b>bullish engulfing</b> candle: a green candle whose body covers the whole red body before it.', setup: ch => ch.setData(D),
          check: p => p.i === 10 ? ok('Yes! Its green body covers the red body before it: buyers took over.') : no(D[p.i].c > D[p.i].o ? 'This green body does not cover the WHOLE red body before it. Look for a bigger one.' : 'A bullish engulfing is a GREEN candle. This one is red.'),
          reveal: ch => frame(ch, 10) },
        { kind: 'candle', q: 'Click the <b>inside bar</b>: the candle whose high AND low both stay inside the candle before it.', setup: ch => ch.setData(E),
          check: p => p.i === 12 ? ok('Correct. It fits completely inside the candle before it: price is resting.') : no('Compare it with the candle just before: its high must be lower AND its low must be higher.'),
          reveal: ch => frame(ch, 12) },
        { kind: 'choice', q: 'The 3 framed candles form which pattern?', setup: ch => { ch.setData(F); ch.zones.push({ top: 104.45, bot: 101.3, i0: 10, i1: 12, color: GOLD, dash: true }); ch.draw(); },
          options: ['Morning star', 'Evening star', 'Inside bar'], answer: 1,
          wrong: ['A morning star is big RED → small → big GREEN, at the bottom of a drop. This is the other way round, at the top of a rise.', null, 'An inside bar is 2 candles where the 2nd fits inside the 1st. These are 3 candles: big green, small, big red.'],
          why: 'Big green → small → big red at the top of a rise: an evening star. The rise is turning down.' },
        { kind: 'choice', q: 'When do you trade a candle pattern?', options: ['Every time you see one', 'Only when it lines up with your setup (sweep, zone, bias)'], answer: 1,
          wrong: ['Patterns appear all the time. On their own they are just a hint, not a reason to trade.', null],
          why: 'Patterns are extra confirmation. Your CRT setup always comes first.' }
      ]
    };
  }

  // ---------------------------------------------------------------- Sessions & timing
  function sessionsExam() {
    const asia = clamp(walk({ 0: 100, 8: 100.4, 16: 99.75, 24: 100.3, 32: 99.8, 35: 100.1 }, 36, seed(), 0.12), 99.5, 100.6);
    asia[10].h = 100.65; asia[20].l = 99.45;
    const d = chain([asia, [K(100.1, 100.3, 99.9, 100.0), K(100.0, 100.1, 99.6, 99.7), K(99.7, 99.8, 99.1, 99.6)], clamp(walk({ 0: 99.8, 12: 102.4 }, 13, seed(), 0.15), 99.6)]);
    const hiA = 100.65, loA = 99.45, xl = clock(d.length, 0, 15, 8);
    return {
      title: 'Exam: Sessions & timing', intro: 'Read the clock: sessions, the Asia range, and the London sweep. Times are your time (CET).',
      tasks: [
        { kind: 'choice', q: 'It is <b>10:00</b> your time. Which session is the main one?', setup: ch => ch.setData(d, { visible: 38, xlabels: xl }),
          options: ['Asia', 'London', 'New York'], answer: 1,
          wrong: ['Asia is about 00:00–09:00 your time. At 10:00 it is over.', null, 'New York only starts around 14:00 your time.'], why: 'London opens around 09:00 your time.' },
        { kind: 'choice', q: 'When are London AND New York both open (your time)?', options: ['00:00–09:00', '09:00–14:00', '14:00–18:00'], answer: 2,
          wrong: ['That is the Asia session.', 'That is London only. New York joins around 14:00.', null], why: '14:00–18:00: the overlap, the busiest hours of the day.' },
        { kind: 'box', q: 'This is a 15m chart with your clock along the bottom. Drag a box over the <b>Asia range</b>: all candles from 00:00 to 09:00, from their highest high to their lowest low.',
          check: p => { const b = p.box, cover = Math.max(0, Math.min(b.top, hiA) - Math.max(b.bot, loA)) / (hiA - loA);
            if (b.i0 > 10 || b.i1 < 26) return no('The Asia range is ALL the candles from 00:00 to 09:00. Make your box wider.');
            if (cover < 0.75) return no('Your box misses part of the range. Go from the highest high down to the lowest low of those candles.');
            if (b.top - b.bot > 1.9 * (hiA - loA)) return no('Too tall. Only from the highest high to the lowest low of Asia.');
            return ok('Yes! That is the Asia range. Stops sit just above its high and just under its low.'); },
          reveal: ch => { ch.userBox = null; ch.zones.push({ top: hiA, bot: loA, i0: 0, i1: 35, color: PURPLE, label: 'ASIA' }); } },
        { kind: 'candle', q: 'The dashed line is the London open (09:00). Click the candle that <b>swept the Asia low</b>.',
          setup: ch => { ch.userBox = null; if (!ch.zones.length) ch.zones.push({ top: hiA, bot: loA, i0: 0, i1: 35, color: PURPLE, label: 'ASIA' }); ch.visible = 41; ch.vlines.push({ i: 36, label: 'London 09:00', color: BLUE }); ch.draw(); },
          check: p => p.i === 38 ? ok('Correct! Its wick went under the Asia low and it closed back inside: a stop hunt at the London open.') : no(p.i < 36 ? 'That candle is still in Asia. Look after the London open line.' : 'Look for the wick that pokes UNDER the Asia low and closes back inside.'),
          reveal: ch => ch.marks.push({ i: 38, price: d[38].l, text: 'sweep', color: GOLD, up: true }) },
        { kind: 'choice', q: 'So which way do you look now?', options: ['Up: buys', 'Down: sells'], answer: 0,
          wrong: [null, 'The LOW was swept and price came back inside. Sellers\u2019 stops are gone: that points UP.'], why: 'Low swept + close back inside = look for buys.' },
        { kind: 'choice', q: 'When does the Nasdaq (US stock market) open, your time?', options: ['09:00', '14:30', '15:30'], answer: 2,
          wrong: ['09:00 is the London open.', '14:30 is when most US news comes out. The stock market opens one hour later.', null], why: '9:30 New York time = 15:30 your time.' }
      ]
    };
  }

  // ---------------------------------------------------------------- Top-down
  function topdownExam() {
    const D1 = fix(walk({ 0: 90, 3: 94, 5: 92.5, 8: 97, 9: 96.4, 11: 99 }, 12, seed(), 0.6));
    const pre = clamp(walk({ 0: 103.4, 4: 105.2, 8: 104.4 }, 9, seed(), 0.7), 102.2, 106.2);
    const H4 = chain([pre, [K(104.4, 105.0, 101.5, 102.0), K(102.0, 102.9, 100.9, 102.6), K(102.6, 104.3, 102.4, 104.0)]]);
    const s = rng(seed());
    const M15 = walk({ 0: 105.6, 6: 102.0 }, 7, seed(), 0.25);
    small(M15, 7, 10, 101.85, s); M15[11] = K(101.85, 103.5, 101.75, 103.4);
    const m15 = chain([M15, clamp(walk({ 0: 103.5, 9: 104.6 }, 10, seed(), 0.25), 102.8)]);
    const dz = zoneOf(m15, 7, 10, true);
    const M5 = chain([clamp(walk({ 0: 104.2, 8: 102.4 }, 9, seed(), 0.25), 102.0), [K(102.3, 102.4, 101.95, 102.05), K(102.05, 102.15, 101.45, 101.6), K(101.6, 102.35, 101.5, 102.25)], clamp(walk({ 0: 102.4, 12: 105.0 }, 13, seed(), 0.25), 101.95)]);
    return {
      title: 'Exam: Top-down', intro: 'One market, four timeframes: from the big map down to the entry.',
      tasks: [
        { kind: 'choice', q: 'Start with the map. What is the big trend on the <b>1D</b>?', setup: ch => ch.setData(D1, { title: '1D chart' }), options: ['Up', 'Down', 'Sideways'], answer: 0,
          wrong: [null, 'Down would need lower highs and lower lows. Here the highs and lows keep getting higher.', 'Sideways means the same highs and lows. Here they climb.'], why: 'Higher highs and higher lows: the big trend is up.' },
        { kind: 'candle', q: 'Zoom in to the <b>4H</b>. The framed candle is Candle 1. Click the candle that <b>swept its low</b>.',
          setup: ch => { ch.setData(H4, { visible: 11, extra: 4, title: '4H chart' }); ch.lines.push({ price: 105.0, color: BLUE, label: 'HIGH', i0: 9 }, { price: 101.5, color: BLUE, label: 'LOW', i0: 9 }); ch.highlight = 9; ch.draw(); },
          check: p => p.i === 10 ? ok('Yes: wick under the low, close back inside. With the 1D trend up, that is a strong BUY bias.') : no('Find the wick that pokes UNDER the lower blue line.'),
          reveal: ch => ch.marks.push({ i: 10, price: H4[10].l, text: 'sweep', color: GOLD, up: true }) },
        { kind: 'box', q: 'Now the <b>15m</b>. Drag a box over the <b>demand zone</b> you would buy from (the pause before the jump up).',
          setup: ch => ch.setData(m15, { title: '15m chart' }), check: p => boxCheck(p.box, dz, 'demand'),
          reveal: ch => ch.zones.push({ ...dz, i1: null, color: GREEN, label: 'DEMAND' }) },
        { kind: 'replay', side: 'BUY', start: 9, entry: 11, q: 'Finally the <b>5m</b>. The green box is that 15m demand zone. Press <b>Next candle</b>, and press BUY when a candle <b>closes back above</b> the zone after dipping into it.',
          setup: ch => { ch.setData(M5, { visible: 9, title: '5m chart' }); ch.zones.push({ top: 101.9, bot: 101.3, color: GREEN, label: '15m DEMAND' }); ch.draw(); },
          reveal: ch => { ch.visible = Math.max(ch.visible, 12); ch.marks.push({ i: 11, price: M5[11].l, text: 'BUY here', color: GREEN, up: true }); } },
        { kind: 'choice', q: 'Which order is right?', options: ['1D → 4H → 15m → 5m', '5m → 15m → 4H → 1D', 'Only the 5m'], answer: 0,
          wrong: [null, 'Starting on the 5m means you trade without the map. Always start big and zoom in.', 'The 5m alone shows no bias and no zones. You would be guessing.'], why: 'Map first, then the zone, then the entry.' }
      ]
    };
  }

  // ---------------------------------------------------------------- Psychology & journal
  function psychExam() {
    return {
      title: 'Exam: Psychology & journal', intro: 'Real situations. What does a calm, professional trader do?',
      tasks: [
        { kind: 'choice', q: 'You lost 2 trades today. A grade C setup appears and you feel you need a win.', options: ['Take it with double size to win it back', 'Skip it: grade C is not in your plan', 'Take it with normal size'], answer: 1,
          wrong: ['Double size after losses is the revenge loop. That is how accounts blow up.', null, 'Grade C setups are the weakest ones. Feeling you "need" a win is exactly when you should not trade.'], why: 'Only B or A+ setups, and never because you feel you need a win.' },
        { kind: 'choice', q: 'Your trade is at +1R. Price wobbles and you feel scared. Your plan says TP2.', options: ['Close it now, just to be safe', 'Follow the plan: stop and TP2 stay where they are'], answer: 1,
          wrong: ['Closing every winner early because of fear makes your wins small, while your losses stay full size.', null], why: 'The plan was made with a calm head. Fear is not a reason to change it.' },
        { kind: 'choice', q: 'Price already moved 3R without you. You feel you must get in now.', options: ['Jump in now before it goes further', 'That is FOMO: wait for the next setup'], answer: 1,
          wrong: ['Chasing means a bad price and a far stop. The entry was earlier.', null], why: 'Missed trades are free. Chased trades are expensive.' },
        { kind: 'choice', q: 'Your stop is about to be hit. You want to move it further away "to give it room".', options: ['Move it, it will turn around', 'Leave it: the idea was wrong'], answer: 1,
          wrong: ['Moving the stop turns a −1R loss into −2R, −3R or worse. Your stop is where the idea is proven wrong.', null], why: 'A stop is a promise to yourself. Never move it further away.' },
        { kind: 'choice', q: 'What do you write in your journal after a trade?', options: ['Only the result', 'Setup, grade, result in R, and how you felt'], answer: 1,
          wrong: ['The result alone teaches you nothing. Why you entered and how you felt shows your mistakes.', null], why: 'Write the why and the feeling. That is where the lessons are.' },
        { kind: 'choice', q: 'When is the best time to read back your journal?', options: ['Once a week, when you are calm', 'Only after a big loss'], answer: 0,
          wrong: [null, 'Right after a big loss you are emotional. Read it on a calm day, every week.'], why: 'A calm weekly review shows the mistakes that keep coming back.' }
      ]
    };
  }

  // ---------------------------------------------------------------- News events
  function newsExam() {
    const pre = walk({ 0: 100, 11: 100.2 }, 12, seed(), 0.06);
    const post = walk({ 0: 100.9, 27: 101.6 }, 27, seed(), 0.18);
    const d = chain([pre, [K(100.2, 102.0, 98.6, 100.8)], post]);
    const xl = clock(d.length, 13 * 60 + 30, 5, 6);
    return {
      title: 'Exam: News events', intro: 'Big US news, the clock, and what it does to the chart.',
      tasks: [
        { kind: 'choice', q: 'Which of these is big US news?', options: ['CPI (inflation)', 'The Asia session opening', 'A normal Tuesday lunch break'], answer: 0,
          wrong: [null, 'The Asia open happens every day. It is a session, not news.', 'Lunch breaks are quiet times, not news.'], why: 'CPI, NFP and FOMC are the big three.' },
        { kind: 'choice', q: 'At what time (your time) does most US news come out?', options: ['09:00', '14:30', '22:00'], answer: 1,
          wrong: ['09:00 is the London open. US news comes in the afternoon.', null, '22:00 is late in the US session. Most US news is at 14:30 your time.'], why: '8:30 New York time = 14:30 your time. FOMC is later: 20:00.' },
        { kind: 'candle', q: 'This 5m chart has your clock along the bottom. The CPI news came out at <b>14:30</b>. Click that candle.', setup: ch => ch.setData(d, { xlabels: xl }),
          check: p => p.i === 12 ? ok('Correct: the 14:30 candle.') : no('Read the clock at the bottom and find 14:30.'),
          reveal: ch => { ch.highlight = 12; } },
        { kind: 'choice', q: 'What happened on that candle?', setup: ch => { ch.highlight = 12; ch.draw(); }, options: ['Long wicks both ways: stops were hit on both sides', 'A calm, normal candle'], answer: 0,
          wrong: [null, 'Look at its wicks: much longer than every candle before it, up AND down.'], why: 'News candles whip both ways and hit stops on both sides.' },
        { kind: 'choice', q: 'Red news at 14:30. When do you take NO new trades?', options: ['From 14:00 to 15:00', 'Only at exactly 14:30'], answer: 0,
          wrong: [null, 'Prices get wild before AND after the release. Stay out from 30 minutes before to 30 minutes after.'], why: '30 minutes before to 30 minutes after.' },
        { kind: 'choice', q: 'What happens to the spread (your trading cost) around big news?', options: ['It gets much wider', 'It gets smaller'], answer: 0,
          wrong: [null, 'The opposite: brokers widen the spread when price jumps, so every trade costs more.'], why: 'Wider spread = more cost, and your stop can be hit by the spread alone.' }
      ]
    };
  }

  // ---------------------------------------------------------------- Trading plan
  function planExam() {
    return {
      title: 'Exam: Your trading plan', intro: 'Your plan is your boss. Test it. (Tip: fill in “My plan” in the menu if you haven\u2019t yet.)',
      tasks: [
        { kind: 'choice', q: 'When do you write or change your plan?', options: ['Before trading, with a calm head', 'During a trade, when you see what the market does'], answer: 0,
          wrong: [null, 'During a trade your emotions are high. Rules made then are bad rules.'], why: 'Calm head = good rules.' },
        { kind: 'choice', q: 'Your plan says gold and EUR/USD. A great-looking Nasdaq setup appears.', options: ['Take it, it looks great', 'Skip it: Nasdaq is not in your plan'], answer: 1,
          wrong: ['You don\u2019t know Nasdaq\u2019s rhythm as well. "Looks great" is not a rule.', null], why: 'Trade only the markets in your plan.' },
        { kind: 'choice', q: 'How much do you risk per trade?', options: ['1% of the account', '10% of the account'], answer: 0,
          wrong: [null, 'At 10%, five losses in a row (which happens) takes away about 40% of your account.'], why: '1% per trade: you can survive long losing streaks.' },
        { kind: 'choice', q: 'You hit 3 losses today. Your plan says stop after 3.', options: ['One more, the next one will win', 'Stop for the day'], answer: 1,
          wrong: ['"One more" is how small red days become big red days.', null], why: 'The daily limit protects you from yourself.' },
        { kind: 'choice', q: 'A setup appears at 22:30. Your plan\u2019s hours are 09:00–12:00 and 14:00–17:00.', options: ['Skip it', 'Take it, a setup is a setup'], answer: 0,
          wrong: [null, 'Your hours are in your plan for a reason: late moves are slower and fakier.'], why: 'Outside your hours = no trade.' }
      ]
    };
  }

  // ---------------------------------------------------------------- Prop firm rules
  function propExam() {
    return {
      title: 'Exam: Prop firm rules', intro: 'Daily loss limit, drawdown, and how to pass without blowing the account.',
      tasks: [
        { kind: 'number', q: 'Your challenge account is <b>$100,000</b> and the daily loss limit is <b>5%</b>. How many dollars may you lose in one day, at most?',
          check: v => Math.abs(v - 5000) < 1 ? ok('Correct: 5% of $100,000 = $5,000.') : no('5% of $100,000: 100,000 × 0.05.'), answerText: () => '$5,000' },
        { kind: 'choice', q: 'You are down <b>$4,200</b> today. The daily limit is <b>$5,000</b>. A good setup appears that risks <b>$1,000</b>.', options: ['Take it', 'Skip it and stop for today'], answer: 1,
          wrong: ['$4,200 + $1,000 = $5,200. If it loses, the account is gone. A good setup does not change the maths.', null], why: 'One loss would break the limit. Done for today.' },
        { kind: 'choice', q: 'An open trade is at <b>−$5,100</b> but you have not closed it. The daily limit is $5,000. Is the rule broken?', options: ['No, only closed trades count', 'Yes, open losses count too'], answer: 1,
          wrong: ['Most firms count your open (floating) loss. The rule breaks the moment it is touched.', null], why: 'Open trades count too.' },
        { kind: 'number', q: 'Trailing drawdown of <b>$3,000</b>. Your best balance so far was <b>$102,500</b>. Where is your floor now (in $)?',
          check: v => Math.abs(v - 99500) < 1 ? ok('Correct: $102,500 − $3,000 = $99,500.') : no('The floor is $3,000 under your best balance: 102,500 − 3,000.'), answerText: () => '$99,500' },
        { kind: 'choice', q: 'With a 5% daily limit, how much do you risk per trade?', options: ['0.5–1%', '5%'], answer: 0,
          wrong: [null, 'At 5% one loss ends the day, and one bad fill ends the account.'], why: 'Small risk keeps you far from the limits, even after a losing streak.' },
        { kind: 'choice', q: 'You are at <b>+7%</b>. The target is <b>+8%</b>. What do you do?', options: ['Double the size to finish today', 'Same size, same rules'], answer: 1,
          wrong: ['Doubling the size is how most challenges are lost right before the finish.', null], why: 'Pass slowly. Small risk, same rules, every day.' },
        { kind: 'choice', q: 'Red news (NFP) comes out in 10 minutes. You are in a challenge.', options: ['Wait until well after the news', 'Trade the spike, it moves fast'], answer: 0,
          wrong: [null, 'Many firms forbid news trading, and the spread alone can hit your stop.'], why: 'No new trades around red news.' }
      ]
    };
  }

  // ---------------------------------------------------------------- Practice trade (practice mode + daily challenge)
  // Builds a full CRT setup. dir = 'BUY' or 'SELL'. win decides how the chart continues after the entry.
  function scenario(r, dir, win) {
    const sd = () => Math.floor(r() * 1e9);
    const nA = 10 + Math.floor(r() * 6), nB = 7 + Math.floor(r() * 4);
    let d = chain([
      clamp(walk({ 0: 103.6, [Math.floor(nA * 0.6)]: 102.6, [nA - 1]: 100.6 }, nA, sd(), 0.25), 100.2, 104.6),
      [K(100.6, 100.8, 99.4 + r() * 0.2, 100.4)],
      [K(100.4, 100.75, 100.35, 100.6), K(100.6, 100.8, 100.45, 100.55), K(100.55, 100.75, 100.4, 100.65), K(100.65, 100.8, 100.5, 100.6)],
      [K(100.6, 102.2, 100.55, 102.1)],
      clamp(walk({ 0: 102.2, [Math.floor(nB / 2)]: 102.5, [nB - 1]: 101.9 }, nB, sd(), 0.22), 101.3, 103.2),
      [K(101.9, 102.0, 100.55, 100.62), K(100.62, 101.4, 100.58, 101.3)]
    ]);
    const sweepIdx = nA, entryIdx = nA + 1 + 4 + 1 + nB + 1;
    const zone = zoneOf(d, nA + 1, nA + 4, true);
    const after = win
      ? clamp(walk({ 0: 101.4, 10: 103.6, 22: 106.5 }, 24, sd(), 0.25), zone.bot + 0.08)
      : clamp(walk({ 0: 101.5, 4: 101.9, 11: zone.bot - 1.25, 20: zone.bot - 0.6 }, 22, sd(), 0.25), null, 104.5);
    d = chain([d, after]);
    let lo = 100, hi = 106, mid = 103;
    if (dir === 'SELL') { // mirror everything around the middle line
      d = d.map(c => K(206 - c.o, 206 - c.l, 206 - c.h, 206 - c.c));
      const zt = 206 - zone.bot, zb = 206 - zone.top; zone.top = zt; zone.bot = zb;
    }
    const off = Math.round((r() - 0.5) * 300) / 10; // shift the whole chart so every practice chart looks different
    d = d.map(c => K(c.o + off, c.h + off, c.l + off, c.c + off));
    zone.top += off; zone.bot += off; lo += off; hi += off; mid += off;
    return { d, dir, win, sweepIdx, entryIdx, zone, lo, hi, mid, view: entryIdx - 1 };
  }

  function practiceTasks(sc, title) {
    const buy = sc.dir === 'BUY', z = sc.zone, d = sc.d;
    const lines = ch => ch.lines.push({ price: sc.hi, color: BLUE, label: '4H HIGH' }, { price: sc.mid, color: BLUE, dash: true, label: '4H 50%' }, { price: sc.lo, color: BLUE, label: '4H LOW' });
    const span = sc.hi - sc.lo, dec = sc.dec ?? 2, far = span * 0.134, pad = span * 0.025;
    const range = [sc.lo - span * 0.2, sc.hi + span * 0.15];
    z.slack = z.slack ?? span * 0.067;
    return {
      title, intro: sc.real ? 'A real chart from the past. The blue lines are the real 4H CRT range. Do every step yourself, then see what really happened.' : `A full trade from start to finish. The blue lines are the 4H CRT range. The 4H structure is ${buy ? 'UP' : 'DOWN'}.`,
      tasks: [
        { kind: 'choice', q: `${sc.real ? '' : `<b>4H structure: ${buy ? 'UP' : 'DOWN'}.</b> `}Price swept the 4H ${buy ? 'low' : 'high'} and the 4H candle closed back inside. Your bias?`,
          setup: ch => { ch.setData(d, { visible: sc.view, range, dec }); lines(ch); ch.marks.push({ i: sc.sweepIdx, price: buy ? d[sc.sweepIdx].l : d[sc.sweepIdx].h, text: 'sweep', color: GOLD, up: buy }); ch.draw(); },
          options: ['BUY bias', 'SELL bias', 'No trade'], answer: buy ? 0 : 1,
          wrong: buy ? [null, 'A SELL needs the HIGH swept and a DOWN structure. Here the LOW was swept and the structure is UP.', 'Everything agrees here: structure up, low swept, close back inside. That is a BUY bias.']
            : ['A BUY needs the LOW swept and an UP structure. Here the HIGH was swept and the structure is DOWN.', null, 'Everything agrees here: structure down, high swept, close back inside. That is a SELL bias.'],
          why: buy ? 'Up structure + low swept + close back inside = BUY bias.' : 'Down structure + high swept + close back inside = SELL bias.' },
        { kind: 'box', q: `Drag a box over the new 15m <b>${buy ? 'DEMAND' : 'SUPPLY'} zone</b>: the small pause right after the sweep, before the big move ${buy ? 'up' : 'down'}.`,
          check: p => boxCheck(p.box, z, buy ? 'demand' : 'supply'),
          reveal: ch => { ch.userBox = null; ch.zones.push({ ...z, i1: null, color: buy ? GREEN : RED, label: buy ? '15m DEMAND' : '15m SUPPLY' }); },
          after: ch => { ch.userBox = null; if (!ch.zones.length) ch.zones.push({ ...z, i1: null, color: buy ? GREEN : RED, label: buy ? '15m DEMAND' : '15m SUPPLY' }); ch.draw(); } },
        { kind: 'replay', side: sc.dir, start: sc.view, entry: sc.entryIdx,
          q: `Replay: press <b>Next candle</b>. When price comes back into the zone and a candle <b>closes back ${buy ? 'above' : 'below'}</b> it, press ${sc.dir}.`,
          reveal: ch => { ch.visible = Math.max(ch.visible, sc.entryIdx + 1); ch.marks.push({ i: sc.entryIdx, price: buy ? d[sc.entryIdx].l : d[sc.entryIdx].h, text: sc.dir + ' here', color: buy ? GREEN : RED, up: buy }); } },
        { kind: 'price', keepOwn: true, q: S => `You ${buy ? 'bought' : 'sold'} at <b>${d[sc.entryIdx].c.toFixed(dec)}</b>. Click where your <b>STOP</b> goes.`,
          setup: (ch, S) => { S.entry = d[sc.entryIdx].c; ch.visible = sc.entryIdx + 1; ch.lines.push({ price: S.entry, color: WHITE, label: 'ENTRY', i0: sc.entryIdx }); ch.draw(); },
          check: (p, ch, S) => {
            const inside = buy ? p.price >= z.bot : p.price <= z.top, tooFar = buy ? p.price < z.bot - far : p.price > z.top + far;
            if (inside) return no(buy ? 'A BUY stop goes just UNDER the zone.' : 'A SELL stop goes just ABOVE the zone.');
            if (tooFar) return no('Too far away. Just past the zone is enough: a far stop means a big loss.');
            S.stop = p.price; ch.userLines = [{ price: p.price, color: RED, label: 'STOP' }]; ch.draw(); return ok('Good stop: just past the zone.');
          },
          reveal: (ch, S) => { S.stop = buy ? z.bot - pad : z.top + pad; ch.userLines = [{ price: S.stop, color: RED, label: 'STOP' }]; } },
        { kind: 'price', q: 'Click your <b>TP2</b> target.',
          check: (p, ch, S) => { const tp = buy ? sc.hi : sc.lo; if (ch.pxDist(p.price, tp) <= 10) { S.tp = tp; return ok(`Correct: the 4H ${buy ? 'HIGH' : 'LOW'}, the other side of the range.`); } return no(`TP2 = the other side of the 4H range: the 4H ${buy ? 'HIGH' : 'LOW'}.`); },
          reveal: (ch, S) => { S.tp = buy ? sc.hi : sc.lo; } },
        { kind: 'show', q: 'Let\u2019s play the rest of the chart…',
          setup: (ch, S) => {
            const tp = S.tp ?? (buy ? sc.hi : sc.lo);
            ch.visible = d.length; ch.lines.push({ price: tp, color: GREEN, label: 'TP2' });
            S.R = 0; S.result = 'Still open at the end of the chart.';
            for (let i = sc.entryIdx + 1; i < d.length; i++) {
              const hitStop = buy ? d[i].l <= S.stop : d[i].h >= S.stop, hitTp = buy ? d[i].h >= tp : d[i].l <= tp;
              if (hitStop) { S.R = -1; S.result = 'Stop hit: <b>−1R</b>. That happens. If you followed the steps, it was still a good trade.'; ch.marks.push({ i, price: buy ? d[i].l : d[i].h, text: 'STOP', color: RED, up: buy }); break; }
              if (hitTp) { S.R = Math.abs(tp - S.entry) / Math.abs(S.entry - S.stop); S.result = `TP2 hit: <b>+${S.R.toFixed(1)}R</b>.`; ch.marks.push({ i, price: buy ? d[i].h : d[i].l, text: 'TP2 ✓', color: GREEN, up: !buy }); break; }
            }
            ch.draw();
          },
          text: S => S.result + '<br><span class="hint">Practice charts end randomly in a win or a loss: this trains how you execute, not how to predict.</span>' }
      ]
    };
  }

  const practice = {
    // free practice: random direction and outcome
    random(n) { const r = rng(seed()); return practiceTasks(scenario(r, r() < 0.5 ? 'BUY' : 'SELL', r() < 0.5), `Practice trade #${n}`); },
    // daily challenge: the same chart for everyone on the same day
    daily(dateStr) { let h = 2166136261; for (const ch of dateStr) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; } const r = rng(h); return practiceTasks(scenario(r, r() < 0.5 ? 'BUY' : 'SELL', r() < 0.5), `Daily challenge · ${dateStr}`); }
  };

  window.EXAMS2 = { candlesExam, sessionsExam, topdownExam, psychExam, newsExam, planExam, propExam };
  practice.tasks = practiceTasks;   // used by real-chart practice
  window.PRACTICE = practice;
})();
