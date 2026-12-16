'use strict';
/* MathAcadémie (copie adaptée d'ExpAcadémie) — application (vanilla JS, aucune compilation). Contenu dans data.js. */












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

















// ---------- détail de l'XP (clic sur le niveau) ----------
const XP_WAYS = [
  ['🎓', 'Valider une leçon (toute sa pratique juste)', '+15'],
  ['🧠', 'Faire un blurting de leçon (1×/jour par leçon)', '+5'],
  ['🃏', 'Réviser une flashcard', '+2'],
  ['✅', 'Bonne réponse à un quiz ou un calcul', '+5'],
  ['🧪', 'Réussir un exercice du labo', '+15'],
  ['📝', 'Examen blanc (théorie ou pratique)', 'jusqu’à +40'],
];











matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyUI());






// ---------- coloration syntaxique Python ----------
const HL =
  /(#.*)|("(?:\\.|[^"\\])*"|'[^']*')|(\|\||&&|&>|2>|>>|>|<|\||;)|((?<=\s)--?[A-Za-z][\w=,|.-]*)|(\$\{?\w+\}?)/g;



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

cours.after = () => {
  vizInit();
  if (PRAT) {
    PRAT = 0;
    document.getElementById('pratique')?.scrollIntoView();
  }
};




cartes.after = () => fcShow();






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




const T = { mode: 'work', left: dur('work'), end: 0, run: false, cyc: 0 };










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

 









examen.after = () => {
  if (EX && $('.exam-grid')) {
    exTab(EX.tab);
    exFile(EX.file);
  }
};



















function exportData() {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' }),
  );
  a.download = `mathacademie-progression-${today()}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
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






prof.after = () => chatRender();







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
