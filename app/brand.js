// © 2026 MrtnsTrades · CRT Trading Course™ · All rights reserved. See LICENSE.
// The ownership notice must stay visible. If it is removed or changed, the app stops.
(function () {
  const NOTICE = '© 2026 MrtnsTrades · CRT Trading Course™';
  window.BRAND = { owner: 'MrtnsTrades', product: 'CRT Trading Course™', notice: NOTICE, repo: 'https://github.com/gillesmertens1999-a11y/crttradingcourse' };
  function intact() {
    const tm = document.getElementById('tm');
    if (!tm || !tm.textContent.includes(NOTICE)) return false;
    const st = getComputedStyle(tm);
    return st.display !== 'none' && st.visibility !== 'hidden' && parseFloat(st.opacity) > 0.2;
  }
  function stop() {
    document.body.innerHTML = '<div style="padding:40px;font:18px system-ui;color:#eceef3;background:#0f1218;height:100vh">' +
      '<h1>This copy has been modified</h1><p>The ownership notice of CRT Trading Course™ by MrtnsTrades was removed or changed.</p>' +
      '<p>Get the original app from ' + window.BRAND.repo + '</p></div>';
  }
  window.addEventListener('DOMContentLoaded', () => { if (!intact()) stop(); });
  setInterval(() => { if (!intact()) stop(); }, 5000);
})();
