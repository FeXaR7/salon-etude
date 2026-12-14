// Labo de MathAcadémie : exercices générés à l'infini (mêmes générateurs que l'examen blanc) + outils.
// Chargé après examens.js et avant app.js.

const LABS = [
  ['ensembles', 'ensembles', 'Ensembles et intervalles', 'A ∖ B en extension, union / intersection et Δ d’intervalles.'],
  ['recursive', 'recurrence', 'Fonction récursive', 'Calculer les 4 premiers termes, sans calculatrice.'],
  ['logique', 'logique', 'Équivalences logiques', 'Repérer les propositions équivalentes à une formule.'],
  ['graphes', 'graphes', 'Coloration de graphe', 'Modéliser et trouver le nombre chromatique.'],
  ['denombrement', 'denombrement', 'Dénombrement', 'Poignées de main, tables, contraintes, photo de groupe.'],
  ['venn', 'denombrement', 'Diagramme de Venn', 'Inclusion-exclusion à trois ensembles.'],
  ['recurrence', 'recurrence', 'Preuve par récurrence', 'Rédiger une preuve complète et l’auto-évaluer.'],
];
let LB = null; // { key, Q, ans, self, res }
function labNew(key) {
  LB = { key, Q: GENS[key](rng(Math.floor(Math.random() * 1e9))), ans: {}, self: {} };
}
// Mots-clés ajoutés pour guider l'aide « théorie » de chaque type d'exercice.
const LAB_HINT = { venn: 'inclusion exclusion ∪ ∩ venn', graphes: 'chromatique triangle coloration', recursive: 'récursive premiers termes', recurrence: 'récurrence hérédité Σ' };
function tlab(id) {
  if (id === 'outils') return toolsView();
  const L = LABS.find(l => l[0] === id);
  if (!L) {
    const n = k => Object.keys(S.ex).filter(x => x.startsWith(k + '#')).length;
    return `<h1>🧪 Labo</h1>
    <p class="muted">Des exercices <b>au format de l’examen</b>, générés à l’infini : les données changent à chaque fois. Réussis chaque type au moins deux fois de suite avant l’examen.</p>
    <a class="card mod small" href="#/labo/outils"><span class="mod-ico">🧰</span><b>Outils : table de vérité, équivalence, calculatrice exacte</b><span>→</span></a>
    <h2>Exercices</h2>
    <div class="grid">${LABS.map(([k, m, t, d]) => `<a class="card mod" href="#/labo/${k}"><div class="mod-top"><span class="mod-ico">${modOf(m).icon}</span><span class="chip">${n(k)} réussi${n(k) > 1 ? 's' : ''}</span></div><h3>${t}</h3><p class="muted small">${d}</p></a>`).join('')}</div>`;
  }
  if (!LB || LB.key !== id) labNew(id);
  const [, m, t] = L;
  return `<a class="back" href="#/labo">← Labo</a>
  <div class="u-m0 row"><a class="chip" href="#/cours/${m}">${modOf(m).icon} Leçon : ${modOf(m).title}</a></div>
  <h1>${t}</h1>
  <div class="card exq">${mqHTML(LB.Q, 0, 'L')}
    ${theoryBox(m, LB.Q.html + ' ' + LB.Q.parts.map(p => p.label).join(' ') + ' ' + LB.Q.title + ' ' + (LAB_HINT[id] || ''))}
    <div class="row"><button class="btn" onclick="labCheck()">✔ Vérifier</button><button class="btn ghost sm" onclick="labNew('${id}');render();showTitle($('#view h1'))">🎲 Nouvel exercice</button></div>
    <div id="labRes">${LB.res ? labResHTML() : ''}</div></div>`;
}
tlab.after = id => (id === 'outils' ? toolsView.after() : LB && mxRestore(LB));
function labResHTML() {
  return `<p class="exq-res" id="labTop"><b>Score : <span id="labScore"></span></b></p>${mqResult(LB.Q, 0, LB.res, 'L0', LB.self)}<p class="muted small">✍️ Compare ta rédaction à la correction : à l’examen, c’est la justification qui rapporte les points, pas seulement le résultat.</p>`;
}
function labCheck() {
  LB.res = mqGrade(LB.Q, 0, 'L', LB.ans);
  $('#labRes').innerHTML = labResHTML();
  labScore();
  showTitle($('#labTop'));
}
function labScore() {
  const got = Math.round(mqScore(LB.Q, LB.res, 'L0', LB.self) * 100) / 100,
    max = LB.Q.pts,
    el = $('#labScore');
  if (el) el.textContent = `${got} / ${max}`;
  if (got >= max && !LB.done) {
    LB.done = true;
    S.ex[`${LB.key}#${Object.keys(S.ex).length}`] = today();
    save();
    addXP(15, 'exercice du labo');
    toast('🧪 Exercice réussi !');
    celebrate(null, 60);
  }
}

// ---------- outils ----------
function toolsView() {
  return `<a class="back" href="#/labo">← Labo</a><h1>🧰 Outils</h1>
  <p class="muted">Pour <b>vérifier</b> ton travail, pas pour le remplacer : à l’examen, la calculatrice est interdite et tout doit être justifié.</p>
  <div class="card"><h2 class="h3">Table de vérité</h2><p class="muted small">Opérateurs : ¬ (ou !), ∧ (&amp;), ∨ (|), ⊕ (^), ⇒ (-&gt;), ⇔ (&lt;-&gt;). Variables : lettres minuscules.</p>
    <input class="xb-in mono" id="tvIn" value="¬(p ∧ q) ⇒ r" oninput="toolTable()" aria-label="Formule"><div id="tvOut"></div></div>
  <div class="card"><h2 class="h3">Deux formules sont-elles équivalentes ?</h2>
    <input class="xb-in mono" id="eqA" value="p ⇒ q" oninput="toolEq()" aria-label="Première formule"><input class="xb-in mono" id="eqB" value="¬q ⇒ ¬p" oninput="toolEq()" aria-label="Deuxième formule"><p id="eqOut"></p></div>
  <div class="card"><h2 class="h3">Calculatrice exacte</h2><p class="muted small">Entiers, + − · / ^, factorielle !, C(n,k), A(n,k). Ex. : <span class="mono">20!/1!</span>, <span class="mono">C(19,2) − 1</span>, <span class="mono">4·C(5,2)</span>.</p>
    <input class="xb-in mono" id="calcIn" value="C(19,2)" oninput="toolCalc()" aria-label="Expression"><p class="mono" id="calcOut"></p></div>`;
}
toolsView.after = () => (toolTable(), toolEq(), toolCalc());
function toolTable() {
  const L = logic($('#tvIn').value),
    o = $('#tvOut');
  if (!L || !L.vars.length) return (o.innerHTML = '<p class="bad-t small">Formule incomplète ou invalide.</p>');
  const R = rows(L.vars),
    vals = R.map(e => L.f(e)),
    kind = vals.every(Boolean) ? 'une tautologie' : vals.some(Boolean) ? 'contingente (ni tautologie ni contradiction)' : 'une contradiction',
    VF = b => (b ? '<b class="good-t">V</b>' : '<span class="bad-t">F</span>');
  o.innerHTML = `<div class="tbl-scroll"><table class="mx-tv"><tr>${L.vars.map(v => `<th>${v}</th>`).join('')}<th>formule</th></tr>${R.map((e, k) => `<tr>${L.vars.map(v => `<td>${VF(e[v])}</td>`).join('')}<td>${VF(vals[k])}</td></tr>`).join('')}</table></div><p class="small">Cette formule est ${kind}. FND : <span class="mono">${R.filter((_, k) => vals[k]).map(e => '(' + L.vars.map(v => (e[v] ? v : '¬' + v)).join(' ∧ ') + ')').join(' ∨ ') || '—'}</span></p>`;
}
function toolEq() {
  const a = $('#eqA').value,
    b = $('#eqB').value,
    o = $('#eqOut');
  if (!logic(a) || !logic(b)) return (o.innerHTML = '<span class="bad-t small">Formule invalide.</span>');
  const ce = counterEx(a, b);
  o.innerHTML = ce ? `<span class="bad-t">✗ Pas équivalentes</span> : contre-exemple ${envStr(ce)}.` : '<span class="good-t">✓ Logiquement équivalentes</span> (même table de vérité).';
}
function toolCalc() {
  const v = calc($('#calcIn').value);
  $('#calcOut').textContent = v == null ? 'Expression invalide (ou division non entière).' : `= ${big(v)}`;
}
