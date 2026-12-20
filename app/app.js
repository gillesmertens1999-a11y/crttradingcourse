// Course app: modules → lessons → chart exam. Progress is saved on this computer (localStorage).
(function () {
  const L = window.LESSONS;
  const MODULES = [
    { t: 'Basics', s: 'Buy & sell, candles, timeframes', lessons: [0, 1, 2], exam: 'basics' },
    { t: 'Market structure', s: 'Up, down, sideways, breaks', lessons: [3, 4], exam: 'structure' },
    { t: 'Stops & the CRT range', s: 'Where stops hide · high, low, 50%', lessons: [5, 6], exam: 'rangeExam' },
    { t: 'Sweep & bias', s: 'Stop hunts and which way to trade', lessons: [7, 8], exam: 'sweepExam' },
    { t: 'Supply & demand', s: 'Floors and ceilings', lessons: [9], exam: 'zonesExam' },
    { t: 'Entries', s: 'Bounce · breakout + retest', lessons: [10, 11], exam: 'entriesExam' },
    { t: 'Risk & the plan', s: 'Stop, targets, R, grades, rules', lessons: [12, 13, 14, 15, 16], exam: 'riskExam' },
    { t: 'Final exam', s: 'The full setup, start to finish', lessons: [], exam: 'finalExam' }
  ];
  const KEY = 'crt-course-progress-v1';
  let P = load();
  const view = document.getElementById('view');
  let active = null; // {mi} currently open module

  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || { passed: {} }; } catch { return { passed: {} }; } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch { /* storage unavailable */ } }
  const passed = mi => !!P.passed[mi];
  const unlocked = mi => mi === 0 || passed(mi - 1);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // ---------------------------------------------------------------- sidebar
  function side() {
    document.getElementById('mods').innerHTML = MODULES.map((m, i) => {
      const d = passed(i), u = unlocked(i);
      return `<button class="mod ${d ? 'done' : ''} ${active && active.mi === i ? 'on' : ''}" data-mi="${i}" ${u ? '' : 'disabled'}>
        <span class="dot">${d ? '✓' : u ? i + 1 : '🔒'}</span><span>${m.t}<small>${d ? 'Passed · ' + P.passed[i].score + '/' + P.passed[i].total : m.s}</small></span></button>`;
    }).join('');
  }
  document.getElementById('mods').addEventListener('click', e => {
    const b = e.target.closest('.mod'); if (!b || b.disabled) return;
    const mi = +b.dataset.mi;
    MODULES[mi].lessons.length ? lesson(mi, 0) : examIntro(mi);
  });
  const reset = document.getElementById('reset');
  let armed = false;
  reset.addEventListener('click', () => {
    if (!armed) { armed = true; reset.textContent = 'Click again to reset'; setTimeout(() => { armed = false; reset.textContent = 'Reset progress'; }, 3000); return; }
    P = { passed: {} }; save(); armed = false; reset.textContent = 'Reset progress'; home();
  });

  // ---------------------------------------------------------------- home
  function home() {
    active = null; side();
    const next = MODULES.findIndex((m, i) => unlocked(i) && !passed(i));
    view.innerHTML = `<div class="kicker">Learn trading from zero</div><h1>CRT Trading Course</h1>
      <p class="lead">8 modules. Each one has short lessons with pictures, then a small exam on a real-looking chart where you do it yourself: click candles, mark levels, draw zones, and press BUY or SELL at the right moment. Pass an exam (70%) to unlock the next module.</p>
      <div class="row"><button class="btn" id="go">${next === -1 ? 'All done ✓ Review module 1' : next === 0 && !Object.keys(P.passed).length ? 'Start module 1' : 'Continue: module ' + (next + 1)}</button></div>
      <div class="grid">${MODULES.map((m, i) => `<button class="tile" data-mi="${i}" ${unlocked(i) ? '' : 'disabled'}><div class="n">Module ${i + 1}${passed(i) ? ' ✓' : unlocked(i) ? '' : ' 🔒'}</div><div><b>${m.t}</b></div><div class="s">${m.s}</div></button>`).join('')}</div>`;
    view.querySelector('#go').onclick = () => { const mi = next === -1 ? 0 : next; MODULES[mi].lessons.length ? lesson(mi, 0) : examIntro(mi); };
    view.querySelectorAll('.tile').forEach(t => t.onclick = () => { const mi = +t.dataset.mi; MODULES[mi].lessons.length ? lesson(mi, 0) : examIntro(mi); });
  }

  // ---------------------------------------------------------------- lessons
  function lesson(mi, li) {
    active = { mi }; side();
    const m = MODULES[mi], l = L[m.lessons[li]], last = li === m.lessons.length - 1;
    view.innerHTML = `<div class="kicker">Module ${mi + 1}: ${m.t} · lesson ${li + 1} of ${m.lessons.length}</div>
      <article class="lesson">${l.img.map(s => `<img src="img/${s}" alt="">`).join('')}
      <div class="body"><h2>${l.t}</h2><ul>${l.pts.map(p => `<li>${p}</li>`).join('')}</ul>
      <p class="mem"><span>Remember:</span> ${l.mem}</p>
      <h3>Quick check: ${l.q}</h3><div class="opts">${l.o.map((o, k) => `<button data-k="${k}">${o}</button>`).join('')}</div><div class="fb" id="fb"></div></div></article>
      <div class="row spread nav"><button class="btn sec" id="back">← Back</button><button class="btn" id="next">${last ? 'Start the exam →' : 'Next lesson →'}</button></div>`;
    view.scrollTop = 0;
    view.querySelector('.opts').onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      const right = +b.dataset.k === l.a;
      b.parentElement.querySelectorAll('button').forEach(x => x.className = '');
      b.className = right ? 'ok' : 'no';
      const fb = view.querySelector('#fb'); fb.className = 'fb ' + (right ? 'ok' : 'no');
      fb.textContent = right ? 'Correct. ' + l.why : `Not quite. The right answer is “${l.o[l.a]}”. ` + l.why;
    };
    view.querySelector('#back').onclick = () => li ? lesson(mi, li - 1) : home();
    view.querySelector('#next').onclick = () => last ? examIntro(mi) : lesson(mi, li + 1);
  }

  // ---------------------------------------------------------------- exam
  function examIntro(mi) {
    active = { mi }; side();
    const ex = window.EXAMS[MODULES[mi].exam]();
    const scored = ex.tasks.filter(t => t.kind !== 'show').length;
    view.innerHTML = `<div class="kicker">Module ${mi + 1}: ${MODULES[mi].t}</div><h1>${ex.title}</h1>
      <p class="lead">${ex.intro}</p><p class="lead">${scored} tasks. You pass with ${Math.ceil(scored * 0.7)} right on the first try. You can always try again, and after 2 wrong tries you can press “Show me”.</p>
      <div class="row"><button class="btn" id="start">Start the exam</button>${MODULES[mi].lessons.length ? '<button class="btn sec" id="rev">Review the lessons</button>' : ''}</div>`;
    view.querySelector('#start').onclick = () => runExam(mi, ex);
    const rv = view.querySelector('#rev'); if (rv) rv.onclick = () => lesson(mi, 0);
  }

  function runExam(mi, ex) {
    view.innerHTML = `<div class="exam"><div class="chartbox"><canvas id="cv"></canvas></div><div class="panel" id="panel"></div></div>`;
    const chart = new window.Chart(view.querySelector('#cv'));
    window.__chart = chart; // handy for automated tests
    const panel = view.querySelector('#panel');
    const S = {};                       // shared state between tasks (stop, entry…)
    const res = ex.tasks.map(() => null);
    let k = -1, tries = 0, done = false;

    function dots() { return `<div class="dots">${ex.tasks.map((t, i) => `<i class="${i === k ? 'cur' : res[i] || ''}"></i>`).join('')}</div>`; }
    function fb(cls, html) { const f = panel.querySelector('#fb'); f.className = 'fb ' + cls; f.innerHTML = html; }
    function finishTask() { done = true; panel.querySelector('#nextT').hidden = false; const sm = panel.querySelector('#show'); if (sm) sm.hidden = true; chart.mode = null; chart.draw(); }

    function grade(r) {
      if (done) return;
      const t = ex.tasks[k];
      if (r.ok) {
        res[k] = res[k] || 'ok';
        fb('ok', '✓ ' + r.msg);
        // after a right click, also draw the exact answer (not for the stop: that is the student's own line)
        if (t.reveal && ['candle', 'price', 'box'].includes(t.kind) && !t.keepOwn) t.reveal(chart, S);
        if (t.after) t.after(chart, S);
        finishTask();
      } else {
        tries++; res[k] = 'no';
        fb('no', '✗ ' + r.msg);
        if (tries >= 2) { const sm = panel.querySelector('#show'); if (sm) sm.hidden = false; }
      }
      panel.querySelector('.dots').outerHTML = dots();
    }

    function showMe() {
      if (done) return;
      const t = ex.tasks[k]; res[k] = 'no';
      let msg = 'Here it is on the chart.';
      if (t.kind === 'choice') {
        panel.querySelectorAll('.opts button').forEach((b, i) => b.className = i === t.answer ? 'ok' : '');
        msg = `Answer: <b>${t.options[t.answer]}</b>. ${t.why}`;
      }
      if (t.reveal) t.reveal(chart, S);
      if (t.after) t.after(chart, S);
      if (t.kind === 'number' && t.answerText) msg = `Answer: <b>${t.answerText(S)}</b>`;
      fb('info', msg);
      finishTask();
      panel.querySelector('.dots').outerHTML = dots();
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
      if (t.kind === 'number') ctl = '<div class="row"><input class="num" id="numIn" type="number" step="0.1" inputmode="decimal"><button class="btn" id="numGo">Check</button></div>';
      if (t.kind === 'replay') ctl = `<div class="row"><button class="btn sec" id="nc">Next candle ▶</button></div><div class="row"><button class="btn buy" id="pb">BUY now</button><button class="btn sell" id="ps">SELL now</button></div><div class="hint">Press “Next candle” to move forward one candle at a time.</div>`;
      if (t.kind === 'show') ctl = `<div class="q">${t.text(S)}</div>`;
      panel.innerHTML = `${dots()}<div class="kicker">${ex.title} · task ${k + 1} of ${ex.tasks.length}</div><div class="q">${q}</div>${ctl}
        <div class="fb" id="fb"></div><div class="row"><button class="btn sec" id="show" hidden>Show me</button><button class="btn" id="nextT" hidden>${k === ex.tasks.length - 1 ? 'See my result →' : 'Next task →'}</button></div>`;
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
        const go = () => { const v = parseFloat(panel.querySelector('#numIn').value.replace(',', '.')); if (isNaN(v)) return fb('no', 'Type a number first.'); grade(t.check(v, chart, S)); };
        panel.querySelector('#numGo').onclick = go;
        panel.querySelector('#numIn').onkeydown = e => { if (e.key === 'Enter') go(); };
      }
      if (t.kind === 'replay') {
        const dir = t.side === 'BUY' ? 'above' : 'below';
        panel.querySelector('#nc').onclick = () => {
          if (chart.visible < chart.candles.length) { chart.visible++; chart.draw(); }
          if (!done && chart.visible - 1 > t.entry + 1) {
            res[k] = 'no'; if (t.reveal) t.reveal(chart, S);
            fb('no', `✗ You missed it. The entry was the marked candle: the first close back ${dir} the zone.`);
            finishTask(); panel.querySelector('.dots').outerHTML = dots();
          }
        };
        const press = side => {
          if (done) return;
          const last = chart.visible - 1;
          if (side !== t.side) return grade({ ok: false, msg: `This is a ${t.side} setup: the bias says ${t.side === 'BUY' ? 'up' : 'down'}.` });
          if (last < t.entry) return grade({ ok: false, msg: `Too early. Wait until a candle CLOSES back ${dir} the zone.` });
          if (last === t.entry) { if (t.reveal) t.reveal(chart, S); return grade({ ok: true, msg: `Perfect timing! That candle closed back ${dir} the zone: that is your entry.` }); }
          res[k] = 'no'; if (t.reveal) t.reveal(chart, S);
          fb('no', '✗ A bit late: the entry was the marked candle.'); finishTask(); panel.querySelector('.dots').outerHTML = dots();
        };
        panel.querySelector('#pb').onclick = () => press('BUY');
        panel.querySelector('#ps').onclick = () => press('SELL');
      }
      if (t.kind === 'show') { res[k] = 'info'; finishTask(); }
    }

    function results() {
      const scored = ex.tasks.map((t, i) => [t, res[i]]).filter(([t]) => t.kind !== 'show');
      const score = scored.filter(([, r]) => r === 'ok').length, total = scored.length, need = Math.ceil(total * 0.7);
      const pass = score >= need;
      if (pass && (!P.passed[mi] || P.passed[mi].score < score)) { P.passed[mi] = { score, total }; save(); }
      side();
      chart.mode = null;
      panel.innerHTML = `${dots()}<div class="kicker">${ex.title}</div><div class="score">${score} / ${total}</div>
        <div class="q">${pass ? (mi === MODULES.length - 1 ? '🎉 You passed the final exam. You know the whole setup now.' : '✓ Passed! The next module is unlocked.') : `Not yet: you need ${need} right on the first try. Read the lessons again and retry. Each retry has new charts.`}</div>
        <div class="row">${pass && mi < MODULES.length - 1 ? '<button class="btn" id="nm">Next module →</button>' : ''}<button class="btn sec" id="again">Try again</button><button class="btn sec" id="hm">Home</button></div>`;
      const nm = panel.querySelector('#nm'); if (nm) nm.onclick = () => { const n = mi + 1; MODULES[n].lessons.length ? lesson(n, 0) : examIntro(n); };
      panel.querySelector('#again').onclick = () => runExam(mi, window.EXAMS[MODULES[mi].exam]());
      panel.querySelector('#hm').onclick = home;
    }

    nextTask();
  }

  home();
})();
