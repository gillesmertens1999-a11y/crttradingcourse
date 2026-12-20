// © 2026 MrtnsTrades · CRT Trading Course™ · All rights reserved. See LICENSE.
// Translations. The app is written in English; this file translates whatever appears on screen.
// i18n/keys.js lists the English texts; i18n/nl.js, fr.js, de.js, es.js give their translations in the same order.
// In a key, {#} stands for a number and {*} for any text (which is translated too).
// Anything without a translation simply stays in English.
(function () {
  const LANGS = { en: 'English', nl: 'Nederlands', fr: 'Français', de: 'Deutsch', es: 'Español' };
  const LOCALE = { en: 'en-GB', nl: 'nl-NL', fr: 'fr-FR', de: 'de-DE', es: 'es-ES' };
  const DICT = window.I18N_DICT = window.I18N_DICT || {};
  let lang = 'en';
  try { lang = localStorage.getItem('crt-lang') || (navigator.language || 'en').slice(0, 2).toLowerCase(); } catch { /* ignore */ }
  if (!LANGS[lang]) lang = 'en';

  const NUM = '([+−-]?\\d[\\d.,:]*)';
  let exact = null, pats = null;
  function compile() {
    exact = new Map(); pats = [];
    const d = DICT[lang] || {}, K = window.I18N_KEYS || [];
    const entries = Array.isArray(d) ? K.map((k, i) => [k, d[i]]).filter(e => e[1] != null) : Object.entries(d);
    // a text node shows “&” where the page source has “&amp;”: accept both spellings
    for (const [k, v] of entries.slice()) if (k.includes('&amp;')) entries.push([k.replace(/&amp;/g, '&'), v.replace(/&amp;/g, '&')]);
    for (const [k, v] of entries) {
      if (!/\{[#*]\}/.test(k)) { exact.set(k, v); continue; }
      const parts = k.split(/(\{#\}|\{\*\})/), kinds = [];
      const re = parts.map(p => p === '{#}' ? (kinds.push('#'), NUM) : p === '{*}' ? (kinds.push('*'), '(.+?)') : p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('');
      pats.push({ re: new RegExp('^' + re + '$'), kinds, out: v, lit: k.replace(/\{[#*]\}/g, '').length });
    }
    pats.sort((a, b) => b.lit - a.lit); // the most specific pattern wins
  }
  function trCore(s, depth) {
    if (exact.has(s)) return exact.get(s);
    let partial = null;
    for (const p of pats) {
      const m = p.re.exec(s); if (!m) continue;
      let i = 0, gotAll = true; // {#} / {*} fill in order; {#2} / {*1} pick a slot when a language needs another word order
      const out = p.out.replace(/\{[#*](\d?)\}/g, (_, d) => { const j = d ? +d : ++i, v = m[j], kind = p.kinds[j - 1]; if (kind !== '*') return v; const t = depth < 6 ? tr(v, depth + 1) : v; if (t === v && /[a-z]{3}/i.test(v)) gotAll = false; return t; });
      if (gotAll) return out;
      if (partial === null) partial = out; // some piece stayed English: maybe this pattern split the text in the wrong place, so try the next one
    }
    return partial === null ? s : partial;
  }
  function tr(s, depth = 0) {
    if (lang === 'en' || s == null) return s;
    if (!exact) compile();
    const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(String(s));
    if (!m[2]) return s;
    const out = trCore(m[2], depth);
    if (out === m[2] && window.__i18nMiss && /[a-z]{3}/i.test(out)) window.__i18nMiss.add(out); // test hook: texts with no translation
    return out === m[2] ? s : m[1] + out + m[3];
  }

  // ---- translate the page: whole sentences where possible (so word order can change), else each text piece
  const INLINE = new Set(['B', 'STRONG', 'EM', 'I', 'BR', 'SMALL', 'SPAN', 'A', 'CODE']);
  const SKIP = new Set(['SCRIPT', 'STYLE', 'CANVAS', 'TEXTAREA', 'INPUT', 'SELECT']);
  const inlineOnly = el => [...el.childNodes].every(c => c.nodeType === 3 || (c.nodeType === 1 && INLINE.has(c.tagName) && !c.id && inlineOnly(c)));
  function walk(n) {
    if (n.nodeType === 3) { const v = n.nodeValue; if (v.trim()) { const t = tr(v); if (t !== v) n.nodeValue = t; } return; }
    if (n.nodeType !== 1 || SKIP.has(n.tagName) || n.hasAttribute('data-no-i18n')) {
      if (n.nodeType === 1 && (n.tagName === 'INPUT' || n.tagName === 'TEXTAREA')) attrs(n);
      if (n.nodeType === 1 && n.tagName === 'SELECT' && !n.hasAttribute('data-no-i18n')) for (const o of n.options) { const t = tr(o.text); if (t !== o.text) o.text = t; }
      return;
    }
    attrs(n);
    if (n.childNodes.length && inlineOnly(n)) { const h = n.innerHTML, t = tr(h); if (t !== h) { n.innerHTML = t; return; } }
    for (const c of [...n.childNodes]) walk(c);
  }
  function attrs(n) { for (const a of ['placeholder', 'title', 'aria-label']) if (n.hasAttribute(a)) { const v = n.getAttribute(a), t = tr(v); if (t !== v) n.setAttribute(a, t); } }

  function start() {
    if (lang === 'en') return;
    document.documentElement.lang = lang;
    walk(document.body);
    new MutationObserver(ms => {
      for (const m of ms) {
        // translate the whole parent, so a sentence with <b>bold</b> parts stays one sentence
        const el = m.type === 'characterData' ? m.target.parentNode : m.target;
        if (el && el.isConnected) walk(el);
      }
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  window.I18N = {
    LANGS, tr, start,
    get lang() { return lang; },
    locale: () => LOCALE[lang],
    setLang: l => { try { localStorage.setItem('crt-lang', l); } catch { /* ignore */ } location.reload(); },
    _reset: () => { exact = null; }
  };
  window.t = tr;
})();
