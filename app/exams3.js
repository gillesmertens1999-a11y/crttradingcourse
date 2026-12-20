// © 2026 MrtnsTrades · CRT Trading Course™ · All rights reserved. See LICENSE.
// Exams for: order types, which CRT level matters, the dollar (DXY), futures basics, trade management, drawdown maths.
(function () {
  const { walk, K, chain, ok, no } = window.EXH;
  const BLUE = '#2962ff', GREEN = '#089981', RED = '#f23645', GOLD = '#ffb74d', WHITE = '#ffffff';
  const seed = () => Math.floor(Math.random() * 1e9);
  const near = (v, a, tol) => Math.abs(v - a) <= tol;

  // ---------------------------------------------------------------- Order types
  function ordersExam() {
    const d = chain([walk({ 0: 104.2, 6: 102.6, 9: 100.3, 10: 100.25, 11: 100.35 }, 12, seed(), 0.18), walk({ 0: 100.4, 5: 102.8, 10: 103.6, 14: 102.1 }, 15, seed(), 0.2)]);
    const dz = { top: 100.6, bot: 100.0 }, sz = { top: 104.6, bot: 104.0 }, now = d[d.length - 1].c;
    return {
      title: 'Exam: Order types', intro: 'Market, limit and stop orders, and where each one goes.',
      tasks: [
        { kind: 'price', q: `Price is at <b>${now.toFixed(2)}</b>. Place a <b>BUY LIMIT</b> at the green demand zone: click inside it.`,
          setup: ch => { ch.setData(d, { range: [99.2, 105.4] }); ch.zones.push({ ...dz, i0: 8, i1: d.length + 6, color: GREEN, label: '15m DEMAND' }, { ...sz, i0: 2, i1: d.length + 6, color: RED, label: '15m SUPPLY' }); ch.lines.push({ price: now, color: WHITE, dash: true, label: 'PRICE NOW' }); },
          check: (p) => p.price >= dz.bot - 0.15 && p.price <= dz.top + 0.15 ? ok('Correct: a buy limit waits at the zone, below the price now.')
            : p.price > now ? no('A buy limit waits BELOW the price now, at the green zone.') : no('Click inside the green demand zone.'),
          reveal: ch => ch.userLines.push({ price: (dz.top + dz.bot) / 2, color: GREEN, label: 'BUY LIMIT' }) },
        { kind: 'choice', q: 'You want to SELL at the red supply zone above the price. Which order waits there?', options: ['Sell stop', 'Sell limit'], answer: 1,
          wrong: ['A sell stop sits BELOW the price and fires when price drops. Above the price you use a sell limit.', null], why: 'A sell limit waits for a higher (better) price.' },
        { kind: 'choice', q: 'Which order is the stop loss of a BUY?', options: ['A sell stop under your entry', 'A buy limit under your entry'], answer: 0,
          wrong: [null, 'A buy limit would BUY more when price falls. Your stop must SELL: a sell stop under the entry.'], why: 'The stop loss of a BUY is a sell stop below the entry.' },
        { kind: 'choice', q: 'Our entry comes when a candle <b>closes</b> back above the zone. Which order do you use?', options: ['A limit order far below', 'A market order right after the close'], answer: 1,
          wrong: ['A limit far below may never fill, and the signal is now.', null], why: 'Signal on the close → market order right away.' },
        { kind: 'choice', q: 'Your market order fills 0.30 worse than the price you saw on the chart. What is that?', options: ['Slippage', 'A mistake, the broker must pay it back'], answer: 0,
          wrong: [null, 'In fast markets fills can be a little worse. That is normal slippage.'], why: 'Slippage: a small, normal cost of fast markets.' },
        { kind: 'choice', q: 'You just entered. What now?', options: ['Wait a bit to see where it goes', 'Place the stop and the target right away'], answer: 1,
          wrong: ['A trade without a stop is the most dangerous moment of your day.', null], why: 'Enter, then stop and target straight away (a bracket).' }
      ]
    };
  }

  // ---------------------------------------------------------------- Which CRT level matters
  function levelsExam() {
    const d = chain([walk({ 0: 102.4, 5: 101.2, 9: 99.6, 10: 100.3 }, 11, seed(), 0.2), walk({ 0: 100.4, 4: 100.9, 7: 101.1 }, 8, seed(), 0.15)]);
    const entry = d[d.length - 1].c, d1 = 104.0;
    return {
      title: 'Exam: Which CRT level matters', intro: 'Big levels beat small ones, as signals and as walls.',
      tasks: [
        { kind: 'choice', q: 'Which sweep is the strongest signal?', options: ['A 30m sweep', 'A 1H sweep', 'A 1D sweep'], answer: 2,
          wrong: ['30m candles are small: their levels have the fewest stops.', '1H is fine, but the 1D candle is much bigger.', null], why: 'The bigger the candle, the more stops behind its high and low.' },
        { kind: 'price', q: `You <b>BUY</b> at the white line. Blue = the 4H range (TP2 = 4H HIGH 106). Gold = the <b>1D HIGH</b> at ${d1.toFixed(2)}. Click a smart <b>take profit</b>.`,
          setup: ch => { ch.setData(d, { range: [99, 107] }); ch.lines.push({ price: 106, color: BLUE, label: '4H HIGH' }, { price: 100, color: BLUE, label: '4H LOW' }, { price: d1, color: GOLD, label: '1D HIGH' }, { price: entry, color: WHITE, dash: true, label: 'ENTRY' }); },
          check: (p, ch) => p.price < d1 && p.price >= d1 - 0.6 ? ok('Correct: just before the 1D high. Big levels are walls.')
            : p.price >= d1 ? no('That is past the 1D high. Price often stops there: take profit just before it.') : no('You can aim higher: just before the 1D high.'),
          reveal: ch => ch.userLines.push({ price: d1 - 0.2, color: GREEN, label: 'TP' }) },
        { kind: 'choice', q: 'A 30m sweep says SELL, but the 4H and 1D bias say BUY. What do you do?', options: ['Skip it: small sweeps only count with the big bias', 'SELL, a sweep is a sweep'], answer: 0,
          wrong: [null, 'Small sweeps happen all the time. Against the big bias they are noise.'], why: 'Use 1H/30m sweeps only in the direction of the 4H and 1D bias.' },
        { kind: 'choice', q: 'A BUY setup appears right under a 1D high. Good place to buy?', options: ['Yes, it will break the high', 'No, there is no room to run'], answer: 1,
          wrong: ['Price often turns at a 1D high. You would buy right into a wall.', null], why: 'Don\u2019t buy right under a 1D high or sell right above a 1D low.' },
        { kind: 'choice', q: 'Why does the indicator draw only the 4H and 1D levels by default?', options: ['They are the levels that matter most', 'The small ones are wrong'], answer: 0,
          wrong: [null, 'Small levels are not wrong, just weaker and much more frequent.'], why: 'Fewer, stronger levels = a cleaner chart and better signals.' }
      ]
    };
  }

  // ---------------------------------------------------------------- The dollar (DXY)
  function dxyExam() {
    const d = chain([walk({ 0: 103.4, 8: 104.0, 15: 104.4 }, 16, seed(), 0.12), [K(104.4, 104.8, 104.15, 104.6), K(104.6, 105.15, 104.2, 104.35)]]);
    const C1 = d[d.length - 2];
    return {
      title: 'Exam: The dollar (DXY)', intro: 'Gold and EUR/USD against the dollar, and how to use DXY as an extra check.',
      tasks: [
        { kind: 'choice', q: 'This is <b>DXY on the 4H</b>. The last candle swept the high of the candle before it and <b>closed back inside</b>. What bias does the dollar have now?',
          setup: ch => { ch.setData(d, { title: 'DXY · 4H' }); ch.lines.push({ price: C1.h, color: BLUE, label: '4H HIGH' }, { price: C1.l, color: BLUE, label: '4H LOW' }); ch.highlight = d.length - 1; ch.draw(); },
          options: ['SELL bias: the dollar may drop', 'BUY bias: the dollar goes up'], answer: 0,
          wrong: [null, 'A high swept + close back inside is a SELL idea, on DXY too.'], why: 'Same CRT read as always: high swept + close back inside = SELL bias.' },
        { kind: 'choice', q: 'So the dollar may drop. What does that usually mean for <b>gold</b>?', options: ['Gold usually goes down', 'Gold usually goes up'], answer: 1,
          wrong: ['The other way round: gold and the dollar move like a seesaw.', null], why: 'Dollar down → gold usually up. It supports a gold BUY.' },
        { kind: 'choice', q: 'DXY is rising strongly. What does EUR/USD usually do?', options: ['Go down', 'Go up'], answer: 0,
          wrong: [null, 'EUR/USD is euro against dollar: a stronger dollar pushes it down.'], why: 'Dollar up → EUR/USD usually down.' },
        { kind: 'choice', q: 'You have a gold <b>SELL</b> setup, but DXY is falling hard. What do you do?', options: ['Double the size', 'Smaller size or skip: they disagree'], answer: 1,
          wrong: ['When the dollar and your gold idea disagree, the trade is weaker, not stronger.', null], why: 'DXY disagrees = weaker: smaller size or skip.' },
        { kind: 'choice', q: 'Does DXY decide the trade?', options: ['Yes, always follow DXY', 'No: your chart decides, DXY is an extra check'], answer: 1,
          wrong: ['The seesaw is not a law. Your own chart and setup come first.', null], why: 'DXY is an extra check, like Benner.' }
      ]
    };
  }

  // ---------------------------------------------------------------- Futures basics
  function futuresExam() {
    return {
      title: 'Exam: Futures basics', intro: 'Ticks, contracts, position size and rollover.',
      tasks: [
        { kind: 'number', q: 'Gold moves <b>3.0</b> points. One tick on gold is <b>0.10</b>. How many ticks is that?',
          check: v => near(v, 30, 0.01) ? ok('Correct: 3.0 ÷ 0.10 = 30 ticks.') : no('Divide the move by one tick: 3.0 ÷ 0.10.'), answerText: () => '30' },
        { kind: 'number', q: 'You hold <b>1 MNQ</b> (micro Nasdaq: 0.25 = $0.50). Price moves <b>20 points</b> against you. How many dollars is that?',
          check: v => near(v, 40, 0.01) ? ok('Correct: 20 ÷ 0.25 = 80 ticks × $0.50 = $40.') : no('First the ticks: 20 ÷ 0.25 = 80. Then × $0.50.'), answerText: () => '$40' },
        { kind: 'number', q: 'You risk <b>$300</b>. Your Nasdaq stop is <b>30 points</b>: on 1 MNQ that is 120 ticks × $0.50 = <b>$60</b>. How many MNQ contracts?',
          check: v => near(v, 5, 0.01) ? ok('Correct: $300 ÷ $60 = 5 MNQ.') : no('Risk ÷ risk per contract: $300 ÷ $60.'), answerText: () => '5' },
        { kind: 'choice', q: 'The size comes out at <b>0.6</b> contracts. What do you do?', options: ['Trade 1 contract', 'Skip it, or use a smaller (micro) contract'], answer: 1,
          wrong: ['1 contract would risk almost twice your plan. Always round down.', null], why: 'Under 1 = too big for this account. Round down, never up.' },
        { kind: 'choice', q: 'What is <b>margin</b>?', options: ['Money the broker holds while you are in a trade', 'The amount you will lose'], answer: 0,
          wrong: [null, 'Your stop decides what you can lose. Margin is only a deposit while the trade is open.'], why: 'Margin is a deposit. Your stop is your risk.' },
        { kind: 'choice', q: 'Your Nasdaq contract expires in March. It is the week before. What do you trade?', options: ['The next contract (June): roll over', 'The old one until the very last day'], answer: 0,
          wrong: [null, 'Near expiry the old contract gets thin and strange. Traders move to the next one before that.'], why: 'Roll over to the next contract before expiry.' }
      ]
    };
  }

  // ---------------------------------------------------------------- Trade management
  function manageExam() {
    const d = chain([walk({ 0: 101.2, 4: 100.4, 6: 101.0 }, 7, seed(), 0.15), walk({ 0: 101.0, 5: 102.2, 9: 103.05 }, 10, seed(), 0.18)]);
    return {
      title: 'Exam: Trade management', intro: 'Partials, breakeven, and when (not) to close early.',
      tasks: [
        { kind: 'price', q: 'Your plan: half at TP1, then the stop to breakeven. <b>TP1 was just hit</b> and you closed half. Click where your stop goes now.',
          setup: ch => { ch.setData(d, { range: [99.4, 106.6] }); ch.lines.push({ price: 106, color: GREEN, label: 'TP2' }, { price: 103, color: GREEN, dash: true, label: 'TP1' }, { price: 101, color: WHITE, dash: true, label: 'ENTRY' }, { price: 100, color: RED, label: 'STOP' }); },
          check: (p, ch) => ch.pxDist(p.price, 101) <= 12 ? ok('Correct: the stop moves to your entry. The rest of the trade can\u2019t lose anymore.')
            : p.price < 101 ? no('Higher: the plan says breakeven, that is your ENTRY line.') : no('Too high: right on your ENTRY (breakeven), not above it.'),
          reveal: ch => ch.userLines.push({ price: 101, color: GOLD, label: 'NEW STOP' }) },
        { kind: 'number', q: 'Half closed at TP1 (<b>+1.5R</b>), the other half at TP2 (<b>+3R</b>). What is the total for the trade, in R?',
          check: v => near(v, 2.25, 0.06) ? ok('Correct: ½ × 1.5 + ½ × 3 = 2.25R.') : no('Each half counts for half: 0.5 × 1.5 + 0.5 × 3.'), answerText: () => '2.25R' },
        { kind: 'number', q: 'Half closed at TP1 (<b>+1.5R</b>), the rest was stopped at breakeven (<b>0R</b>). Total, in R?',
          check: v => near(v, 0.75, 0.06) ? ok('Correct: ½ × 1.5 + ½ × 0 = 0.75R. Still a winner.') : no('0.5 × 1.5 + 0.5 × 0.'), answerText: () => '0.75R' },
        { kind: 'choice', q: 'The trade is at <b>+0.4R</b>. Move the stop to breakeven now?', options: ['Yes, safe is safe', 'No, wait for TP1 like the plan says'], answer: 1,
          wrong: ['Too early: normal wiggles will stop you out of good trades at 0.', null], why: 'Breakeven only after TP1.' },
        { kind: 'choice', q: 'Your trade is at <b>−0.7R</b>. You want to buy more to get a better average price.', options: ['Never add to a losing trade', 'Good idea, it will come back'], answer: 0,
          wrong: [null, 'Adding to a loser makes one bad trade a big loss. Your stop decides, not hope.'], why: 'Never add to a loser, never move the stop away.' },
        { kind: 'choice', q: 'Your trade is at +0.8R and pulls back a little. You feel nervous.', options: ['Close it to lock something in', 'Follow the plan: stop and targets stay'], answer: 1,
          wrong: ['Nervous is a feeling, not a rule. Closing early on feelings makes your wins small.', null], why: 'Close early for a rule, never for a feeling.' }
      ]
    };
  }

  // ---------------------------------------------------------------- Drawdown maths
  function drawdownExam() {
    return {
      title: 'Exam: Drawdown maths', intro: 'Why small losses matter so much.',
      tasks: [
        { kind: 'number', q: 'You lose <b>20%</b> of your account. How many % do you need to get back to the start?',
          check: v => near(v, 25, 0.6) ? ok('Correct: +25%. 80 × 1.25 = 100.') : no('From 80 back to 100: 20 ÷ 80.'), answerText: () => '25%' },
        { kind: 'number', q: 'You lose <b>50%</b>. How many % do you need to get back?',
          check: v => near(v, 100, 0.6) ? ok('Correct: +100%. Half the account has to double.') : no('From 50 back to 100: the account has to double.'), answerText: () => '100%' },
        { kind: 'choice', q: '10 losses in a row at <b>5%</b> risk per trade. About how much is gone?', options: ['About 10%', 'About 40%', 'About 5%'], answer: 1,
          wrong: ['That would be 1% risk per trade.', null, 'Every loss takes 5%: ten of them take about 40%.'], why: '0.95 to the power 10 ≈ 0.60: about 40% gone.' },
        { kind: 'choice', q: 'You are <b>8% down</b> this month. What do you do with your risk per trade?', options: ['Raise it to win it back', 'Lower it until you are back near your high'], answer: 1,
          wrong: ['Raising risk in a drawdown is the revenge loop.', null], why: 'Drawdown? Smaller size, same rules.' },
        { kind: 'choice', q: 'Win rate 40%. You just lost <b>7 trades in a row</b>, all by the rules. Is the strategy broken?', options: ['Yes, change everything today', 'Not by itself: streaks like this are normal'], answer: 1,
          wrong: ['With a 40% win rate, 6–8 losses in a row happen over a year. Check your rules first.', null], why: 'Losing streaks are part of it. Rule-breaking is what you fix.' },
        { kind: 'choice', q: 'You hit your <b>max monthly loss</b> (−6%).', options: ['Stop until next month', 'Trade bigger, the month is not over'], answer: 0,
          wrong: [null, 'The limit exists for exactly this moment.'], why: 'Stop, review your journal, come back next month.' }
      ]
    };
  }

  window.EXAMS3 = { ordersExam, levelsExam, dxyExam, futuresExam, manageExam, drawdownExam };
})();
