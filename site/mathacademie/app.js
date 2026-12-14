'use strict';
/* MathAcadémie (copie adaptée d'ExpAcadémie) — application (vanilla JS, aucune compilation). Contenu dans data.js. */

// ---------- utilitaires ----------
const $ = s => document.querySelector(s);
const esc = s =>
  String(s).replace(
    /[&<>"']/g,
    c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
const md = s =>
  esc(s)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
const shuffle = a => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const fmt = s =>
  `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
const dstr = d =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const today = () => dstr(new Date());
const addDays = n => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return dstr(d);
};
const modOf = id => MODULES.find(m => m.id === id);
const opt = (v, t, cur) => `<option value="${v}" ${v === cur ? 'selected' : ''}>${t}</option>`;

// ---------- état (sauvegardé dans le navigateur) ----------
const DEF = {
  xp: 0,
  days: [],
  read: {},
  cards: {},
  quiz: {},
  errs: [],
  ex: {},
  exCode: {},
  sandbox: '',
  pomo: {},
  chat: [],
  set: { work: 25, brk: 5, long: 15 },
  theme: '',
  ui: { accent: '#5e5ce6', wall: 'aurora', size: 16, solid: false, goal: 40 },
  xpDay: {},
  exams: {},
  badges: [],
  examDate: '',
  mocks: [],
};
let S = structuredClone(DEF);
try {
  Object.assign(S, JSON.parse(localStorage.getItem('mathacad-mat1')) || {});
} catch {}
S.ui = { ...DEF.ui, ...S.ui };
const save = () => {
  try {
    localStorage.setItem('mathacad-mat1', JSON.stringify(S));
    save.ko = false;
  } catch {
    if (!save.ko) toast('⚠️ Progression non enregistrée : ton navigateur bloque ou a rempli le stockage');
    save.ko = true;
  }
};

const level = () => Math.floor(S.xp / 100) + 1;
function streak() {
  let n = 0;
  const d = new Date();
  if (!S.days.includes(dstr(d))) d.setDate(d.getDate() - 1);
  while (S.days.includes(dstr(d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}
function gain(n, why = 'activité') {
  logXP(n, why);
  const before = S.xpDay[today()] || 0,
    g = S.ui.goal;
  S.xp += n;
  S.xpDay[today()] = before + n;
  if (!S.days.includes(today())) S.days.push(today());
  if (before < g && before + n >= g)
    setTimeout(() => {
      toast('🎯 Objectif du jour atteint !');
      celebrate(null, 90);
    }, 900);
}
function addXP(n, msg) {
  const before = level();
  gain(n, msg || 'activité');
  save();
  updateChrome();
  if (level() > before) levelUp();
  else if (msg) toast(`+${n} XP · ${msg}`);
}

// Maîtrise d'un chapitre : moitié flashcards (boîtes), moitié quiz (dernière réponse juste).
function mastery(m) {
  const cs = CARDS.map((c, i) => i).filter(i => CARDS[i].m === m);
  const qs = QUIZ.map((q, i) => i).filter(i => QUIZ[i].m === m);
  const cardScore = cs.length
    ? cs.reduce((a, i) => a + (S.cards[i]?.box || 0), 0) / (cs.length * 5)
    : 0;
  const quizScore = qs.length ? qs.filter(i => S.quiz[i]?.last).length / qs.length : 0;
  return Math.round((100 * (cardScore + quizScore)) / 2);
}
const fragIds = () => QUIZ.map((_, i) => i).filter(i => QUIZ[i].f);
const fragOk = () => fragIds().filter(i => S.quiz[i]?.last).length;
const isDue = i => S.cards[i] && S.cards[i].due <= today();
const dueCount = () => CARDS.filter((_, i) => isDue(i)).length;

let toastT;
function toast(m) {
  const t = $('#toast');
  t.textContent = m;
  t.classList.add('on');
  clearTimeout(toastT);
  toastT = setTimeout(() => t.classList.remove('on'), 2400);
}

function updateChrome() {
  const st = streak(),
    lv = level();
  $('#tStreak').textContent = `🔥 ${st}`;
  $('#tLvl').textContent = `Niv. ${lv}`;
  $('#tXp').style.width = (S.xp % 100) + '%';
  const b = $('#tLvlBox');
  b.title = `${S.xp} XP · encore ${100 - (S.xp % 100)} pour le niveau ${lv + 1}`;
  b.classList.remove('bump');
  void b.offsetWidth;
  b.classList.add('bump');
}

// ---------- détail de l'XP (clic sur le niveau) ----------
const XP_WAYS = [
  ['🎓', 'Valider une leçon (toute sa pratique juste)', '+15'],
  ['🧠', 'Faire un blurting de leçon (1×/jour par leçon)', '+5'],
  ['🃏', 'Réviser une flashcard', '+2'],
  ['✅', 'Bonne réponse à un quiz ou un calcul', '+5'],
  ['🧪', 'Réussir un exercice du labo', '+15'],
  ['📝', 'Examen blanc (théorie ou pratique)', 'jusqu’à +40'],
];
const XP_CAT = [
  [/carte/, '🃏 Flashcards'],
  [/leçon/, '📚 Leçons'],
  [/quiz/, '✅ Quiz'],
  [/exercice/, '🧪 Labo'],
  [/pomodoro/, '🍅 Pomodoro'],
  [/examen/, '📝 Examens blancs'],
];
const xpCat = why => (XP_CAT.find(([re]) => re.test(why)) || [0, '⭐ Autres'])[1];
function logXP(n, why) {
  const L = (S.xpLog ||= []),
    last = L[L.length - 1],
    now = Date.now();
  if (last && last.why === why && now - last.d < 15 * 60000) {
    last.n += n;
    last.k = (last.k || 1) + 1;
    last.d = now;
  } else L.push({ d: now, n, why });
  if (L.length > 200) L.splice(0, L.length - 200);
}
function toggleXp() {
  const p = $('#xpPop');
  $('#cal').hidden = true;
  if (!p.hidden) {
    p.hidden = true;
    return;
  }
  const lv = level(),
    inLv = S.xp % 100,
    left = 100 - inLv,
    L = S.xpLog || [];
  const logged = L.reduce((a, e) => a + e.n, 0),
    byCat = {};
  L.forEach(e => {
    byCat[xpCat(e.why)] = (byCat[xpCat(e.why)] || 0) + e.n;
  });
  if (S.xp - logged > 0) byCat['⭐ Avant l’historique'] = S.xp - logged;
  const when = d => {
    const t = new Date(d),
      j = Math.round((new Date(today() + 'T00:00') - new Date(dstr(t) + 'T00:00')) / 864e5);
    return (
      (j === 0
        ? 'aujourd’hui'
        : j === 1
          ? 'hier'
          : t.toLocaleDateString('fr-BE', { day: 'numeric', month: 'short' })) +
      ' ' +
      t.toLocaleTimeString('fr-BE', { hour: '2-digit', minute: '2-digit' })
    );
  };
  p.innerHTML = `<div class="xp-h"><div class="xp-badge">${lv}</div><div><b>Niveau ${lv}</b><small class="muted">${S.xp} XP au total</small></div></div>
    <div class="xpbar big"><span style="width:${inLv}%"></span></div>
    <p class="xp-left">Encore <b>${left} XP</b> pour atteindre le <b>niveau ${lv + 1}</b> <span class="muted">(${inLv} / 100)</span></p>
    ${
      Object.keys(byCat).length
        ? `<p class="eyebrow muted">D’où viennent tes XP</p><div class="xp-cats">${Object.entries(
            byCat,
          )
            .sort((a, b) => b[1] - a[1])
            .map(([c, n]) => `<div><span>${c}</span><b>${n}</b></div>`)
            .join('')}</div>`
        : ''
    }
    <p class="eyebrow muted">Dernières activités</p>
    ${
      L.length
        ? `<ul class="xp-log">${L.slice(-8)
            .reverse()
            .map(
              e =>
                `<li><span>${esc(e.why)}${e.k > 1 ? ` <small class="muted">×${e.k}</small>` : ''}</span><small class="muted">${when(e.d)}</small><b>+${e.n}</b></li>`,
            )
            .join('')}</ul>`
        : '<p class="muted small">Pas encore d’activité enregistrée : lance une leçon, des cartes ou un quiz.</p>'
    }
    <p class="eyebrow muted">Comment gagner de l’XP</p>
    <ul class="xp-ways">${XP_WAYS.map(([i, t, n]) => `<li><span>${i} ${t}</span><b>${n}</b></li>`).join('')}</ul>`;
  p.hidden = false;
}

// ---------- célébrations (confettis, passage de niveau, compteurs) ----------
const calm = () =>
  S.motion ? S.motion === 'off' : matchMedia('(prefers-reduced-motion: reduce)').matches;
function applyMotion() {
  if (S.motion) document.documentElement.dataset.motion = S.motion;
  else delete document.documentElement.dataset.motion;
}
function celebrate(el, n = 60) {
  if (calm()) return;
  const r = el?.getBoundingClientRect(),
    x = r ? r.left + r.width / 2 : innerWidth / 2,
    y = r ? r.top + r.height / 2 : innerHeight / 3;
  const colors = ['#ffd43b', '#4f6df5', '#7c4dff', '#22c55e', '#f97316', '#3776ab', '#ec4899'];
  for (let i = 0; i < n; i++) {
    const p = document.createElement('i'),
      a = Math.random() * Math.PI * 2,
      v = 60 + Math.random() * (r ? 140 : 340);
    p.className = 'confetti';
    p.style.cssText = `left:${x}px;top:${y}px;background:${colors[i % colors.length]};--dx:${Math.cos(a) * v}px;--dy:${Math.sin(a) * v - 90}px;--r:${Math.random() * 900 - 450}deg;animation-duration:${0.9 + Math.random() * 0.9}s`;
    document.body.appendChild(p);
    p.addEventListener('animationend', () => p.remove());
  }
}
function levelUp() {
  celebrate(null, 160);
  const d = document.createElement('div');
  d.className = 'levelup';
  d.innerHTML = `<div><span>🎉</span><b>Niveau ${level()} !</b><small>Continue comme ça.</small></div>`;
  document.body.appendChild(d);
  setTimeout(() => d.remove(), 2700);
}
function countUp() {
  if (calm()) return;
  document.querySelectorAll('[data-count]').forEach(el => {
    const end = +el.dataset.count,
      t0 = performance.now();
    const step = t => {
      const k = Math.min(1, (t - t0) / 800);
      el.textContent = Math.round(end * (1 - (1 - k) ** 3));
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}
function applyUI() {
  const u = S.ui,
    r = document.documentElement;
  applyTheme();
  r.style.setProperty('--accent', u.accent); // contraste garanti par design.css
  r.style.fontSize = u.size + 'px';
  r.dataset.wall = u.wall;
  r.toggleAttribute('data-solid', !!u.solid);
  document.querySelector('meta[name=theme-color]').content = u.accent;
  applyMotion();
}
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyUI());
function setUI(k, v, el) {
  if (k === 'theme') S.theme = v;
  else if (k === 'motion') S.motion = v;
  else S.ui[k] = ['size', 'goal'].includes(k) ? +v : v;
  save();
  applyUI();
  const grp = el?.closest('.seg, .swatches');
  if (grp) {
    grp.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === el));
  }
}
function applyTheme() {
  if (S.theme) document.documentElement.dataset.theme = S.theme;
  else delete document.documentElement.dataset.theme;
}
function toggleTheme() {
  const dark = S.theme ? S.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  S.theme = dark ? 'light' : 'dark';
  save();
  applyUI();
}
// Place le focus sur un titre : le lecteur d'écran l'annonce, le clavier repart de là.
function showTitle(h) {
  if (!h) return;
  h.tabIndex = -1;
  h.focus();
}
function toggleMore(open = $('#sheet').hidden) {
  $('#sheet').hidden = !open;
  $('.more').setAttribute('aria-expanded', open);
  if (open) $('#sheet a').focus();
}

// ---------- coloration syntaxique Python ----------
const HL =
  /(#.*)|("(?:\\.|[^"\\])*"|'[^']*')|(\|\||&&|&>|2>|>>|>|<|\||;)|((?<=\s)--?[A-Za-z][\w=,|.-]*)|(\$\{?\w+\}?)/g;
function hl(src) {
  let out = '',
    last = 0,
    m;
  HL.lastIndex = 0;
  while ((m = HL.exec(src))) {
    const cls = m[1] ? 'c' : m[2] ? 's' : m[3] ? 'k' : m[4] ? 'b' : 'n';
    out += esc(src.slice(last, m.index)) + `<span class="${cls}">${esc(m[0])}</span>`;
    last = HL.lastIndex;
  }
  return out + esc(src.slice(last));
}

// ---------- blocs de code + exécution Python dans le navigateur (Pyodide) ----------
const CODES = [];
function code(src, o = {}) {
  o.noRun = true; // MathAcadémie : exemples résolus (énoncé + solution)
  const i = CODES.push(src) - 1;
  const btns =
    (o.noRun
      ? ''
      : `<button class="mini" onclick="runBlock(${i},this)">▶ Exécuter</button><button class="mini" onclick="toLab(${i})">✏️ Modifier</button>`) +
    `<button class="mini" onclick="copyCode(${i},this)">Copier</button>`;
  let out = '';
  if (o.out != null)
    out = o.predict
      ? `<div class="predict">🤔 <b>Cherche la réponse</b> avant de regarder.<button class="mini" onclick="const r=this.parentNode.nextElementSibling;r.hidden=false;this.parentNode.remove();showTitle(r)">Voir la solution</button></div><div class="out" hidden>${esc(o.out)}</div>`
      : `<div class="out">${esc(o.out)}</div>`;
  return `<div class="code"><div class="code-h"><span>✏️ Exemple résolu</span><span class="code-btns">${btns}</span></div><pre>${esc(src)}</pre>${out}<div class="out live" hidden></div></div>`;
}

let pyP = null,
  pyReady = false;
function getPy() {
  return (pyP ||= new Promise((res, rej) => {
    const s = document.createElement('script');
    // même en cas de coupure au milieu du chargement, le prochain essai repart de zéro
    const echec = () => {
      pyP = null;
      s.remove();
      rej(
        new Error(
          'Impossible de charger Python. Vérifie ta connexion internet, puis relance.',
        ),
      );
    };
    s.src = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js';
    s.integrity = 'sha384-i3R37b3tF+HWudsUf1VSEOY2YxwSNMqY8DQa9Z0O3xh+NkJ9o+yjcGyIi5huj+nB'; // refuse un fichier modifié sur le CDN
    s.crossOrigin = 'anonymous';
    s.onload = () =>
      loadPyodide().then(py => {
        py.runPython('import builtins\nbuiltins._vrai_input = builtins.input'); // les tests remplacent input()
        pyReady = true;
        res(py);
      }).catch(echec);
    s.onerror = echec;
    document.head.appendChild(s);
  }));
}
async function runPy(src) {
  const py = await getPy();
  const bytes = [];
  py.setStdout({ raw: c => bytes.push(c) });
  py.setStderr({ raw: c => bytes.push(c) });
  py.setStdin({
    stdin: () => {
      const txt = new TextDecoder().decode(new Uint8Array(bytes));
      const v = prompt(txt.slice(txt.lastIndexOf('\n') + 1) || 'input() :') ?? '';
      bytes.push(...new TextEncoder().encode(v + '\n'));
      return v + '\n';
    },
  });
  py.runPython('import builtins\nbuiltins.input = builtins._vrai_input');
  const g = py.globals.get('dict')();
  g.set('__name__', '__main__');
  let ok = true,
    err = '';
  try {
    await py.runPythonAsync(src, { globals: g });
  } catch (e) {
    ok = false;
    err = cleanErr(String(e.message || e));
  } finally {
    try {
      py.runPython('import sys\nsys.stdout.flush()\nsys.stderr.flush()');
    } catch {}
    g.destroy?.();
  }
  return { ok, err, out: new TextDecoder().decode(new Uint8Array(bytes)) };
}
function cleanErr(msg) {
  const lines = msg.trim().split('\n');
  const line = [...msg.matchAll(/File "<exec>", line (\d+)/g)].pop();
  return (line ? `Ligne ${line[1]} → ` : '') + lines[lines.length - 1];
}
function errHtml(err) {
  const t = (err.match(/\b(\w+Error)\b/) || [])[1];
  const known = ERRORS.some(x => x.id === t);
  return `<span class="err">❌ ${esc(err)}${known ? `<a href="#/erreurs/${t}">📘 Comprendre cette erreur</a>` : ''}</span>`;
}
async function execTo(con, src) {
  con.hidden = false;
  con.innerHTML = `<span class="muted">⏳ ${pyReady ? 'Exécution…' : 'Chargement de Python dans ton navigateur (≈ 10 s la première fois)…'}</span>`;
  try {
    return await runPy(src);
  } catch (e) {
    con.innerHTML = `<span class="err">⚠️ ${esc(e.message)}</span>`;
    return null;
  }
}
function showRes(con, r) {
  con.innerHTML =
    (r.out
      ? esc(r.out)
      : r.ok
        ? '<span class="muted">(Aucune sortie. As-tu utilisé print ?)</span>'
        : '') + (r.ok ? '' : errHtml(r.err));
}
async function runBlock(i, btn) {
  const con = btn.closest('.code').querySelector('.live');
  const r = await execTo(con, CODES[i]);
  if (r) showRes(con, r);
}
function copyCode(i, btn) {
  copier(CODES[i], btn);
}
async function copier(txt, btn) {
  const avant = btn.textContent;
  try {
    await navigator.clipboard.writeText(txt);
  } catch {
    return toast('⚠️ Copie refusée par le navigateur : sélectionne le texte, puis Ctrl + C');
  }
  btn.textContent = 'Copié ✓';
  setTimeout(() => (btn.textContent = avant), 1500);
}
function toLab(i) {
  S.sandbox = CODES[i];
  save();
  location.hash = '#/labo/libre';
}

// ---------- routeur ----------
const methodes = () => methodesView({ cartes: '#/cartes', quiz: '#/quiz', examen: '#/examens', erreurs: '#/quiz/erreurs', labo: '#/labo' });
const formulaire = () =>
  `<h1>📐 Formulaire</h1><p class="muted">Les notions clés à connaître par cœur, de l’algèbre du secondaire aux sommes de récurrence. Les équivalences logiques ont toutes été vérifiées par table de vérité.</p>
  <input class="input" type="search" placeholder="Chercher une formule (ex. Morgan, ²)…" aria-label="Chercher une formule" oninput="filtrer(this.value,'.fx-row','.fx')">
  ${FORMULES.map(([ico, t, L]) => `<section class="card fx"><h2 class="h3">${ico} ${t}</h2><div class="tbl-scroll"><table class="fx-tbl">${L.map(([f, e]) => `<tr class="fx-row"><td><code>${esc(f)}</code></td><td class="muted small">${esc(e)}</td></tr>`).join('')}</table></div></section>`).join('')}${RIEN}
  <p class="muted small">Pour t’entraîner : <a href="#/cours/algebre">Rappels d’algèbre</a> · <a href="#/labo/outils">vérifier une équivalence</a> · <a href="#/cartes">flashcards</a>.</p>`;
const VIEWS = {
  formulaire,
  methodes,
  home,
  programme: dev1,
  cours,
  cartes,
  quiz,
  labo: tlab,
  examens,
  erreurs,
  reglages,
};
function render() {
  const [r, arg] = location.hash.replace(/^#\/?/, '').split('/');
  const name = VIEWS[r] ? r : 'home';
  CODES.length = 0;
  const v = $('#view');
  v.innerHTML =
    VIEWS[name](arg ? decodeURIComponent(arg) : undefined) +
    '<footer class="site-foot"><a href="../confidentialite.html">Confidentialité</a> · Aucun cookie, ta progression reste dans ton navigateur</footer>';
  [...v.children].forEach((c, i) => c.style.setProperty('--i', Math.min(i, 10)));
  v.classList.remove('enter');
  void v.offsetWidth;
  v.classList.add('enter');
  document
    .querySelectorAll('nav [data-r]')
    .forEach(a => {
      a.classList.toggle('on', a.dataset.r === name);
      a.setAttribute('aria-current', a.dataset.r === name ? 'page' : 'false');
    });
  $('.more').classList.toggle(
    'on',
    ['programme', 'labo', 'examens', 'erreurs', 'reglages', 'methodes', 'formulaire'].includes(name),
  );
  document.body.dataset.route = name;
  if (name !== 'examen') ED = ED === 'exam' ? null : ED;
  toggleMore(false);
  window.scrollTo(0, 0);
  VIEWS[name].after?.(arg);
  checkBadges();
}

// ---------- accueil ----------
function greet() {
  const h = new Date().getHours();
  return h < 6 ? 'Bonsoir' : h < 12 ? 'Bonjour' : h < 18 ? 'Bon après-midi' : 'Bonsoir';
}
function nextStep() {
  const due = dueCount();
  if (due)
    return {
      t: `Révise tes ${due} carte${due > 1 ? 's' : ''} du jour`,
      d: 'La répétition espacée fixe les notions dans ta mémoire à long terme.',
      h: '#/cartes',
      b: 'Réviser',
    };
  if (S.errs.length)
    return {
      t: 'Retravaille tes erreurs de quiz',
      d: `${S.errs.length} question${S.errs.length > 1 ? 's' : ''} ratée${S.errs.length > 1 ? 's' : ''} t’attend${S.errs.length > 1 ? 'ent' : ''}. Une erreur comprise, c’est une notion gagnée.`,
      h: '#/quiz/erreurs',
      b: 'Corriger',
    };
  const fr = fragIds().length,
    fo = fragOk();
  if (fo < fr)
    return {
      t: 'Déjoue les pièges classiques',
      d: `${fo}/${fr} questions réussies sur les pièges fréquents (implication, Δ, χ(G), arrangement ou combinaison…).`,
      h: '#/quiz/fragiles',
      b: 'S’entraîner',
    };
  const m = MODULES.find(x => !S.read[x.id]);
  if (m)
    return {
      t: `Leçon : ${m.icon} ${m.title}`,
      d: 'Lis, prédis les sorties des exemples, puis teste-toi avec le rappel actif.',
      h: `#/cours/${m.id}`,
      b: 'Commencer',
    };
  const weak = [...MODULES].sort((a, b) => mastery(a.id) - mastery(b.id))[0];
  return {
    t: `Renforce : ${weak.title}`,
    d: `C’est ton chapitre le plus fragile (${mastery(weak.id)} %).`,
    h: `#/quiz/${weak.id}`,
    b: 'Quiz',
  };
}
const stat = (ico, v, l, h) =>
  `<a class="stat" href="${h}"><span class="ico">${ico}</span><b ${typeof v === 'number' ? `data-count="${v}"` : ''}>${v}</b><small>${l}</small></a>`;
function home() {
  const st = streak(),
    n = nextStep(),
    tip = TIPS[new Date().getDate() % TIPS.length];
  return `<section class="hero">
    <div><p class="eyebrow">Niveau ${level()} · ${S.xp} XP</p><h1>${greet()} 👋</h1>
      <p>Révise MAT1 (HE2B – ESI) : mathématiques discrètes.</p>
      <div class="xpbar"><span style="width:${S.xp % 100}%"></span></div><small>Encore ${100 - (S.xp % 100)} XP pour le niveau ${level() + 1}</small></div>
    <div class="hero-side"><div class="goal"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="42" class="gbg"/><circle cx="50" cy="50" r="42" class="gfg" style="stroke-dashoffset:${264 * (1 - Math.min(1, (S.xpDay[today()] || 0) / S.ui.goal))}"/></svg>
      <span><b data-count="${S.xpDay[today()] || 0}">${S.xpDay[today()] || 0}</b><small>/ ${S.ui.goal} XP</small></span></div><small>Objectif du jour · 🔥 ${st} j</small></div>
  </section>
  <div class="card next"><div><p class="eyebrow muted">Ta prochaine étape</p><h2 class="h3">${n.t}</h2><p class="muted">${n.d}</p></div><a class="btn" href="${n.h}">${n.b} →</a></div>
  ${planCard()}
  ${pomoCard()}
  <div class="stats">
    ${stat('🃏', dueCount(), 'cartes à réviser', '#/cartes')}
    ${stat('🐞', S.errs.length, 'erreurs à retravailler', '#/quiz/erreurs')}
    ${stat('📚', `${Object.keys(S.read).length}/${MODULES.length}`, 'leçons terminées', '#/cours')}
    ${stat('🧮', `${cmdOk()}/${cmdIds().length}`, 'calculs réussis', '#/quiz/commandes')}
  </div>
  <a class="card exam-promo" href="#/examens"><span class="mod-ico">📝</span><div><h2 class="h3">Examens blancs MAT1</h2><p class="muted small">7 questions sur 30 en 3 heures, au format de l’examen de janvier 2026. Nouvelles données à chaque tirage.</p></div><span class="chip">${bestExam()}</span></a>
  <a class="card exam-promo" href="#/cours/justifier"><span class="mod-ico">✍️</span><div><h2 class="h3">Justifie toutes tes réponses</h2><p class="muted small">À l’examen, une bonne réponse sans justification ne vaut presque rien : le correcteur note ton raisonnement. Apprends à poser, nommer la règle, calculer et conclure.</p></div><span class="chip">La leçon →</span></a>
  <div class="card dev1-card"><div><p class="eyebrow muted">Cours MAT1</p><h2 class="h3">🎯 Pièges classiques : ${fragOk()}/${fragIds().length}</h2>
    <span class="bar"><span style="width:${(fragOk() / fragIds().length) * 100}%"></span></span>
    <p class="muted small">Les erreurs les plus fréquentes à l’examen, et le programme du cours.</p></div>
    <div class="row"><a class="btn ghost" href="#/quiz/fragiles">Quiz des pièges</a><a class="btn ghost" href="#/programme">Programme MAT1</a></div></div>
  <div class="card tip"><b>💡 Méthode du jour : ${tip[0]}</b><p>${tip[1]}</p></div>
  <h2>Trophées</h2>
  <div class="badges">${BADGES.map(([i, n, d, f]) => `<div class="badge ${f() ? 'got' : ''}" title="${d}"><span>${i}</span><b>${n}</b><small>${d}</small></div>`).join('')}</div>
  <h2>Ton parcours</h2>
  <div class="path">${MODULES.map((m, i) => `<a class="path-item" href="#/cours/${m.id}"><span class="pi-ico">${m.icon}</span><span>${i + 1}. ${m.title}</span><span class="bar"><span style="width:${mastery(m.id)}%"></span></span><span class="pi-p">${mastery(m.id)} %</span><span class="ok">${S.read[m.id] ? '✓' : ''}</span></a>`).join('')}</div>
  <p class="u-mt20 muted small center">La maîtrise combine tes flashcards et tes réponses aux quiz. Ta progression est enregistrée dans ce navigateur.</p>`;
}

home.after = () => {
  drawTimer();
  countUp();
};
function bestExam() {
  return S.mocks.length
    ? `Meilleure note : ${Math.max(...S.mocks.map(x => x.score))}/20`
    : 'Pas encore tenté';
}
const cmdIds = () => QUIZ.map((_, i) => i).filter(i => QUIZ[i].t === 'cmd');
const cmdOk = () => cmdIds().filter(i => S.quiz[i]?.last).length;
const normCmd = v =>
  String(v)
    .toLowerCase()
    .replace(/[−–]/g, '-')
    .replace(/[·×]/g, '*')
    .replace(/\s+/g, '');
const isMod = q => /\bmod\b/.test(q.q);
const sameAns = (ok, typed, q = {}) => {
  const n = calcAns(typed),
    last = afterEq(conclOf(typed)),
    r = isMod(q) ? euclidRest(typed) : null;
  return (
    (r != null && ok.some(o => calc(o) === r)) ||
    ok.map(normCmd).includes(normCmd(typed)) ||
    ok.map(normCmd).includes(normCmd(last)) ||
    (n != null && ok.some(o => calc(o) === n)) ||
    (/\{/.test(last) && ok.some(o => /\{/.test(o) && sameSet(parseSet(o), parseSet(last))))
  );
};
function planCard() {
  if (!S.examDate)
    return `<div class="card plan"><div><p class="eyebrow muted">📅 Planning</p><h2 class="h3">Quand a lieu ton examen ?</h2><p class="muted small">Indique la date : le site te propose un plan de révision jusqu’au jour J.</p></div><input type="date" aria-label="Date de l’examen" onchange="S.examDate=this.value;save();render()"></div>`;
  const j = Math.round((new Date(S.examDate + 'T00:00') - new Date(today() + 'T00:00')) / 864e5);
  if (j < 0) return '';
  const left = MODULES.filter(m => !S.read[m.id]).length,
    perDay = Math.ceil(left / Math.max(1, j - 3));
  const items = [];
  if (dueCount())
    items.push(`🃏 Réviser tes ${dueCount()} carte${dueCount() > 1 ? 's' : ''} du jour`);
  if (left && j > 0)
    items.push(
      `📚 ${perDay} leçon${perDay > 1 ? 's' : ''} aujourd’hui (${left} restante${left > 1 ? 's' : ''}, à finir 3 jours avant)`,
    );
  if (S.errs.length)
    items.push(`🐞 Retravailler ${S.errs.length} erreur${S.errs.length > 1 ? 's' : ''} de quiz`);
  items.push(
    j <= 7 ? '📝 Un examen blanc en conditions réelles' : '📝 Un examen blanc cette semaine',
  );
  if (j <= 1) items.push('😴 Révision légère et une vraie nuit de sommeil');
  return `<div class="card plan"><div class="countdown"><b>${j === 0 ? 'Jour J' : 'J-' + j}</b><small>${new Date(S.examDate + 'T00:00').toLocaleDateString('fr-BE', { day: 'numeric', month: 'long' })}</small></div>
    <div><p class="eyebrow muted">📅 Plan d’aujourd’hui</p><ul class="plan-list">${items.map(i => `<li>${i}</li>`).join('')}</ul></div></div>`;
}
const BADGES = [
  ['🌱', 'Premier pas', 'Terminer une leçon', () => Object.keys(S.read).length >= 1],
  ['📚', 'Studieux', 'Terminer 8 leçons', () => Object.keys(S.read).length >= 8],
  [
    '🎓',
    'Programme complet',
    'Terminer toutes les leçons',
    () => Object.keys(S.read).length >= MODULES.length,
  ],
  ['🔥', 'Régulier', '7 jours d’affilée', () => streak() >= 7],
  [
    '🃏',
    'Bonne mémoire',
    '20 cartes en boîte J7 ou plus',
    () => Object.values(S.cards).filter(c => c.box >= 3).length >= 20,
  ],
  [
    '🎯',
    'Sans faille',
    'Réussir toutes les questions « points fragiles »',
    () => fragOk() === fragIds().length,
  ],
  ['🧮', 'As du calcul', 'Réussir 15 questions « calcul »', () => cmdOk() >= 15],
  ['🧪', 'Laborantin', 'Réussir 10 exercices du labo', () => Object.keys(S.ex).length >= 10],
  ['📝', 'Admis', 'Obtenir 15/30 à un examen blanc', () => S.mocks.some(t => t.score >= 10)],
  [
    '🏆',
    'Grande distinction',
    'Obtenir 24/30 à un examen blanc',
    () => S.mocks.some(t => t.score >= 16),
  ],
  [
    '🍅',
    'Concentré',
    'Terminer 10 pomodoros',
    () => Object.values(S.pomo).reduce((a, b) => a + b, 0) >= 10,
  ],
];
function checkBadges() {
  BADGES.forEach(([i, n, , f]) => {
    if (!S.badges.includes(n) && f()) {
      S.badges.push(n);
      save();
      setTimeout(() => {
        toast(`${i} Trophée débloqué : ${n}`);
        celebrate(null, 90);
      }, 700);
    }
  });
}

// ---------- programme DEV1 (d'après la fiche de révision de l'élève) ----------
function dev1() {
  const fr = fragIds(),
    ok = fragOk();
  const link = id => `<a href="#/cours/${id}">${modOf(id).icon} ${modOf(id).title}</a>`;
  return `<h1>🎓 Programme MAT1</h1>
  <p class="muted">HE2B – ESI · Mathématiques discrètes (MAT1), d’après le syllabus de théorie et d’exercices. Le syllabus est une référence à consulter, pas un roman : la réussite passe par les exercices refaits à la main.</p>
  <h2>Évaluation</h2>
  <div class="tbl">${DEV1.eval.map(([a, b, c, d]) => `<div class="tr"><div><b>${a}</b><small class="muted">${b}</small></div><div>${md(c)}</div><div>${d}</div></div>`).join('')}</div>
  <h2>Carte de la matière</h2>
  <div class="tbl">${DEV1.map.map(r => `<div class="tr"><div><b>${r.ch}</b><small class="muted">${r.td}</small></div><div>${md(r.what)}</div><div>${r.mods.map(link).join('<br>')}</div></div>`).join('')}</div>
  <h2>🎯 Pièges classiques</h2>
  <div class="card"><div class="u-mt0 row between"><span>${ok}/${fr.length} questions « pièges » réussies à ta dernière tentative</span><a class="btn sm" href="#/quiz/fragiles">S’entraîner</a></div><span class="bar"><span style="width:${(ok / fr.length) * 100}%"></span></span></div>
  <div class="card tip"><b>💡 Comment réviser</b><p>Refais les exercices à la main, sans la solution, puis compare. Rédige chaque justification comme à l’examen : un calcul complet ou une phrase claire.</p></div>
  <p class="muted small">Contenu reformulé à partir du syllabus MAT1 (R. Absil, L. Beeckmans, J. Beleho, R. Oueslati, M. Sassolas, B. Schiltz), sous licence <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/deed.fr" rel="noopener">CC BY-NC-SA 4.0</a>.</p>`;
}

// ---------- cours ----------
function cours(id) {
  const m = modOf(id);
  if (!m)
    return `<h1>📚 Cours</h1><p class="muted">Le cours MAT1 en ${MODULES.length} chapitres, dans l’ordre du syllabus. <a href="#/programme">Voir la carte de la matière →</a> · <a href="#/formulaire">📐 Formulaire des notions clés →</a></p>
    <div class="grid">${MODULES.map(
      (
        x,
        i,
      ) => `<a class="card mod" href="#/cours/${x.id}"><div class="mod-top"><span class="mod-ico">${x.icon}</span><span class="chip">${x.ch}</span></div>
      <h2 class="h3">${i + 1}. ${x.title}</h2><p class="muted small">${x.desc}</p><small class="muted">${x.td}</small><span class="bar"><span style="width:${mastery(x.id)}%"></span></span>
      ${masteryLine(x.id)}</a>`,
    ).join('')}</div>`;
  lessonCheck(m.id);
  return lessonHTML(m);
}
let PRAT = 0;
cours.after = () => {
  vizInit();
  if (PRAT) {
    PRAT = 0;
    document.getElementById('pratique')?.scrollIntoView();
  }
};

// ---------- flashcards (répétition espacée : J0, J1, J3, J7, J14, J30) ----------
const IV = [0, 1, 3, 7, 14, 30];
let FC = null;
function cartes(f) {
  f = modOf(f) ? f : '';
  const ids = CARDS.map((_, i) => i).filter(i => !f || CARDS[i].m === f);
  const due = ids.filter(isDue),
    fresh = ids.filter(i => !S.cards[i]);
  FC = { ids, queue: shuffle([...due, ...fresh.slice(0, 10)]), pos: 0, n: 0, ok: 0 };
  const box = b => ids.filter(i => S.cards[i] && S.cards[i].box === b).length;
  return `<h1>🃏 Flashcards</h1>
  <p class="muted">Chaque carte revient à J1, J3, J7, J14 puis J30 selon ta réponse. Réponds dans ta tête <b>avant</b> de retourner la carte, et sois honnête : c’est toi que tu entraînes.</p>
  <div class="row filters"><select onchange="location.hash='#/cartes/'+this.value" aria-label="Chapitre">${opt('', 'Tous les chapitres', f)}${MODULES.map(m => opt(m.id, `${m.icon} ${m.title}`, f)).join('')}</select>
    <span class="chip">${due.length} à réviser</span><span class="chip">${fresh.length} nouvelle${fresh.length > 1 ? 's' : ''}</span></div>
  <div id="fc"></div><p class="sr-only" role="status" id="fcSay"></p>
  <details class="card boxes"><summary>📦 Mes boîtes de révision</summary>
    <div class="bx"><div><b>${fresh.length}</b>Nouvelles</div>${[0, 1, 2, 3, 4, 5]
      .slice(1)
      .map(b => `<div><b>${box(b)}</b>J${IV[b]}</div>`)
      .join('')}</div>
    <p class="muted small">Une carte « sue » monte d’une boîte : elle reviendra plus tard. « Hésité » la fait redescendre, « Oublié » la renvoie au début.</p></details>`;
}
cartes.after = () => fcShow();
function fcShow() {
  const el = $('#fc');
  if (!el) return;
  if (FC.pos >= FC.queue.length) {
    el.innerHTML = FC.n
      ? `<div class="card center"><div class="big">🎉</div><h2>Séance terminée</h2><p>${FC.n} révision${FC.n > 1 ? 's' : ''} · ${FC.ok} carte${FC.ok > 1 ? 's' : ''} sue${FC.ok > 1 ? 's' : ''}.</p><p class="muted">Les cartes reviendront au bon moment. Enchaîne avec un quiz pour appliquer.</p><a class="btn" href="#/quiz/mix">Quiz mélangé →</a></div>`
      : `<div class="card center"><div class="big">✅</div><h2>Rien à réviser pour l’instant</h2><p class="muted">Toutes tes cartes sont à jour. Reviens demain, ou entraîne-toi quand même.</p><button class="btn" onclick="fcAll()">Réviser toutes les cartes</button></div>`;
    if (FC.n) {
      addXP(FC.n * 2, `${FC.n} cartes révisées`);
      celebrate(el, 80);
    }
    return;
  }
  const id = FC.queue[FC.pos],
    c = CARDS[id],
    m = modOf(c.m);
  el.innerHTML = `<div class="fc-meta"><span>${m.icon} ${m.title}</span><span>${FC.pos + 1} / ${FC.queue.length}</span></div>
  <div class="flip" id="flip" onclick="fcFlip()" tabindex="0" role="button">
    <div class="flip-in"><div class="face recto"><small>Question</small><div>${md(c.q)}</div><span class="tap">Touche la carte ou appuie sur Espace ou Entrée</span></div>
    <div class="face verso" aria-hidden="true"><small>Réponse</small><div>${md(c.a)}</div></div></div></div>
  <div class="grade" id="grade" hidden><button class="btn bad" onclick="fcGrade(0)">😵 Oublié</button><button class="btn warn" onclick="fcGrade(1)">🤔 Hésité</button><button class="btn good" onclick="fcGrade(2)">😎 Su</button></div>
  <p class="muted center small kbd-hint">Clavier : <kbd>Espace</kbd> ou <kbd>Entrée</kbd> retourner · <kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> noter</p>`;
}
function fcFlip() {
  const on = $('#flip').classList.toggle('on'),
    [recto, verso] = document.querySelectorAll('.face');
  recto.ariaHidden = on;
  verso.ariaHidden = !on;
  $('#fcSay').textContent = (on ? verso : recto).querySelector('div').textContent;
  $('#grade').hidden = false;
}
function fcGrade(g) {
  const id = FC.queue[FC.pos],
    c = S.cards[id] || { box: 0 };
  if (g === 0) {
    c.box = 0;
    FC.queue.push(id);
  } // réapprentissage : la carte revient dans la séance
  else if (g === 1) c.box = Math.max(0, c.box - 1);
  else {
    c.box = Math.min(5, c.box + 1);
    FC.ok++;
  }
  c.due = addDays(g === 0 ? 0 : Math.max(1, IV[c.box]));
  S.cards[id] = c;
  FC.n++;
  FC.pos++;
  save();
  fcShow();
  $('#fcSay').textContent = '';
  if ($('#flip')) $('#flip').focus({ preventScroll: true });
  else showTitle($('#fc h2'));
}
function fcAll() {
  Object.assign(FC, { queue: shuffle([...FC.ids]), pos: 0, n: 0, ok: 0 });
  fcShow();
  $('#flip').focus({ preventScroll: true });
}

// ---------- quiz : QCM / QRM, entraînement, examen blanc, cahier d'erreurs ----------
let QZ = null;
function quiz(arg) {
  const all = QUIZ.map((_, i) => i);
  let ids,
    mode = 'train',
    title;
  if (arg === 'exam') {
    ids = shuffle(all).slice(0, 20);
    mode = 'exam';
    title = '⏱️ Quiz chronométré';
  } else if (arg === 'commandes') {
    ids = shuffle(cmdIds());
    title = '🧮 Calculs à taper';
  } else if (arg === 'erreurs') {
    ids = shuffle([...S.errs]);
    title = '🐞 Mes erreurs';
  } else if (arg === 'fragiles') {
    ids = shuffle(fragIds());
    title = '🎯 Pièges classiques';
  } else if (arg === 'mix') {
    ids = shuffle(all).slice(0, 10);
    title = '🔀 Quiz mélangé';
  } else if (arg?.startsWith('lecon-') && modOf(arg.slice(6))) {
    const m = modOf(arg.slice(6)),
      qs = all.filter(i => QUIZ[i].m === m.id),
      todo = qs.filter(i => !S.quiz[i]?.last);
    ids = shuffle(todo.length ? todo : qs);
    title = `${m.icon} Pratique · ${m.title}`;
  } else if (modOf(arg)) {
    ids = shuffle(all.filter(i => QUIZ[i].m === arg));
    title = `${modOf(arg).icon} ${modOf(arg).title}`;
  } else {
    QZ = null;
    return quizHome();
  }
  if (!ids.length) {
    QZ = null;
    return `<a class="back" href="#/quiz">← Quiz</a><div class="card center"><div class="big">🎉</div><h2>Aucune erreur à retravailler</h2><p class="muted">Ton cahier d’erreurs est vide. Lance un quiz mélangé pour vérifier que tout tient.</p><a class="btn" href="#/quiz/mix">Quiz mélangé</a></div>`;
  }
  QZ = {
    ids,
    pos: 0,
    mode,
    answers: [],
    start: Date.now(),
    limit: 20 * 60,
    done: false,
    lesson: arg?.startsWith?.('lecon-') ? arg.slice(6) : null,
  };
  return `<a class="back" href="${QZ.lesson ? '#/cours/' + QZ.lesson : '#/quiz'}">← ${QZ.lesson ? 'Leçon' : 'Quiz'}</a><div class="quiz-head"><h1>${title}</h1>${mode === 'exam' ? '<span class="chip timer" id="examT">⏱ 20:00</span>' : ''}</div>
  ${mode === 'exam' ? '<p class="muted small">Conditions réelles : pas de correction avant la fin, pas d’aide. Le bilan arrive quand tu as fini ou quand le temps est écoulé.</p>' : ''}
  <div class="qprog"><span id="qbar"></span></div><div id="qz"></div>`;
}
quiz.after = () => {
  if (QZ) qShow();
};
function quizHome() {
  const mc = (h, ico, t, d) =>
    `<a class="card" href="${h}"><span class="mod-ico">${ico}</span><h2 class="h3">${t}</h2><p class="muted small">${d}</p></a>`;
  return `<h1>✅ Quiz</h1>
  <p class="muted">Trois formats : <span class="chip qcm">QCM</span> une seule bonne réponse, <span class="chip qrm">QRM</span> plusieurs bonnes réponses possibles, <span class="chip cmd">Calcul</span> tape le résultat (un nombre, un ensemble ou une expression comme 5!).</p>
  <div class="grid modes">
    ${mc('#/quiz/fragiles', '🎯', `Pièges classiques (${fragOk()}/${fragIds().length})`, 'Les erreurs les plus fréquentes : implication, négation, crochets, χ(G), ordre ou pas…')}
    ${mc('#/quiz/commandes', '🧮', `Calculs à taper (${cmdOk()}/${cmdIds().length})`, 'Lis la consigne, tape le résultat. Sans calculatrice !')}
    ${mc('#/quiz/mix', '🔀', 'Quiz mélangé', '10 questions de tous les chapitres. Le mélange t’apprend à reconnaître quelle notion utiliser.')}
    ${mc('#/quiz/exam', '⏱️', 'Quiz chronométré', '20 questions en 20 minutes, note sur 20, correction à la fin seulement.')}
    ${mc('#/examens', '📝', 'Examens blancs', '7 questions sur 30 en 3 heures, comme en janvier.')}
    ${mc('#/quiz/erreurs', '🐞', `Mes erreurs (${S.errs.length})`, 'Les questions ratées. Chacune quitte la liste quand tu la réussis.')}
  </div>
  <h2>Par chapitre</h2>
  <div class="grid">${MODULES.map(m => {
    const qs = QUIZ.map((_, i) => i).filter(i => QUIZ[i].m === m.id);
    const ok = qs.filter(i => S.quiz[i]?.last).length;
    return `<a class="card mod small" href="#/quiz/${m.id}"><span class="mod-ico">${m.icon}</span><b>${m.title}</b><small class="${ok === qs.length ? 'okc' : 'muted'}">${ok}/${qs.length}</small></a>`;
  }).join('')}</div>`;
}
// ---------- aide « théorie » pendant un exercice ----------
// On choisit les passages du cours et les formules qui partagent le plus de mots-clés avec la question.
const FX_OF = { algebre: 0, logique: 1, ensembles: 2, graphes: 3, denombrement: 4, recurrence: 5 };
const STOP = new Set('dans avec pour combien quel quelle quels sont cette elle elles entre leur leurs plus moins tout tous toute toutes faut peut chaque alors donc ainsi deux trois vaut écris calcule donne combien'.split(' '));
const keys = t =>
  new Set(
    String(t)
      .replace(/<[^>]+>/g, ' ')
      .toLowerCase()
      .replace(/k[₀-₉ₙ]+/g, ' kₙ ')
      .match(/kₙ|[a-zà-ÿ]{4,}|[ΔΣχ∖∩∪⇒⇔⊕¬!²³]|mod|c\(|a\(/g)
      ?.map(w => w.replace(/s$/, ''))
      .filter(w => !STOP.has(w)) || [],
  );
const overlap = (a, t) => [...keys(t)].filter(w => a.has(w)).length;
function theoryBox(m, text) {
  const mod = modOf(m),
    k = keys(text);
  if (!mod) return '';
  const secs = mod.sections
    .map(s => [overlap(k, s.h + ' ' + s.p), s])
    .filter(([n]) => n)
    .sort((a, b) => b[0] - a[0])
    .slice(0, 2)
    .map(([, s]) => s);
  let fx = FORMULES.flatMap(([, , L], i) => L.map(f => [overlap(k, f[0] + ' ' + f[1]) * (i === FX_OF[m] ? 1.5 : 1), f]))
    .filter(([n]) => n >= 1.5)
    .sort((a, b) => b[0] - a[0])
    .slice(0, 4)
    .map(([, f]) => f);
  if (!fx.length && FX_OF[m] != null) fx = FORMULES[FX_OF[m]][2].slice(0, 4);
  const ess = (typeof LESSON_EXTRA !== 'undefined' && LESSON_EXTRA[m]?.essentiel) || [];
  return `<details class="theory"><summary>📖 Voir la théorie et les formules utiles</summary>
  ${secs.map(s => `<p><b>${esc(s.h)}</b> — ${md(s.p)}</p>`).join('')}
  ${fx.length ? `<p class="small"><b>📐 Formules à utiliser</b></p><ul class="fx-mini">${fx.map(([f, e]) => `<li><code>${esc(f)}</code> <span class="muted small">${esc(e)}</span></li>`).join('')}</ul>` : ''}
  ${!secs.length && ess.length ? `<ul class="small">${ess.map(x => `<li>${md(x)}</li>`).join('')}</ul>` : ''}
  <p class="small"><a href="#/cours/${m}" target="_blank" rel="noopener">Ouvrir la leçon « ${esc(mod.title)} » dans un nouvel onglet →</a> · <a href="#/formulaire" target="_blank" rel="noopener">📐 Formulaire complet</a></p></details>`;
}
function qShow() {
  const el = $('#qz');
  if (!el) return;
  $('#qbar').style.width = (QZ.pos / QZ.ids.length) * 100 + '%';
  if (QZ.pos >= QZ.ids.length) return qEnd();
  const q = QUIZ[QZ.ids[QZ.pos]];
  QZ.sel = new Set();
  QZ.checked = false;
  el.innerHTML = `<div class="card qcard">
    <div class="qmeta"><span class="chip ${q.t}">${q.t === 'qcm' ? 'QCM · une seule réponse' : q.t === 'cmd' ? 'Calcul · tape ta réponse' : 'QRM · plusieurs réponses possibles'}</span><span class="muted small">Question ${QZ.pos + 1} / ${QZ.ids.length} · ${modOf(q.m).title}</span></div>
    <h2 class="h3">${md(q.q)}</h2>${q.code ? code(q.code, { noRun: true }) : ''}
    ${q.t === 'cmd' ? `<label class="cmdline"><span>=</span><input id="cmdIn" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="ta réponse…" oninput="$('#qbtn').disabled=!this.value.trim()" onkeydown="if(event.key==='Enter'){event.preventDefault();if(!$('#qbtn').disabled)qCheck()}"></label>` : ''}
    <div class="opts">${
      q.t === 'cmd'
        ? ''
        : shuffle(q.c.map((_, i) => i))
            .map(
              ci =>
                `<button class="opt" aria-pressed="false" data-c="${ci}" onclick="qPick(${ci},this)"><span class="key" aria-hidden="true">${q.t === 'qcm' ? '○' : '☐'}</span><span>${md(q.c[ci])}</span></button>`,
            )
            .join('')
    }</div>
    ${QZ.mode === 'exam' ? '' : theoryBox(q.m, q.q + ' ' + (q.c || []).join(' '))}
    <div id="qfb" role="status"></div>
    <div class="row end"><button class="btn" id="qbtn" onclick="qCheck()" disabled>Valider</button></div></div>`;
  if ($('#cmdIn')) $('#cmdIn').focus();
  else if (QZ.pos) showTitle(el.querySelector('h2'));
}
function qPick(ci, btn) {
  if (QZ.checked) return;
  const qcm = QUIZ[QZ.ids[QZ.pos]].t === 'qcm';
  if (qcm) QZ.sel.clear();
  QZ.sel.has(ci) ? QZ.sel.delete(ci) : QZ.sel.add(ci);
  document.querySelectorAll('.opt').forEach(b => {
    const on = QZ.sel.has(+b.dataset.c);
    b.classList.toggle('sel', on);
    b.setAttribute('aria-pressed', on);
    b.querySelector('.key').textContent = qcm ? (on ? '●' : '○') : on ? '☑' : '☐';
  });
  $('#qbtn').disabled = !QZ.sel.size;
}
// Pourquoi la réponse est fausse : ce que l'élève a choisi / tapé, comparé à la bonne réponse.
function qWhy(q, typed) {
  const c = q.c || [],
    good = q.a || [],
    sel = [...QZ.sel];
  if (q.t === 'cmd') {
    if (/\{/.test(q.ok[0])) return diagSet(conclOf(typed), parseSet(q.ok[0]));
    const e = calc(q.ok[0]);
    return e == null ? '' : diagNum(typed, e, isMod(q));
  }
  if (!sel.length) return 'Tu n’as rien sélectionné.';
  if (q.t === 'qcm' && q.w?.[sel[0]]) return `Tu as choisi « ${md(c[sel[0]])} ». ${md(q.w[sel[0]])}`;
  if (q.t === 'qcm')
    return `Tu as choisi « ${md(c[sel[0]])} », mais la bonne réponse est « ${md(c[good[0]])} ». Relis la question : quel mot ou quelle règle t’a fait choisir ta réponse ?`;
  const bad = c.map((_, k) => k).filter(k => good.includes(k) !== sel.includes(k));
  if (q.w)
    return `Chaque proposition se juge seule. Voici celles que tu as mal jugées :<ul>${bad.map(k => `<li>« ${md(c[k])} » — ${sel.includes(k) ? 'cochée à tort' : 'oubliée'} : ${md(q.w[k])}</li>`).join('')}</ul>`;
  return `${diagCheck(sel, good, c.map(md))} Dans une question à plusieurs réponses, chaque proposition se juge seule : vraie ou fausse ?`;
}
function qCheck() {
  if (QZ.checked) {
    QZ.pos++;
    return qShow();
  }
  const id = QZ.ids[QZ.pos],
    q = QUIZ[id],
    good = new Set(q.a || []),
    typed = $('#cmdIn')?.value || '';
  const ok =
    q.t === 'cmd'
      ? sameAns(q.ok, typed, q)
      : good.size === QZ.sel.size && [...good].every(x => QZ.sel.has(x));
  QZ.answers.push({ id, ok, sel: q.t === 'cmd' ? [typed] : [...QZ.sel] });
  const r = S.quiz[id] || { n: 0, ok: 0 };
  r.n++;
  if (ok) r.ok++;
  r.last = ok;
  S.quiz[id] = r;
  S.errs = S.errs.filter(x => x !== id);
  if (!ok) S.errs.push(id);
  if (ok) gain(5, 'bonne réponse au quiz');
  save();
  if (ok) lessonCheck(q.m);
  if (QZ.mode === 'exam') {
    QZ.pos++;
    return qShow();
  }
  QZ.checked = true;
  if (ok) celebrate($('#qbtn'), 24);
  else {
    const c = $('.qcard');
    c.classList.remove('shake');
    void c.offsetWidth;
    c.classList.add('shake');
  }
  document.querySelectorAll('.opt').forEach(b => {
    const c = +b.dataset.c;
    b.disabled = true;
    if (good.has(c)) b.classList.add('good', ...(QZ.sel.has(c) ? [] : ['missed']));
    else if (QZ.sel.has(c)) b.classList.add('bad');
    const r = good.has(c) ? (QZ.sel.has(c) ? '✓ Juste' : 'Bonne réponse') : QZ.sel.has(c) ? '✗ Faux' : '';
    if (r) b.insertAdjacentHTML('beforeend', `<small class="opt-r">${r}</small>`);
  });
  if (q.t === 'cmd') {
    $('#cmdIn').readOnly = true;
    $('#cmdIn')
      .closest('.cmdline')
      .classList.add(ok ? 'good' : 'bad');
  }
  const why = ok
    ? q.t === 'cmd' && isMod(q) && euclidRest(typed) != null && calcAns(typed) !== euclidRest(typed)
      ? `Ta division est juste. À l’examen, termine par la réponse demandée : <b>${esc(q.q.replace(/^Que vaut |\s*\?$/g, ''))} = ${q.ok[0]}</b>.`
      : ''
    : qWhy(q, typed);
  $('#qfb').innerHTML =
    `<div class="fb ${ok ? 'ok' : 'ko'}"><b>${ok ? '✓ Correct.' : '✗ Incorrect.'}</b>${why ? `<div class="why">💡 ${why}</div>` : ''}${q.t === 'cmd' && !ok ? `<p>Réponse attendue : <code>${esc(q.ok[0])}</code></p>` : ''}<p>${ok ? '' : '<b>Explication : </b>'}${md(q.e)}</p>${ok ? '' : '<p class="small muted">Avant de continuer : à quel endroit ton raisonnement a-t-il dévié ? La question est ajoutée à « Mes erreurs ».</p>'}</div>`;
  $('#qbtn').textContent = QZ.pos + 1 < QZ.ids.length ? 'Question suivante →' : 'Voir le bilan';
  updateChrome();
}
const CAUSES = [
  'connaissance',
  'compréhension',
  'méthode',
  'inattention',
  'temps',
  'lecture de la consigne',
];
function qEnd() {
  QZ.done = true;
  $('#qbar').style.width = '100%';
  const tot = QZ.ids.length,
    n = QZ.answers.filter(a => a.ok).length,
    pct = Math.round((n / tot) * 100);
  const t = Math.round((Date.now() - QZ.start) / 1000),
    skipped = tot - QZ.answers.length;
  const wrong = QZ.answers.filter(a => !a.ok);
  updateChrome();
  if (n) toast(`+${n * 5} XP · quiz terminé`);
  if (QZ.mode === 'exam') {
    S.mocks.push({ date: today(), score: Math.round((n / tot) * 40) / 2 });
    save();
    checkBadges();
  }
  $('#qz').innerHTML =
    `<div class="card center"><div class="score" style="--p:${pct}">${QZ.mode === 'exam' ? `${Math.round((n / tot) * 40) / 2}<small>/20</small>` : `${n}/${tot}`}</div>
    <h2>${pct >= 80 ? 'Solide.' : pct >= 50 ? 'Base correcte, à consolider.' : 'Des notions à retravailler.'}</h2>
    <p class="muted">Durée ${fmt(t)}${skipped ? ` · ${skipped} question${skipped > 1 ? 's' : ''} sans réponse (temps écoulé)` : ''}</p></div>
  ${
    wrong.length
      ? `<h2>Analyse des erreurs</h2><p class="muted">Pour chaque erreur, choisis sa cause : c’est ce qui permet de cibler tes révisions.</p>
    ${wrong
      .map(a => {
        const q = QUIZ[a.id];
        return `<div class="card"><p><b>${md(q.q)}</b></p>${q.code ? code(q.code, { noRun: true }) : ''}
      <p>Ta réponse : ${q.t === 'cmd' ? `<code>${esc(a.sel[0] || '(vide)')}</code>` : a.sel.map(i => md(q.c[i])).join(', ')}</p><p class="good-t">Bonne réponse : ${q.t === 'cmd' ? `<code>${esc(q.ok[0])}</code>` : q.a.map(i => md(q.c[i])).join(', ')}</p><p class="muted">${md(q.e)}</p>
      <label class="cause small">Cause de l’erreur : <select onchange="setCause(${a.id},this.value)"><option value="">à choisir</option>${CAUSES.map(c => opt(c, c, S.quiz[a.id]?.cause)).join('')}</select></label></div>`;
      })
      .join('')}`
      : ''
  }
  ${QZ.lesson ? (p => `<div class="card center"><p>Pratique de la leçon : <b>${p.done}/${p.total}</b> réussis${p.done === p.total ? ' · <span class="okc">leçon validée 🎓</span>' : ''}</p><div class="row center">${p.qok < p.q.length ? `<a class="btn" href="#/quiz/lecon-${QZ.lesson}" onclick="setTimeout(render)">Refaire les questions ratées (${p.q.length - p.qok})</a>` : ''}<a class="btn ${p.qok < p.q.length ? 'ghost' : ''}" href="#/cours/${QZ.lesson}" onclick="PRAT=1">↩ Retour à la pratique de la leçon</a></div></div>`)(lessonProgress(QZ.lesson)) : ''}
  <div class="row center">${S.errs.length ? `<a class="btn" href="#/quiz/erreurs">Retravailler mes erreurs (${S.errs.length})</a>` : ''}<a class="btn ghost" href="#/quiz">Autre quiz</a></div>`;
  showTitle($('#qz h2'));
  if (pct >= 80) celebrate(null, 140);
}
function setCause(id, c) {
  (S.quiz[id] ||= { n: 0, ok: 0 }).cause = c;
  save();
}

// ---------- labo : exercices avec tests + bac à sable ----------
let ED = null,
  HINT = 0,
  edT;
function editor(src) {
  return `<div class="editor"><div class="code-h"><span>🐍 main.py</span><span class="code-btns"><button class="mini" onclick="edReset()">↺ Réinitialiser</button></span></div>
  <textarea id="ed" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" oninput="edSave(this.value)" onkeydown="edKeys(event)" aria-label="Éditeur de code Python">${esc(src)}</textarea></div>
  <div class="row"><button class="btn" onclick="edRun()">▶ Exécuter</button>${ED !== 'sandbox' ? '<button class="btn good" onclick="edCheck()">✔ Vérifier ma solution</button>' : ''}${KBD_HELP}</div>
  <div class="out console" id="console" role="status">La sortie de ton programme s’affichera ici.</div>`;
}
const exCard = x =>
  `<a class="card mod" href="#/labo/${x.id}"><div class="mod-top"><span class="mod-ico">${modOf(x.m).icon}</span><span class="chip">${x.ref}</span></div><h3>${x.title}</h3><p class="muted small">${md(x.q)}</p>${S.ex[x.id] ? '<small class="okc">✓ Réussi</small>' : ''}</a>`;
function labo(id) {
  HINT = 0;
  if (id === 'libre') {
    ED = 'sandbox';
    return `<a class="back" href="#/labo">← Labo</a><h1>✏️ Bac à sable</h1><p class="muted">Écris et exécute du Python directement dans ton navigateur. Modifie un exemple, casse-le, observe : « que se passerait-il si… ? »</p>${editor(S.sandbox || 'print("Bonjour Python !")')}`;
  }
  const e = EXOS.find(x => x.id === id);
  if (!e) {
    ED = null;
    return `<h1>🧪 Labo</h1><p class="muted">Applique ce que tu as appris : écris du vrai code, exécute-le, puis vérifie-le avec des tests automatiques. Python tourne directement dans ton navigateur.</p>
    <a class="card mod small" href="#/labo/libre"><span class="mod-ico">✏️</span><b>Bac à sable : code librement</b><span>→</span></a>
    <h2>📘 Exercices des TD</h2><div class="grid">${EXOS.filter(x => x.kind === 'td')
      .map(exCard)
      .join('')}</div>
    <h2>🎓 Entraînement style examen</h2><p class="muted">Inspirés des examens pratiques de janvier 2024 et 2025 : chaque question est une fonction. Pour te mettre en conditions, essaie sans ouvrir les indices.</p>
    <div class="grid">${EXOS.filter(x => x.kind === 'exam')
      .map(exCard)
      .join('')}</div>`;
  }
  ED = e.id;
  return `<a class="back" href="#/cours/${e.m}" onclick="PRAT=1">← Pratique de la leçon</a><h1>${e.title}</h1>
  <div class="u-mt0 row"><span class="chip">${modOf(e.m).icon} ${modOf(e.m).title}</span><span class="chip">${e.ref}</span>${S.ex[e.id] ? '<span class="chip okc">✓ Réussi</span>' : ''}</div>
  <div class="card"><p>${md(e.q)}</p></div>
  ${editor(S.exCode[e.id] || e.starter)}
  <div class="card hints"><b>Besoin d’aide ?</b> <span class="muted small">Les indices sont progressifs : n’ouvre le suivant que si tu bloques encore après avoir essayé.</span>
    <div id="hints"></div><button class="btn ghost sm" id="hintBtn" onclick="nextHint()">Afficher l’indice 1</button></div>`;
}
function edSave(v) {
  if (ED === 'sandbox') S.sandbox = v;
  else if (ED) S.exCode[ED] = v;
  clearTimeout(edT);
  edT = setTimeout(save, 400);
}
function edReset() {
  const e = EXOS.find(x => x.id === ED);
  $('#ed').value = e ? e.starter : 'print("Bonjour Python !")';
  edSave($('#ed').value);
}
function edKeys(e) {
  codeKeys(e, ED === 'exam' ? exRun : edRun, ED === 'exam' ? exSave : edSave);
}
async function edRun() {
  const con = $('#console'),
    r = await execTo(con, $('#ed').value);
  if (r) showRes(con, r);
}
async function edCheck() {
  const e = EXOS.find(x => x.id === ED),
    con = $('#console');
  const r = await execTo(con, $('#ed').value + '\n\n' + e.test);
  if (!r) return;
  if (r.ok) {
    con.innerHTML = esc(r.out) + '<div class="okbox">✅ Tous les tests passent !</div>';
    celebrate(con, 90);
    if (!S.ex[e.id]) {
      S.ex[e.id] = today();
      addXP(20, 'exercice réussi');
    }
    con.innerHTML += lessonNextBtn(e.m, e.id);
  } else if (r.err.includes('AssertionError')) {
    con.innerHTML =
      esc(r.out) +
      `<span class="err">❌ Test échoué : ${esc(r.err.replace(/^.*AssertionError:?\s*/, '')) || 'le résultat est incorrect.'}</span><p class="u-slate small">Teste ta fonction avec des print(), compare avec l’énoncé, puis réessaie.</p>`;
  } else showRes(con, r);
}
const HLBL = [
  'Indice 1 · une question pour t’orienter',
  'Indice 2 · la notion utile',
  'Indice 3 · la méthode',
];
function nextHint() {
  const e = EXOS.find(x => x.id === ED),
    box = $('#hints'),
    b = $('#hintBtn');
  if (HINT < 3)
    box.insertAdjacentHTML(
      'beforeend',
      `<div class="hint"><b>${HLBL[HINT]}</b><p>${md(e.hints[HINT])}</p></div>`,
    );
  else
    box.insertAdjacentHTML(
      'beforeend',
      `<div class="hint sol"><b>Solution expliquée</b><p class="muted small">Lis-la, comprends chaque ligne, puis efface ton code et réécris-la <b>de mémoire</b>.</p>${code(e.solution)}</div>`,
    );
  HINT++;
  showTitle(box.lastElementChild);
  if (HINT > 3) b.remove();
  else b.textContent = HINT === 3 ? 'Voir la solution' : `Afficher l’indice ${HINT + 1}`;
}

// ---------- erreurs fréquentes ----------
function erreurs() {
  return `<h1>🐞 Pièges & corrections</h1>
  <p class="muted">Les raisonnements erronés classiques (annexe A du syllabus) et les erreurs fréquentes à l’examen. Pour chacune : ce qu’on croit, puis ce qui est correct.</p>
  <input class="search" type="search" placeholder="Rechercher : implication, Δ, récurrence…" oninput="filterErr(this.value)" aria-label="Rechercher une erreur">
  <div id="errs">${ERRORS.map(
    e => `<details class="card err-card" id="err-${e.id}"><summary><span class="ename">${e.name}</span><span class="muted small">${esc(e.msg)}</span></summary>
    <p>${md(e.why)}</p><div class="cmp"><div><p class="lbl bad-t">✗ Ce qu’on croit</p>${code(e.bad, { noRun: e.noRun })}</div><div><p class="lbl good-t">✓ Ce qui est correct</p>${code(e.fix, { noRun: e.noRun })}</div></div>
    <p>💡 ${md(e.tip)}</p></details>`,
  ).join('')}</div>${RIEN}`;
}
erreurs.after = id => {
  const d = id && document.getElementById('err-' + id);
  if (d) {
    d.open = true;
    d.scrollIntoView({ block: 'start' });
  }
};
function filterErr(v) {
  filtrer(v, '#errs details');
}

// ---------- pomodoro ----------
const PL = { work: 'Travail', brk: 'Pause', long: 'Pause longue' };
const dur = k => S.set[k] * 60;
const T = { mode: 'work', left: dur('work'), end: 0, run: false, cyc: 0 };
let AC;
function unlockAudio() {
  try {
    AC ||= new (window.AudioContext || window.webkitAudioContext)();
    AC.resume();
  } catch {}
}
function beep() {
  if (!AC) return;
  [0, 0.35, 0.7].forEach(t => {
    const o = AC.createOscillator(),
      g = AC.createGain(),
      at = AC.currentTime + t;
    o.frequency.value = 880;
    o.connect(g);
    g.connect(AC.destination);
    g.gain.setValueAtTime(0.25, at);
    g.gain.exponentialRampToValueAtTime(0.001, at + 0.3);
    o.start(at);
    o.stop(at + 0.3);
  });
}
function pomoCard() {
  const days = [...Array(7)].map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - 6 + i);
    return [d, S.pomo[dstr(d)] || 0];
  });
  const mx = Math.max(1, ...days.map(x => x[1]));
  const setIn = (k, l) =>
    `<label class="set">${l}<input type="number" min="1" max="90" value="${S.set[k]}" onchange="pCfg('${k}',this.value)"></label>`;
  return `<div class="card pomo${T.run ? ' running' : ''}" id="pomo">
    <div class="ring"><svg viewBox="0 0 240 240"><circle cx="120" cy="120" r="108" class="rbg"/><circle cx="120" cy="120" r="108" class="rfg" id="rfg"/></svg>
      <div class="rtime"><span id="ptime">${fmt(T.left)}</span><small id="pmode">${PL[T.mode]}</small></div></div>
    <div><p class="eyebrow muted">⏱️ Pomodoro</p><h2 class="h3">Un bloc de concentration, puis une vraie pause</h2>
      <div class="seg" role="group" aria-label="Étape du Pomodoro">${Object.keys(PL)
        .map(
          k =>
            `<button aria-pressed="${T.mode === k}" onclick="pSet('${k}')">${PL[k]}</button>`,
        )
        .join('')}</div>
      <div class="row"><button class="btn" id="pbtn" onclick="pToggle()">▶ Démarrer</button><button class="btn ghost" onclick="pReset()" aria-label="Recommencer" title="Recommencer">↺</button><button class="btn ghost" onclick="pDone(false)" aria-label="Passer à l’étape suivante" title="Passer">⏭</button></div>
      <p class="muted small">Aujourd’hui : <b>${S.pomo[today()] || 0}</b> 🍅 · Cycle <span class="dots">${[0, 1, 2, 3].map(i => (i < T.cyc % 4 ? '🍅' : '⚪')).join('')}</span></p></div>
    <details class="pomo-more"><summary>Réglages, semaine et conseils</summary>
      <div class="u-mt12 grid two">
        <div><h3>🍅 Cette semaine</h3><div class="week">${days.map(([d, n]) => `<div><span>${n || ''}</span><i style="height:${(n / mx) * 80}%"></i>${'DLMMJVS'[d.getDay()]}</div>`).join('')}</div></div>
        <div><h3>Durées (minutes)</h3>${setIn('work', 'Travail')}${setIn('brk', 'Pause')}${setIn('long', 'Pause longue')}</div>
      </div>
      <p class="muted small">Choisis <b>une</b> tâche précise, téléphone loin. Remplis tes blocs de pratique active (cartes, quiz, labo) plutôt que de relecture. Pendant la pause, lève-toi et éloigne-toi de l’écran.</p></details>
  </div>`;
}
function pomoRefresh() {
  const el = $('#pomo');
  if (el) {
    const open = el.querySelector('details').open,
      i = [...el.querySelectorAll('button')].indexOf(document.activeElement);
    el.outerHTML = pomoCard();
    $('#pomo details').open = open;
    if (i >= 0) $('#pomo').querySelectorAll('button')[i].focus({ preventScroll: true });
  }
  drawTimer();
}
function pToggle() {
  if (T.run) T.run = false;
  else {
    T.end = Date.now() + T.left * 1000;
    T.run = true;
    unlockAudio();
  }
  drawTimer();
}
function pReset() {
  T.run = false;
  T.left = dur(T.mode);
  drawTimer();
}
function pSet(k) {
  T.mode = k;
  T.run = false;
  T.left = dur(k);
  pomoRefresh();
}
function pCfg(k, v) {
  S.set[k] = Math.max(1, Math.min(90, Math.round(+v) || 1));
  save();
  if (!T.run) pReset();
}
function pDone(natural = true) {
  T.run = false;
  if (T.mode === 'work') {
    if (natural) {
      S.pomo[today()] = (S.pomo[today()] || 0) + 1;
      T.cyc++;
      save();
    }
    T.mode = natural && T.cyc % 4 === 0 ? 'long' : 'brk';
  } else T.mode = 'work';
  T.left = dur(T.mode);
  if (natural) {
    beep();
    navigator.vibrate?.([200, 100, 200]);
    toast(
      T.mode === 'work'
        ? '⏰ Pause terminée : au travail !'
        : '🍅 Bloc terminé : fais une vraie pause.',
    );
    if (T.mode !== 'work') celebrate($('#pomo'), 70);
  }
  pomoRefresh();
}
function drawTimer() {
  const t = fmt(T.left),
    idle = !T.run && T.mode === 'work' && T.left === dur('work');
  document.querySelectorAll('.mini-timer').forEach(e => {
    e.hidden = idle;
    e.textContent = `${T.mode === 'work' ? '🍅' : '☕'} ${t}`;
    e.classList.toggle('paused', !T.run);
  });
  document.title = T.run ? `${t} · MathAcadémie` : 'MathAcadémie';
  $('#pomo')?.classList.toggle('running', T.run);
  const p = $('#ptime');
  if (!p) return;
  p.textContent = t;
  $('#pmode').textContent = PL[T.mode];
  $('#pbtn').textContent = T.run
    ? '⏸ Pause'
    : T.left < dur(T.mode)
      ? '▶ Reprendre'
      : '▶ Démarrer';
  const C = 2 * Math.PI * 108,
    r = $('#rfg');
  r.style.strokeDasharray = C;
  r.style.strokeDashoffset = C * (1 - T.left / dur(T.mode));
  r.dataset.mode = T.mode;
}
setInterval(() => {
  if (T.run) {
    T.left = Math.max(0, Math.ceil((T.end - Date.now()) / 1000));
    if (T.left <= 0) pDone();
    else drawTimer();
  }
  if (EX && !EX.done && EX.mode === 'reel') {
    const left = EX.limit - Math.floor((Date.now() - EX.start) / 1000),
      t = $('#exT');
    if (t) {
      t.textContent = '⏱ ' + hms(Math.max(0, left));
      t.classList.toggle('low', left < 600);
    }
    if (left <= 0) {
      toast('⏰ Temps écoulé : copie remise automatiquement');
      exSubmit(true);
    }
  }
  if (QZ && QZ.mode === 'exam' && !QZ.done && $('#examT')) {
    const left = QZ.limit - Math.floor((Date.now() - QZ.start) / 1000);
    $('#examT').textContent = '⏱ ' + fmt(Math.max(0, left));
    if (left <= 0) {
      QZ.pos = QZ.ids.length;
      qShow();
    }
  }
}, 250);

// ---------- examens blancs pratiques (format de l'examen DEV1) ----------
let EX = null; // examen en cours : { id, mode: 'reel' | 'train', start, limit, done, tab, file }
const exOf = id => EXAMS.find(e => e.id === id);
const exQs = e => e.parts.flatMap(p => p.qs);
const exState = id => (S.exams[id] ||= { code: '', main: '', tries: [] });
const hms = s =>
  `${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
const mdx = s => md(s).replace(/\*([^*]+)\*/g, '<i>$1</i>');
const EX_START = '# g12345.py : écris ici toutes tes fonctions\nimport random\n\n';
const EX_MAIN = {
  yahtzee: 'print(lancer_dés(5))\n# yahtzee()\n',
  pendu: 'print(masquer("python", ["p", "o"]))\n# pendu(["python", "boucle", "liste"])\n',
  21: 'print(valeur_main([(1, "cœur"), (13, "pique")]))\n# paquet = créer_paquet()\n# random.shuffle(paquet)\n# partie_21(paquet)\n',
};
const exMain = id =>
  '# main.py : appelle ici tes fonctions pour les essayer\n' + (EX_MAIN[id] || '');
function blocks(list) {
  return list
    .map(b =>
      typeof b === 'string'
        ? `<p>${mdx(b)}</p>`
        : b.code
          ? code(b.code, { noRun: true })
          : b.console
            ? `<pre class="console-ex">${esc(b.console)}</pre>`
            : b.list
              ? `<ul class="ex-list">${b.list.map(x => `<li>${mdx(x)}</li>`).join('')}</ul>`
              : '',
    )
    .join('');
}
function examen(id) {
  const e = exOf(id);
  if (!e) return examList();
  return EX && EX.id === id && !EX.done ? examWork(e) : examStart(e);
}
examen.after = () => {
  if (EX && $('.exam-grid')) {
    exTab(EX.tab);
    exFile(EX.file);
  }
};
function examList() {
  return `<h1>📝 Examens blancs</h1>
  <p class="muted">Des examens <b>pratiques</b> au format de l’examen DEV1 : une partie « Fonctions utiles » sur 12 points, puis un jeu en console sur 8 points qui les réutilise, le tout dans un fichier <code>g12345.py</code>. La correction est automatique et la note est sur 20.</p>
  <div class="grid">${EXAMS.map(e => {
    const t = exState(e.id).tries,
      best = t.length ? Math.max(...t.map(x => x.score)) : null;
    return `<a class="card mod" href="#/examen/${e.id}"><div class="mod-top"><span class="mod-ico">${e.icon}</span><span class="chip">${e.tag}</span></div><h2 class="h3">${e.title}</h2><p class="muted small">${e.desc}</p>
      <small class="${best >= 10 ? 'okc' : 'muted'}">${best == null ? 'Pas encore tenté' : `Meilleure note : ${best}/20 · ${t.length} tentative${t.length > 1 ? 's' : ''}`}</small></a>`;
  }).join('')}</div>
  <div class="card tip"><b>💡 Comment t’en servir</b><p>Découvre le format en mode entraînement, puis refais un examen en conditions réelles : chrono lancé, sans aide. Après la remise, compare ton code à la correction question par question et classe chaque erreur (connaissance, méthode, inattention, temps…).</p></div>`;
}
function examStart(e) {
  const st = exState(e.id),
    last = st.tries.at(-1);
  return `<a class="back" href="#/examen">← Examens blancs</a>
  <div class="card exam-cover"><p class="eyebrow muted">DEV1 – Développement 1 · Examen blanc pratique</p><h1>${e.icon} ${e.title}</h1><p class="muted">${e.desc}</p>
    <div class="tbl">${e.parts.map((p, i) => `<div class="tr"><div><b>Partie ${i + 1}</b></div><div>${p.title}</div><div class="small">${p.qs.map(q => `Q${q.n} · ${q.pts} pts`).join(' · ')}</div></div>`).join('')}</div>
    <h2 class="u-mt22 h3">Choisis ton mode</h2>
    <div class="grid two">
      <button class="card mode-card" onclick="exBegin('${e.id}','reel')"><span class="mod-ico">⏱️</span><b>Conditions réelles</b><small class="muted">Chrono, aucune aide, aucun test avant la remise.</small></button>
      <button class="card mode-card" onclick="exBegin('${e.id}','train')"><span class="mod-ico">🧪</span><b>Entraînement</b><small class="muted">Teste chaque question et consulte la correction quand tu veux.</small></button>
    </div>
    <label class="set">Durée en conditions réelles <select id="exDur">${[60, 90, 120, 150, 180].map(m => opt(String(m), `${Math.floor(m / 60)} h${m % 60 ? ' ' + (m % 60) : ''}`, String(S.exDur || 120))).join('')}</select></label>
    <p class="muted small">La durée de ton examen réel est à vérifier auprès de ton enseignant.</p>
    ${st.code.trim() ? `<p class="small">Ton brouillon précédent sera repris. <button class="btn ghost sm" onclick="exReset('${e.id}')">Repartir d’une page blanche</button></p>` : ''}
    ${last ? `<p class="small muted">Dernière tentative : ${last.score}/20 (${last.mode === 'train' ? 'entraînement' : 'conditions réelles'}), le ${last.date}.</p>` : ''}
  </div>`;
}
function exBegin(id, mode) {
  S.exDur = +$('#exDur').value;
  save();
  EX = { id, mode, start: Date.now(), limit: S.exDur * 60, done: false, tab: 'sujet', file: 'g' };
  render();
  showTitle($('#view h1'));
}
function exReset(id) {
  if (confirm('Effacer ton brouillon pour cet examen ?')) {
    Object.assign(exState(id), { code: '', main: '' });
    save();
    render();
    showTitle($('#view h1'));
  }
}
function exQuit() {
  return (
    EX?.mode !== 'reel' ||
    confirm('Quitter l’examen ? Ton code est enregistré, mais le chrono continue.')
  );
}
function examWork(e) {
  const train = EX.mode === 'train';
  ED = 'exam';
  return `<div class="exam-bar"><a class="back" href="#/examen" onclick="return exQuit()" aria-label="Retour">←</a><h1 class="exam-title">${e.icon} ${e.title}</h1>
      <span class="chip sub ${train ? 'qcm' : 'qrm'}">${train ? 'Entraînement' : 'Conditions réelles'}</span>${train ? '' : '<span class="chip timer" id="exT"></span>'}
      <div class="seg exam-tabs" role="group" aria-label="Affichage"><button data-t="sujet" onclick="exTab('sujet')">Énoncé</button><button data-t="code" onclick="exTab('code')">Code</button></div>
      <button class="btn sm" onclick="exSubmit()">Remettre</button></div>
  <div class="exam-grid" data-tab="${EX.tab}">
    <section class="exam-sujet">
      <div class="card"><b>Consignes</b><p>Écris toutes tes fonctions dans <code>g12345.py</code> (onglet Code). Utilise <code>main.py</code> pour les appeler et les essayer : n’appelle pas tes fonctions au niveau principal de <code>g12345.py</code>. À l’examen réel, la remise se fait avec Git : <code>git status</code>, <code>git add .</code>, <code>git commit -m "remise examen"</code> puis <code>git push</code>.</p></div>
      ${e.parts
        .map(
          (
            p,
            i,
          ) => `<h2 class="part"><span class="pn">${i + 1}</span>${p.title}</h2>${blocks(p.intro)}
        ${p.qs
          .map(
            q => `<div class="card exq" id="q${q.n}"><div class="exq-h"><span class="qn">${q.n}</span><h3>${q.title}</h3><span class="muted small">(${q.pts} points)</span></div>${blocks(q.body)}
          ${train ? `<div class="row"><button class="btn ghost sm" onclick="exTest(${q.n},this)">✔ Tester cette question</button><details class="sol"><summary>Voir la correction</summary>${code(q.sol, { noRun: true })}</details></div><div id="res${q.n}" role="status"></div>` : ''}</div>`,
          )
          .join('')}`,
        )
        .join('')}
    </section>
    <section class="exam-code">
      <div class="editor"><div class="code-h"><div class="seg files" role="group" aria-label="Fichier"><button data-f="g" onclick="exFile('g')">g12345.py</button><button data-f="m" onclick="exFile('m')">main.py</button></div></div>
        <textarea id="ed" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" oninput="exSave(this.value)" onkeydown="edKeys(event)" aria-label="Éditeur de code"></textarea></div>
      <div class="row"><button class="btn" onclick="exRun()">▶ Exécuter main.py</button>${KBD_HELP}</div>
      <div class="out console" id="console" role="status">La sortie de main.py s’affichera ici. Les saisies (input) s’ouvrent dans une fenêtre.</div>
    </section>
  </div>`;
}
function exTab(t) {
  EX.tab = t;
  $('.exam-grid').dataset.tab = t;
  document
    .querySelectorAll('.exam-tabs button')
    .forEach(b => b.setAttribute('aria-pressed', b.dataset.t === t));
}
function exFile(f) {
  const st = exState(EX.id);
  EX.file = f;
  $('#ed').value = f === 'g' ? st.code || EX_START : st.main || exMain(EX.id);
  document
    .querySelectorAll('.files button')
    .forEach(b => b.setAttribute('aria-pressed', b.dataset.f === f));
}
let exT;
function exSave(v) {
  const st = exState(EX.id);
  if (EX.file === 'g') st.code = v;
  else st.main = v;
  clearTimeout(exT);
  exT = setTimeout(save, 400);
}
const exCode = id => exState(id).code || EX_START;
async function exRun() {
  const con = $('#console'),
    st = exState(EX.id);
  const r = await execTo(
    con,
    exCode(EX.id) + '\n\n# ---- main.py ----\n' + (st.main || exMain(EX.id)),
  );
  if (r) showRes(con, r);
}
async function exGrade(id, q) {
  const r = await runPy(
    EXAM_PRELUDE +
      exCode(id) +
      '\n' +
      EXAM_HARNESS +
      '\n' +
      q.test +
      '\nprint("@@RES@@" + _j.dumps(_res))',
  );
  const line = r.out.split('\n').find(l => l.startsWith('@@RES@@'));
  if (!line)
    return {
      pts: 0,
      checks: [
        [
          false,
          'Ton fichier g12345.py ne s’exécute pas jusqu’au bout : ' +
            (r.err || 'erreur inconnue').replace(/^Ligne \d+ → /, ''),
        ],
      ],
    };
  const checks = JSON.parse(line.slice(7)),
    n = checks.filter(c => c[0]).length;
  return { pts: Math.round(((q.pts * n) / checks.length) * 2) / 2, checks };
}
const resHtml = (
  q,
  g,
) => `<div class="exq-res"><span class="exq-score ${g.pts === q.pts ? 'full' : g.pts ? 'part' : 'zero'}">${g.pts} / ${q.pts}</span>
  <ul class="checks">${g.checks.map(([o, m]) => `<li class="${o ? 'okc' : 'bad-t'}">${o ? '✓' : '✗'} ${esc(m)}</li>`).join('')}</ul></div>`;
async function exTest(n, btn) {
  const q = exQs(exOf(EX.id)).find(x => x.n === n),
    box = $('#res' + n);
  box.innerHTML = `<p class="muted small">⏳ ${pyReady ? 'Correction…' : 'Chargement de Python (≈ 10 s la première fois)…'}</p>`;
  try {
    const g = await exGrade(EX.id, q);
    box.innerHTML = resHtml(q, g);
    if (g.pts === q.pts) celebrate(btn, 30);
  } catch (err) {
    box.innerHTML = `<p class="bad-t">⚠️ ${esc(err.message)}</p>`;
  }
}
async function exSubmit(auto) {
  if (!EX || EX.done) return;
  if (!auto && !confirm('Remettre ta copie ? Elle va être corrigée.')) return;
  const e = exOf(EX.id),
    secs = Math.round((Date.now() - EX.start) / 1000),
    mode = EX.mode;
  EX.done = true;
  $('#view').innerHTML =
    '<div class="card center"><div class="big">⏳</div><h2>Correction en cours…</h2><p class="muted">Ton code est exécuté et testé, question par question.</p></div>';
  showTitle($('#view h2'));
  const res = [];
  try {
    for (const q of exQs(e)) res.push(await exGrade(e.id, q));
  } catch (err) {
    $('#view').innerHTML =
      `<div class="card center"><h2>Correction impossible</h2><p class="bad-t">${esc(err.message)}</p><p class="muted">Ton code est enregistré : réessaie avec une connexion internet.</p></div>`;
    EX.done = false;
    return;
  }
  const score = Math.round(res.reduce((a, r) => a + r.pts, 0) * 2) / 2;
  exState(e.id).tries.push({ date: today(), score, secs, mode });
  EX = null;
  ED = null;
  save();
  addXP(Math.round(score * 2), 'examen blanc');
  CODES.length = 0;
  const msg =
    score >= 16
      ? 'Très solide : tu maîtrises ce type d’épreuve.'
      : score >= 10
        ? 'Réussi, mais des points restent à aller chercher.'
        : 'Pas encore suffisant : reprends les questions ratées une par une.';
  $('#view').innerHTML = `<a class="back" href="#/examen">← Examens blancs</a>
    <div class="card center"><h1 class="eyebrow muted">${e.title} · ${mode === 'train' ? 'Entraînement' : 'Conditions réelles'}</h1><div class="score" style="--p:${score * 5}">${score}<small>/20</small></div><h2>${msg}</h2><p class="muted">Durée : ${Math.floor(secs / 60)} min ${secs % 60} s</p></div>
    ${exQs(e)
      .map(
        (q, i) =>
          `<div class="card exq"><div class="exq-h"><span class="qn">${q.n}</span><h3>${q.title}</h3></div>${resHtml(q, res[i])}<details class="sol"><summary>Voir la correction</summary>${code(q.sol, { noRun: true })}</details></div>`,
      )
      .join('')}
    <div class="card tip"><b>Analyse tes erreurs</b><p>Pour chaque point perdu : est-ce une erreur de connaissance, de compréhension, de méthode, d’inattention, de temps ou de lecture de consigne ? Refais ensuite la question en mode entraînement, sans regarder la correction.</p></div>
    <div class="row center"><a class="btn" href="#/examen/${e.id}">Recommencer</a><a class="btn ghost" href="#/examen">Autres examens</a></div>`;
  showTitle($('#view h1'));
  window.scrollTo(0, 0);
  if (score >= 14) celebrate(null, 160);
  checkBadges();
}

// ---------- réglages ----------
const ACCENTS = [
  ['#0a84ff', 'Bleu'],
  ['#5e5ce6', 'Indigo'],
  ['#bf5af2', 'Violet'],
  ['#ff375f', 'Rose'],
  ['#ff453a', 'Rouge'],
  ['#ff9f0a', 'Orange'],
  ['#30d158', 'Vert'],
  ['#40c8e0', 'Turquoise'],
  ['#3776ab', 'Python'],
];
function reglages() {
  const u = S.ui;
  const seg = (k, opts, cur, nom) =>
    `<div class="seg" role="group" aria-label="${nom}">${opts.map(([v, l]) => `<button aria-pressed="${String(cur) === String(v)}" onclick="setUI('${k}','${v}',this)">${l}</button>`).join('')}</div>`;
  return `<h1>Réglages</h1>
  <h2 class="grp-t">Apparence</h2>
  <div class="grp">
    <div class="grp-r col"><b>Couleur</b><div class="swatches" role="group" aria-label="Couleur">${ACCENTS.map(([c, n]) => `<button class="sw" aria-pressed="${u.accent === c}" style="--c:${c}" onclick="setUI('accent','${c}',this)" aria-label="${n}" title="${n}"></button>`).join('')}
      <label class="sw custom" title="Couleur personnalisée"><input type="color" value="${u.accent}" oninput="setUI('accent',this.value,this)" aria-label="Couleur personnalisée"></label></div></div>
    <div class="grp-r"><b>Thème</b>${seg(
      'theme',
      [
        ['', 'Auto'],
        ['light', 'Clair'],
        ['dark', 'Sombre'],
      ],
      S.theme || '',
      'Thème',
    )}</div>
    <div class="grp-r"><b>Fond d’écran</b>${seg(
      'wall',
      [
        ['aurora', 'Aurore'],
        ['mesh', 'Dégradé'],
        ['plain', 'Uni'],
      ],
      u.wall,
      'Fond d’écran',
    )}</div>
    <div class="grp-r"><b>Taille du texte</b>${seg(
      'size',
      [
        [15, 'A−'],
        [16, 'A'],
        [17.5, 'A+'],
        [19, 'A++'],
      ],
      u.size,
      'Taille du texte',
    )}</div>
    <label class="grp-r"><b>Effet verre</b><input type="checkbox" class="switch" role="switch" ${u.solid ? '' : 'checked'} onchange="setUI('solid',!this.checked)"></label>
    <label class="grp-r"><b>Animations</b><input type="checkbox" class="switch" role="switch" ${calm() ? '' : 'checked'} onchange="setUI('motion',this.checked?'on':'off')"></label>
  </div>
  <h2 class="grp-t">Objectifs</h2>
  <div class="grp">
    <div class="grp-r"><b>Objectif quotidien</b>${seg(
      'goal',
      [
        [20, '20 XP'],
        [40, '40'],
        [60, '60'],
        [100, '100'],
      ],
      u.goal,
      'Objectif quotidien',
    )}</div>
    <label class="grp-r"><b>Date de l’examen</b><input type="date" value="${S.examDate || ''}" onchange="S.examDate=this.value;save()"></label>
  </div>
  <h2 class="grp-t">Progression</h2>
  <div class="grp">
    <button class="grp-r link" onclick="exportData()"><b>Exporter ma progression</b><span>⬇️</span></button>
    <button class="grp-r link" onclick="$('#imp').click()"><b>Importer une progression</b><span>⬆️</span></button>
    <button class="grp-r link danger" onclick="resetData()"><b>Tout réinitialiser</b><span>🗑️</span></button>
    <input id="imp" type="file" accept="application/json,.json" hidden onchange="importData(this.files[0])">
  </div>
  <p class="muted small center">Ta progression reste dans ce navigateur, sur cet appareil. Exporte-la pour la transférer sur un autre appareil.</p>`;
}
function exportData() {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' }),
  );
  a.download = `mathacademie-progression-${today()}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
async function importData(file) {
  if (!file) return;
  try {
    const d = JSON.parse(await file.text());
    if (typeof d !== 'object' || typeof d.xp !== 'number') throw new Error();
    if (!confirm('Remplacer ta progression actuelle par celle de ce fichier ?')) return;
    S = { ...structuredClone(DEF), ...d };
    S.ui = { ...DEF.ui, ...d.ui };
    save();
    location.reload();
  } catch {
    toast('⚠️ Fichier de progression invalide');
  }
}
function resetData() {
  if (
    !confirm(
      'Effacer toute ta progression sur cet appareil ? C’est irréversible (pense à l’exporter avant).',
    )
  )
    return;
  try {
    localStorage.removeItem('mathacad-mat1');
  } catch {}
  location.hash = '';
  location.reload();
}

// ---------- prof IA (nécessite server.py + clé API) ----------
const RECAP =
  'Fais-moi le récapitulatif de fin de séance (notions vues, maîtrisées, fragiles, erreurs récurrentes, prochaines révisions) pour que je puisse le coller la prochaine fois.';
const SUGG = [
  'Bonjour ! Je veux apprendre Python.',
  'Explique-moi la différence entre print et return.',
  'Donne-moi un exercice sur les boucles.',
  'Teste mon niveau en Python.',
];
const mdChat = t => (window.marked ? marked.parse(t) : esc(t).replace(/\n/g, '<br>'));
let chatBusy = false;
function prof() {
  return `<div class="chat-head"><div><h1>🤖 Prof IA</h1><p class="u-m0 muted small">Un prof particulier exigeant et patient : il te fait raisonner au lieu de tout te donner.</p></div>
    <div class="row"><button class="btn ghost sm" onclick="chatAsk(RECAP)">📝 Récap de séance</button><button class="btn ghost sm" onclick="chatReset()">Nouvelle séance</button></div></div>
  <div id="chat" class="chat" aria-live="polite"></div>
  <form class="chat-form" onsubmit="event.preventDefault();const t=this.q.value;this.q.value='';chatGrow(this.q);chatAsk(t)">
    <textarea name="q" id="cq" rows="1" aria-label="Message au prof" placeholder="Écris au prof…" oninput="chatGrow(this)" onkeydown="if(event.key==='Enter'&&!event.shiftKey){event.preventDefault();this.form.requestSubmit()}"></textarea>
    <button class="btn" id="csend">Envoyer</button></form><p class="muted center small kbd-hint"><kbd>Entrée</kbd> envoyer · <kbd>Maj</kbd> + <kbd>Entrée</kbd> aller à la ligne</p>`;
}
prof.after = () => chatRender();
function chatGrow(t) {
  t.style.height = 'auto';
  t.style.height = t.scrollHeight + 'px';
}
function chatRender() {
  const c = $('#chat');
  if (!c) return;
  c.innerHTML = S.chat.length
    ? S.chat
        .map(
          m =>
            `<div class="msg ${m.role}">${m.role === 'user' ? esc(m.content) : mdChat(m.content)}</div>`,
        )
        .join('')
    : `<div class="chat-empty"><div class="big">🤖</div><p>Le prof commence par quelques questions pour connaître ton niveau. Tu peux aussi coller le récapitulatif de ta séance précédente.</p>
      <div class="sugg">${SUGG.map(s => `<button class="chip" onclick="chatFill(this.textContent)">${s}</button>`).join('')}<button class="chip" onclick="chatFill(progressText())">📊 Partager ma progression</button></div></div>`;
  c.scrollTop = c.scrollHeight;
}
function chatFill(t) {
  const q = $('#cq');
  q.value = t;
  chatGrow(q);
  q.focus();
}
function chatReset() {
  if (confirm('Effacer la conversation en cours ?')) {
    S.chat = [];
    save();
    chatRender();
  }
}
function progressText() {
  const lines = MODULES.map(
    m => `- ${m.title} : maîtrise ${mastery(m.id)} %${S.read[m.id] ? ' (leçon lue)' : ''}`,
  );
  const errs = [...new Set(S.errs.map(i => modOf(QUIZ[i].m).title))];
  return `Voici ma progression sur le site (calculée à partir des flashcards et des quiz) :\n${lines.join('\n')}\nChapitres avec des erreurs de quiz non corrigées : ${errs.join(', ') || 'aucun'}.\nQuestions « points fragiles » réussies : ${fragOk()}/${fragIds().length}.\nExercices du labo réussis : ${Object.keys(S.ex).length}/${EXOS.length}.`;
}
async function chatAsk(text) {
  if (!text.trim() || chatBusy) return;
  S.chat.push({ role: 'user', content: text });
  save();
  chatRender();
  const c = $('#chat'),
    d = document.createElement('div');
  d.className = 'msg assistant';
  d.innerHTML = '<span class="typing"><i></i><i></i><i></i></span>';
  c.appendChild(d);
  c.scrollTop = c.scrollHeight;
  chatBusy = true;
  c.ariaBusy = 'true'; // la réponse est lue une fois complète
  $('#csend').disabled = true;
  let out = '';
  try {
    const r = await fetch('/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: S.chat }),
    });
    if (!r.ok || !r.body) throw r.status;
    const rd = r.body.getReader(),
      dec = new TextDecoder();
    for (;;) {
      const { done, value } = await rd.read();
      if (done) break;
      out += dec.decode(value, { stream: true });
      d.innerHTML = mdChat(out);
      c.scrollTop = c.scrollHeight;
    }
  } catch (err) {
    out =
      err === 429
        ? '⚠️ **Trop de messages à la suite.** Attends une minute, puis renvoie ta question.'
        : '⚠️ **Le prof IA n’est pas joignable.** Lance le serveur avec `python server.py` (clé `ANTHROPIC_API_KEY` définie), puis ouvre http://localhost:8300. Le reste du site fonctionne sans lui.';
    d.innerHTML = mdChat(out);
  }
  if (out && !out.startsWith('⚠️')) S.chat.push({ role: 'assistant', content: out });
  else {
    // la question n'est pas perdue : elle revient dans le champ
    S.chat.pop();
    if ($('#cq') && !$('#cq').value) chatFill(text);
  }
  save();
  chatBusy = false;
  c.ariaBusy = 'false';
  if ($('#csend')) $('#csend').disabled = false;
}

// ---------- clavier global + démarrage ----------
document.addEventListener('keydown', e => {
  if (e.target.matches('textarea, input, select') || e.ctrlKey || e.metaKey || e.altKey) return;
  if ($('#flip')) {
    // Espace et Entrée gardent leur rôle sur un bouton, un lien ou un volet
    const libre = !e.target.closest('button, a, summary');
    if (libre && (e.code === 'Space' || (e.key === 'Enter' && e.target.id === 'flip'))) {
      e.preventDefault();
      fcFlip();
    } else if (!$('#grade').hidden && '123'.includes(e.key)) fcGrade(+e.key - 1);
  }
});
document.addEventListener('click', e => {
  if (!$('#sheet').hidden && !e.target.closest('#sheet, .more')) toggleMore(false);
  if (!$('#cal').hidden && !e.target.closest('#cal, #tStreak')) $('#cal').hidden = true;
  if (!$('#xpPop').hidden && !e.target.closest('#xpPop, #tLvlBox')) $('#xpPop').hidden = true;
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    $('#cal').hidden = true;
    $('#xpPop').hidden = true;
    if (!$('#sheet').hidden) {
      toggleMore(false);
      $('.more').focus();
    }
  }
});

// ---------- calendrier des flammes (jours où l'on a travaillé) ----------
let CAL = null; // premier jour du mois affiché
function bestStreak() {
  const ds = [...new Set(S.days)].sort();
  let best = 0,
    cur = 0,
    prev = null;
  for (const d of ds) {
    const t = new Date(d + 'T12:00');
    cur = prev && Math.round((t - prev) / 864e5) === 1 ? cur + 1 : 1;
    best = Math.max(best, cur);
    prev = t;
  }
  return best;
}
function toggleCal() {
  const c = $('#cal');
  $('#xpPop').hidden = true;
  if (!c.hidden) {
    c.hidden = true;
    return;
  }
  const n = new Date();
  CAL = new Date(n.getFullYear(), n.getMonth(), 1);
  drawCal();
  c.hidden = false;
}
function calMove(k) {
  CAL.setMonth(CAL.getMonth() + k);
  drawCal();
}
function drawCal() {
  const y = CAL.getFullYear(),
    m = CAL.getMonth(),
    first = (new Date(y, m, 1).getDay() + 6) % 7,
    nb = new Date(y, m + 1, 0).getDate();
  const worked = new Set(S.days),
    t = today();
  const monthDays = [...Array(nb)].map((_, i) => dstr(new Date(y, m, i + 1)));
  const inMonth = monthDays.filter(d => worked.has(d)).length;
  const cells = [
    ...Array(first).fill('<span></span>'),
    ...monthDays.map(
      (d, i) =>
        `<span class="cd${worked.has(d) ? ' w' : ''}${d === t ? ' today' : ''}${d > t ? ' fut' : ''}" title="${worked.has(d) ? 'Tu as travaillé ce jour-là' : ''}">${worked.has(d) ? '<i>🔥</i>' : ''}<b>${i + 1}</b></span>`,
    ),
  ];
  const now = new Date(),
    isNow = y === now.getFullYear() && m === now.getMonth();
  $('#cal').innerHTML =
    `<div class="cal-h"><button class="icon-btn sm" onclick="calMove(-1)" aria-label="Mois précédent">‹</button>
      <b>${CAL.toLocaleDateString('fr-BE', { month: 'long', year: 'numeric' })}</b>
      <button class="icon-btn sm" onclick="calMove(1)" aria-label="Mois suivant" ${isNow ? 'disabled' : ''}>›</button></div>
    <div class="cal-g">${['L', 'M', 'M', 'J', 'V', 'S', 'D'].map(d => `<span class="dn">${d}</span>`).join('')}${cells.join('')}</div>
    <div class="cal-s"><div><b>${streak()}</b><small>série actuelle</small></div><div><b>${bestStreak()}</b><small>meilleure série</small></div><div><b>${inMonth}</b><small>jour${inMonth > 1 ? 's' : ''} ce mois</small></div></div>
    <p class="u-m8-0 muted small center">Une flamme s’allume chaque jour où tu gagnes de l’XP.</p>`;
}
const dock = $('.dock');
if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
  dock.addEventListener('mousemove', e =>
    dock.querySelectorAll('.di').forEach(it => {
      const r = it.getBoundingClientRect(),
        d = Math.abs(e.clientX - (r.left + r.width / 2));
      it.style.setProperty('--s', (1 + 0.6 * Math.max(0, 1 - d / 120)).toFixed(3));
    }),
  );
  dock.addEventListener('mouseleave', () =>
    dock.querySelectorAll('.di').forEach(it => it.style.removeProperty('--s')),
  );
}
dock.addEventListener('click', e => {
  const it = e.target.closest('.di');
  if (it) {
    it.classList.remove('launch');
    void it.offsetWidth;
    it.classList.add('launch');
  }
});
fetch('/api/status')
  .then(r => (r.ok ? r.json() : {}))
  .catch(() => ({}))
  .then(j => {
    if (!j.prof) document.querySelectorAll('.prof-link').forEach(a => a.remove());
  });
applyUI();
updateChrome();
drawTimer();
addEventListener('hashchange', () => {
  render();
  // le lecteur d'écran annonce la nouvelle page, sauf si elle a déjà placé le focus (champ de réponse)
  if (!$('#view').contains(document.activeElement)) showTitle($('#view h1'));
});
render();
