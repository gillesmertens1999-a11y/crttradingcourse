// © 2026 MrtnsTrades · CRT Trading Course™ · All rights reserved. See LICENSE.
// Course app: 4 levels → modules → lessons → chart exam, plus XP, ranks, badges,
// practice mode, daily challenge, journal, trading plan, glossary and the update banner.
// Everything is saved on this computer (localStorage).
(function () {
  const L = window.LESSONS, E1 = window.EXAMS, E2 = window.EXAMS2, E3 = window.EXAMS3, FX = window.FEATURES;
  const LEVELS = [
    { n: 1, t: 'Beginner', mods: [
      { id: 'basics', t: 'Basics', s: 'Buy & sell, candles, timeframes', lessons: [0, 1, 2], exam: () => E1.basics() },
      { id: 'orders', t: 'Order types', s: 'Market, limit, stop · spread & slippage', lessons: [35, 36], exam: () => E3.ordersExam() },
      { id: 'candles', t: 'Candle types', s: 'Doji, hammer, engulfing, stars', lessons: [17, 18, 19, 20], exam: () => E2.candlesExam() },
      { id: 'structure', t: 'Market structure', s: 'Up, down, sideways, breaks', lessons: [3, 4], exam: () => E1.structure() }] },
    { n: 2, t: 'Intermediate', mods: [
      { id: 'range', t: 'Stops & the CRT range', s: 'Where stops hide · high, low, 50%', lessons: [5, 6], exam: () => E1.rangeExam() },
      { id: 'sweep', t: 'Sweep & bias', s: 'Stop hunts and which way to trade', lessons: [7, 8], exam: () => E1.sweepExam() },
      { id: 'crtlevels', t: 'Which CRT level matters', s: '1D > 4H > 1H > 30m · levels as walls', lessons: [37, 38], exam: () => E3.levelsExam() },
      { id: 'zones', t: 'Supply & demand', s: 'Floors and ceilings', lessons: [9], exam: () => E1.zonesExam() },
      { id: 'entries', t: 'Entries', s: 'Bounce · breakout + retest', lessons: [10, 11], exam: () => E1.entriesExam() }] },
    { n: 3, t: 'Advanced', mods: [
      { id: 'sessions', t: 'Sessions & timing', s: 'Asia, London, New York', lessons: [21, 22, 23], exam: () => E2.sessionsExam() },
      { id: 'topdown', t: 'Top-down', s: '1D → 4H → 15m → 5m', lessons: [24, 25], exam: () => E2.topdownExam() },
      { id: 'dxy', t: 'The dollar (DXY)', s: 'Gold and EUR/USD against the dollar', lessons: [39, 40], exam: () => E3.dxyExam() },
      { id: 'risk', t: 'Risk & the plan', s: 'Stop, targets, R, grades, rules', lessons: [12, 13, 14, 15, 16], exam: () => E1.riskExam() },
      { id: 'futures', t: 'Futures basics', s: 'Contracts, ticks, size, rollover', lessons: [41, 42], exam: () => E3.futuresExam() },
      { id: 'manage', t: 'Trade management', s: 'Partials, breakeven, closing early', lessons: [43, 44], exam: () => E3.manageExam() }] },
    { n: 4, t: 'Pro', mods: [
      { id: 'psych', t: 'Psychology & journal', s: 'Fear, greed, FOMO, revenge', lessons: [26, 27], exam: () => E2.psychExam() },
      { id: 'drawdown', t: 'Drawdown maths', s: 'Why small losses matter so much', lessons: [45, 46], exam: () => E3.drawdownExam() },
      { id: 'news', t: 'News events', s: 'CPI, NFP, FOMC', lessons: [28, 29], exam: () => E2.newsExam() },
      { id: 'plan', t: 'Your trading plan', s: 'Your own rules on one page', lessons: [30, 31], exam: () => E2.planExam() },
      { id: 'prop', t: 'Prop firm rules', s: 'Daily loss limit, drawdown, passing', lessons: [32, 33, 34], exam: () => E2.propExam() },
      { id: 'final', t: 'Final exam', s: 'The full setup, start to finish', lessons: [], exam: () => E1.finalExam() }] }
  ];
  const MODS = LEVELS.flatMap(l => l.mods.map(m => ({ ...m, level: l.n })));
  const RANKS = [{ xp: 0, t: 'Rookie' }, { xp: 250, t: 'Apprentice' }, { xp: 700, t: 'Trader' }, { xp: 1400, t: 'Pro' }, { xp: 2500, t: 'Master' }];
  const BADGES = [
    { id: 'first', i: '👣', t: 'First steps', d: 'Finish your first lesson', test: P => Object.keys(P.lessons).length >= 1 },
    { id: 'exam1', i: '📝', t: 'Exam passed', d: 'Pass your first exam', test: P => Object.keys(P.passed).length >= 1 },
    { id: 'perfect', i: '💯', t: 'Perfect score', d: 'Get every task right on the first try in an exam', test: P => Object.values(P.passed).some(x => x.score === x.total) },
    ...LEVELS.map(l => ({ id: 'level' + l.n, i: ['🥉', '🥈', '🥇', '🏆'][l.n - 1], t: `Level ${l.n} complete`, d: `Pass every module of Level ${l.n} · ${l.t}`, test: P => l.mods.every(m => P.passed[m.id]) })),
    { id: 'prac10', i: '🎯', t: 'Practice 10', d: 'Finish 10 practice trades', test: P => P.practice.n >= 10 },
    { id: 'prac50', i: '🧠', t: 'Practice 50', d: 'Finish 50 practice trades', test: P => P.practice.n >= 50 },
    { id: 'streak3', i: '🔥', t: '3-day streak', d: 'Do the daily challenge 3 days in a row', test: P => P.daily.best >= 3 },
    { id: 'streak7', i: '⚡', t: '7-day streak', d: 'Do the daily challenge 7 days in a row', test: P => P.daily.best >= 7 },
    { id: 'journal5', i: '📓', t: 'Journal habit', d: 'Write 5 journal entries', test: P => P.journal.length >= 5 },
    { id: 'planner', i: '🗺️', t: 'Plan maker', d: 'Save your trading plan', test: P => !!P.plan },
    { id: 'pro', i: '👑', t: 'Pro rank', d: 'Reach the Pro rank (1400 XP)', test: P => P.xp >= 1400 }
  ];

  // ---------------------------------------------------------------- saved progress
  const KEY = 'crt-course-progress-v2', OLD = 'crt-course-progress-v1';
  const fresh = () => ({ passed: {}, xp: 0, lessons: {}, quiz: {}, badges: {}, practice: { n: 0, wins: 0, R: 0, steps: 0, ok: 0 }, daily: { last: null, streak: 0, best: 0, results: {} }, journal: [], journalXp: {}, plan: null, review: [], skills: {}, real: { n: 0, wins: 0, R: 0, steps: 0, ok: 0 }, realSeen: [], flash: { runs: 0, best: 0, bestTime: 0 }, check: null, checkXp: {} });
  function load() {
    try {
      const v2 = JSON.parse(localStorage.getItem(KEY));
      if (v2) return Object.assign(fresh(), v2);
      const v1 = JSON.parse(localStorage.getItem(OLD)); // progress from app version 1.0
      const p = fresh();
      if (v1 && v1.passed) {
        const map = ['basics', 'structure', 'range', 'sweep', 'zones', 'entries', 'risk', 'final'];
        for (const [k, v] of Object.entries(v1.passed)) if (map[k]) { p.passed[map[k]] = v; p.xp += 50 + 10 * v.score; }
      }
      return p;
    } catch { return fresh(); }
  }
  let P = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch { /* storage unavailable */ } }
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const yesterday = () => { const d = new Date(); d.setDate(d.getDate() - 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const passed = id => !!P.passed[id];
  const midx = id => MODS.findIndex(m => m.id === id);
  const unlocked = i => i === 0 || passed(MODS[i - 1].id) || passed(MODS[i].id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const rankOf = xp => { let r = 0; RANKS.forEach((k, i) => { if (xp >= k.xp) r = i; }); return r; };
  const streakNow = () => (P.daily.last === today() || P.daily.last === yesterday()) ? P.daily.streak : 0;

  // ---------------------------------------------------------------- toasts, XP, badges
  const toasts = document.getElementById('toasts');
  function toast(html, cls = '') {
    const t = document.createElement('div'); t.className = 'toast ' + cls; t.innerHTML = html; toasts.appendChild(t);
    setTimeout(() => t.classList.add('out'), 3200); setTimeout(() => t.remove(), 3800);
  }
  function addXP(n, why) {
    if (n <= 0) return;
    const before = rankOf(P.xp); P.xp += n; save();
    toast(`<b>+${n} XP</b> · ${esc(why)}`, 'xp');
    const after = rankOf(P.xp);
    if (after > before) { toast(`🎉 New rank: <b>${RANKS[after].t}</b>`, 'rank'); FX.confetti(); FX.sound('win'); }
    checkBadges(); top();
  }
  function checkBadges() {
    for (const b of BADGES) if (!P.badges[b.id] && b.test(P)) { P.badges[b.id] = today(); save(); toast(`${b.i} Badge unlocked: <b>${b.t}</b>`, 'badge'); FX.sound('badge'); FX.confetti(60); }
  }

  // ---------------------------------------------------------------- top bar (hubs) + sub-tab pills
  const HUBS = [['home', 'Home'], ['course', 'Course'], ['train', 'Practice'], ['tools', 'Tools'], ['profile', 'Profile']];
  let active = 'home';
  const hubOf = r => r === 'home' ? 'home' : r === 'profile' ? 'profile' : ['practice', 'real', 'backtest', 'daily', 'flash', 'review', 'weak'].includes(r) ? 'train' : ['session', 'checklist', 'journal', 'planpage', 'glossary'].includes(r) ? 'tools' : 'course';
  const levelOf = r => /^level\d$/.test(r) ? +r.slice(5) : ((MODS[midx(r)] || {}).level || 1);
  const levelOpen = n => { const l = LEVELS[n - 1]; return unlocked(midx(l.mods[0].id)); };
  function subsFor(h) {
    if (h === 'course') return LEVELS.map(l => [`level${l.n}`, `Level ${l.n} · ${l.t}`, levelOpen(l.n)]);
    if (h === 'train') { const due = FX.dueItems(P).length; return [['practice', 'Practice mode', true], ['real', 'Real charts', true], ['backtest', 'Backtest', true], ['daily', 'Daily challenge', true], ['flash', 'Flashcards', true], ['review', `Review mistakes${due ? ' · ' + due : ''}`, true], ['weak', 'Weak spots', true]]; }
    if (h === 'tools') return [['session', 'Session clock', true], ['checklist', 'Before you trade', true], ['journal', 'Journal', true], ['planpage', 'My plan', true], ['glossary', 'Glossary', true]];
    if (h === 'profile') return [['profile', 'Profile & badges', true]];
    return [['home', 'Overview', true]];
  }
  function nav() {
    const h = hubOf(active), cur = h === 'course' ? `level${levelOf(active)}` : active;
    document.getElementById('hubs').innerHTML = HUBS.map(([id, t]) => `<button data-hub="${id}" class="${id === h ? 'on' : ''}">${t}</button>`).join('');
    document.getElementById('subs').innerHTML = subsFor(h).map(([id, t, ok]) => `<button data-go="${id}" class="${id === cur ? 'on' : ''}" ${ok ? '' : 'disabled'}>${ok ? '' : '🔒 '}${t}</button>`).join('');
    const r = rankOf(P.xp), next = RANKS[r + 1];
    const info = h === 'course' ? `${Object.keys(P.passed).length} of ${MODS.length} modules passed` : h === 'train' ? `🔥 ${streakNow()}-day streak · ${P.practice.n} practice trades` : next ? `${next.xp - P.xp} XP to ${next.t}` : 'Max rank';
    document.getElementById('subinfo').textContent = info;
    document.getElementById('sess').textContent = FX.sessionChip();
    document.getElementById('me').innerHTML = `<button class="chip" data-go="profile"><span class="av">${RANKS[r].t[0]}</span>${RANKS[r].t} <small>${P.xp} XP</small></button>`;
  }
  const side = nav, top = nav;
  const hubHome = { home: 'home', course: null, train: 'practice', tools: 'session', profile: 'profile' };
  setInterval(() => { document.getElementById('sess').textContent = FX.sessionChip(); }, 60e3);
  document.getElementById('sess').onclick = () => go('session');
  const soundBtn = document.getElementById('soundBtn');
  const soundIcon = () => { soundBtn.textContent = FX.muted() ? '🔇' : '🔊'; };
  soundIcon(); soundBtn.onclick = () => { FX.setMuted(!FX.muted()); soundIcon(); FX.sound('ok'); };
  document.getElementById('hubs').addEventListener('click', e => {
    const b = e.target.closest('[data-hub]'); if (!b) return;
    if (b.dataset.hub === 'course') { const i = MODS.findIndex((m, k) => unlocked(k) && !passed(m.id)); go('level' + (i === -1 ? 4 : MODS[i].level)); }
    else go(hubHome[b.dataset.hub]);
  });
  document.getElementById('subs').addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b && !b.disabled) go(b.dataset.go); });
  document.getElementById('me').addEventListener('click', () => go('profile'));
  const reset = document.getElementById('reset');
  let armed = false;
  reset.addEventListener('click', () => {
    if (!armed) { armed = true; reset.textContent = 'Click again to reset everything'; setTimeout(() => { armed = false; reset.textContent = 'Reset progress'; }, 3000); return; }
    P = fresh(); save(); armed = false; reset.textContent = 'Reset progress'; go('home');
  });
  // language picker
  const langSel = document.getElementById('langSel');
  langSel.innerHTML = Object.entries(window.I18N.LANGS).map(([k, v]) => `<option value="${k}" ${k === window.I18N.lang ? 'selected' : ''}>${v}</option>`).join('');
  langSel.onchange = () => window.I18N.setLang(langSel.value);
  // light / dark theme (dark is the default)
  const themeBtn = document.getElementById('themeBtn');
  function setTheme(t) { document.documentElement.dataset.theme = t; themeBtn.textContent = t === 'dark' ? '☀' : '☾'; try { localStorage.setItem('crt-theme', t); } catch { /* ignore */ } if (window.__chart) window.__chart.draw(); }
  setTheme((() => { try { return localStorage.getItem('crt-theme') || 'dark'; } catch { return 'dark'; } })());
  themeBtn.onclick = () => setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');

  const view = document.getElementById('view');
  function go(where) {
    active = where;
    if (/^level\d$/.test(where)) levelPage(+where.slice(5));
    else if (where === 'session') FX.sessionPage(ctx);
    else if (where === 'checklist') FX.checklistPage(ctx);
    else if (where === 'backtest') window.BACKTEST.page(ctx);
    else ({ home, practice, real: realPage, daily, flash, review, weak, journal, planpage, glossary, profile }[where] || home)();
    side(); top(); view.scrollTop = 0;
  }
  function openModule(id) { const m = MODS[midx(id)]; active = id; m.lessons.length ? lesson(id, 0) : examIntro(id); side(); top(); }

  // ---------------------------------------------------------------- home (dashboard)
  function home() {
    const nextI = MODS.findIndex((m, i) => unlocked(i) && !passed(m.id)), nm = MODS[nextI];
    const started = Object.keys(P.lessons).length || Object.keys(P.passed).length;
    const r = rankOf(P.xp), next = RANKS[r + 1], cur = RANKS[r];
    const xpPct = next ? Math.round((P.xp - cur.xp) / (next.xp - cur.xp) * 100) : 100;
    const lDone = nm ? nm.lessons.filter(i => P.lessons[i]).length : 0;
    const dDone = P.daily.last === today(), dr = P.daily.results[today()];
    const p = P.practice, exPct = p.steps ? Math.round(p.ok / p.steps * 100) : 0;
    const passedN = Object.keys(P.passed).length;
    const now = new Date(), monday = new Date(now); monday.setDate(now.getDate() - ((now.getDay() + 6) % 7));
    const week = [...Array(7)].map((_, k) => { const d = new Date(monday); d.setDate(monday.getDate() + k); const s = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; return !!P.daily.results[s]; });
    view.innerHTML = `
      <div class="head"><div><div class="date">${now.toLocaleDateString(window.I18N.locale(), { weekday: 'long', day: 'numeric', month: 'short' })} · ${FX.sessionChip()}</div><h1>${started ? 'Welcome back' : 'Welcome to the course'}</h1></div>
        <div class="row"><button class="btn" data-go="practice">🎯 Practice</button><button class="btn gold" id="goNext">${nm ? (started ? 'Continue learning' : 'Start learning') : 'Practise more'}</button></div></div>
      <div class="grid2">
        <div class="card">${nm ? `<div class="kick">Continue<span>Level ${nm.level} · module ${nextI + 1} of ${MODS.length}</span></div>
          <h2 style="margin-top:12px">${nm.t}</h2><div class="mut">${nm.s}</div>
          ${nm.lessons.length ? `<div class="bar"><i style="width:${Math.round(lDone / nm.lessons.length * 100)}%"></i></div><div class="mut">${lDone} of ${nm.lessons.length} lessons done · then the chart exam</div>` : '<div class="mut" style="margin-top:12px">The full setup, from bias to result.</div>'}
          <div class="row" style="margin-top:16px"><button class="btn gold" data-mod="${nm.id}">${lDone ? 'Continue' : 'Start'} →</button><button class="link" data-go="level${nm.level}">See all of Level ${nm.level}</button></div>`
        : `<div class="kick">Course complete</div><h2 style="margin-top:12px">You passed every module 🎉</h2><div class="mut">Keep sharp with practice and the daily challenge.</div>`}</div>
        <div class="card gold"><div class="kick">Today's challenge</div>
          <div class="kpi">${dDone ? `${dr ? dr.score : 0} of ${dr ? dr.total : 5} <small>steps right</small>` : 'New chart'}</div>
          <div class="mut">${dDone ? 'Done for today. Come back tomorrow for a new chart.' : 'One full trade, one try. Keeps your streak alive.'}</div>
          <div style="margin-top:16px"><button class="btn gold wide" data-go="daily">${dDone ? 'See result' : 'Start the challenge'}</button></div></div>
      </div>
      ${FX.dueItems(P).length ? `<div class="card slim" style="margin-top:18px"><div class="kick">Review</div><span><b>${FX.dueItems(P).length} mistake${FX.dueItems(P).length > 1 ? 's' : ''}</b> to review today</span><button class="btn gold" data-go="review">Review now</button></div>` : ''}
      <div class="grid4" style="margin-top:18px">
        <div class="card"><div class="kick">Rank</div><div class="kpi">${cur.t} <small>${P.xp} XP</small></div><div class="bar"><i style="width:${xpPct}%"></i></div><div class="mut">${next ? `${next.xp - P.xp} XP to ${next.t}` : 'Highest rank'}</div></div>
        <div class="card"><div class="kick">Course</div><div class="kpi">${passedN} / ${MODS.length} <small>modules</small></div><div class="bar"><i style="width:${Math.round(passedN / MODS.length * 100)}%"></i></div><div class="mut">${Object.keys(P.lessons).length} of ${L.length} lessons done</div></div>
        <div class="card"><div class="kick">Practice</div><div class="kpi">${p.n} <small>trades</small></div><div class="mut" style="margin-top:12px">${p.steps ? `${exPct}% steps right first try` : 'No practice trades yet'}</div></div>
        <div class="card"><div class="kick">Daily streak</div><div class="kpi">${streakNow()} <small>day${streakNow() === 1 ? '' : 's'} in a row</small></div><div class="segs">${week.map(x => `<i class="${x ? 'on' : ''}"></i>`).join('')}</div><div class="mut">Mon to Sun · best ${P.daily.best}</div></div>
      </div>
      <h3 class="lvlh">Your levels</h3>
      <div class="grid4">${LEVELS.map(l => { const d = l.mods.filter(m => passed(m.id)).length, open = levelOpen(l.n); return `<div class="card lvlcard" data-go="level${l.n}" ${open ? '' : 'style="opacity:.5"'}><div class="kick">Level ${l.n}${open ? '' : ' · 🔒'}</div><h3 style="margin:8px 0 2px">${l.t}</h3><div class="mut">${l.mods.map(m => m.t).join(' · ')}</div><div class="bar"><i style="width:${Math.round(d / l.mods.length * 100)}%"></i></div><div class="mut">${d} of ${l.mods.length} passed</div></div>`; }).join('')}</div>`;
    view.querySelector('#goNext').onclick = () => nm ? openModule(nm.id) : go('practice');
    view.querySelectorAll('[data-mod]').forEach(t => t.onclick = () => openModule(t.dataset.mod));
    view.querySelectorAll('[data-go]').forEach(t => t.onclick = () => { if (!t.style.opacity) go(t.dataset.go); });
  }

  // ---------------------------------------------------------------- one level: its modules
  function levelPage(n) {
    const l = LEVELS[n - 1], d = l.mods.filter(m => passed(m.id)).length;
    view.innerHTML = `<div class="head"><div><div class="kick">Level ${n}</div><h1>${l.t}</h1><div class="mut">${d} of ${l.mods.length} modules passed</div></div></div>
      <div class="mlist">${l.mods.map(m => { const i = midx(m.id), ok = passed(m.id), u = unlocked(i), nextUp = u && !ok;
        return `<button class="mrow ${ok ? 'done' : ''}" data-mod="${m.id}" ${u ? '' : 'disabled'}><span class="n">${ok ? '✓' : u ? i + 1 : '🔒'}</span>
          <span><div class="t">${m.t}</div><div class="s">${m.s}</div></span>
          <span class="s">${m.lessons.length ? m.lessons.length + ' lesson' + (m.lessons.length > 1 ? 's' : '') + ' · exam' : 'exam'}</span>
          <span class="pill ${ok ? 'ok' : nextUp ? 'go' : ''}">${ok ? `Passed ${P.passed[m.id].score}/${P.passed[m.id].total}` : nextUp ? 'Up next' : 'Locked'}</span></button>`; }).join('')}</div>`;
    view.querySelectorAll('[data-mod]').forEach(b => b.onclick = () => openModule(b.dataset.mod));
  }

  // "5,000", "$5000", "2,5" and "2.5" all read as numbers
  const readNum = raw => { let x = String(raw).replace(/[$€%R\s]/gi, ''); x = /^-?\d{1,3}([.,]\d{3})+$/.test(x) ? x.replace(/[.,]/g, '') : x.replace(',', '.'); return x === '' ? NaN : Number(x); };

  // ---------------------------------------------------------------- lessons
  function lesson(id, li) {
    active = id;
    const m = MODS[midx(id)], idx = m.lessons[li], l = L[idx], last = li === m.lessons.length - 1;
    view.innerHTML = `<div class="kick">Level ${m.level} · ${m.t} · lesson ${li + 1} of ${m.lessons.length}</div>
      <article class="card lesson">${l.img.map(s => `<div class="pic" data-no-i18n data-pic="${s}"></div>`).join('')}
      <div class="body"><h2>${l.t}</h2><ul>${l.pts.map(p => `<li>${p}</li>`).join('')}</ul>
      <p class="mem"><span>Remember:</span> ${l.mem}</p>
      <h3>Quick check: ${l.q}</h3><div class="opts">${l.o.map((o, k) => `<button data-k="${k}">${o}</button>`).join('')}</div><div class="fb" id="fb"></div></div></article>
      <div class="row spread nav"><button class="btn" id="back">← Back</button><button class="btn gold" id="next">${last ? 'Start the exam →' : 'Next lesson →'}</button></div>`;
    window.showPics(view);
    view.scrollTop = 0;
    let tried = false;
    view.querySelector('.opts').onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      const right = +b.dataset.k === l.a;
      b.parentElement.querySelectorAll('button').forEach(x => x.className = '');
      b.className = right ? 'ok' : 'no';
      const fb = view.querySelector('#fb'); fb.className = 'fb ' + (right ? 'ok' : 'no');
      fb.textContent = right ? 'Correct. ' + l.why : `Not quite. The right answer is “${l.o[l.a]}”. ` + l.why;
      if (right && !tried && !P.quiz[idx]) { P.quiz[idx] = true; save(); addXP(5, 'quiz right first try'); }
      if (!tried) { FX.track(P, 'lesson', 'choice', right); if (!right) FX.addMistake(P, 'lesson:' + idx, 0, l.t); save(); }
      FX.sound(right ? 'ok' : 'no');
      tried = true;
    };
    const done = () => { if (!P.lessons[idx]) { P.lessons[idx] = true; save(); addXP(10, 'lesson finished'); } };
    view.querySelector('#back').onclick = () => li ? lesson(id, li - 1) : go('home');
    view.querySelector('#next').onclick = () => { done(); last ? examIntro(id) : lesson(id, li + 1); side(); };
  }

  // ---------------------------------------------------------------- exam intro
  function examIntro(id) {
    active = id;
    const m = MODS[midx(id)], ex = m.exam(), scored = ex.tasks.filter(t => t.kind !== 'show').length;
    view.innerHTML = `<div class="kick">Level ${m.level} · ${m.t}</div><h1>${ex.title}</h1>
      <p class="lead">${ex.intro}</p><p class="lead">${scored} tasks. You pass with ${Math.ceil(scored * 0.7)} right on the first try. You can always try again, and after 2 wrong tries you can press “Show me”.</p>
      <div class="row"><button class="btn gold" id="start">Start the exam</button>${m.lessons.length ? '<button class="btn" id="rev">Review the lessons</button>' : ''}</div>`;
    view.querySelector('#start').onclick = () => runExam(Object.assign(ex, { area: m.id, src: 'mod:' + m.id }), moduleFinish(m));
    const rv = view.querySelector('#rev'); if (rv) rv.onclick = () => lesson(id, 0);
  }

  // what happens at the end of a module exam
  function moduleFinish(m) {
    return (score, total) => {
      const need = Math.ceil(total * 0.7), pass = score >= need, first = !P.passed[m.id];
      if (pass && (first || P.passed[m.id].score < score)) { P.passed[m.id] = { score, total }; save(); }
      if (pass) { FX.confetti(); FX.sound('win'); }
      if (pass && first) addXP(50 + 10 * score, 'exam passed');
      checkBadges(); side();
      const i = midx(m.id), nxt = MODS[i + 1];
      return {
        html: `<div class="q">${pass ? (nxt ? '✓ Passed! The next module is unlocked.' : '🎉 You passed the final exam. You know the whole setup now.') : `Not yet: you need ${need} right on the first try. Read the lessons again and retry. Each retry has new charts.`}</div>
          <div class="row">${pass && nxt ? '<button class="btn gold" id="nm">Next module →</button>' : ''}<button class="btn" id="again">Try again</button><button class="btn" id="hm">Home</button></div>`,
        bind: panel => {
          const nm = panel.querySelector('#nm'); if (nm) nm.onclick = () => openModule(nxt.id);
          panel.querySelector('#again').onclick = () => runExam(Object.assign(m.exam(), { area: m.id, src: 'mod:' + m.id }), moduleFinish(m));
          panel.querySelector('#hm').onclick = () => go('home');
        }
      };
    };
  }

  // ---------------------------------------------------------------- the exam player (also used by practice + daily)
  function runExam(ex, finish) {
    view.innerHTML = `<div class="exam"><div class="chartbox"><canvas id="cv"></canvas></div><div class="panel" id="panel"></div></div>`;
    const chart = new window.Chart(view.querySelector('#cv'));
    window.__chart = chart; // handy for automated tests
    const panel = view.querySelector('#panel');
    const S = {};
    const res = ex.tasks.map(() => null);
    let k = -1, tries = 0, done = false;
    const seen = {};
    function track(ok) {
      if (seen[k]) return; seen[k] = true;
      const t = ex.tasks[k]; if (t.kind === 'show') return;
      FX.track(P, ex.area || 'other', t.kind, ok);
      if (!ok && !ex.noQueue && (ex.reviewSrc || ex.src)) FX.addMistake(P, ex.reviewSrc || ex.src, k, ex.title);
      save();
    }

    const dots = () => `<div class="dots">${ex.tasks.map((t, i) => `<i class="${i === k ? 'cur' : res[i] || ''}"></i>`).join('')}</div>`;
    const redots = () => { panel.querySelector('.dots').outerHTML = dots(); };
    function fb(cls, html) { const f = panel.querySelector('#fb'); f.className = 'fb ' + cls; f.innerHTML = html; }
    function finishTask() { done = true; panel.querySelector('#nextT').hidden = false; const sm = panel.querySelector('#show'); if (sm) sm.hidden = true; chart.mode = null; chart.draw(); }

    function grade(r) {
      if (done) return;
      const t = ex.tasks[k];
      if (r.ok) {
        res[k] = res[k] || 'ok'; track(true); FX.sound('ok');
        fb('ok', '✓ ' + r.msg);
        // after a right click, also draw the exact answer (not for the stop: that is the student's own line)
        if (t.reveal && ['candle', 'price', 'box'].includes(t.kind) && !t.keepOwn) t.reveal(chart, S);
        if (t.after) t.after(chart, S);
        finishTask();
      } else {
        tries++; res[k] = 'no'; track(false); FX.sound('no');
        fb('no', '✗ ' + r.msg);
        if (tries >= 2) { const sm = panel.querySelector('#show'); if (sm) sm.hidden = false; }
      }
      redots();
    }
    function showMe() {
      if (done) return;
      const t = ex.tasks[k]; res[k] = 'no'; track(false);
      let msg = 'Here it is on the chart.';
      if (t.kind === 'choice') {
        panel.querySelectorAll('.opts button').forEach((b, i) => b.className = i === t.answer ? 'ok' : '');
        msg = `Answer: <b>${t.options[t.answer]}</b>. ${t.why}`;
      }
      if (t.reveal) t.reveal(chart, S);
      if (t.after) t.after(chart, S);
      if (t.kind === 'number' && t.answerText) msg = `Answer: <b>${t.answerText(S)}</b>`;
      fb('info', msg); finishTask(); redots();
    }
    function nextTask() {
      k++; tries = 0; done = false;
      if (k >= ex.tasks.length) return results();
      const t = ex.tasks[k];
      chart.userBox = null;
      if (t.setup) t.setup(chart, S);
      chart.mode = { candle: 'candle', price: 'price', box: 'box' }[t.kind] || null;
      chart.onPick = p => {
        if (done) return;
        if (p.type === 'price') chart.userLines = chart.userLines.filter(l => l.label === 'STOP');
        grade(t.check(p, chart, S));
      };
      chart.draw();
      const q = typeof t.q === 'function' ? t.q(S) : t.q;
      let ctl = '';
      if (t.kind === 'choice') ctl = `<div class="opts">${t.options.map((o, i) => `<button data-i="${i}">${esc(o)}</button>`).join('')}</div>`;
      if (t.kind === 'candle') ctl = '<div class="hint">👆 Click a candle on the chart.</div>';
      if (t.kind === 'price') ctl = '<div class="hint">👆 Click on the chart at the right price. The line under your mouse shows the price.</div>';
      if (t.kind === 'box') ctl = '<div class="hint">👆 Click and hold, drag a box on the chart, then let go. You can draw it again.</div>';
      if (t.kind === 'number') ctl = '<div class="row"><input class="num" id="numIn" type="text" inputmode="decimal" autocomplete="off"><button class="btn gold" id="numGo">Check</button></div>';
      if (t.kind === 'replay') ctl = `<div class="row"><button class="btn" id="nc">Next candle ▶</button></div><div class="row"><button class="btn buy" id="pb">BUY now</button><button class="btn sell" id="ps">SELL now</button></div><div class="hint">Press “Next candle” to move forward one candle at a time.</div>`;
      if (t.kind === 'show') ctl = `<div class="q">${t.text(S)}</div>`;
      panel.innerHTML = `${dots()}<div class="kick">${ex.title} · task ${k + 1} of ${ex.tasks.length}</div><div class="q">${q}</div>${ctl}
        <div class="fb" id="fb"></div><div class="row"><button class="btn" id="show" hidden>Show me</button><button class="btn gold" id="nextT" hidden>${k === ex.tasks.length - 1 ? 'See my result →' : 'Next task →'}</button></div>`;
      panel.querySelector('#nextT').onclick = nextTask;
      panel.querySelector('#show').onclick = showMe;
      if (t.kind === 'choice') panel.querySelector('.opts').onclick = e => {
        const b = e.target.closest('button'); if (!b || done) return;
        const i = +b.dataset.i, r = i === t.answer;
        panel.querySelectorAll('.opts button').forEach(x => x.className = '');
        b.className = r ? 'ok' : 'no';
        grade(r ? { ok: true, msg: t.why } : { ok: false, msg: (t.wrong && t.wrong[i]) || 'Not this one. Look again.' });
      };
      if (t.kind === 'number') {
        const goN = () => { const v = readNum(panel.querySelector('#numIn').value); if (isNaN(v)) return fb('no', 'Type a number first.'); grade(t.check(v, chart, S)); };
        panel.querySelector('#numGo').onclick = goN;
        panel.querySelector('#numIn').onkeydown = e => { if (e.key === 'Enter') goN(); };
      }
      if (t.kind === 'replay') {
        const dir = t.side === 'BUY' ? 'above' : 'below';
        panel.querySelector('#nc').onclick = () => {
          if (chart.visible < chart.candles.length) { chart.visible++; chart.draw(); }
          if (!done && chart.visible - 1 > t.entry + 1) {
            res[k] = 'no'; track(false); FX.sound('no'); if (t.reveal) t.reveal(chart, S);
            fb('no', `✗ You missed it. The entry was the marked candle: the first close back ${dir} the zone.`);
            finishTask(); redots();
          }
        };
        const press = sideP => {
          if (done) return;
          const last = chart.visible - 1;
          if (sideP !== t.side) return grade({ ok: false, msg: `This is a ${t.side} setup: the bias says ${t.side === 'BUY' ? 'up' : 'down'}.` });
          if (last < t.entry) return grade({ ok: false, msg: `Too early. Wait until a candle CLOSES back ${dir} the zone.` });
          if (last === t.entry) { if (t.reveal) t.reveal(chart, S); return grade({ ok: true, msg: `Perfect timing! That candle closed back ${dir} the zone: that is your entry.` }); }
          res[k] = 'no'; track(false); FX.sound('no'); if (t.reveal) t.reveal(chart, S);
          fb('no', '✗ A bit late: the entry was the marked candle.'); finishTask(); redots();
        };
        panel.querySelector('#pb').onclick = () => press('BUY');
        panel.querySelector('#ps').onclick = () => press('SELL');
      }
      if (t.kind === 'show') { res[k] = 'info'; finishTask(); }
    }
    function results() {
      const scored = ex.tasks.map((t, i) => [t, res[i]]).filter(([t]) => t.kind !== 'show');
      const score = scored.filter(([, r]) => r === 'ok').length, total = scored.length;
      chart.mode = null;
      const out = finish(score, total, S, scored.map(([, r]) => r));
      panel.innerHTML = `${dots()}<div class="kick">${ex.title}</div><div class="score">${score} / ${total}</div>${out.html}`;
      out.bind(panel);
      top();
    }
    nextTask();
  }

  // ---------------------------------------------------------------- practice mode
  function practice() {
    const p = P.practice, wr = p.n ? Math.round(p.wins / p.n * 100) : 0, ex = p.steps ? Math.round(p.ok / p.steps * 100) : 0;
    view.innerHTML = `<div class="kick">Tools</div><h1>🎯 Practice mode</h1>
      <p class="lead">Endless random charts. Each one is a full trade: read the bias, draw the zone, time the entry, place your stop and target, and see what happens. Buys and sells, always a new chart.</p>
      <div class="stats"><div><b>${p.n}</b><span>trades</span></div><div><b>${ex}%</b><span>steps right first try</span></div><div><b>${wr}%</b><span>win rate</span></div><div><b>${p.R >= 0 ? '+' : ''}${p.R.toFixed(1)}R</b><span>total</span></div></div>
      <p class="hint">Practice charts end randomly in a win or a loss, so the win rate here is luck. What counts is “steps right first try”: that is your execution.</p>
      <div class="row"><button class="btn gold" id="pgo">Start a practice trade</button></div>`;
    view.querySelector('#pgo').onclick = startPractice;
  }
  function startPractice() {
    active = 'practice'; side();
    runExam(Object.assign(window.PRACTICE.random(P.practice.n + 1), { area: 'practice', src: 'practice' }), (score, total, S) => {
      const p = P.practice; p.n++; p.steps += total; p.ok += score; p.R += S.R || 0; if ((S.R || 0) > 0) p.wins++; save();
      addXP(5 * score + 5, 'practice trade'); checkBadges(); side();
      return {
        html: `<div class="q">Execution: <b>${score}/${total}</b> steps right first try. Result: <b>${(S.R || 0) >= 0 ? '+' : ''}${(S.R || 0).toFixed(1)}R</b>.</div>
          <div class="hint">All practice: ${p.n} trades · ${Math.round(p.ok / p.steps * 100)}% steps right · total ${p.R >= 0 ? '+' : ''}${p.R.toFixed(1)}R</div>
          <div class="row"><button class="btn gold" id="again">Next practice trade →</button><button class="btn" id="hm">Practice stats</button></div>`,
        bind: panel => { panel.querySelector('#again').onclick = startPractice; panel.querySelector('#hm').onclick = () => go('practice'); }
      };
    });
  }

  // ---------------------------------------------------------------- daily challenge
  function daily() {
    const t = today(), doneToday = P.daily.last === t, r = P.daily.results[t];
    view.innerHTML = `<div class="kick">Tools</div><h1>📅 Daily challenge</h1>
      <p class="lead">One new chart every day: the same full-trade puzzle for today, one try. Do it every day to build your streak.</p>
      <div class="stats"><div><b>🔥 ${streakNow()}</b><span>day streak</span></div><div><b>${P.daily.best}</b><span>best streak</span></div><div><b>${Object.keys(P.daily.results).length}</b><span>days done</span></div></div>
      ${doneToday ? `<p class="q">✓ Today is done: <b>${r ? r.score + '/' + r.total : ''}</b> steps right${r ? `, ${r.R >= 0 ? '+' : ''}${r.R.toFixed(1)}R` : ''}. Come back tomorrow for a new chart.</p><div class="row"><button class="btn" id="pr">Practise in the meantime</button></div>`
        : `<div class="row"><button class="btn gold" id="dgo">Start today's challenge</button></div>`}`;
    const b = view.querySelector('#dgo'); if (b) b.onclick = startDaily;
    const pr = view.querySelector('#pr'); if (pr) pr.onclick = () => go('practice');
  }
  function startDaily() {
    const t = today();
    runExam(Object.assign(window.PRACTICE.daily(t), { area: 'daily', reviewSrc: 'practice' }), (score, total, S) => {
      if (P.daily.last !== t) {
        P.daily.streak = P.daily.last === yesterday() ? P.daily.streak + 1 : 1;
        P.daily.best = Math.max(P.daily.best, P.daily.streak);
        P.daily.last = t; P.daily.results[t] = { score, total, R: S.R || 0 }; save();
        addXP(40 + 5 * score, 'daily challenge'); checkBadges(); side();
      }
      return {
        html: `<div class="q">🔥 Streak: <b>${P.daily.streak} day${P.daily.streak === 1 ? '' : 's'}</b>. Come back tomorrow for a new chart.</div>
          <div class="row"><button class="btn gold" id="again">Practise more →</button><button class="btn" id="hm">Home</button></div>`,
        bind: panel => { panel.querySelector('#again').onclick = () => go('practice'); panel.querySelector('#hm').onclick = () => go('home'); }
      };
    });
  }

  // ---------------------------------------------------------------- shared context for features.js
  const ctx = { get P() { return P; }, save, addXP, toast, esc, runExam, go, view, L, MODS, midx };
  const areaName = a => a === 'practice' ? 'Practice mode' : a === 'real' ? 'Real charts' : a === 'backtest' ? 'Backtest' : a === 'daily' ? 'Daily challenge' : a === 'flash' ? 'Flashcards' : a === 'lesson' ? 'Lesson quick checks' : a === 'review' ? 'Review' : ((MODS[midx(a)] || {}).t || a);

  // ---------------------------------------------------------------- real charts
  const realCache = {};
  function realPage() {
    const r = P.real, ex = r.steps ? Math.round(r.ok / r.steps * 100) : 0;
    view.innerHTML = `<div class="head"><div><div class="kick">Real charts</div><h1>Practise on real charts</h1><div class="lead">Real gold, EUR/USD and Nasdaq charts from the last 60 days. The app finds real moments where the setup appeared (4H sweep + close back inside, then a 15m zone entry). You do every step, then see what REALLY happened next.</div></div></div>
      <div class="stats"><div><b>${r.n}</b><span>real trades</span></div><div><b>${ex}%</b><span>steps right first try</span></div><div><b>${r.n ? Math.round(r.wins / r.n * 100) : 0}%</b><span>hit TP2</span></div><div><b>${r.R >= 0 ? '+' : ''}${r.R.toFixed(1)}R</b><span>total</span></div></div>
      <div class="row">${window.REAL.MARKETS.map(m => `<button class="btn gold" data-m="${m.id}">${m.name}</button>`).join('')}</div>
      <p class="hint">Needs internet the first time: the app downloads the last 60 days of 5-minute prices from Yahoo Finance for your own practice, and keeps them for 6 hours.</p>`;
    view.querySelectorAll('[data-m]').forEach(b => b.onclick = () => startReal(window.REAL.MARKETS.find(m => m.id === b.dataset.m)));
  }
  async function startReal(m) {
    active = 'real'; nav();
    view.innerHTML = `<div class="head"><div><div class="kick">Real charts · ${m.name}</div><h1>Loading real charts…</h1></div></div>`;
    let found = realCache[m.id];
    if (!found) {
      try {
        const raw = (window.__realData && window.__realData[m.sym]) || (window.market ? await window.market.get(m.sym) : null);
        if (!raw) throw new Error('Real charts only work in the installed app.');
        const bars = raw.map(([t, o, h, l, c]) => ({ t, o, h, l, c }));
        found = realCache[m.id] = window.REAL.scan(bars).map(sx => window.REAL.scenario(bars, sx, m)).filter(Boolean);
      } catch (e) {
        view.innerHTML = `<div class="head"><div><div class="kick">Real charts · ${m.name}</div><h1>Couldn't load the chart</h1><div class="lead">${esc(e.message || e)}. Check your internet connection and try again.</div></div></div><button class="btn" id="bk">Back</button>`;
        view.querySelector('#bk').onclick = () => go('real'); return;
      }
    }
    if (!found.length) { view.innerHTML = `<div class="head"><div><h1>No setups found</h1><div class="lead">No real ${m.name} setup in the last 60 days. Try another market.</div></div></div><button class="btn" id="bk">Back</button>`; view.querySelector('#bk').onclick = () => go('real'); return; }
    const unseen = found.filter(x => !P.realSeen.includes(m.id + '|' + x.when)), sc = (unseen.length ? unseen : found)[Math.floor(Math.random() * (unseen.length || found.length))];
    P.realSeen.push(m.id + '|' + sc.when); P.realSeen = P.realSeen.slice(-300); save();
    const title = `Real chart · ${m.name} · ${new Date(sc.when).toLocaleDateString(window.I18N.locale(), { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}`;
    runExam(Object.assign(window.PRACTICE.tasks(sc, title), { area: 'real', reviewSrc: 'practice' }), (score, total, S) => {
      const r = P.real; r.n++; r.steps += total; r.ok += score; r.R += S.R || 0; if ((S.R || 0) > 0) r.wins++; save();
      addXP(5 * score + 10, 'real chart trade'); checkBadges();
      return {
        html: `<div class="q">Execution: <b>${score}/${total}</b> steps right. What really happened: <b>${(S.R || 0) >= 0 ? '+' : ''}${(S.R || 0).toFixed(1)}R</b>.</div>
          <div class="hint">${found.length} real ${m.name} setups in the last 60 days · you have seen ${found.filter(x => P.realSeen.includes(m.id + '|' + x.when)).length}</div>
          <div class="row"><button class="btn gold" id="again">Next real chart →</button><button class="btn" id="hm">Real chart stats</button></div>`,
        bind: panel => { panel.querySelector('#again').onclick = () => startReal(m); panel.querySelector('#hm').onclick = () => go('real'); }
      };
    });
  }

  // ---------------------------------------------------------------- flashcards
  function flash() {
    const f = P.flash;
    view.innerHTML = `<div class="head"><div><div class="kick">Flashcards</div><h1>Quick drill</h1><div class="lead">10 fast cards: name the candle or the pattern, or tell a sweep from a breakout. Go for speed and a perfect score.</div></div></div>
      <div class="stats"><div><b>${f.runs}</b><span>drills done</span></div><div><b>${f.best}/10</b><span>best score</span></div><div><b>${f.bestTime ? f.bestTime + 's' : '–'}</b><span>fastest perfect drill</span></div></div>
      <button class="btn gold" id="fgo">Start a drill</button>`;
    view.querySelector('#fgo').onclick = startFlash;
  }
  function startFlash() {
    active = 'flash'; nav();
    const t0 = Date.now();
    runExam(FX.flashDeck(), (score) => {
      const secs = Math.round((Date.now() - t0) / 1000), f = P.flash; f.runs++;
      const newBest = score > f.best || (score === 10 && (!f.bestTime || secs < f.bestTime));
      f.best = Math.max(f.best, score); if (score === 10 && (!f.bestTime || secs < f.bestTime)) f.bestTime = secs; save();
      addXP(2 * score, 'flashcards'); if (newBest && score >= 8) FX.confetti(80);
      return { html: `<div class="q">${score}/10 in <b>${secs}s</b>${newBest ? ' · new best!' : ''}</div><div class="row"><button class="btn gold" id="again">Again →</button><button class="btn" id="hm">Stats</button></div>`,
        bind: panel => { panel.querySelector('#again').onclick = startFlash; panel.querySelector('#hm').onclick = () => go('flash'); } };
    });
  }

  // ---------------------------------------------------------------- review mistakes
  function review() {
    const due = FX.dueItems(P), all = P.review || [], later = all.filter(x => !due.includes(x)).sort((a, b) => a.due < b.due ? -1 : 1);
    view.innerHTML = `<div class="head"><div><div class="kick">Review mistakes</div><h1>${due.length ? `${due.length} to review today` : 'Nothing to review today ✓'}</h1>
      <div class="lead">Every question you get wrong comes back here: tomorrow, then after 3, 7 and 14 days. Get it right each time and it disappears.</div></div></div>
      ${due.length ? `<button class="btn gold" id="rgo">Start review (${Math.min(10, due.length)})</button>` : ''}
      ${later.length ? `<h3 class="lvlh">Coming up</h3><div class="mlist">${later.slice(0, 12).map(x => `<div class="mrow" style="grid-template-columns:1fr auto"><span><div class="t">${esc(x.label || x.src)}</div><div class="s">step ${x.box + 1} of 4</div></span><span class="pill">${x.due}</span></div>`).join('')}</div>` : ''}`;
    const b = view.querySelector('#rgo'); if (b) b.onclick = startReview;
  }
  function startReview() {
    active = 'review'; nav();
    const items = [], tasks = [];
    for (const it of FX.dueItems(P).slice(0, 10)) { const t = FX.reviewTask(it, ctx); if (t) { items.push(it); tasks.push(t); } }
    if (!tasks.length) return go('review');
    runExam({ title: 'Review', intro: '', tasks, area: 'review', noQueue: true }, (score, total, S, res) => {
      FX.reviewDone(P, items, res); save(); addXP(3 * score, 'review');
      const left = FX.dueItems(P).length;
      return { html: `<div class="q">${score} of ${total} right. ${score === total ? 'Great: they move to the next step.' : 'The wrong ones come back tomorrow.'}</div><div class="row">${left ? `<button class="btn gold" id="again">Review ${left} more →</button>` : ''}<button class="btn" id="hm">Back</button></div>`,
        bind: panel => { const a = panel.querySelector('#again'); if (a) a.onclick = startReview; panel.querySelector('#hm').onclick = () => go('review'); } };
    });
  }

  // ---------------------------------------------------------------- weak spots
  function weak() {
    const w = FX.weakSpots(P, areaName), col = p => p >= 80 ? 'var(--up)' : p >= 60 ? 'var(--warn)' : 'var(--dn)';
    const rows = (list, click) => list.map(x => `<div class="wrow ${click && MODS[midx(x.g)] ? 'clk' : ''}" ${click && MODS[midx(x.g)] ? `data-mod="${x.g}"` : ''}><span><b>${esc(x.label)}</b><small>${x.n} tries</small></span><div class="bar"><i style="width:${x.pct}%;background:${col(x.pct)}"></i></div><span class="wp" style="color:${col(x.pct)}">${x.pct}%</span></div>`).join('');
    const worst = w.kinds.filter(x => x.n >= 3 && x.pct < 80).slice(0, 2);
    view.innerHTML = `<div class="head"><div><div class="kick">Weak spots</div><h1>${w.kinds.length ? 'What to work on' : 'No data yet'}</h1><div class="lead">${w.kinds.length ? '% right on the first try. Red = work on this first.' : 'Do some lessons, exams or practice trades first.'}</div></div></div>
      ${worst.length ? `<div class="card gold" style="margin-bottom:18px"><div class="kick">Tips for you</div>${worst.map(x => `<p><b>${x.label} (${x.pct}%):</b> ${x.advice}</p>`).join('')}<div class="row">${FX.dueItems(P).length ? `<button class="btn gold" data-go="review">Review ${FX.dueItems(P).length} mistakes</button>` : ''}<button class="btn" data-go="flash">Flashcard drill</button></div></div>` : ''}
      ${w.kinds.length ? `<div class="grid2"><div class="card"><div class="kick">By skill</div>${rows(w.kinds)}</div><div class="card"><div class="kick">By topic</div>${rows(w.areas, true)}</div></div>` : ''}`;
    view.querySelectorAll('[data-mod]').forEach(b => b.onclick = () => openModule(b.dataset.mod));
    view.querySelectorAll('[data-go]').forEach(b => b.onclick = () => go(b.dataset.go));
  }

  // ---------------------------------------------------------------- journal
  function journal() {
    const j = P.journal, n = j.length, wins = j.filter(e => e.r > 0).length, tot = j.reduce((a, e) => a + (+e.r || 0), 0);
    view.innerHTML = `<div class="kick">Tools</div><h1>📓 Journal</h1>
      <p class="lead">Write down every real (or demo) trade: why you took it and how you felt. Read it back every week.</p>
      <div class="stats"><div><b>${n}</b><span>entries</span></div><div><b>${n ? Math.round(wins / n * 100) : 0}%</b><span>win rate</span></div><div><b>${tot >= 0 ? '+' : ''}${tot.toFixed(1)}R</b><span>total</span></div></div>
      <form id="jf" class="form">
        <label>Date<input name="date" type="date" value="${today()}"></label>
        <label>Market<select name="market"><option value="Gold">Gold</option><option value="EUR/USD">EUR/USD</option><option value="Nasdaq">Nasdaq</option><option value="Other">Other</option></select></label>
        <label>Side<select name="side"><option value="BUY">BUY</option><option value="SELL">SELL</option></select></label>
        <label>Setup<select name="setup"><option value="Bounce">Bounce</option><option value="Breakout + retest">Breakout + retest</option><option value="Other">Other</option></select></label>
        <label>Grade<select name="grade"><option value="A+">A+</option><option value="B">B</option><option value="C">C</option></select></label>
        <label>Result (R)<input name="r" type="number" step="0.1" placeholder="e.g. 2.5 or -1" required></label>
        <label>Feeling<select name="feel"><option value="calm">calm</option><option value="scared">scared</option><option value="rushed">rushed</option><option value="angry">angry</option><option value="excited">excited</option></select></label>
        <label class="wide">Why I took it / what I learned<textarea name="note" rows="2" placeholder="e.g. 4H low swept, closed back inside, demand bounce. Followed my plan."></textarea></label>
        <button class="btn gold" type="submit">Save entry</button>
      </form>
      <div class="jlist">${j.slice().reverse().map((e, k) => `<div class="jrow"><span>${esc(e.date)}</span><span>${esc(t(e.market))}</span><span>${esc(t(e.side))}</span><span>${esc(e.grade)}</span>
        <span class="${e.r > 0 ? 'pos' : e.r < 0 ? 'neg' : ''}">${e.r > 0 ? '+' : ''}${(+e.r).toFixed(1)}R</span><span class="${['angry', 'rushed'].includes(e.feel) ? 'neg' : ''}">${esc(e.feel)}</span><span class="note">${esc(e.note)}</span>
        <button class="x" data-del="${n - 1 - k}" title="Delete">✕</button></div>`).join('') || '<p class="hint">No entries yet.</p>'}</div>${FX.journalStats(j)}`;
    FX.drawCurve(view.querySelector('#rcurve'), j);
    view.querySelector('#jf').onsubmit = e => {
      e.preventDefault();
      const f = new FormData(e.target), r = parseFloat(String(f.get('r')).replace(',', '.'));
      if (isNaN(r)) return;
      P.journal.push({ date: f.get('date'), market: f.get('market'), side: f.get('side'), setup: f.get('setup'), grade: f.get('grade'), r, feel: f.get('feel'), note: f.get('note') });
      const d = today(); P.journalXp[d] = (P.journalXp[d] || 0) + 1; save();
      if (P.journalXp[d] <= 3) addXP(5, 'journal entry'); else checkBadges();
      journal(); side();
    };
    view.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { P.journal.splice(+b.dataset.del, 1); save(); journal(); side(); });
  }

  // ---------------------------------------------------------------- trading plan
  const PLAN = [['markets', 'Markets I trade', 'e.g. Gold, EUR/USD'], ['hours', 'My trading hours (my time)', 'e.g. 09:00–12:00 and 14:00–17:00'],
    ['setup', 'My setup', 'e.g. CRT sweep + close back inside + 15m zone bounce or breakout + retest'], ['grade', 'Only these grades', 'e.g. B or A+, with the 4H structure'],
    ['risk', 'Risk per trade', 'e.g. 1%'], ['stop', 'I stop for the day when…', 'e.g. 3 losses or −3%'],
    ['news', 'News rule', 'e.g. no new trades 30 min before / after red news'], ['after', 'After every trade I…', 'e.g. write it in the journal']];
  function planpage() {
    const p = P.plan || {};
    view.innerHTML = `<div class="kick">Tools</div><h1>🗺️ My trading plan</h1>
      <p class="lead">Your own rules, written with a calm head. Read them before every session. If a trade breaks your plan, you skip it.</p>
      <form id="pf" class="form plan">${PLAN.map(([k, t, ph]) => `<label class="wide">${t}<input name="${k}" value="${esc(p[k] || '')}" placeholder="${esc(ph)}"></label>`).join('')}
      <div class="row"><button class="btn gold" type="submit">Save my plan</button><button class="btn" type="button" id="pp">Print</button><span class="fb ok" id="pfb"></span></div></form>`;
    view.querySelector('#pf').onsubmit = e => {
      e.preventDefault();
      const f = new FormData(e.target), first = !P.plan; P.plan = {};
      for (const [k] of PLAN) P.plan[k] = String(f.get(k) || '').trim();
      save(); view.querySelector('#pfb').textContent = 'Saved ✓';
      if (first) addXP(30, 'trading plan written'); side();
    };
    view.querySelector('#pp').onclick = () => window.print();
  }

  // ---------------------------------------------------------------- glossary
  function glossary() {
    view.innerHTML = `<div class="kick">Tools</div><h1>📖 Glossary</h1>
      <input id="gq" class="search" type="search" placeholder="Search a word…" autocomplete="off">
      <dl class="gl" id="gl"></dl>`;
    const draw = q => { q = q.trim().toLowerCase(); view.querySelector('#gl').innerHTML = window.GLOSSARY.filter(([w, d]) => !q || w.toLowerCase().includes(q) || d.toLowerCase().includes(q)).map(([w, d]) => `<div><dt>${esc(w)}</dt><dd>${esc(d)}</dd></div>`).join('') || '<p class="hint">No word found.</p>'; };
    const gq = view.querySelector('#gq'); gq.oninput = () => draw(gq.value); draw(''); gq.focus();
  }

  // ---------------------------------------------------------------- profile & badges
  function profile() {
    const r = rankOf(P.xp), next = RANKS[r + 1];
    view.innerHTML = `<div class="kick">Tools</div><h1>🏅 Profile & badges</h1>
      <div class="stats"><div><b>${RANKS[r].t}</b><span>rank</span></div><div><b>${P.xp}</b><span>XP${next ? ' · ' + (next.xp - P.xp) + ' to ' + next.t : ''}</span></div>
      <div><b>${Object.keys(P.passed).length}/${MODS.length}</b><span>modules passed</span></div><div><b>${Object.keys(P.lessons).length}/${L.length}</b><span>lessons done</span></div></div>
      <h3 class="lvlh">Ranks</h3><div class="ranks">${RANKS.map((k, i) => `<span class="${i <= r ? 'got' : ''}">${k.t}<small>${k.xp} XP</small></span>`).join('')}</div>
      <h3 class="lvlh">Badges</h3><div class="badges">${BADGES.map(b => `<div class="badge ${P.badges[b.id] ? 'got' : ''}"><span class="bi">${b.i}</span><b>${b.t}</b><small>${b.d}</small>${P.badges[b.id] ? `<em>${P.badges[b.id]}</em>` : ''}</div>`).join('')}</div>
      <h3 class="lvlh">How to earn XP</h3><ul class="lead"><li>Finish a lesson: +10 · quick check right first try: +5</li><li>Pass an exam: +50, plus +10 per task right first try</li><li>Practice trade: +5, plus +5 per step right first try</li><li>Daily challenge: +40, plus +5 per step · journal entry: +5 (3 a day) · trading plan: +30</li></ul>`;
  }

  // ---------------------------------------------------------------- update banner (only in the installed app)
  const upd = document.getElementById('upd');
  if (window.updater) {
    window.updater.version().then(v => { document.getElementById('ver').textContent = 'Version ' + v; });
    window.updater.onStatus(s => {
      if (s.state === 'available') { upd.hidden = false; upd.innerHTML = `⬇️ Downloading update ${esc(s.version || '')}…`; }
      if (s.state === 'progress') { upd.hidden = false; upd.innerHTML = `⬇️ Downloading update… ${Math.round(s.percent || 0)}%`; }
      if (s.state === 'downloaded') { upd.hidden = false; upd.innerHTML = `✅ Update ${esc(s.version || '')} is ready. <button class="btn gold" id="updGo">Restart & update</button> <button class="btn" id="updLater">Later</button>`;
        upd.querySelector('#updGo').onclick = () => window.updater.install(); upd.querySelector('#updLater').onclick = () => { upd.hidden = true; }; }
      if (s.state === 'error') upd.hidden = true;
    });
  }

  checkBadges();
  go('home');
  window.I18N.start();
  if (window.reminders) { window.reminders.onOpen(p => go(p)); window.reminders.set({ text: FX.reminderTexts() }); } // notification texts in the chosen language
})();
