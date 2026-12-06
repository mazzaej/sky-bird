// Sky Bird answer matcher: turns what the player typed into the answer they meant.
// Handles case, accents, punctuation, "the/a/an", plurals, typos, swapped letters,
// doubled letters and unfinished words. Works in the browser (window.SkyMatch) and Node.
(function (root) {
  'use strict';

  function norm(s) {
    return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
      .replace(/&/g, ' and ').replace(/['’`.]/g, '').replace(/[^a-z0-9]+/g, ' ').trim()
      .replace(/^(the|a|an) /, '');
  }
  const key = s => norm(s).replace(/ /g, '');
  const squash = s => s.replace(/(.)\1+/g, '$1');

  // Optimal string alignment distance (Levenshtein + adjacent swaps), stops early past max.
  function osa(a, b, max) {
    const n = a.length, m = b.length;
    if (Math.abs(n - m) > max) return max + 1;
    const d = [];
    for (let i = 0; i <= n; i++) d[i] = [i];
    for (let j = 0; j <= m; j++) d[0][j] = j;
    for (let i = 1; i <= n; i++) {
      let rowMin = Infinity;
      for (let j = 1; j <= m; j++) {
        const c = a[i - 1] === b[j - 1] ? 0 : 1;
        let v = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + c);
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, d[i - 2][j - 2] + 1);
        d[i][j] = v;
        if (v < rowMin) rowMin = v;
      }
      if (rowMin > max) return max + 1;
    }
    return d[n][m];
  }

  function titleCase(s) { return s.replace(/(^|[\s-])([a-z])/g, (m, a, b) => a + b.toUpperCase()); }

  // Category string format: "name/alias pop|name pop|..." (pop = rough % of people who'd say it).
  function parseCategory(c) {
    const entries = c.a.split('|').map(s => s.trim()).filter(Boolean).map(s => {
      const m = s.match(/^(.*?)\s+([\d.]+)$/);
      const names = (m ? m[1] : s).split('/').map(x => x.trim()).filter(Boolean);
      return { name: titleCase(names[0]), keys: [...new Set(names.map(key))], words: names.map(norm), pop: m ? +m[2] : 0.05 };
    });
    const index = new Map();
    for (const e of entries) for (const k of e.keys) if (k && !index.has(k)) index.set(k, e);
    const total = entries.reduce((s, e) => s + e.pop, 0);
    return { p: c.p, e: c.e, entries, index, total };
  }

  function variants(k) {
    const v = [k];
    if (k.endsWith('ies')) v.push(k.slice(0, -3) + 'y');
    if (k.endsWith('es')) v.push(k.slice(0, -2));
    if (k.endsWith('s')) v.push(k.slice(0, -1)); else v.push(k + 's', k + 'es');
    return v;
  }
  const allowed = len => len <= 3 ? 0 : len <= 5 ? 1 : len <= 8 ? 2 : 3;

  // Returns {kind:'empty'|'exact'|'fixed'|'suggest'|'miss', entry?, options?}
  //  exact   = typed it right (ignoring case, accents, plurals, "the")
  //  fixed   = clear typo, auto-corrected to the only close answer
  //  suggest = close to one or more answers, ask "Did you mean…?"
  function match(cat, raw) {
    const k = key(raw);
    if (!k) return { kind: 'empty' };
    for (const v of variants(k)) { const e = cat.index.get(v); if (e) return { kind: 'exact', entry: e }; }
    const a = allowed(k.length), lim = a + 1, sk = squash(k);
    const best = new Map();
    for (const [ak, e] of cat.index) {
      let d = osa(k, ak, lim);
      d = Math.min(d, osa(sk, squash(ak), lim));
      let pre = false;
      if (d > lim && k.length >= 4 && ak.startsWith(k) && k.length >= ak.length * 0.55) { d = lim; pre = true; }
      if (d > lim) continue;
      const b = best.get(e);
      if (!b || d < b.d) best.set(e, { e, d, pre });
    }
    // Part of a longer answer: "golden" -> Golden Retriever, "retriever" -> both retrievers.
    const g = norm(raw);
    if (g.length >= 4) for (const e of cat.entries) {
      if (best.has(e) && best.get(e).d < lim) continue;
      if (e.words.some(w => w !== g && (w.startsWith(g + ' ') || w.split(' ').includes(g)))) best.set(e, { e, d: lim, pre: true, word: true });
    }
    const list = [...best.values()].sort((x, y) => x.d - y.d || (y.word ? 1 : 0) - (x.word ? 1 : 0) || y.e.pop - x.e.pop);
    if (!list.length) return { kind: 'miss' };
    if (list[0].d <= a && !list[0].pre && (list.length === 1 || list[1].d > list[0].d)) return { kind: 'fixed', entry: list[0].e };
    return { kind: 'suggest', options: list.slice(0, 3).map(s => s.e) };
  }

  const api = { norm, key, osa, parseCategory, match };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.SkyMatch = api;
})(typeof window !== 'undefined' ? window : globalThis);
