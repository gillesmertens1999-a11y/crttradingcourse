// © 2026 MrtnsTrades · CRT Trading Course™ · All rights reserved. See LICENSE.
// Extra tools: rewards (sound + confetti), flashcards, mistake review, weak spots,
// session clock, pre-session checklist and journal stats.
(function () {
  const F = {};
  const { walk, K, chain } = window.EXH;
  const GOLD = '#ffb74d', BLUE = '#2962ff';
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const seed = () => Math.floor(Math.random() * 1e9);
  const dayStr = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const addDays = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return dayStr(d); };

  // ================================================================ rewards: sound + confetti
  let actx = null;
  F.muted = () => { try { return localStorage.getItem('crt-mute') === '1'; } catch { return false; } };
  F.setMuted = m => { try { localStorage.setItem('crt-mute', m ? '1' : '0'); } catch { /* ignore */ } };
  function tones(freqs, dur = 0.11, type = 'sine', vol = 0.07) {
    if (F.muted()) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      let t = actx.currentTime;
      for (const f of freqs) {
        const o = actx.createOscillator(), g = actx.createGain();
        o.type = type; o.frequency.value = f; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.connect(g).connect(actx.destination); o.start(t); o.stop(t + dur + 0.02); t += dur * 0.85;
      }
    } catch { /* no audio */ }
  }
  F.sound = kind => ({ ok: () => tones([660, 990], 0.08), no: () => tones([196], 0.18, 'triangle', 0.05), win: () => tones([523, 659, 784, 1047], 0.12), badge: () => tones([784, 1175, 1568], 0.1) }[kind] || (() => {}))();
  F.confetti = (n = 140) => {
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const cv = document.createElement('canvas'); cv.className = 'confetti'; document.body.appendChild(cv);
    const W = cv.width = innerWidth, H = cv.height = innerHeight, g = cv.getContext('2d');
    const cols = ['#D4AF54', '#E0BF6A', '#3FAF63', '#EDEDED', '#2962ff'];
    const ps = [...Array(n)].map(() => ({ x: W / 2 + (Math.random() - 0.5) * W * 0.3, y: H * 0.35, vx: (Math.random() - 0.5) * 14, vy: -Math.random() * 14 - 4, s: 4 + Math.random() * 5, r: Math.random() * 6, c: pick(cols) }));
    const t0 = performance.now();
    (function frame(now) {
      g.clearRect(0, 0, W, H);
      for (const p of ps) { p.vy += 0.45; p.x += p.vx; p.y += p.vy; p.r += 0.2; g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c; g.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); g.restore(); }
      if (now - t0 < 1800) requestAnimationFrame(frame); else cv.remove();
    })(t0);
  };

  // ================================================================ flashcards
  const NAMES = ['Hammer', 'Shooting star', 'Doji', 'Marubozu', 'Bullish engulfing', 'Bearish engulfing', 'Inside bar', 'Morning star', 'Evening star'];
  const DEF = {
    'Hammer': 'after a drop, a long wick DOWN and a small body on top',
    'Shooting star': 'after a rise, a long wick UP and a small body at the bottom',
    'Doji': 'a tiny body (open ≈ close) with wicks on both sides',
    'Marubozu': 'a big body with almost no wicks',
    'Bullish engulfing': 'a green body that covers the whole red body before it',
    'Bearish engulfing': 'a red body that covers the whole green body before it',
    'Inside bar': 'a candle whose high and low stay inside the candle before it',
    'Morning star': 'big red → small → big green, at the bottom of a drop',
    'Evening star': 'big green → small → big red, at the top of a rise'
  };
  const ctxDown = () => walk({ 0: 105, 11: 101.6 }, 12, seed(), 0.22);
  const ctxUp = () => walk({ 0: 98, 11: 101.6 }, 12, seed(), 0.22);
  const ctxFlat = () => walk({ 0: 100.5, 6: 101.4, 11: 100.8 }, 12, seed(), 0.25);
  function cardData(name) {
    let d, f = null; // f = frame: {i} single candle or {i0, i1} several
    const o = 101.6;
    if (name === 'Hammer') { d = chain([ctxDown(), [K(o, o + 0.15, o - 1.9, o + 0.08)], walk({ 0: o + 0.3, 3: o + 1 }, 4, seed(), 0.2)]); f = { i: 12 }; }
    if (name === 'Shooting star') { d = chain([ctxUp(), [K(o, o + 1.9, o - 0.15, o - 0.08)], walk({ 0: o - 0.3, 3: o - 1 }, 4, seed(), 0.2)]); f = { i: 12 }; }
    if (name === 'Doji') { const b = ctxFlat(), c = b[11].c; d = chain([b, [K(c, c + 0.9, c - 0.9, c + 0.02)], walk({ 0: c, 3: c + 0.3 }, 4, seed(), 0.2)]); f = { i: 12 }; }
    if (name === 'Marubozu') { const b = ctxFlat(), c = b[11].c, up = Math.random() < 0.5; d = chain([b, [up ? K(c, c + 1.75, c - 0.05, c + 1.7) : K(c, c + 0.05, c - 1.75, c - 1.7)], walk({ 0: c + (up ? 1.6 : -1.6), 3: c + (up ? 2 : -2) }, 4, seed(), 0.2)]); f = { i: 12 }; }
    if (name === 'Bullish engulfing') { d = chain([ctxDown(), [K(o, o + 0.1, o - 0.9, o - 0.8), K(o - 0.8, o + 0.4, o - 0.9, o + 0.3)], walk({ 0: o + 0.4, 3: o + 1 }, 4, seed(), 0.2)]); f = { i0: 12, i1: 13 }; }
    if (name === 'Bearish engulfing') { d = chain([ctxUp(), [K(o, o + 0.9, o - 0.1, o + 0.8), K(o + 0.8, o + 0.9, o - 0.4, o - 0.3)], walk({ 0: o - 0.4, 3: o - 1 }, 4, seed(), 0.2)]); f = { i0: 12, i1: 13 }; }
    if (name === 'Inside bar') { const b = ctxFlat(), c = b[11].c; d = chain([b, [K(c, c + 1.2, c - 1.0, c + 0.8), K(c + 0.8, c + 1.0, c - 0.1, c + 0.4)], walk({ 0: c + 0.4, 3: c + 0.9 }, 4, seed(), 0.25)]); f = { i0: 12, i1: 13 }; }
    if (name === 'Morning star') { d = chain([ctxDown(), [K(o, o + 0.2, o - 2.0, o - 1.8), K(o - 1.8, o - 1.4, o - 2.4, o - 1.9), K(o - 1.9, o + 0.1, o - 2.0, o - 0.1)], walk({ 0: o, 3: o + 0.6 }, 4, seed(), 0.2)]); f = { i0: 12, i1: 14 }; }
    if (name === 'Evening star') { d = chain([ctxUp(), [K(o, o + 2.0, o - 0.2, o + 1.8), K(o + 1.8, o + 2.4, o + 1.4, o + 1.9), K(o + 1.9, o + 2.0, o - 0.1, o + 0.1)], walk({ 0: o, 3: o - 0.6 }, 4, seed(), 0.2)]); f = { i0: 12, i1: 14 }; }
    return { d, f };
  }
  function frameIt(ch, d, f) {
    if (f.i != null) { ch.highlight = f.i; return; }
    let top = -Infinity, bot = Infinity;
    for (let i = f.i0; i <= f.i1; i++) { top = Math.max(top, d[i].h); bot = Math.min(bot, d[i].l); }
    const pad = (top - bot) * 0.08;
    ch.zones.push({ top: top + pad, bot: bot - pad, i0: f.i0, i1: f.i1, color: GOLD, dash: true });
  }
  function candleCard() {
    const name = pick(NAMES), { d, f } = cardData(name);
    const options = shuffle([name, ...shuffle(NAMES.filter(n => n !== name)).slice(0, 3)]);
    const answer = options.indexOf(name);
    return { kind: 'choice', q: f.i != null ? 'Name the framed candle.' : 'Name the framed pattern.', setup: ch => { ch.setData(d); frameIt(ch, d, f); ch.draw(); },
      options, answer, why: `${name}: ${DEF[name]}.`, wrong: options.map((n, i) => i === answer ? null : `That would be a ${n.toLowerCase()}: ${DEF[n]}. This one is ${DEF[name]}.`), skill: 'candles' };
  }
  function sweepCard() {
    const sweep = Math.random() < 0.5, bull = Math.random() < 0.5;
    const pre = walk({ 0: 103.4, 4: 104.8, 8: 103.6 }, 9, seed(), 0.6).map(c => (c.l = Math.max(c.l, 102.2), c.h = Math.min(c.h, 106.2), c));
    let C1 = K(103.6, 105.0, 101.5, 102.4), C2;
    if (bull) C2 = sweep ? K(102.4, 102.9, 100.9, 102.6) : K(102.4, 102.6, 100.6, 100.9);
    else { C1 = K(103.6, 105.0, 101.5, 104.4); C2 = sweep ? K(104.4, 105.6, 104.0, 104.6) : K(104.4, 105.9, 104.2, 105.6); }
    const d = chain([pre, [C1, C2]]);
    const lvl = bull ? 'low' : 'high';
    return { kind: 'choice', q: `4H candles. The framed candle is Candle 1. The next candle went past its ${lvl}. Sweep or breakout?`,
      setup: ch => { ch.setData(d, { extra: 4 }); ch.lines.push({ price: d[9].h, color: BLUE, label: 'HIGH', i0: 9 }, { price: d[9].l, color: BLUE, label: 'LOW', i0: 9 }); ch.highlight = 9; ch.draw(); },
      options: ['Sweep: closed back inside', 'Breakout: closed outside'], answer: sweep ? 0 : 1,
      why: sweep ? 'Only the wick went past the line; the candle closed back inside: a sweep.' : 'The candle CLOSED past the line: a real breakout.',
      wrong: sweep ? [null, 'Look at where the candle CLOSED: back inside the blue lines. Only the wick went through, so it is a sweep.'] : ['A sweep needs a close back inside. This candle closed past the line, so it is a breakout.', null], skill: 'sweep' };
  }
  F.flashDeck = () => ({ title: 'Flashcards', intro: '10 fast cards: name the candle or pattern, and sweep or breakout.', noQueue: true, area: 'flash', tasks: [...Array(10)].map(() => Math.random() < 0.7 ? candleCard() : sweepCard()) });

  // ================================================================ mistake review (spaced repetition)
  const GAPS = [1, 3, 7, 14]; // days until the next review, per box
  F.addMistake = (P, src, k, label) => {
    P.review = P.review || [];
    const key = src + '#' + k, it = P.review.find(x => x.key === key);
    if (it) { it.box = 0; it.due = addDays(1); }
    else P.review.push({ key, src, k, label, box: 0, due: addDays(1) });
  };
  F.dueItems = P => (P.review || []).filter(x => x.due <= dayStr(new Date()));
  // rebuild one task: generate its exam again and replay the tasks before it, so the chart is set up
  F.reviewTask = (item, ctx) => {
    let ex;
    if (item.src.startsWith('lesson:')) {
      const l = ctx.L[+item.src.slice(7)];
      return { kind: 'choice', q: `<span class="hint">From the lesson “${l.t}”</span><br>${l.q}`, setup: ch => ch.setData([]), options: l.o, answer: l.a, why: l.why, wrong: l.o.map((o, i) => i === l.a ? null : `The right answer is “${l.o[l.a]}”. ${l.why}`) };
    }
    if (item.src.startsWith('mod:')) ex = ctx.MODS[ctx.midx(item.src.slice(4))].exam();
    else if (item.src === 'practice') ex = window.PRACTICE.random(0);
    if (!ex || !ex.tasks[item.k]) return null;
    const tasks = ex.tasks, target = tasks[item.k];
    return { ...target, q: S => `<span class="hint">From: ${ex.title}</span><br>${typeof target.q === 'function' ? target.q(S) : target.q}`,
      setup: (ch, S) => {
        for (let j = 0; j < item.k; j++) { const t = tasks[j]; if (t.setup) t.setup(ch, S); if (t.reveal) t.reveal(ch, S); if (t.after) t.after(ch, S); if (t.kind === 'replay') ch.visible = Math.max(ch.visible, t.entry + 1); }
        ch.userBox = null; if (target.setup) target.setup(ch, S);
      } };
  };
  F.reviewDone = (P, items, res) => {
    items.forEach((it, i) => {
      const live = P.review.find(x => x.key === it.key); if (!live) return;
      if (res[i] === 'ok') { live.box++; if (live.box >= GAPS.length) P.review = P.review.filter(x => x !== live); else live.due = addDays(GAPS[live.box]); }
      else { live.box = 0; live.due = addDays(1); }
    });
  };

  // ================================================================ weak spots
  const KIND = { choice: 'Answering questions', candle: 'Finding the right candle', price: 'Marking price levels', box: 'Drawing zones', replay: 'Timing the entry', number: 'Working out R' };
  const ADVICE = {
    choice: 'Re-read the “Remember” line of each lesson, then retry the exam.',
    candle: 'Look at where each candle CLOSES, and compare it with the candle right before it.',
    price: 'The high and low are the very tips of the wicks; the 50% is exactly halfway between them.',
    box: 'A zone is only the small pause candles right before the big move, not the move itself.',
    replay: 'Wait until a candle CLOSES back out of the zone. Pressing too early is the most common mistake.',
    number: 'R = reward ÷ risk. Write both distances down first, then divide.'
  };
  F.track = (P, area, kind, ok) => {
    P.skills = P.skills || {};
    const key = area + '|' + kind, s = P.skills[key] = P.skills[key] || { n: 0, ok: 0 };
    s.n++; if (ok) s.ok++;
  };
  F.weakSpots = (P, areaName) => {
    const by = (fn) => { const m = {}; for (const [key, s] of Object.entries(P.skills || {})) { const g = fn(key); if (!g) continue; m[g] = m[g] || { n: 0, ok: 0 }; m[g].n += s.n; m[g].ok += s.ok; } return Object.entries(m).map(([g, s]) => ({ g, ...s, pct: Math.round(s.ok / s.n * 100) })).sort((a, b) => a.pct - b.pct); };
    return { kinds: by(k => k.split('|')[1]).map(x => ({ ...x, label: KIND[x.g] || x.g, advice: ADVICE[x.g] })), areas: by(k => k.split('|')[0]).map(x => ({ ...x, label: areaName(x.g) })) };
  };

  // ================================================================ session clock
  const SESS = [
    { id: 'asia', name: 'Asia (Tokyo)', tz: 'Asia/Tokyo', open: 9, close: 18, color: '#9575cd' },
    { id: 'london', name: 'London', tz: 'Europe/London', open: 8, close: 17, color: '#2962ff' },
    { id: 'ny', name: 'New York', tz: 'America/New_York', open: 8, close: 17, color: '#D4AF54' }
  ];
  const fmts = {};
  function partsIn(tz, d) {
    const f = fmts[tz] = fmts[tz] || new Intl.DateTimeFormat('en-US', { timeZone: tz, hour: 'numeric', minute: 'numeric', weekday: 'short', hourCycle: 'h23' });
    const p = Object.fromEntries(f.formatToParts(d).map(x => [x.type, x.value]));
    return { h: +p.hour + +p.minute / 60, wd: p.weekday };
  }
  const fxClosed = d => { const { h, wd } = partsIn('America/New_York', d); return wd === 'Sat' || (wd === 'Fri' && h >= 17) || (wd === 'Sun' && h < 17); };
  const isOpen = (s, d) => { if (fxClosed(d)) return false; const { h, wd } = partsIn(s.tz, d); return wd !== 'Sat' && wd !== 'Sun' && h >= s.open && h < s.close; };
  F.openSessions = (d = new Date()) => fxClosed(d) ? null : SESS.filter(s => isOpen(s, d));
  function nextChange(test, now) { const was = test(now); for (let m = 5; m <= 72 * 60; m += 5) { const t = new Date(now.getTime() + m * 60e3); if (test(t) !== was) return t; } return null; }
  const hm = d => d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const until = (t, now) => { const m = Math.round((t - now) / 60e3), h = Math.floor(m / 60); return h ? `${h}h ${m % 60}m` : `${m}m`; };
  const SHORT = { asia: 'Asia', london: 'London', ny: 'New York' };
  F.sessionChip = () => { const o = F.openSessions(); return o === null ? '○ Market closed' : o.length ? '● ' + o.map(s => SHORT[s.id]).join(' + ') : '○ Between sessions'; };
  F.sessionPage = ctx => {
    const now = new Date(), open = F.openSessions(now);
    const day0 = new Date(now); day0.setHours(0, 0, 0, 0);
    const inHours = (s, t) => { const { h } = partsIn(s.tz, t); return h >= s.open && h < s.close; }; // normal weekday hours, also shown at the weekend
    const steps = 96, bars = SESS.map(s => { const segs = []; let st = null; for (let i = 0; i <= steps; i++) { const t = new Date(day0.getTime() + i * 15 * 60e3), on = i < steps && inHours(s, t); if (on && st === null) st = i; if (!on && st !== null) { segs.push([st, i]); st = null; } } return { s, segs }; });
    const nowPct = (now - day0) / 864e5 * 100;
    const nyNews = (() => { for (let i = 0; i < steps; i++) { const t = new Date(day0.getTime() + i * 15 * 60e3), p = partsIn('America/New_York', t); if (Math.abs(p.h - 8.5) < 0.01) return hm(t); } return '14:30'; })();
    const nasdaq = (() => { for (let i = 0; i < steps; i++) { const t = new Date(day0.getTime() + i * 15 * 60e3), p = partsIn('America/New_York', t); if (Math.abs(p.h - 9.5) < 0.01) return hm(t); } return '15:30'; })();
    const rows = SESS.map(s => { const on = open && open.includes(s), nx = nextChange(t => isOpen(s, t), now); return `<div class="srow"><span class="sdot" style="background:${s.color}"></span><b>${s.name}</b><span class="pill ${on ? 'ok' : ''}">${on ? 'Open now' : 'Closed'}</span><span class="mut">${nx ? (on ? 'closes in ' : 'opens in ') + until(nx, now) + ' · ' + hm(nx) : ''}</span></div>`; }).join('');
    ctx.view.innerHTML = `<div class="head"><div><div class="kick">Session clock</div><h1>${open === null ? 'Market closed (weekend)' : open.length ? open.map(s => s.name).join(' + ') + ' open' : 'Between sessions'}</h1>
      <div class="mut">Your time: ${hm(now)} · all times below are in your own time zone${open === null ? ' · the bars show normal weekday hours' : ''}</div></div></div>
      <div class="card"><div class="tl">${[0, 3, 6, 9, 12, 15, 18, 21].map(h => `<span class="tlh" style="left:${h / 24 * 100}%">${String(h).padStart(2, '0')}:00</span>`).join('')}
        ${bars.map(({ s, segs }, k) => segs.map(([a, b]) => `<i class="tlb" style="top:${26 + k * 34}px;left:${a / steps * 100}%;width:${(b - a) / steps * 100}%;background:${s.color}">${s.name}</i>`).join('')).join('')}
        <span class="tln" data-l="${window.t ? window.t('now') : 'now'}" style="left:${nowPct}%"></span></div></div>
      <div class="grid2" style="margin-top:18px"><div class="card">${rows}</div>
      <div class="card gold"><div class="kick">Good to know today</div><ul class="lead"><li>Busiest hours: when London and New York are both open.</li><li>US news usually comes out at <b>${nyNews}</b> your time.</li><li>The Nasdaq (US stocks) opens at <b>${nasdaq}</b> your time.</li><li>Fake moves are more common in quiet hours.</li></ul></div></div>`;
    F.reminderCard(ctx);
  };

  // ================================================================ session reminders (installed app only)
  const tt = s => (window.t ? window.t(s) : s);
  F.reminderTexts = () => ({ london: tt('London opens soon'), ny: tt('New York opens soon'), nasdaq: tt('The Nasdaq opens soon'), body: tt('Time for your pre-session checklist.'),
    trayHint: tt('Still running in the tray for your reminders. Right-click the tray icon to quit.'), open: tt('Open the app'), quit: tt('Quit') });
  F.reminderCard = async ctx => {
    const card = document.createElement('div'); card.className = 'card'; card.style.marginTop = '18px';
    ctx.view.appendChild(card);
    if (!window.reminders) { card.innerHTML = '<div class="kick">Reminders</div><p class="hint">Reminders before the London and New York open work in the installed Windows app.</p>'; return; }
    const r = await window.reminders.get();
    const box = (id, label, hint) => `<label class="remrow"><input type="checkbox" data-r="${id}" ${r[id] ? 'checked' : ''}><span><b>${label}</b>${hint ? `<small>${hint}</small>` : ''}</span></label>`;
    const at = (tz, h, m) => { const now = new Date(); for (let i = 0; i < 96; i++) { const d = new Date(now); d.setHours(0, i * 15, 0, 0); const p = partsIn(tz, d); if (Math.abs(p.h - (h + m / 60)) < 0.01) return hm(d); } return ''; };
    card.innerHTML = `<div class="kick">Reminders</div><p class="lead">A Windows notification before the market opens. Click it to open your pre-session checklist.</p>
      <div class="remgrid">${box('london', 'London open', at('Europe/London', 8, 0) + ' ' + tt('your time'))}${box('ny', 'New York open', at('America/New_York', 8, 0) + ' ' + tt('your time'))}${box('nasdaq', 'Nasdaq open', at('America/New_York', 9, 30) + ' ' + tt('your time'))}</div>
      <div class="row" style="align-items:center"><span>Remind me</span><select id="rbefore">${[5, 10, 15, 30, 60].map(n => `<option value="${n}" ${r.before === n ? 'selected' : ''}>${n} min</option>`).join('')}</select><span>before</span></div>
      <div class="remgrid">${box('tray', 'Keep running in the tray', 'Closing the window keeps the app in the tray, so reminders still come.')}${r.canStartup ? box('startup', 'Start with Windows', 'Starts quietly in the tray when your PC starts.') : ''}</div>
      <div class="row"><button class="btn" id="rtest">Send a test reminder</button><span class="hint" id="rmsg"></span></div>`;
    const read = () => { const o = { before: +card.querySelector('#rbefore').value, text: F.reminderTexts() }; card.querySelectorAll('[data-r]').forEach(c => { o[c.dataset.r] = c.checked; }); return o; };
    const msg = s => { card.querySelector('#rmsg').textContent = tt(s); };
    card.addEventListener('change', async () => {
      const o = read(); if (!o.tray) o.startup = false;
      const back = await window.reminders.set(o); const st = card.querySelector('[data-r="startup"]'); if (st) { st.checked = !!back.startup; st.disabled = !back.tray; }
      msg('Saved ✓');
    });
    const st = card.querySelector('[data-r="startup"]'); if (st) st.disabled = !r.tray;
    card.querySelector('#rtest').onclick = async () => { await window.reminders.set(read()); msg(await window.reminders.test() ? 'Sent. Check the bottom-right corner of your screen.' : 'Windows notifications are turned off for this app.'); };
  };

  // ================================================================ pre-session checklist
  const CHECK = ['I checked the news calendar: no red news in the next 30 minutes', 'I read my trading plan', 'I know the 1D trend (up, down or sideways)', 'I checked the 4H structure badge', 'I know the 4H CRT high, low and 50%', 'I marked the 15m supply and demand zones', 'It is a good hour to trade (see the session clock)', 'My risk is set to 1% or less', 'I feel calm: not angry, rushed or over-excited', 'I accept that this trade can lose'];
  F.checklistPage = ctx => {
    const P = ctx.P, d = dayStr(new Date());
    if (!P.check || P.check.date !== d) P.check = { date: d, items: {} };
    const n = CHECK.filter((_, i) => P.check.items[i]).length, all = n === CHECK.length;
    ctx.view.innerHTML = `<div class="head"><div><div class="kick">Before you trade</div><h1>${all ? 'Ready to trade ✓' : 'Pre-session checklist'}</h1><div class="mut">${F.sessionChip()} · ${n} of ${CHECK.length} checked · resets every day</div></div></div>
      <div class="card"><div class="bar"><i style="width:${n / CHECK.length * 100}%"></i></div>
      <div class="checks">${CHECK.map((t, i) => `<label class="ck"><input type="checkbox" data-i="${i}" ${P.check.items[i] ? 'checked' : ''}><span>${t}</span></label>`).join('')}</div>
      ${all ? '<p class="fb ok">All checked. Trade your plan, and only grade B or A+ setups.</p>' : P.check.items[8] === false ? '' : '<p class="hint">Can\u2019t tick “I feel calm”? Then today is not a trading day. That is a good decision too.</p>'}</div>`;
    ctx.view.querySelectorAll('input[type=checkbox]').forEach(cb => cb.onchange = () => {
      P.check.items[cb.dataset.i] = cb.checked; ctx.save();
      const done = CHECK.every((_, i) => P.check.items[i]);
      if (done && !(P.checkXp || {})[d]) { P.checkXp = P.checkXp || {}; P.checkXp[d] = true; ctx.save(); ctx.addXP(10, 'checklist done'); F.sound('ok'); }
      F.checklistPage(ctx);
    });
  };

  // ================================================================ journal stats
  F.journalStats = J => {
    if (!J.length) return '';
    const grp = key => { const m = {}; for (const e of J) { const g = e[key] || '–'; m[g] = m[g] || { n: 0, w: 0, r: 0 }; m[g].n++; m[g].r += +e.r || 0; if (e.r > 0) m[g].w++; } return Object.entries(m).sort((a, b) => b[1].r - a[1].r); };
    const table = (title, key) => `<div class="card"><div class="kick">${title}</div><table class="st"><tr><th></th><th>Trades</th><th>Win %</th><th>Total</th><th>Avg</th></tr>${grp(key).map(([g, s]) => `<tr><td>${g}</td><td>${s.n}</td><td>${Math.round(s.w / s.n * 100)}%</td><td class="${s.r >= 0 ? 'pos' : 'neg'}">${s.r >= 0 ? '+' : ''}${s.r.toFixed(1)}R</td><td>${(s.r / s.n).toFixed(2)}R</td></tr>`).join('')}</table></div>`;
    const feel = grp('feel').filter(([, s]) => s.n >= 2), best = feel[0], worst = feel[feel.length - 1];
    const tip = feel.length >= 2 && worst[1].r < 0 ? `<p class="fb no">Trades where you felt <b>${worst[0]}</b>: ${worst[1].n} trades, ${worst[1].r.toFixed(1)}R. Skip trading when you feel ${worst[0]}.</p>` : best ? `<p class="fb ok">Your best feeling to trade in: <b>${best[0]}</b>.</p>` : '';
    return `<h3 class="lvlh">Your stats</h3><div class="card"><div class="kick">Your R curve</div><canvas id="rcurve" height="160" style="width:100%;display:block;margin-top:10px"></canvas>${tip}</div>
      <div class="cols" style="margin-top:18px">${table('By setup', 'setup')}${table('By grade', 'grade')}${table('By market', 'market')}${table('By feeling', 'feel')}</div>`;
  };
  F.drawCurve = (cv, J) => {
    if (!cv || J.length < 1) return;
    const W = cv.clientWidth, H = 160, dpr = devicePixelRatio || 1; cv.width = W * dpr; cv.height = H * dpr;
    const g = cv.getContext('2d'); g.scale(dpr, dpr);
    const css = getComputedStyle(document.documentElement), gold = css.getPropertyValue('--gold').trim(), mut = css.getPropertyValue('--mut').trim(), grid = css.getPropertyValue('--border').trim();
    let c = 0; const pts = [0, ...J.map(e => (c += +e.r || 0))];
    const lo = Math.min(0, ...pts), hi = Math.max(0, ...pts), y = v => 14 + (hi - v) / ((hi - lo) || 1) * (H - 30), x = i => 40 + i / Math.max(1, pts.length - 1) * (W - 56);
    g.strokeStyle = grid; g.beginPath(); g.moveTo(40, y(0)); g.lineTo(W - 10, y(0)); g.stroke();
    g.fillStyle = mut; g.font = '12px Inter, sans-serif'; g.fillText('0R', 6, y(0) + 4); g.fillText((hi >= 0 ? '+' : '') + hi.toFixed(1) + 'R', 6, y(hi) + 4);
    g.strokeStyle = gold; g.lineWidth = 2.5; g.beginPath(); pts.forEach((v, i) => i ? g.lineTo(x(i), y(v)) : g.moveTo(x(i), y(v))); g.stroke();
    g.fillStyle = gold; g.beginPath(); g.arc(x(pts.length - 1), y(pts[pts.length - 1]), 4, 0, 7); g.fill();
  };

  window.FEATURES = F;
})();
