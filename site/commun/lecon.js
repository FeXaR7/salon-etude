// Commun aux académies : schémas interactifs (VIZ) et leçons en deux parties (théorie + pratique).
// Chargé avant l'app : md, esc, code, S, MODULES, QUIZ, EXOS, LESSON_EXTRA… ne sont utilisés qu'à l'exécution.

// ---------- schémas interactifs ----------
const VIZ = {}; // id → { title, html(), init(el), hint }
function vizBlock(id) {
  const v = VIZ[id];
  if (!v) return '';
  return `<figure class="viz" data-viz="${id}"><figcaption>🎨 ${v.title}</figcaption><div class="viz-b">${v.html ? v.html() : ''}</div>${v.hint ? `<p class="viz-hint">${v.hint}</p>` : ''}</figure>`;
}
function vizInit(root = document) {
  root.querySelectorAll('[data-viz]').forEach(el => {
    const v = VIZ[el.dataset.viz];
    if (v?.init) v.init(el.querySelector('.viz-b'));
  });
}
// déroulé pas à pas : frames = états, draw(frame, i) → HTML
function stepper(el, frames, draw) {
  let i = 0;
  el.innerHTML = `<div class="vz-stage" aria-live="polite"></div><div class="vz-ctrl"><button class="btn ghost sm" data-a="prev" aria-label="Étape précédente">◀</button><span class="vz-count"></span><button class="btn sm" data-a="next">Étape suivante ▶</button><button class="btn ghost sm" data-a="reset" aria-label="Recommencer">↺</button></div>`;
  const stage = el.querySelector('.vz-stage'),
    count = el.querySelector('.vz-count');
  const show = () => {
    stage.innerHTML = draw(frames[i], i);
    count.textContent = `${i + 1} / ${frames.length}`;
    el.querySelector('[data-a=prev]').disabled = !i;
    el.querySelector('[data-a=next]').disabled = i === frames.length - 1;
  };
  el.querySelector('.vz-ctrl').onclick = e => {
    const a = e.target.closest('[data-a]')?.dataset.a;
    if (!a) return;
    if (a === 'prev' && i) i--;
    if (a === 'next' && i < frames.length - 1) i++;
    if (a === 'reset') i = 0;
    show();
  };
  show();
}
const vzCode = (lines, cur) =>
  `<pre class="vz-code">${lines.map((l, k) => `<span class="${k === cur ? 'cur' : ''}">${esc(l) || ' '}</span>`).join('\n')}</pre>`;
const vzNote = t => (t ? `<p class="vz-note">${md(t)}</p>` : '');
// mémoire : objs = [{ l: ['étiquettes'], v: 'valeur', c: 'new|gone', t: 'légende' }]
const vzMem = objs =>
  `<div class="vz-mem">${objs.map(o => `<div class="vz-obj"><div class="vz-labels">${(o.l || []).map(l => `<span class="vz-lab">${esc(l)}</span>`).join('')}</div>${o.l?.length ? '<span class="vz-arrow">↓</span>' : ''}<div class="vz-box ${o.c || ''}">${esc(o.v)}</div>${o.t ? `<small class="vz-legend">${o.t}</small>` : ''}</div>`).join('')}</div>`;
// cases indexées : on(i) → surlignée, dim(i) → estompée
const vzCells = (arr, on = () => false, dim = () => false, idx = i => i) =>
  `<div class="vz-cells">${arr.map((v, i) => `<div class="vz-cell ${on(i) ? 'on' : ''} ${dim(i) ? 'dim' : ''}"><span class="c">${esc(v)}</span><span class="i">${idx(i)}</span></div>`).join('')}</div>`;
// petits boutons d'options : opts = [[valeur, libellé]], onPick(valeur)
function vzSeg(el, opts, cur, onPick) {
  el.innerHTML = opts
    .map(([v, l]) => `<button aria-pressed="${v === cur}" data-sv="${v}">${l}</button>`)
    .join('');
  el.onclick = e => {
    const b = e.target.closest('button');
    if (!b) return;
    el.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
    onPick(b.dataset.sv);
  };
}

// ---------- leçon en deux parties ----------
const lessonQuiz = mid => QUIZ.map((_, i) => i).filter(i => QUIZ[i].m === mid);
const lessonExos = mid => EXOS.filter(e => e.m === mid);
function lessonProgress(mid) {
  const q = lessonQuiz(mid),
    qok = q.filter(i => S.quiz[i]?.last).length,
    ex = lessonExos(mid),
    exok = ex.filter(e => S.ex[e.id]).length;
  return { q, qok, ex, exok, done: qok + exok, total: q.length + ex.length };
}
function lessonCheck(mid) {
  const p = lessonProgress(mid);
  if (!p.total || p.done < p.total || S.read[mid]) return false;
  S.read[mid] = today();
  save();
  setTimeout(() => {
    addXP(15, 'leçon validée');
    toast(`🎓 Leçon validée : ${modOf(mid).title}`);
    celebrate(null, 110);
    lessonBackup(modOf(mid));
  }, 700);
  return true;
}
function lessonGo(id) {
  const h = document.getElementById(id);
  h.tabIndex = -1;
  h.focus({ preventScroll: true });
  h.scrollIntoView({ behavior: 'smooth' });
}
function lessonHTML(m) {
  const X = (typeof LESSON_EXTRA !== 'undefined' && LESSON_EXTRA[m.id]) || {},
    viz = X.viz || [];
  const after = k =>
    viz
      .filter(([at]) => at === k)
      .map(([, id]) => vizBlock(id))
      .join('');
  const i = MODULES.indexOf(m),
    prev = MODULES[i - 1],
    next = MODULES[i + 1],
    p = lessonProgress(m.id);
  const item = (ok, label, href, btn) =>
    `<div class="pr-item ${ok ? 'ok' : ''}"><span class="pr-dot">${ok ? '✓' : ''}</span><span class="pr-t">${label}</span><a class="btn ${ok ? 'ghost' : ''} sm" href="${href}">${btn}</a></div>`;
  return `<a class="back" href="#/cours">← Tous les chapitres</a>
  <div class="u-m0 row"><span class="chip">${m.ch}</span><span class="chip">${m.td}</span>${m.level === 'Piégeux' ? '<span class="chip qrm">⚠️ Chapitre piégeux</span>' : ''}${S.read[m.id] ? '<span class="chip okc">✓ Leçon validée</span>' : ''}</div>
  <h1>${m.icon} ${m.title}</h1>
  <nav class="lesson-tabs"><a href="#theorie" onclick="event.preventDefault();lessonGo('theorie')">📖 1 · Théorie</a><a href="#pratique" onclick="event.preventDefault();lessonGo('pratique')">🧪 2 · Pratique <b>${p.done}/${p.total}</b></a></nav>
  <h2 class="part" id="theorie"><span class="pn">1</span>Théorie</h2>
  ${X.situation ? `<div class="card situation"><b>🌍 Dans la vraie vie</b><p>${md(X.situation)}</p></div>` : ''}
  <div class="card activate"><b>🧠 Avant de lire</b><p>${md(m.intro)}</p>
    <textarea aria-label="Ce que tu sais déjà" placeholder="Écris ce que tu sais déjà, même approximatif…"></textarea>
    <small class="muted">Rappeler ce que tu sais déjà aide les nouvelles notions à s’y accrocher.</small></div>
  ${after(-1)}
  ${m.sections.map((s, k) => `<section class="lesson"><h2>${s.h}</h2>${s.p ? `<p>${md(s.p)}</p>` : ''}${s.code ? code(s.code, { out: s.out, predict: s.predict, noRun: s.noRun }) : ''}</section>${after(k)}`).join('')}
  ${X.essentiel ? `<div class="card essentiel"><h2>📌 L’essentiel</h2><ul>${X.essentiel.map(e => `<li>${md(e)}</li>`).join('')}</ul></div>` : ''}
  <div class="card pieges"><h2>⚠️ Pièges fréquents</h2><ul>${m.pieges.map(x => `<li>${md(x)}</li>`).join('')}</ul></div>
  ${m.exam ? `<div class="card exam-card"><h2>🎓 ${typeof LESSON_EXAM_TITLE !== 'undefined' ? LESSON_EXAM_TITLE : 'À savoir faire'}</h2><p>${md(m.exam)}</p></div>` : ''}
  <div class="card recall"><h2>🔁 Rappel actif</h2><p>Sans remonter la page, réponds :</p><p class="q">${md(m.recall.q)}</p>
    <textarea aria-label="Ta réponse au rappel actif" placeholder="Ta réponse…"></textarea>
    <button class="u-mt10 btn ghost" onclick="const r=this.nextElementSibling;r.hidden=false;this.remove();showTitle(r)">Comparer avec la réponse</button>
    <div hidden><div class="answer">${md(m.recall.a)}</div><p class="muted small">Compare honnêtement : qu’est-ce qui était correct, incomplet, faux ou manquant ?</p></div></div>
  ${blurtCard(m)}
  <h2 class="part" id="pratique"><span class="pn">2</span>Pratique</h2>
  <div class="card practice">
    <p>${S.read[m.id] ? '<b class="okc">✓ Leçon validée.</b> Tu peux refaire la pratique quand tu veux pour t’entretenir.' : `Pour <b>valider la leçon (+15 XP)</b>, réussis <b>toute</b> la pratique : chaque question juste et chaque exercice réussi.`}</p>
    <span class="bar"><span style="width:${p.total ? (p.done / p.total) * 100 : 0}%"></span></span><p class="muted small">${p.done} / ${p.total} réussis</p>
    ${p.q.length ? item(p.qok === p.q.length, `✅ Questions de la leçon <small class="muted">(${p.qok}/${p.q.length} justes)</small>`, `#/quiz/lecon-${m.id}`, p.qok === p.q.length ? 'Refaire' : p.qok ? 'Continuer' : 'Commencer') : ''}
    ${p.ex.map(e => item(S.ex[e.id], `🧪 ${e.title}${e.ref ? ` <small class="muted">${e.ref}</small>` : ''}`, `#/labo/${e.id}`, S.ex[e.id] ? 'Revoir' : 'Ouvrir')).join('')}
    <div class="row"><a class="btn ghost sm" href="#/cartes/${m.id}">🃏 Flashcards de la leçon</a></div>
  </div>
  ${masteryCard(m.id)}
  <div class="pager">${prev ? `<a href="#/cours/${prev.id}">← ${prev.title}</a>` : '<span></span>'}${next ? `<a href="#/cours/${next.id}">${next.title} →</a>` : ''}</div>`;
}

// ---------- sauvegarde automatique en fin de leçon ----------
function lessonBackup(m) {
  const app = typeof LESSON_APP !== 'undefined' ? LESSON_APP : document.title;
  const name =
    `${app} - ${m.title}`
      .replace(/[\\/:*?"<>|]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim() + '.json';
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' }),
  );
  const dl = () => {
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.append(a);
    a.click();
    a.remove();
  };
  dl();
  document.querySelector('.bk-bar')?.remove();
  const b = document.createElement('div');
  b.className = 'bk-bar';
  b.innerHTML = `<span>💾 Sauvegarde <b>${esc(name)}</b> téléchargée.</span><button class="btn ghost sm">Retélécharger</button><button class="bk-x" aria-label="Fermer">✕</button>`;
  b.querySelector('.btn').onclick = dl;
  const close = () => b.remove();
  b.querySelector('.bk-x').onclick = close;
  setTimeout(close, 12000);
  document.body.append(b);
}

// ---------- blurting : tout écrire de mémoire, puis comparer ----------
const blurtPoints = m => {
  const X = (typeof LESSON_EXTRA !== 'undefined' && LESSON_EXTRA[m.id]) || {};
  return X.essentiel || m.sections.map(s => s.h);
};
const blurtNorm = t =>
  String(t)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9%/*+=<>.-]+/g, ' ');
const BLURT_STOP = new Set(
  'avec dans pour sans plus moins tout toute tous toutes une des les est sont que qui quoi dont elle elles ils leur leurs mais donc puis alors cette ceci cela entre comme quand avant apres jamais toujours chaque autre aussi tres fait faire peut doit etre avoir rien deux ligne lignes'.split(
    ' ',
  ),
);
function blurtMatch(point, text) {
  const words = [
    ...new Set(
      blurtNorm(point.replace(/\*\*|`/g, ' '))
        .split(' ')
        .filter(w => w.length >= 4 && !BLURT_STOP.has(w)),
    ),
  ];
  if (!words.length) return false;
  return (
    words.filter(w => text.includes(w.slice(0, Math.max(4, w.length - 2)))).length / words.length >=
    0.4
  );
}
function blurtCard(m) {
  const b = (S.blurt || {})[m.id],
    n = blurtPoints(m).length;
  return `<div class="card blurt"><h2>🧠 Blurting</h2>
    <p>Sans regarder la leçon, écris <b>tout ce que tu retiens</b> sur une page blanche. Ensuite, compare avec les points clés : ce que tu as oublié, c’est ce qu’il faut revoir.</p>
    ${b ? `<p class="muted small">Dernier blurting (${b.d}) : <b>${b.ok}/${b.n}</b> points retrouvés.</p>` : ''}
    <button class="btn" onclick="blurtStart('${m.id}')">${b ? 'Refaire un blurting' : 'Commencer le blurting'}</button>
    <small class="muted"> ${n} points clés · la leçon est masquée pendant que tu écris</small></div>`;
}
function blurtStart(mid) {
  const m = modOf(mid),
    t0 = Date.now(),
    ov = document.createElement('dialog');
  ov.className = 'blurt-ov';
  ov.setAttribute('aria-label', 'Blurting');
  ov.innerHTML = `<div class="blurt-box"><div class="blurt-h"><b>🧠 Blurting : ${m.icon} ${m.title}</b><span class="blurt-t">0:00</span></div>
    <p class="muted">Écris tout ce dont tu te souviens : définitions, règles, exemples, pièges… en vrac, sans regarder.</p>
    <textarea aria-label="Tout ce dont tu te souviens" placeholder="Vide ta mémoire ici…"></textarea>
    <div class="row"><button class="btn" data-a="end">J’ai fini → comparer</button><button class="btn ghost" data-a="quit">Annuler</button></div></div>`;
  document.body.append(ov);
  ov.showModal();
  document.body.style.overflow = 'hidden';
  const ta = ov.querySelector('textarea');
  ta.focus();
  const tm = setInterval(() => {
    const s = Math.floor((Date.now() - t0) / 1000);
    ov.querySelector('.blurt-t').textContent =
      `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  }, 1000);
  // Échap ferme, sauf si ça effacerait un texte déjà écrit
  ov.oncancel = e => ov.contains(ta) && ta.value.trim() && e.preventDefault();
  const close = () => {
    clearInterval(tm);
    ov.close(); // rend le focus au bouton de départ
    ov.remove();
    document.body.style.overflow = '';
  };
  ov.onclose = close;
  ov.onclick = e => {
    const a = e.target.closest('[data-a]')?.dataset.a;
    if (!a) return;
    if (a === 'quit') close();
    if (a === 'end') {
      if (!ta.value.trim()) {
        ta.focus();
        return;
      }
      clearInterval(tm);
      const txt = blurtNorm(ta.value),
        pts = blurtPoints(m);
      ov.querySelector('.blurt-box').innerHTML =
        `<div class="blurt-h"><b>🧠 Compare avec les points clés</b><span class="blurt-t">${ov.querySelector('.blurt-t').textContent}</span></div>
        <p class="muted">J’ai pré-coché ce que je reconnais dans ton texte. Corrige honnêtement : coche ce que tu avais vraiment, décoche le reste.</p>
        <div class="blurt-cmp"><ul class="blurt-pts">${pts.map(p => `<li><label><input type="checkbox" ${blurtMatch(p, txt) ? 'checked' : ''}><span>${md(p)}</span></label></li>`).join('')}</ul>
        <div><small class="muted">Ce que tu as écrit</small><pre class="blurt-mine">${esc(ta.value)}</pre></div></div>
        <div class="row"><button class="btn" data-a="save">Enregistrer le résultat</button><button class="btn ghost" data-a="quit">Fermer</button></div>`;
      showTitle(ov.querySelector('.blurt-h b'));
    }
    if (a === 'save') {
      const box = [...ov.querySelectorAll('.blurt-pts input')],
        ok = box.filter(x => x.checked).length,
        miss = box.length - ok;
      S.blurt ||= {};
      const first = S.blurt[mid]?.d !== today();
      S.blurt[mid] = { d: today(), ok, n: box.length };
      save();
      if (first) addXP(5, 'blurting leçon');
      toast(
        miss
          ? `🧠 ${ok}/${box.length} : relis les ${miss} point${miss > 1 ? 's' : ''} oublié${miss > 1 ? 's' : ''} !`
          : `🧠 ${ok}/${box.length} : tout y est, bravo !`,
      );
      close();
      render();
    }
  };
}

// ---------- maîtrise d'un chapitre : détail + prochaine étape ----------
// Même calcul que mastery() : 50 % questions justes + 50 % flashcards (boîte 0 → 5).
function masteryDetail(mid) {
  const cs = CARDS.map((_, i) => i).filter(i => CARDS[i].m === mid);
  const qs = lessonQuiz(mid);
  const qok = qs.filter(i => S.quiz[i]?.last).length;
  const boxes = cs.reduce((a, i) => a + (S.cards[i]?.box || 0), 0);
  const top = cs.filter(i => (S.cards[i]?.box || 0) >= 5).length;
  const todo = cs.filter(i => !S.cards[i] || S.cards[i].due <= today()).length;
  const nextDue = cs
    .filter(i => S.cards[i] && S.cards[i].box < 5)
    .map(i => S.cards[i].due)
    .sort()[0];
  const qPct = qs.length ? Math.round((qok / qs.length) * 100) : 0;
  const cPct = cs.length ? Math.round((boxes / (cs.length * 5)) * 100) : 0;
  let next = null;
  if (qok < qs.length)
    next = { t: `Réponds juste aux ${qs.length - qok} question${qs.length - qok > 1 ? 's' : ''} restante${qs.length - qok > 1 ? 's' : ''}`, href: `#/quiz/lecon-${mid}`, btn: 'Questions' };
  else if (todo)
    next = { t: `Révise ${todo} flashcard${todo > 1 ? 's' : ''} aujourd’hui`, href: `#/cartes/${mid}`, btn: 'Flashcards' };
  else if (top < cs.length)
    next = { t: `Reviens réviser les flashcards le ${nextDue.split('-').reverse().slice(0, 2).join('/')}`, wait: true };
  return { qs: qs.length, qok, qPct, cards: cs.length, top, cPct, pct: mastery(mid), next };
}
// Ligne courte pour la liste des chapitres.
function masteryLine(mid) {
  const d = masteryDetail(mid);
  return `<small class="muted">Maîtrise ${d.pct} % · ✅ ${d.qok}/${d.qs} questions · 🃏 ${d.top}/${d.cards} cartes acquises${S.read[mid] ? ' · <span class="okc">✓ leçon validée</span>' : ''}</small>
    <small class="ms-next ${d.next ? '' : 'okc'}">${d.next ? `➜ ${d.next.t}` : '🏆 Chapitre maîtrisé à 100 %'}</small>`;
}
// Carte détaillée en bas de la leçon.
function masteryCard(mid) {
  const d = masteryDetail(mid);
  const row = (ico, label, pct, detail) => `<div class="ms-row"><span class="ms-l">${ico} ${label}</span><span class="bar"><span style="width:${pct}%"></span></span><b>${pct} %</b><small class="muted">${detail}</small></div>`;
  return `<div class="card mastery"><h2>📈 Maîtrise du chapitre : ${d.pct} %</h2>
    <p class="muted">La maîtrise mesure ce que tu as <b>retenu dans la durée</b>, pas seulement ce que tu as fait une fois. Elle compte pour moitié chacune de ces deux parties :</p>
    ${row('✅', 'Questions', d.qPct, `${d.qok}/${d.qs} justes à ta dernière réponse`)}
    ${row('🃏', 'Flashcards', d.cPct, `${d.top}/${d.cards} cartes dans la dernière boîte`)}
    <p class="muted small">Chaque fois que tu sais une flashcard, elle monte d’une boîte et revient plus tard (1, 3, 7 puis 14 jours). Une carte est <b>acquise</b> quand elle atteint la boîte 5 : il faut donc la réussir 5 fois, sur environ 4 semaines. Si tu l’oublies, elle redescend.</p>
    <div class="ms-next-box">${d.next ? `<span>➜ <b>Prochaine étape :</b> ${d.next.t}.</span>${d.next.href ? `<a class="btn sm" href="${d.next.href}">${d.next.btn}</a>` : '<span class="muted small">Rien d’autre à faire pour l’instant 👍</span>'}` : '<span class="okc">🏆 Chapitre maîtrisé à 100 % !</span>'}</div></div>`;
}

// ---------- éditeur de code : Tab et raccourcis clavier ----------
const KBD_HELP = `<details class="kbd-help"><summary>⌨️ Raccourcis clavier</summary><ul>
  <li><kbd>Ctrl</kbd> + <kbd>Entrée</kbd> exécuter</li>
  <li><kbd>Tab</kbd> / <kbd>Maj</kbd> + <kbd>Tab</kbd> indenter / désindenter (aussi sur plusieurs lignes)</li>
  <li><kbd>Ctrl</kbd> + <kbd>/</kbd> commenter / décommenter</li>
  <li><kbd>Ctrl</kbd> + <kbd>D</kbd> dupliquer la ligne</li>
  <li><kbd>Ctrl</kbd> + <kbd>S</kbd> sauvegarder</li>
  <li><kbd>Échap</kbd> sortir de l’éditeur (puis <kbd>Tab</kbd> pour naviguer)</li>
</ul></details>`;
const PAIRS = { '(': ')', '[': ']', '{': '}', '"': '"', "'": "'" };

function codeKeys(e, run, store) {
  const t = e.target,
    v = t.value,
    s = t.selectionStart,
    end = t.selectionEnd,
    ctrl = e.ctrlKey || e.metaKey,
    k = e.key;
  const ls = v.lastIndexOf('\n', s - 1) + 1; // début de la ligne du curseur
  const le = (i => (i < 0 ? v.length : i))(v.indexOf('\n', end)); // fin de la dernière ligne sélectionnée
  // applique une transformation ligne par ligne sur les lignes sélectionnées
  const lines = (fn, keepSel) => {
    const out = v.slice(ls, le).split('\n').map(fn).join('\n');
    t.setRangeText(out, ls, le, keepSel ? 'select' : 'end');
  };
  if (ctrl && k === 'Enter') {
    e.preventDefault();
    return run();
  }
  if (ctrl && k.toLowerCase() === 's') {
    e.preventDefault();
    store(v);
    return toast('💾 Code sauvegardé');
  }
  if (k === 'Escape') return t.blur();
  if (k === 'Tab' && (e.shiftKey || s !== end)) {
    e.preventDefault();
    lines(l => (e.shiftKey ? l.replace(/^ {1,4}/, '') : '    ' + l), true);
  } else if (k === 'Tab') {
    e.preventDefault();
    t.setRangeText('    ', s, end, 'end');
  } else if (ctrl && k === '/') {
    e.preventDefault();
    const all = v.slice(ls, le).split('\n');
    const on = all.every(l => !l.trim() || /^\s*#/.test(l));
    lines(l => (on ? l.replace(/^(\s*)# ?/, '$1') : l.trim() ? l.replace(/^(\s*)/, '$1# ') : l), true);
  } else if (ctrl && k.toLowerCase() === 'd') {
    e.preventDefault();
    t.setRangeText('\n' + v.slice(ls, le), le, le, 'end');
  } else if (k === 'Enter' && !ctrl) {
    // garde l'indentation et l'augmente après « : »
    const line = v.slice(ls, s);
    const ind = line.match(/^ */)[0] + (/:\s*$/.test(line) ? '    ' : '');
    e.preventDefault();
    t.setRangeText('\n' + ind, s, end, 'end');
  } else if (k === 'Backspace' && s === end && s > ls && /^ +$/.test(v.slice(ls, s))) {
    // efface un niveau d'indentation d'un coup
    e.preventDefault();
    const n = (s - ls) % 4 || 4;
    t.setRangeText('', s - n, s, 'end');
  } else if (PAIRS[k] && !ctrl) {
    // ferme automatiquement parenthèses, crochets et guillemets
    if ((k === '"' || k === "'") && v[s] === k && s === end) {
      e.preventDefault();
      t.setSelectionRange(s + 1, s + 1);
      return;
    }
    e.preventDefault();
    t.setRangeText(k + v.slice(s, end) + PAIRS[k], s, end, 'end');
    t.setSelectionRange(s + 1, end + 1);
  } else if (')]}'.includes(k) && k && v[s] === k && s === end && !ctrl) {
    e.preventDefault();
    t.setSelectionRange(s + 1, s + 1);
    return;
  } else return;
  store(t.value);
}

// ---------- pratique : rester dans la leçon ----------
function lessonNextBtn(mid, cur) {
  const nx = lessonExos(mid).find(e => e.id !== cur && !S.ex[e.id]);
  if (nx) return `<a class="btn sm" href="#/labo/${nx.id}">Exercice suivant de la leçon →</a>`;
  const p = lessonProgress(mid);
  if (p.qok < p.q.length)
    return `<a class="btn sm" href="#/quiz/lecon-${mid}">Questions de la leçon →</a>`;
  return '';
}
