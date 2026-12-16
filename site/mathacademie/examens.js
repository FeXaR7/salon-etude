// MathAcadémie : générateurs d'exercices MAT1 (utilisés par l'examen blanc et le labo) + vue « Examens blancs ».
// Format de l'examen de janvier 2026 : 7 questions /30 en 3 h, sans calculatrice. Données tirées au hasard à chaque fois.
// Chargé AVANT app.js (md, esc, S, save, addXP… ne sont utilisés qu'à l'exécution).

// ---------- outils ----------
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const pick = (r, a) => a[Math.floor(r() * a.length)];
const rint = (r, lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
const mix = (r, a) => {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const hhmm = s =>
  `${String(Math.floor(s / 3600))}:${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
const sup = x => `<sup>${x}</sup>`;
const SUM = (a, b) => `∑<sub>${a}</sub>${sup(b)}`;
const neg = n => String(n).replace('-', '−');

// ---------- calculs exacts (BigInt) : 20!/2, C(19,2), A(20,19), 2^8, 4·18! ----------
function fact(n) {
  let f = 1n;
  for (let i = 2n; i <= n; i++) f *= i;
  return f;
}
const nCk = (n, k) => (k < 0n || k > n ? 0n : fact(n) / (fact(k) * fact(n - k)));
const nAk = (n, k) => (k < 0n || k > n ? 0n : fact(n) / fact(n - k));
// Valeur d'une réponse tapée : accepte un calcul en chaîne « a = b = 9999 ».
// Chaque morceau calculable doit valoir la même chose ; le texte (« x = ») est ignoré.
// Une conclusion (« … donc 3 », « … → 3 ») l'emporte sur le calcul qui la précède.
const CONCL = /\s*(?:donc|alors|soit|d['’]où|ainsi|→|⇒|=>)\s*/i;
const conclOf = src => String(src ?? '').split(CONCL).at(-1);
function calcAns(src) {
  const segs = conclOf(src).split(/[=≡]/).map(calc).filter(v => v != null);
  return segs.length && segs.every(v => v === segs.at(-1)) ? segs.at(-1) : null;
}
// Division euclidienne écrite « a = n·q + r » (0 ≤ r < n) : renvoie r, sinon null.
function euclidRest(src) {
  const s = String(src ?? '').split(CONCL)[0];
  const m = /^(.+)=(.+)[·*×x](.+)\+(.+)$/.exec(s.replace(/[−–]/g, '-').replace(/\s+/g, '').replace(/^=/, ''));
  if (!m) return null;
  const [a, x, y, r] = m.slice(1).map(calc);
  if ([a, x, y, r].includes(null) || a !== x * y + r || r < 0n) return null;
  return r < x || r < y ? r : null;
}
// ---------- diagnostic : pourquoi une réponse est fausse ----------
const plural = (n, w) => `${n} ${w}${n > 1 ? 's' : ''}`;
function diagNum(typed, exp, isMod = false) {
  const t = String(typed ?? '').trim();
  if (!t) return 'Tu n’as rien répondu.';
  const segs = conclOf(t).split(/[=≡]/).map(x => [x.trim(), calc(x)]).filter(([x]) => x);
  const vals = segs.filter(([, v]) => v != null);
  if (!vals.length) return 'Ta réponse doit être un <b>nombre</b>, par exemple 42. Les lettres (a, b, x…) et les unités ne sont pas lues : la question attend le résultat chiffré, pas une expression. Tu peux montrer ton calcul si tu finis par le résultat, par exemple <code>5 · 4 / 2 = 10</code>.';
  for (let k = 1; k < vals.length; k++)
    if (vals[k][1] !== vals[k - 1][1])
      return `Ton calcul se casse entre « ${esc(vals[k - 1][0])} » (= ${big(vals[k - 1][1])}) et « ${esc(vals[k][0])} » (= ${big(vals[k][1])}) : ces deux morceaux n’ont pas la même valeur. Reprends cette étape.`;
  const v = vals.at(-1)[1];
  let why = `Ta réponse vaut <b>${big(v)}</b>, on attendait <b>${big(exp)}</b>.`;
  const ab = x => (x < 0n ? -x : x);
  if (isMod && v < 0n) why += ' Piste : un reste est toujours entre 0 et n − 1, jamais négatif. Ajoute n jusqu’à tomber dans cet intervalle.';
  else if (isMod && v >= 0n) why += ' Piste : écris a = n·q + r avec 0 ≤ r < n, puis vérifie le calcul de q.';
  else if (v === -exp) why += ' Piste : erreur de signe.';
  else if (ab(v - exp) === 1n) why += ' Piste : tu es décalé de 1. Vérifie le premier et le dernier terme (bornes, cas de base, ≤ ou <).';
  else if (exp > 1n && v > exp && v % exp === 0n) why += ` Piste : ta réponse est ${big(v / exp)} fois trop grande. As-tu compté l’ordre alors qu’il ne compte pas, ou compté deux fois les mêmes cas ? (règle de la division)`;
  else if (v > 1n && exp > v && exp % v === 0n) why += ` Piste : ta réponse est ${big(exp / v)} fois trop petite. As-tu oublié un facteur (un choix, l’ordre, la règle du produit) ?`;
  else why += ' Piste : refais le calcul étape par étape, en écrivant chaque ligne.';
  return why;
}
function diagSet(typed, exp) {
  const t = afterEq(typed).trim();
  if (!t) return 'Tu n’as rien répondu.';
  const got = parseSet(t),
    miss = exp.filter(x => !got.includes(x)),
    extra = got.filter(x => !exp.includes(x));
  const out = [];
  if (miss.length) out.push(`il manque ${plural(miss.length, 'élément')} : <b>{${miss.map(neg).join(', ')}}</b>`);
  if (extra.length) out.push(`${plural(extra.length, 'élément')} en trop : <b>{${extra.map(neg).join(', ')}}</b>`);
  return out.length ? `Dans ta réponse, ${out.join(' ; ')}. Vérifie chaque élément avec la définition de l’opération.` : '';
}
function diagInt(typed, exp, lo, hi) {
  const got = parseIntervals(afterEq(typed));
  if (!String(typed ?? '').trim()) return 'Tu n’as rien répondu.';
  if (!got) return 'Je n’arrive pas à lire tes intervalles. Écris-les comme [a; b[ ∪ ]c; d] (ou ∅ si vide).';
  const fs = x => (Number.isInteger(x) ? neg(x) : `${neg(x - 0.5)} et ${neg(x + 0.5)}`),
    p = [];
  for (let x = lo; x <= hi && p.length < 3; x += 0.5) {
    const a = got.some(iv => inI(iv, x)),
      b = exp.some(iv => inI(iv, x));
    if (a !== b) p.push(Number.isInteger(x) ? `${fs(x)} ${a ? 'ne devrait pas être inclus' : 'devrait être inclus'}` : `les nombres entre ${fs(x)} ${a ? 'ne devraient pas être dedans' : 'devraient être dedans'}`);
  }
  return p.length ? `Problème : ${p.join(' ; ')}. Vérifie les bornes et le sens des crochets (« [ » inclut, « ] » exclut à gauche).` : '';
}
function diagCheck(sel, ans, c) {
  sel = sel || [];
  if (!sel.length) return 'Tu n’as rien coché.';
  const miss = ans.filter(k => !sel.includes(k)),
    wrong = sel.filter(k => !ans.includes(k)),
    out = [];
  if (miss.length) out.push(`tu as oublié : ${miss.map(k => `« ${c[k]} »`).join(', ')}`);
  if (wrong.length) out.push(`tu as coché à tort : ${wrong.map(k => `« ${c[k]} »`).join(', ')}`);
  return out.length ? `${out.join(' ; ')}.`.replace(/^./, m => m.toUpperCase()) : '';
}
// Pour les ensembles et intervalles : on garde ce qui suit le dernier « = ».
const afterEq = v => String(v ?? '').split('=').at(-1);
const SUPS = '⁰¹²³⁴⁵⁶⁷⁸⁹';
function calc(src) {
  const s = String(src)
    .replace(/[−–—]/g, '-')
    .replace(/[·×∙⋅]|\*\*?(?!\*)/g, m => (m === '**' ? '^' : '*'))
    .replace(/[÷:]/g, '/')
    .replace(/mod/gi, '%')
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, m => '^' + [...m].map(c => SUPS.indexOf(c)).join(''))
    .replace(/\s+/g, '')
    .replace(/(\d)[xX](?=[\d(])/g, '$1*')
    .replace(/(\d)[.'’](?=\d{3}\b)/g, '$1')
    .replace(/\.$/, '');
  let i = 0;
  const peek = () => s[i],
    fail = () => {
      throw 0;
    };
  const num = () => {
    const m = /^\d+/.exec(s.slice(i));
    if (!m) fail();
    i += m[0].length;
    return BigInt(m[0]);
  };
  function primary() {
    if (peek() === '(') {
      i++;
      const v = expr();
      if (s[i++] !== ')') fail();
      return v;
    }
    const f = /^[CAca]\(/.exec(s.slice(i));
    if (f) {
      i += 2;
      const n = expr();
      if (s[i++] !== ',') fail();
      const k = expr();
      if (s[i++] !== ')') fail();
      return /[Cc]/.test(f[0]) ? nCk(n, k) : nAk(n, k);
    }
    return num();
  }
  function post() {
    let v = primary();
    while (peek() === '!') {
      i++;
      if (v < 0n || v > 300n) fail();
      v = fact(v);
    }
    return v;
  }
  function pow() {
    const b = post();
    if (peek() === '^') {
      i++;
      const e = unary();
      if (e < 0n || e > 2000n) fail();
      return b ** e;
    }
    return b;
  }
  function unary() {
    if (peek() === '-') {
      i++;
      return -unary();
    }
    if (peek() === '+') {
      i++;
      return unary();
    }
    return pow();
  }
  function term() {
    let v = unary();
    for (;;) {
      if (peek() === '*') {
        i++;
        v *= unary();
      } else if (peek() === '/') {
        i++;
        const d = unary();
        if (d === 0n || v % d) fail();
        v /= d;
      } else if (peek() === '%') {
        i++;
        const d = unary();
        if (d <= 0n) fail();
        v = ((v % d) + d) % d;
      } else if (peek() === '(' || /[\dCA]/.test(peek() || '')) v *= unary();
      else return v;
    }
  }
  function expr() {
    let v = term();
    while (peek() === '+' || peek() === '-') v = s[i++] === '+' ? v + term() : v - term();
    return v;
  }
  try {
    if (!s) return null;
    const v = expr();
    return i === s.length ? v : null;
  } catch {
    return null;
  }
}
const big = v => {
  const t = String(v < 0n ? -v : v);
  return (v < 0n ? '−' : '') + t.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
};

// ---------- logique : parseur de formules (¬ ∧ ∨ ⊕ ⇒ ⇔, ou ! & | ^ -> <->) ----------
function logic(src) {
  const t = String(src)
    .replace(/<->|<=>|⟺|↔/g, '⇔')
    .replace(/->|=>|⟹|→/g, '⇒')
    .replace(/&&|&|\bet\b/gi, '∧')
    .replace(/\|\||\||\bou\b/gi, '∨')
    .replace(/\bxor\b|\^/gi, '⊕')
    .replace(/!|~|\bnon\b/gi, '¬')
    .replace(/\s+/g, '');
  let i = 0;
  const vars = new Set(),
    fail = () => {
      throw 0;
    };
  function atom() {
    const c = t[i];
    if (c === '¬') {
      i++;
      const a = atom();
      return e => !a(e);
    }
    if (c === '(') {
      i++;
      const a = equ();
      if (t[i++] !== ')') fail();
      return a;
    }
    if (/[VT1]/.test(c || '')) return i++, () => true;
    if (/[F0]/.test(c || '')) return i++, () => false;
    if (/[a-z]/.test(c || '')) {
      i++;
      vars.add(c);
      return e => e[c];
    }
    fail();
  }
  const bin = (sub, op, f) => () => {
    let a = sub();
    while (t[i] === op || (op === '∨' && t[i] === '⊕')) {
      const o = t[i++],
        b = sub(),
        x = a;
      a = o === '⊕' ? e => x(e) !== b(e) : f(x, b);
    }
    return a;
  };
  const and = bin(atom, '∧', (a, b) => e => a(e) && b(e));
  const or = bin(and, '∨', (a, b) => e => a(e) || b(e));
  function imp() {
    const a = or();
    if (t[i] !== '⇒') return a;
    i++;
    const b = imp();
    return e => !a(e) || b(e);
  }
  function equ() {
    let a = imp();
    while (t[i] === '⇔') {
      i++;
      const b = imp(),
        x = a;
      a = e => x(e) === b(e);
    }
    return a;
  }
  try {
    const f = equ();
    if (i !== t.length) return null;
    return { f, vars: [...vars].sort() };
  } catch {
    return null;
  }
}
const rows = vars =>
  [...Array(2 ** vars.length)].map((_, k) =>
    Object.fromEntries(vars.map((v, j) => [v, !((k >> (vars.length - 1 - j)) & 1)])),
  );
function counterEx(a, b) {
  const A = logic(a),
    B = logic(b),
    vars = [...new Set([...A.vars, ...B.vars])].sort();
  return rows(vars).find(e => A.f(e) !== B.f(e)) || null;
}
const envStr = e =>
  Object.entries(e)
    .map(([k, v]) => `${k} = ${v ? 'V' : 'F'}`)
    .join(', ');

// ---------- ensembles et intervalles ----------
const parseSet = s => {
  const m = String(s).replace(/[−–]/g, '-').match(/-?\d+/g);
  return [...new Set((m || []).map(Number))].sort((a, b) => a - b);
};
const sameSet = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
// intervalle : [lc, a, b, rc] avec lc/rc = true si la borne est incluse
const inI = (iv, x) => (iv[0] ? x >= iv[1] : x > iv[1]) && (iv[3] ? x <= iv[2] : x < iv[2]);
const fmtI = iv => `${iv[0] ? '[' : ']'}${neg(iv[1])}, ${neg(iv[2])}${iv[3] ? ']' : '['}`;
const fmtU = l => (l.length ? l.map(fmtI).join(' ∪ ') : '∅');
function fromMember(f, lo, hi) {
  const out = [];
  let cur = null;
  for (let x = lo; x <= hi; x += 0.5) {
    if (f(x)) {
      if (!cur) cur = [Number.isInteger(x), Number.isInteger(x) ? x : x - 0.5];
      cur.last = x;
    } else if (cur) {
      const y = cur.last;
      out.push([cur[0], cur[1], Number.isInteger(y) ? y : y + 0.5, Number.isInteger(y)]);
      cur = null;
    }
  }
  return out;
}
function parseIntervals(s) {
  s = String(s).replace(/[−–]/g, '-');
  if (/^\s*(∅|\{\s*\}|vide)\s*$/i.test(s)) return [];
  const re = /([[\]])\s*(-?\d+)\s*[,;]\s*(-?\d+)\s*([[\]])/g,
    l = [];
  let m;
  while ((m = re.exec(s))) l.push([m[1] === '[', +m[2], +m[3], m[4] === ']']);
  return l.length ? l : null;
}
const sameUnion = (a, b, lo, hi) => {
  if (!a) return false;
  for (let x = lo; x <= hi; x += 0.5)
    if (a.some(iv => inI(iv, x)) !== b.some(iv => inI(iv, x))) return false;
  return true;
};

// ---------- générateurs : chacun renvoie { key, title, pts, html, parts, rubric?, model } ----------
// part : { label, kind: 'num' | 'set' | 'int' | 'check', ans, show, pts, c? }
const SEQS = [
  [0, 1, 2, 3, 5, 8, 13, 21, 34],
  [2, 3, 5, 7, 11, 13, 17, 19, 23],
  [1, 3, 7, 15, 31, 63, 127],
  [3, 5, 9, 17, 33, 65, 129],
  [0, 1, 4, 9, 16, 25, 36, 49, 64],
  [1, 3, 6, 10, 15, 21, 28, 36, 45],
];
function genSets(r) {
  const A = pick(r, SEQS);
  let m, k, B;
  do {
    m = rint(r, 3, 7);
    k = rint(r, 0, m - 1);
    B = A.filter(x => ((x % m) + m) % m === k);
  } while (!B.length || B.length === A.length);
  const AmB = A.filter(x => !B.includes(x));
  const a = rint(r, 2, 14),
    b = a + rint(r, 8, 16),
    c = rint(r, a + 3, b - 3),
    d = b + rint(r, 3, 12);
  let C = [r() < 0.5, a, b, r() < 0.5],
    D = [r() < 0.5, c, d, r() < 0.5];
  if (r() < 0.5) [C, D] = [D, C];
  const op = r() < 0.5 ? '∪' : '∩',
    lo = a - 2,
    hi = d + 2;
  const U = fromMember(x => (op === '∪' ? inI(C, x) || inI(D, x) : inI(C, x) && inI(D, x)), lo, hi),
    X = fromMember(x => inI(C, x) !== inI(D, x), lo, hi);
  const Btxt = k === 0 && r() < 0.5 ? `n est divisible par ${m}` : `n mod ${m} = ${k}`;
  return {
    key: 'ensembles',
    title: 'Ensembles et intervalles',
    pts: 3,
    html: `<p>Soient les ensembles</p><p class="mx-f">A = {${A.join(', ')}}  ·  B = {n ∈ ℤ | ${Btxt}}  ·  C = ${fmtI(C)}  ·  D = ${fmtI(D)}</p>`,
    parts: [
      { label: 'Écrire A ∖ B en extension.', kind: 'set', ans: AmB, show: `{${AmB.join(', ')}}`, pts: 1, ph: '{…}' },
      { label: `Écrire C ${op} D sous forme d’intervalle(s) disjoint(s).`, kind: 'int', ans: U, lo, hi, show: fmtU(U), pts: 1, ph: '[a, b[ ∪ …' },
      { label: 'Écrire C Δ D sous forme d’intervalle(s) disjoint(s).', kind: 'int', ans: X, lo, hi, show: fmtU(X), pts: 1, ph: '[a, b[ ∪ …' },
    ],
    model: `<p>B contient les entiers dont le reste par ${m} vaut ${k} : dans A, ce sont ${B.join(', ')}. On les retire.</p><p>Dessine C = ${fmtI(C)} et D = ${fmtI(D)} sur une droite. Leur partie commune est C ∩ D = ${op === '∩' ? `<b>${fmtU(U)}</b>` : fmtU(fromMember(x => inI(C, x) && inI(D, x), lo, hi))}.</p>${op === '∪' ? `<p>C ∪ D = <b>${fmtU(U)}</b> : tout ce qui est dans C ou dans D.</p>` : ''}<p>C Δ D = (C ∪ D) ∖ (C ∩ D) = <b>${fmtU(X)}</b> : on retire la partie commune, donc chacune de ses bornes change de crochet : incluse dans C ∩ D, elle devient exclue ; exclue, elle devient incluse.</p>`,
  };
}

function genRec(r) {
  const nm = pick(r, ['f', 'g', 'h']),
    a0 = pick(r, [-3, -2, -1, 1, 2, 3, 4, 5, 7]),
    b = pick(r, [2, 3, -1, -2]),
    c = rint(r, 1, 7),
    e = pick(r, [1, 2]),
    s = pick(r, [1, -1]);
  const v = [a0];
  for (let n = 1; n <= 4; n++) v.push(b * v[n - 1] + s * c * n ** e);
  const bt = b === 1 ? '' : b === -1 ? '−' : `${neg(b)}·`,
    nt = `${c === 1 ? '' : c}n${e === 2 ? '²' : ''}`;
  const rule = `${bt}${nm}(n − 1) ${s > 0 ? '+' : '−'} ${nt}`;
  return {
    key: 'recurrence',
    title: 'Fonction définie récursivement',
    pts: 2,
    html: `<p>Soit ${nm} la fonction définie sur ℕ par</p><p class="mx-f">${nm}(n) = ${neg(a0)} si n = 0, &nbsp; ${nm}(n) = ${rule} sinon.</p><p>Calculer ${nm}(1), ${nm}(2), ${nm}(3), ${nm}(4).</p>`,
    parts: [1, 2, 3, 4].map(n => ({
      label: `${nm}(${n}) =`,
      kind: 'num',
      ans: BigInt(v[n]),
      show: neg(v[n]),
      pts: 0.5,
      inline: true,
    })),
    model:
      `<p>On part de ${nm}(0) = ${neg(a0)}, puis on applique la règle avec n = 1, 2, 3, 4 : chaque valeur se calcule à partir de la précédente.</p>` +
      [1, 2, 3, 4]
      .map(n => `<p class="mono">${nm}(${n}) = ${b === -1 ? '−' : b === 1 ? '' : neg(b) + '·'}(${neg(v[n - 1])}) ${s > 0 ? '+' : '−'} ${c === 1 ? '' : c + '·'}${n}${e === 2 ? '²' : ''} = ${neg(v[n])}</p>`)
      .join(''),
  };
}

const LOGIC_SETS = [
  ['¬(p ∧ q) ⇒ r', ['(p ∧ q) ∨ r', '¬r ⇒ (p ∧ q)', 'p ∧ q ∧ r', '¬p ∨ ¬q ∨ r', '(p ∨ r) ∧ (q ∨ r)', '(p ∧ q) ⇒ r', '¬(p ∧ q) ∧ ¬r']],
  ['¬r ⇒ (p ∨ q)', ['r ∨ (p ∨ q)', '¬(p ∨ q) ⇒ r', 'p ∧ q ∧ r', '¬r ∧ ¬q ∧ ¬p', '(¬p ∧ ¬q) ⇒ r', 'r ⇒ (p ∨ q)']],
  ['¬(q ⇒ (p ∧ r))', ['q ∧ (¬p ∨ ¬r)', '¬q ∧ ¬(p ∧ r)', 'q ⇒ (p ∧ r)', '(q ∧ ¬p) ∨ (q ∧ ¬r)', '¬q ⇒ ¬(p ∧ r)', 'q ∧ ¬p ∧ ¬r']],
  ['¬((p ∧ q) ⇒ r)', ['p ∧ q ∧ ¬r', '¬(p ∧ q) ⇒ ¬r', '(p ∧ q) ⇒ r', '¬p ∨ ¬q ∨ r', '¬r ∧ p ∧ q', '(¬p ∨ ¬q) ∧ ¬r']],
  ['(p ⇒ q) ∧ (q ⇒ p)', ['p ⇔ q', '(p ∧ q) ∨ (¬p ∧ ¬q)', 'p ⊕ q', '(p ∨ q) ⇒ (p ∧ q)', 'p ⇒ q', '¬p ⊕ q']],
  ['p ⇒ (q ⇒ r)', ['(p ∧ q) ⇒ r', '(p ⇒ q) ⇒ r', '¬p ∨ ¬q ∨ r', 'q ⇒ (p ⇒ r)', '(p ∨ q) ⇒ r', '¬r ⇒ (¬p ∨ ¬q)']],
  ['¬(p ∨ q) ∨ r', ['(¬p ∧ ¬q) ∨ r', '(p ∨ q) ⇒ r', '¬p ∨ ¬q ∨ r', '(p ⇒ r) ∧ (q ⇒ r)', '¬r ⇒ (p ∨ q)', '¬(p ∧ q) ∨ r']],
];
function genLogic(r) {
  const [T, pool] = pick(r, LOGIC_SETS);
  let c, eq;
  do {
    c = mix(r, pool).slice(0, 4);
    eq = c.map((f, i) => (counterEx(T, f) ? -1 : i)).filter(i => i >= 0);
  } while (!eq.length || eq.length === 4);
  return {
    key: 'logique',
    title: 'Équivalences logiques',
    pts: 4,
    html: `<p>Soient trois propositions p, q et r. Parmi les propositions suivantes, lesquelles sont <b>logiquement équivalentes</b> à</p><p class="mx-f">${T}&nbsp;?</p>`,
    parts: [{ label: 'Coche toutes les propositions équivalentes.', kind: 'check', c, ans: eq, pts: 4, show: eq.map(i => c[i]).join(' ; ') }],
    model: c
      .map(f => {
        const ce = counterEx(T, f);
        return `<p><span class="mono">${f}</span> : ${ce ? `<span class="bad-t">non</span>. Contre-exemple ${envStr(ce)} : ${T} vaut ${logic(T).f(ce) ? 'V' : 'F'}, mais ${f} vaut ${logic(f).f(ce) ? 'V' : 'F'}.` : '<span class="good-t">équivalente</span> : même valeur sur toutes les lignes de la table de vérité.'}</p>`;
      })
      .join('') + '<p class="muted small">Justifie avec une table de vérité complète, ou avec des règles (p ⇒ q ≡ ¬p ∨ q, De Morgan, contraposée).</p>',
  };
}

const GTHEMES = [
  {
    names: ['mathématiques', 'physique', 'chimie', 'histoire', 'biologie', 'économie', 'informatique'],
    intro: 'Une école organise les examens de 7 cours. Certains cours ont des étudiants en commun :',
    q: 'un étudiant ne peut pas avoir deux examens en même temps. Combien de créneaux horaires faut-il prévoir au minimum ?',
    what: 'sommets = cours, arête = étudiants en commun, couleur = créneau',
  },
  {
    names: ['méthane', 'phénol', 'acide citrique', 'isopropanol', 'benzène', 'hydrogène', 'éthanol'],
    intro: 'Une entreprise stocke 7 produits dangereux. Certains produits sont incompatibles :',
    q: 'deux produits incompatibles ne peuvent pas être dans le même entrepôt. Combien d’entrepôts faut-il au minimum ?',
    what: 'sommets = produits, arête = incompatibilité, couleur = entrepôt',
  },
  {
    names: ['Alix', 'Camille', 'Sacha', 'Noa', 'Eden', 'Lou', 'Charlie'],
    intro: 'Un professeur répartit 7 élèves dans des groupes. Certains élèves ne doivent pas être ensemble :',
    q: 'deux élèves qui ne s’entendent pas ne peuvent pas être dans le même groupe. Combien de groupes faut-il au minimum ?',
    what: 'sommets = élèves, arête = mésentente, couleur = groupe',
  },
];
function chromatic(n, E) {
  for (let k = 1; k <= n; k++) {
    const col = Array(n).fill(-1);
    const go = v => {
      if (v === n) return true;
      for (let c = 0; c < k; c++)
        if (E.every(([a, b]) => !((a === v && col[b] === c) || (b === v && col[a] === c)))) {
          col[v] = c;
          if (go(v + 1)) return true;
        }
      col[v] = -1;
      return false;
    };
    if (go(0)) return [k, col];
  }
}
function cliqueOf(n, E, k) {
  const adj = (a, b) => E.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
  const rec = (start, cur) => {
    if (cur.length === k) return cur;
    for (let v = start; v < n; v++)
      if (cur.every(u => adj(u, v))) {
        const res = rec(v + 1, [...cur, v]);
        if (res) return res;
      }
    return null;
  };
  return rec(0, []);
}
function graphSVG(names, E, col) {
  const n = names.length,
    P = names.map((_, i) => [150 + 105 * Math.sin((2 * Math.PI * i) / n), 125 - 100 * Math.cos((2 * Math.PI * i) / n)]),
    C = ['#ff453a', '#30d158', '#0a84ff', '#ffd60a', '#bf5af2'];
  return `<svg class="mx-graph" viewBox="0 0 300 250" role="img" aria-label="Graphe colorié">${E.map(([a, b]) => `<line x1="${P[a][0]}" y1="${P[a][1]}" x2="${P[b][0]}" y2="${P[b][1]}" />`).join('')}${P.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="13" style="fill:${col ? C[col[i]] : 'var(--solid)'}"/><text x="${x}" y="${y + 4}">${esc(names[i].slice(0, 3))}</text>`).join('')}</svg>`;
}
function genGraph(r) {
  const th = pick(r, GTHEMES),
    names = mix(r, th.names);
  let E, k, col, wit;
  for (;;) {
    const all = [];
    for (let a = 0; a < 7; a++) for (let b = a + 1; b < 7; b++) all.push([a, b]);
    E = mix(r, all).slice(0, rint(r, 8, 10));
    [k, col] = chromatic(7, E);
    wit = k >= 3 && cliqueOf(7, E, k);
    if (wit && new Set(E.flat()).size === 7) break;
  }
  const classes = [...Array(k)].map((_, c) => names.filter((_, i) => col[i] === c).join(', '));
  return {
    key: 'graphes',
    title: 'Coloration de graphe',
    pts: 4,
    html: `<p>${th.intro}</p><ul class="mx-list">${E.map(([a, b]) => `<li>${names[a]} et ${names[b]}</li>`).join('')}</ul><p>Sachant que ${th.q}</p>`,
    parts: [{ label: 'Nombre minimum :', kind: 'num', ans: BigInt(k), show: String(k), pts: 2, inline: true }],
    rubric: [
      ['Modélisation par un graphe (sommets, arêtes) et lien avec χ(G)', 0.5],
      [`Une coloration valide à ${k} couleurs (donc χ ≤ ${k})`, 0.75],
      [`Un obstacle qui empêche ${k - 1} couleurs (donc χ ≥ ${k})`, 0.75],
    ],
    model: `<p>Modèle : ${th.what}. La réponse est χ(G).</p>${graphSVG(names, E, col)}<p>Coloration à ${k} couleurs : ${classes.map((c, i) => `<b>${i + 1}</b> : ${c}`).join(' · ')} → χ ≤ ${k}.</p><p>${k === 3 ? 'Triangle' : 'K₄'} ${wit.map(i => names[i]).join(' – ')} : ces ${k} sommets sont tous reliés entre eux, il faut ${k} couleurs différentes → χ ≥ ${k}.</p><p>Donc <b>χ(G) = ${k}</b>.</p>`,
  };
}

function genComb(r) {
  const n = pick(r, [15, 17, 19, 21]),
    who = pick(r, ['délégués', 'joueurs', 'invités', 'chercheurs']),
    [X, Y] = mix(r, ['Alix', 'Camille', 'Sacha', 'Noa', 'Eden']),
    N = BigInt(n);
  const tables = r() < 0.5,
    c = tables ? Math.ceil(n / 4) : Math.ceil(n / 2),
    S = tables ? 4 * c : 2 * c,
    SB = BigInt(S),
    E = `${S}!${S - n > 1 ? `/${S - n}!` : ''}`;
  const P = [];
  const hs = pick(r, [0, 1, 2, 3]);
  const H = [
    ['tous se serrent la main', nCk(N, 2n), `C(${n},2)`, `Chaque poignée de main = une paire de ${who} : C(${n},2).`],
    [`tous se serrent la main, sauf ${X} et ${Y} qui refusent de se saluer entre eux`, nCk(N, 2n) - 1n, `C(${n},2) − 1`, 'Toutes les paires, moins la paire refusée.'],
    [`tous se serrent la main, sauf ${X} qui ne salue personne`, nCk(N - 1n, 2n), `C(${n - 1},2)`, `Seuls les ${n - 1} autres forment des paires.`],
    [`tous se serrent la main, sauf ${X} et ${Y} qui ne saluent personne`, nCk(N - 2n, 2n), `C(${n - 2},2)`, `Seuls les ${n - 2} autres forment des paires.`],
  ][hs];
  P.push({ label: `À leur arrivée, ${H[0]}. Combien de poignées de main ?`, kind: 'num', ans: H[1], show: `${H[2]} = ${big(H[1])}`, why: H[3], pts: 1 });
  const place = tables ? `autour de 4 tables de ${c} chaises chacune (${S} chaises)` : `à une longue table de ${c} chaises de chaque côté (${S} chaises)`;
  P.push({ label: `Ils s’assoient ${place}. De combien de façons ?`, kind: 'num', ans: nAk(SB, N), show: `A(${S},${n}) = ${E}`, why: `On place les ${n} ${who} sur ${S} chaises distinctes, l’ordre compte : arrangement A(${S},${n}).`, pts: 1 });
  if (tables) {
    const odd = c % 2 === 1,
      k = odd ? 4 : 8;
    P.push({ label: `Même question si ${X} doit être assis ${odd ? 'au milieu d’une des 4 tables' : 'à une extrémité d’une des 4 tables'}.`, kind: 'num', ans: BigInt(k) * nAk(SB - 1n, N - 1n), show: `${k} · A(${S - 1},${n - 1})`, why: `${k} places possibles pour ${X}, puis les ${n - 1} autres sur les ${S - 1} chaises restantes.`, pts: 1 });
    P.push({ label: `Même question si ${c} ${who} précis doivent occuper ensemble une même table.`, kind: 'num', ans: 4n * fact(BigInt(c)) * nAk(SB - BigInt(c), N - BigInt(c)), show: `4 · ${c}! · A(${S - c},${n - c})`, why: `4 choix de table, ${c}! façons de les y placer, puis les ${n - c} autres sur les ${S - c} chaises restantes.`, pts: 1 });
  } else {
    P.push({ label: `Même question si ${X} doit s’asseoir à un bout de la table.`, kind: 'num', ans: 4n * nAk(SB - 1n, N - 1n), show: `4 · A(${S - 1},${n - 1})`, why: `4 bouts (2 par côté), puis les ${n - 1} autres sur les ${S - 1} chaises restantes.`, pts: 1 });
    const pairs = 2 * (c - 1);
    P.push({ label: `Même question si ${X} et ${Y} veulent être assis côte à côte (même côté).`, kind: 'num', ans: BigInt(pairs) * 2n * nAk(SB - 2n, N - 2n), show: `${pairs} · 2 · A(${S - 2},${n - 2})`, why: `${pairs} paires de chaises voisines (${c - 1} par côté), 2 ordres, puis les ${n - 2} autres.`, pts: 1 });
  }
  const ph = pick(r, [0, 1, 2]);
  const F = [
    [`${X} doit être au centre de la photo`, fact(N - 1n), `${n - 1}!`, `Le centre est imposé, les ${n - 1} autres se rangent librement.`],
    [`${X} est au centre et ${Y} à une des deux extrémités`, 2n * fact(N - 2n), `2 · ${n - 2}!`, `Centre imposé, 2 choix d’extrémité pour ${Y}, puis ${n - 2}! pour les autres.`],
    [`${X} et ${Y} sont le plus loin possible l’un de l’autre`, 2n * fact(N - 2n), `2 · ${n - 2}!`, `Ils occupent les deux extrémités (2 ordres), puis ${n - 2}! pour les autres.`],
  ][ph];
  P.push({ label: `Pour la photo, tous s’alignent sur une rangée. De combien de façons si ${F[0]} ?`, kind: 'num', ans: F[1], show: `${F[2]}`, why: F[3], pts: 1 });
  return {
    key: 'denombrement',
    title: 'Dénombrement',
    pts: 5,
    html: `<p>${n} ${who} se retrouvent pour une réunion. <span class="muted small">Tu peux répondre par une expression : 20!, C(19,2), 4·18!, 20!/2…</span></p>`,
    parts: P,
    model: `<ol>${P.map(p => `<li>${p.why} <b>${p.show}</b></li>`).join('')}</ol>`,
  };
}

const IDS = [
  { l: `${SUM('i=1', 'n')} 1/2${sup('i−1')}`, rr: `2 − 1/2${sup('n−1')}`, base: '1 = 2 − 1 ✓', step: `(2 − 1/2${sup('k−1')}) + 1/2${sup('k')} = 2 − 2/2${sup('k')} + 1/2${sup('k')} = 2 − 1/2${sup('k')}` },
  { l: `${SUM('i=1', 'n')} 1/3${sup('i−1')}`, rr: `3/2 − 1/(2·3${sup('n−1')})`, base: '1 = 3/2 − 1/2 ✓', step: `3/2 − 1/(2·3${sup('k−1')}) + 1/3${sup('k')} = 3/2 − 3/(2·3${sup('k')}) + 2/(2·3${sup('k')}) = 3/2 − 1/(2·3${sup('k')})` },
  { l: `${SUM('i=1', 'n')} i/2${sup('i−1')}`, rr: `4 − (n + 2)/2${sup('n−1')}`, base: '1 = 4 − 3 ✓', step: `4 − (k + 2)/2${sup('k−1')} + (k + 1)/2${sup('k')} = 4 − (2k + 4)/2${sup('k')} + (k + 1)/2${sup('k')} = 4 − (k + 3)/2${sup('k')}` },
  { l: `${SUM('i=1', 'n')} i`, rr: 'n(n + 1)/2', base: '1 = 1·2/2 ✓', step: 'k(k + 1)/2 + (k + 1) = (k + 1)(k + 2)/2' },
  { l: `${SUM('i=1', 'n')} i²`, rr: 'n(n + 1)(2n + 1)/6', base: '1 = 1·2·3/6 ✓', step: 'k(k + 1)(2k + 1)/6 + (k + 1)² = (k + 1)(2k² + 7k + 6)/6 = (k + 1)(k + 2)(2k + 3)/6' },
  { l: `${SUM('i=1', 'n')} (2i − 1)`, rr: 'n²', base: '1 = 1² ✓', step: 'k² + 2(k + 1) − 1 = k² + 2k + 1 = (k + 1)²' },
  { l: `${SUM('i=1', 'n')} 2${sup('i−1')}`, rr: `2${sup('n')} − 1`, base: '1 = 2 − 1 ✓', step: `2${sup('k')} − 1 + 2${sup('k')} = 2·2${sup('k')} − 1 = 2${sup('k+1')} − 1` },
  { l: `${SUM('i=1', 'n')} 1/(i(i + 1))`, rr: 'n/(n + 1)', base: '1/2 = 1/2 ✓', step: 'k/(k + 1) + 1/((k + 1)(k + 2)) = (k(k + 2) + 1)/((k + 1)(k + 2)) = (k + 1)²/((k + 1)(k + 2)) = (k + 1)/(k + 2)' },
  { l: `${SUM('i=1', 'n')} i·i!`, rr: '(n + 1)! − 1', base: '1 = 2! − 1 ✓', step: '(k + 1)! − 1 + (k + 1)·(k + 1)! = (k + 1)!·(k + 2) − 1 = (k + 2)! − 1' },
];
function genInduction(r) {
  const I = pick(r, IDS),
    at = (s, v) => s.replace(/\bn\b/g, v);
  return {
    key: 'recurrence',
    title: 'Preuve par récurrence',
    pts: 8,
    html: `<p>Soit n ≥ 1. Démontrer par récurrence l’identité suivante :</p><p class="mx-f">${I.l} = ${I.rr}</p><p class="muted small">Rédige ta preuve sur papier (ou dans le cadre), puis auto-évalue-la avec la grille après la remise.</p>`,
    parts: [{ label: 'Ta preuve (facultatif ici) :', kind: 'text', pts: 0 }],
    rubric: [
      ['Cas de base n = 1 : les deux membres calculés séparément', 1.5],
      ['Hypothèse de récurrence P(k) écrite pour un k ≥ 1 quelconque', 1],
      ['P(k + 1) écrit clairement comme objectif', 1],
      ['Calcul : dernier terme isolé, hypothèse utilisée, arrivée au membre de droite', 3.5],
      ['Conclusion par le principe de récurrence', 1],
    ],
    model: `<p><b>Base</b> (n = 1) : ${I.base}</p><p><b>Hypothèse</b> : pour un k ≥ 1, ${at(I.l, 'k')} = ${at(I.rr, 'k')}.</p><p><b>À montrer</b> : ${at(I.l, 'k + 1')} = ${at(I.rr, '(k + 1)')}.</p><p><b>Hérédité</b> : ${SUM('i=1', 'k+1')} … = ${SUM('i=1', 'k')} … + (terme k + 1) = ${I.step}. C’est bien le membre de droite de P(k + 1).</p><p><b>Conclusion</b> : par le principe de récurrence, l’identité est vraie pour tout n ≥ 1.</p>`,
  };
}

const VTHEMES = [
  ['machines', 'réseau', ['utilisent le web', 'transfèrent des fichiers', 'font de l’administration'], ['web', 'fichiers', 'administration']],
  ['serveurs', 'centre de données', ['hébergent des applications web', 'assurent du stockage', 'font de la supervision'], ['web', 'stockage', 'supervision']],
  ['équipements', 'réseau d’entreprise', ['font du routage', 'gèrent la sécurité', 'font de la supervision'], ['routage', 'sécurité', 'supervision']],
  ['étudiants', 'promotion', ['suivent l’option maths', 'suivent l’option réseau', 'suivent l’option web'], ['maths', 'réseau', 'web']],
];
function genVenn(r) {
  const [who, where, verbs, short] = pick(r, VTHEMES);
  const z = { abc: rint(r, 3, 15), ab: rint(r, 3, 20), ac: rint(r, 3, 20), bc: rint(r, 3, 20), a: rint(r, 5, 45), b: rint(r, 5, 35), c: rint(r, 5, 30), o: rint(r, 0, 20) };
  const A = z.a + z.ab + z.ac + z.abc,
    B = z.b + z.ab + z.bc + z.abc,
    C = z.c + z.ac + z.bc + z.abc,
    AB = z.ab + z.abc,
    AC = z.ac + z.abc,
    BC = z.bc + z.abc,
    N = A + z.b + z.bc + z.c + z.o,
    U = N - z.o;
  const nb = (v, s) => ({ label: s, kind: 'num', ans: BigInt(v), show: String(v), pts: 1, inline: true });
  return {
    key: 'denombrement',
    title: 'Diagramme de Venn',
    pts: 4,
    html: `<p>L’analyse d’un ${where} de ${N} ${who} donne :</p><ul class="mx-list"><li>${A} ${verbs[0]} ;</li><li>${B} ${verbs[1]} ;</li><li>${C} ${verbs[2]} ;</li><li>${AB} font ${short[0]} et ${short[1]} ;</li><li>${AC} font ${short[0]} et ${short[2]} ;</li><li>${BC} font ${short[1]} et ${short[2]} ;</li><li>${z.abc} font les trois.</li></ul><p>Représente la situation par un diagramme de Venn complet (sur papier), puis réponds :</p>`,
    parts: [nb(U, 'Combien font au moins une tâche ?'), nb(z.a, `Combien font seulement ${short[0]} ?`), nb(z.b, `Combien font seulement ${short[1]} ?`), nb(z.c, `Combien font seulement ${short[2]} ?`)],
    model: `<p>Du centre vers l’extérieur : les trois = ${z.abc} ; ${short[0]}+${short[1]} seulement = ${AB} − ${z.abc} = ${z.ab} ; ${short[0]}+${short[2]} seulement = ${z.ac} ; ${short[1]}+${short[2]} seulement = ${z.bc}.</p><p>Seulement ${short[0]} = ${A} − ${z.ab} − ${z.ac} − ${z.abc} = <b>${z.a}</b> ; seulement ${short[1]} = <b>${z.b}</b> ; seulement ${short[2]} = <b>${z.c}</b>.</p><p>Au moins une = ${A} + ${B} + ${C} − ${AB} − ${AC} − ${BC} + ${z.abc} = <b>${U}</b> (aucune : ${z.o}).</p>`,
  };
}
const GENS = { ensembles: genSets, recursive: genRec, logique: genLogic, graphes: genGraph, denombrement: genComb, recurrence: genInduction, venn: genVenn };
const EXAM_ORDER = ['ensembles', 'recursive', 'logique', 'graphes', 'denombrement', 'recurrence', 'venn'];

// ---------- rendu et correction d'une question (partagé avec le labo) ----------
function mqHTML(Q, qi, pre) {
  const f = (p, pi) => {
    const n = `${pre}${qi}_${pi}`;
    if (p.kind === 'check')
      return `<div class="xb-opts" role="group" aria-labelledby="l_${n}">${p.c.map((c, k) => `<label><input type="checkbox" name="${n}" value="${k}" onchange="mxSave(this)"> <span class="mono">${c}</span></label>`).join('')}</div>`;
    if (p.kind === 'text') return `<textarea id="${n}" name="${n}" rows="5" oninput="mxSave(this)" placeholder="Base, hypothèse, hérédité, conclusion…"></textarea>`;
    return `<input class="xb-in mono" id="${n}" name="${n}" autocomplete="off" spellcheck="false" placeholder="${p.ph || ''}" oninput="mxSave(this)">`;
  };
  return `<div class="mx-st">${Q.html}</div>${Q.parts
    .map((p, pi) => `<div class="mx-part ${p.inline ? 'inl' : ''}"><label id="l_${pre}${qi}_${pi}" for="${pre}${qi}_${pi}">${Q.parts.length > 1 && !p.inline ? `<b>${pi + 1}.</b> ` : ''}${p.label}</label>${f(p, pi)}</div>`)
    .join('')}`;
}
function mqGrade(Q, qi, pre, ans) {
  return Q.parts.map((p, pi) => {
    const v = ans[`${pre}${qi}_${pi}`];
    let ok = false,
      got = 0;
    if (p.kind === 'num') ok = calcAns(v) === p.ans;
    else if (p.kind === 'set') ok = !!afterEq(v).trim() && sameSet(parseSet(afterEq(v)), p.ans);
    else if (p.kind === 'int') ok = sameUnion(parseIntervals(afterEq(v)), p.ans, p.lo, p.hi);
    if (p.kind === 'check') {
      const sel = v || [];
      got = sel.length ? (p.pts * p.c.filter((_, k) => sel.includes(k) === p.ans.includes(k)).length) / p.c.length : 0;
      ok = got === p.pts;
    } else got = ok ? p.pts : 0;
    const your = Array.isArray(v) ? v.map(k => p.c[k]).join(' ; ') : v;
    return { ok, got, your, raw: v };
  });
}
function mqResult(Q, qi, res, selfKey, self = {}) {
  return `${Q.parts
    .map((p, pi) => {
      const g = res[pi];
      if (p.kind === 'text') return g.your ? `<p class="small">Ta preuve : <i>${esc(g.your)}</i></p>` : '';
      const v = g.raw,
        why = g.ok || !('raw' in g)
          ? ''
          : p.kind === 'num'
            ? diagNum(v, p.ans)
            : p.kind === 'set'
              ? diagSet(v, p.ans)
              : p.kind === 'int'
                ? diagInt(v, p.ans, p.lo, p.hi)
                : diagCheck(v, p.ans, p.c);
      return `<p class="small ${g.ok ? 'okc' : g.got ? '' : 'bad-t'}">${g.ok ? '✓' : g.got ? '◐' : '✗'} ${p.label} <span class="mono">${esc(g.your || '(vide)')}</span>${g.ok ? '' : ` → attendu : <b class="mono">${p.show}</b>`} <span class="muted">(${Math.round(g.got * 100) / 100}/${p.pts})</span></p>${why ? `<p class="small why">💡 ${why}</p>` : ''}`;
    })
    .join('')}
  ${Q.rubric ? `<div class="exq-res"><p class="small"><b>Auto-évaluation</b> : coche ce que ta réponse contient vraiment.</p>${Q.rubric.map(([t, pts], k) => `<label class="small mx-rub"><input type="checkbox" ${self[`${selfKey}_${k}`] ? 'checked' : ''} onchange="mxSelf('${selfKey}_${k}',this.checked)"> ${t} <span class="muted">(${pts} pt)</span></label>`).join('')}</div>` : ''}
  <details class="sol" ${Q.rubric ? 'open' : ''}><summary>Correction détaillée</summary>${Q.model}</details>`;
}
function mqScore(Q, res, selfKey, self = {}) {
  return res.reduce((a, g) => a + g.got, 0) + (Q.rubric || []).reduce((a, [, pts], k) => a + (self[`${selfKey}_${k}`] ? pts : 0), 0);
}

// ---------- vue « Examens blancs » ----------
let MX = null; // { seed, qs, start, limit, ans, self, graded, res, secs, saved }
function mxSave(el) {
  const st = el.name.startsWith('L') ? LB : MX;
  if (!st) return;
  st.ans[el.name] =
    el.type === 'checkbox'
      ? [...document.querySelectorAll(`[name="${el.name}"]:checked`)].map(x => +x.value)
      : el.value;
}
function mxRestore(st) {
  Object.entries(st.ans).forEach(([k, v]) =>
    document.querySelectorAll(`[name="${k}"]`).forEach(el => {
      if (el.type === 'checkbox') el.checked = v.includes(+el.value);
      else el.value = v;
    }),
  );
}
function examens(arg) {
  if (MX && arg === 'session') return MX.graded ? mxResult() : mxView();
  const best = (S.mocksM || []).length ? `Meilleure note : ${Math.max(...S.mocksM.map(x => x.score))}/30` : 'Pas encore tenté';
  return `<h1>📝 Examens blancs</h1>
  <p class="muted">Au format de l’examen MAT1 de janvier 2026 : <b>7 questions sur 30</b>, <b>3 heures</b>, sans calculatrice. Les données changent à chaque tirage : tu peux en refaire autant que tu veux.</p>
  <div class="grid two">
    <button class="card mode-card" onclick="mxStart(3 * 3600)"><span class="mod-ico">🗓️</span><b>Examen complet (3 h)</b><small class="muted">Ensembles, fonction récursive, logique, coloration, dénombrement, récurrence, Venn.</small><span class="chip">${best}</span></button>
    <button class="card mode-card" onclick="mxStart(0)"><span class="mod-ico">🧘</span><b>Sans chrono</b><small class="muted">Les mêmes 7 questions, à ton rythme.</small></button>
  </div>
  <div class="card"><b>Barème de l’examen réel</b><ol class="small"><li>Ensembles et intervalles · 3 pts</li><li>Fonction récursive · 2 pts</li><li>Équivalences logiques · 4 pts</li><li>Coloration de graphe · 4 pts</li><li>Dénombrement · 5 pts</li><li>Preuve par récurrence · 8 pts</li><li>Diagramme de Venn · 4 pts</li></ol></div>
  <div class="card tip"><b>💡 Comment c’est corrigé</b><p>Les réponses précises (nombres, ensembles, intervalles, cases) sont corrigées automatiquement ; un nombre peut s’écrire comme une expression (<span class="mono">20!/2</span>, <span class="mono">C(19,2)</span>). Les justifications et la preuve par récurrence sont <b>auto-évaluées</b> avec une grille : sois honnête. À l’examen réel, <b>tout doit être justifié</b> par des calculs ou des phrases.</p></div>`;
}
function mxStart(limit) {
  const seed = Math.floor(Math.random() * 1e9),
    r = rng(seed);
  MX = { seed, qs: EXAM_ORDER.map(k => GENS[k](r)), start: Date.now(), limit, ans: {}, self: {} };
  if (location.hash === '#/examens/session') {
    render();
    showTitle($('#view h1'));
  } else location.hash = '#/examens/session';
}
function mxQuit() {
  if (!MX || MX.graded || confirm('Quitter l’examen ? Tes réponses seront perdues.')) {
    if (MX && !MX.graded) MX = null;
    return true;
  }
  return false;
}
function mxView() {
  CODES.length = 0;
  return `<div class="exam-bar"><a class="back" href="#/examens" onclick="return mxQuit()" aria-label="Retour">←</a><h1 class="exam-title">MAT1 · Examen blanc</h1><span class="chip sub">Sans calculatrice</span>${MX.limit ? `<span class="chip timer" id="xbT">${hhmm(MX.limit)}</span>` : ''}<button class="btn sm" onclick="mxSubmit()">Remettre (/30)</button></div>
  <div class="card"><b>Consignes</b><ol class="small"><li><b>Justifie toutes tes réponses</b> par des calculs complets ou des explications en français (ici : sur ta feuille). Une réponse sans justification ne vaut presque rien.</li><li>Si une information te semble manquer, prends une décision cohérente et écris-la.</li><li>Calculatrice et appareils électroniques interdits (ici : pas d’autre onglet).</li></ol></div>
  ${MX.qs.map((Q, i) => `<div class="card exq"><div class="exq-h"><span class="qn">${i + 1}</span><h2 class="h3 u-grow">${Q.title}</h2><span class="muted small">/${Q.pts}</span></div>${mqHTML(Q, i, 'M')}</div>`).join('')}
  <div class="row center"><button class="btn big" onclick="mxSubmit()">Remettre ma copie</button></div>`;
}
function mxSubmit(auto) {
  if (!MX || MX.graded) return;
  if (!auto && !confirm('Remettre ta copie ?')) return;
  MX.secs = Math.round((Date.now() - MX.start) / 1000);
  MX.res = MX.qs.map((Q, i) => mqGrade(Q, i, 'M', MX.ans));
  MX.graded = true;
  render();
  showTitle($('#view h1'));
  window.scrollTo(0, 0);
}
function mxSelf(k, v) {
  if (k.startsWith('L')) {
    LB.self[k] = v;
    return labScore();
  }
  MX.self[k] = v;
  mxTotal();
}
function mxTotal() {
  const per = MX.qs.map((Q, i) => mqScore(Q, MX.res[i], `M${i}`, MX.self));
  const tot = Math.round(per.reduce((a, b) => a + b, 0) * 4) / 4;
  per.forEach((v, i) => {
    const el = document.getElementById(`mxq${i}`);
    if (el) {
      el.textContent = `${Math.round(v * 100) / 100} / ${MX.qs[i].pts}`;
      el.className = `exq-score ${v >= MX.qs[i].pts ? 'full' : v ? 'part' : 'zero'}`;
    }
  });
  const el = $('#xbScore');
  if (el) {
    el.innerHTML = `${tot}<small>/30</small>`;
    el.style.setProperty('--p', (tot / 30) * 100);
  }
  return tot;
}
function mxResult() {
  CODES.length = 0;
  return `<a class="back" href="#/examens">← Examens blancs</a>
  <div class="card center"><h1 class="eyebrow muted">MAT1 · Examen blanc · ${Math.floor(MX.secs / 60)} min</h1><div class="u-p0 score" id="xbScore" role="status">0<small>/30</small></div>
    <p class="muted small">Coche d’abord les grilles d’auto-évaluation (questions 4 et 6), puis enregistre.</p><button class="btn" id="xbSave" onclick="mxRecord()" ${MX.saved ? 'disabled' : ''}>${MX.saved ? 'Note enregistrée ✓' : 'Enregistrer ma note'}</button></div>
  ${MX.qs.map((Q, i) => `<div class="card exq"><div class="exq-h"><span class="qn">${i + 1}</span><h2 class="h3 u-grow">${Q.title}</h2><span class="exq-score" id="mxq${i}"></span></div><details><summary class="small muted">Énoncé</summary><div class="mx-st">${Q.html}</div></details>${mqResult(Q, i, MX.res[i], `M${i}`, MX.self)}</div>`).join('')}
  <div class="card warn-card"><b>✍️ Attention</b><p>Ici, seul ton <b>résultat</b> est vérifié automatiquement. À l’examen réel, un résultat sans justification ne vaut presque rien : vérifie que ta feuille contient, pour chaque question, la règle utilisée, le calcul complet et une phrase de conclusion. <a href="#/cours/justifier">Revoir comment justifier →</a></p></div>
  <div class="card tip"><b>Analyse tes erreurs</b><p>Pour chaque point perdu, refais l’exercice dans le <a href="#/labo">labo</a> (données nouvelles à chaque fois) jusqu’à le réussir deux fois de suite.</p></div>
  <div class="row center"><button class="btn ghost" onclick="mxStart(MX.limit)">Nouvel examen</button><a class="btn ghost" href="#/examens">Retour</a></div>`;
}
function mxRecord() {
  if (MX.saved) return;
  const tot = mxTotal();
  MX.saved = true;
  (S.mocksM ||= []).push({ date: today(), score: tot, secs: MX.secs });
  S.mocks.push({ date: today(), score: Math.round((tot / 30) * 40) / 2 });
  save();
  addXP(Math.round((tot / 30) * 40), 'examen blanc');
  checkBadges();
  if (tot >= 21) celebrate(null, 150);
  $('#xbSave').disabled = true;
  $('#xbSave').textContent = 'Note enregistrée ✓';
}
examens.after = arg => {
  if (arg !== 'session' || !MX) return;
  if (!MX.graded) mxRestore(MX);
  else mxTotal();
};
setInterval(() => {
  if (!MX || MX.graded || !MX.limit) return;
  const left = MX.limit - Math.floor((Date.now() - MX.start) / 1000),
    t = $('#xbT');
  if (t) {
    t.textContent = '⏱ ' + hhmm(Math.max(0, left));
    t.classList.toggle('low', left < 600);
  }
  if (left <= 0) {
    toast('⏰ Temps écoulé : copie remise automatiquement');
    mxSubmit(true);
  }
}, 500);
