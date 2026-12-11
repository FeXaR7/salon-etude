const LESSON_APP = 'MathAcadémie';
// MathAcadémie : schémas interactifs et compléments de chaque leçon. Moteur : ../commun/lecon.js
const LESSON_EXAM_TITLE = 'À l’examen';
const $$ = (el, s) => el.querySelector(s);
const VF = b => (b ? '<b class="good-t">V</b>' : '<span class="bad-t">F</span>');

// ---------- logique : table de vérité de chaque opérateur ----------
VIZ.verite = {
  title: 'Table de vérité des opérateurs',
  html: () => `<div class="vz-seg" data-k></div><div data-t></div><p class="vz-note" data-n></p>`,
  init(el) {
    const OPS = {
      '∧': [(p, q) => p && q, 'Vrai seulement si **les deux** sont vrais.'],
      '∨': [(p, q) => p || q, 'Faux seulement si **les deux** sont faux (ou inclusif).'],
      '⊕': [(p, q) => p !== q, 'Vrai si **exactement un** des deux est vrai.'],
      '⇒': [(p, q) => !p || q, 'Fausse **uniquement** pour V ⇒ F. Si p est faux, l’implication est vraie.'],
      '⇔': [(p, q) => p === q, 'Vrai si p et q ont **la même valeur**.'],
    };
    const show = o => {
      const [f, note] = OPS[o];
      $$(el, '[data-t]').innerHTML = `<table class="mx-tv"><tr><th>p</th><th>q</th><th>p ${o} q</th></tr>${[[1, 1], [1, 0], [0, 1], [0, 0]].map(([p, q]) => `<tr class="${f(p, q) ? '' : 'off'}"><td>${VF(p)}</td><td>${VF(q)}</td><td>${VF(f(!!p, !!q))}</td></tr>`).join('')}</table>`;
      $$(el, '[data-n]').innerHTML = md(note);
    };
    vzSeg($$(el, '[data-k]'), Object.keys(OPS).map(k => [k, 'p ' + k + ' q']), '⇒', show);
    show('⇒');
  },
};

// ---------- ensembles : diagramme de Venn ----------
VIZ.venn = {
  title: 'Opérations sur deux ensembles',
  html: () => `<div class="vz-seg" data-k></div>
  <svg class="mx-venn" viewBox="0 0 300 180" role="img" aria-label="Diagramme de Venn">
    <defs><clipPath id="vA"><circle cx="115" cy="90" r="62"/></clipPath>
    <mask id="vnB"><rect width="300" height="180" fill="#fff"/><circle cx="185" cy="90" r="62" fill="#000"/></mask>
    <mask id="vnA"><rect width="300" height="180" fill="#fff"/><circle cx="115" cy="90" r="62" fill="#000"/></mask>
    <mask id="vnAB"><rect width="300" height="180" fill="#fff"/><circle cx="115" cy="90" r="62" fill="#000"/><circle cx="185" cy="90" r="62" fill="#000"/></mask></defs>
    <rect data-z="o" x="4" y="4" width="292" height="172" rx="10" mask="url(#vnAB)"/>
    <circle data-z="a" cx="115" cy="90" r="62" mask="url(#vnB)"/><circle data-z="b" cx="185" cy="90" r="62" mask="url(#vnA)"/>
    <circle data-z="ab" cx="185" cy="90" r="62" clip-path="url(#vA)"/>
    <circle class="ln" cx="115" cy="90" r="62"/><circle class="ln" cx="185" cy="90" r="62"/><rect class="ln" x="4" y="4" width="292" height="172" rx="10"/>
    <text x="70" y="40">A</text><text x="222" y="40">B</text><text x="270" y="24">U</text></svg><p class="vz-note" data-n></p>`,
  init(el) {
    const OPS = {
      'A ∪ B': [['a', 'b', 'ab'], 'Dans A **ou** dans B (ou les deux).'],
      'A ∩ B': [['ab'], 'Dans A **et** dans B.'],
      'A ∖ B': [['a'], 'Dans A mais **pas** dans B.'],
      'B ∖ A': [['b'], 'Dans B mais pas dans A : A ∖ B ≠ B ∖ A.'],
      'A Δ B': [['a', 'b'], 'Dans **exactement un** des deux : (A ∖ B) ∪ (B ∖ A).'],
      'Ā': [['b', 'o'], 'Le **complémentaire** : tout l’univers U sauf A.'],
    };
    const show = k => {
      el.querySelectorAll('[data-z]').forEach(z => z.classList.toggle('on', OPS[k][0].includes(z.dataset.z)));
      $$(el, '[data-n]').innerHTML = md(OPS[k][1]);
    };
    vzSeg($$(el, '[data-k]'), Object.keys(OPS).map(k => [k, k]), 'A Δ B', show);
    show('A Δ B');
  },
};

// ---------- graphes : colorie le graphe ----------
VIZ.coloration = {
  title: 'Colorie le graphe : clique sur un sommet',
  html: () => `<svg class="mx-graph" viewBox="0 0 300 220" data-g role="img" aria-label="Graphe à colorier"></svg><p class="vz-note" data-n></p><button class="btn ghost sm" data-r>↺ Effacer</button>`,
  hint: 'Le triangle maths – physique – info force 3 couleurs. Arriveras-tu à tout colorier avec 3 ?',
  init(el) {
    const N = ['Maths', 'Physique', 'Info', 'Chimie', 'Histoire', 'Bio'],
      P = [[150, 30], [60, 95], [240, 95], [40, 190], [150, 190], [260, 190]],
      E = [[0, 1], [0, 2], [1, 2], [1, 3], [3, 4], [2, 4], [2, 5], [4, 5]],
      C = ['var(--solid)', '#ff453a', '#30d158', '#0a84ff', '#ffd60a'];
    let col = N.map(() => 0);
    const draw = () => {
      const bad = E.filter(([a, b]) => col[a] && col[a] === col[b]);
      $$(el, '[data-g]').innerHTML =
        E.map(([a, b]) => `<line x1="${P[a][0]}" y1="${P[a][1]}" x2="${P[b][0]}" y2="${P[b][1]}" class="${bad.some(x => x[0] === a && x[1] === b) ? 'bad' : ''}"/>`).join('') +
        P.map(([x, y], i) => `<g data-i="${i}" tabindex="0" role="button" aria-label="${N[i]}"><circle cx="${x}" cy="${y}" r="18" style="fill:${C[col[i]]}"/><text x="${x}" y="${y + 4}">${N[i].slice(0, 4)}</text></g>`).join('');
      const used = new Set(col.filter(Boolean)).size,
        done = col.every(Boolean);
      $$(el, '[data-n]').innerHTML = bad.length
        ? `<span class="bad-t">✗ ${bad.length} arête(s) relient deux sommets de même couleur.</span>`
        : done
          ? used === 3
            ? '<span class="good-t">✓ Coloration valide avec 3 couleurs : χ ≤ 3. Avec le triangle, χ = 3.</span>'
            : `Coloration valide avec ${used} couleurs. Peux-tu faire avec moins ?`
          : `${col.filter(Boolean).length}/6 sommets coloriés.`;
    };
    const cyc = i => {
      col[i] = (col[i] + 1) % C.length;
      draw();
    };
    $$(el, '[data-g]').onclick = e => {
      const g = e.target.closest('[data-i]');
      if (g) cyc(+g.dataset.i);
    };
    $$(el, '[data-g]').onkeydown = e => {
      const g = e.target.closest('[data-i]');
      if (g && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        cyc(+g.dataset.i);
      }
    };
    $$(el, '[data-r]').onclick = () => {
      col = N.map(() => 0);
      draw();
    };
    draw();
  },
};

// ---------- dénombrement : triangle de Pascal ----------
VIZ.pascal = {
  title: 'Le triangle de Pascal, ligne par ligne',
  init(el) {
    const T = [[1]];
    for (let n = 1; n <= 7; n++) T.push([...Array(n + 1)].map((_, k) => (k === 0 || k === n ? 1 : T[n - 1][k - 1] + T[n - 1][k])));
    stepper(el, T, (row, n) =>
      `<div class="mx-pascal">${T.slice(0, n + 1).map((r, i) => `<div>${r.map(v => `<span class="${i === n ? 'on' : ''}">${v}</span>`).join('')}</div>`).join('')}</div>` +
      vzNote(n ? `Ligne n = ${n} : chaque nombre = somme des deux au-dessus (Cₙᵏ = Cₙ₋₁ᵏ⁻¹ + Cₙ₋₁ᵏ). Somme de la ligne = 2${n === 1 ? '' : '^' + n} = ${2 ** n}.` : 'Ligne n = 0 : C₀⁰ = 1.'),
    );
  },
};

// ---------- récurrence : les dominos ----------
VIZ.domino = {
  title: 'La récurrence comme des dominos',
  init(el) {
    const F = [
      ['▮▮▮▮▮▮', 'Une infinité de dominos : un par valeur de n (1, 2, 3, …).'],
      ['▰▮▮▮▮▮', '**Cas de base** : on prouve P(1), le premier domino tombe.'],
      ['▰▮▮▮▮▮', '**Hérédité** : si le domino k tombe, il fait tomber le domino k + 1 (P(k) ⇒ P(k + 1)).'],
      ['▰▰▰▮▮▮', 'Le 1 fait tomber le 2, qui fait tomber le 3…'],
      ['▰▰▰▰▰▰', '**Conclusion** : tous les dominos tombent, P(n) est vraie pour tout n ≥ 1.'],
      ['▮▮▮▮▮▮', 'Sans cas de base, rien ne tombe ; sans hérédité, seul le premier tombe. **Il faut les deux.**'],
    ];
    stepper(el, F, ([d, t]) => `<div class="mx-domino">${d.split('').map(c => `<span class="${c === '▰' ? 'down' : ''}">${c}</span>`).join('')}</div>${vzNote(t)}`);
  },
};

const LESSON_EXTRA = {
  justifier: {
    situation: 'Au travail aussi, « ça marche » ne suffit pas : un collègue relira ton code ou ton calcul. Une justification claire lui permet de vérifier, et à toi de repérer tes propres erreurs.',
    essentiel: [
      'Une réponse sans justification ne vaut presque rien à l’examen.',
      'Poser le problème, nommer la règle, montrer le calcul, conclure par une phrase.',
      'Une hypothèse doit être écrite, pas gardée en tête.',
      'Le brouillon n’est pas lu : tout au net.',
    ],
  },
  logique: {
    viz: [[1, 'verite']],
    situation: 'Une condition `if (age >= 18 && !banni)` dans un programme, c’est de la logique booléenne. Nier une condition sans se tromper (De Morgan) évite des bugs.',
    essentiel: [
      'p ⇒ q est fausse **seulement** pour p = V et q = F.',
      'p ⇒ q ≡ ¬p ∨ q ≡ ¬q ⇒ ¬p (contraposée).',
      '¬(p ⇒ q) ≡ p ∧ ¬q.',
      'De Morgan : ¬(p ∧ q) ≡ ¬p ∨ ¬q ; ¬(p ∨ q) ≡ ¬p ∧ ¬q.',
      'Équivalentes = même table de vérité (2ⁿ lignes).',
    ],
  },
  ensembles: {
    viz: [[3, 'venn']],
    situation: 'Une requête SQL `WHERE ville = "Bruxelles" OR age < 25` renvoie une **union** d’ensembles de lignes ; `AND` renvoie une **intersection**.',
    essentiel: [
      'Extension = liste ; compréhension = propriété.',
      'A ∖ B : dans A, pas dans B ; A Δ B = (A ∪ B) ∖ (A ∩ B).',
      '|𝒫(A)| = 2^|A| ; |A × B| = |A|·|B|.',
      'Intervalles : dessine la droite et soigne chaque crochet.',
    ],
  },
  graphes: {
    viz: [[6, 'coloration']],
    situation: 'Planifier des examens sans conflit, attribuer des fréquences radio, allouer des registres dans un compilateur : tout ça, c’est colorier un graphe.',
    essentiel: [
      'Σ deg(v) = 2|E| ; Kₙ a n(n − 1)/2 arêtes.',
      'Arbre = connexe + sans cycle, n − 1 arêtes.',
      'Eulérien : connexe et tous les degrés pairs.',
      'χ(G) = k : une coloration à k couleurs **et** un obstacle (triangle, K₄…).',
    ],
  },
  denombrement: {
    viz: [[6, 'pascal']],
    situation: 'Combien de mots de passe de 8 caractères ? Combien de tests pour couvrir toutes les combinaisons d’options ? Le dénombrement répond sans tout lister.',
    essentiel: [
      'Ordre ? Répétitions ? → la formule.',
      'Aₙᵏ = n!/(n − k)! ; Cₙᵏ = n!/(k!(n − k)!) ; αₙᵏ = nᵏ ; Pₙ = n!.',
      'Table ronde : (n − 1)! ; côte à côte : bloc × 2.',
      'Inclusion-exclusion : + simples − doubles + triple.',
    ],
  },
  recurrence: {
    viz: [[2, 'domino']],
    situation: 'Une fonction récursive en programmation (factorielle, parcours d’arbre) fonctionne pour la même raison qu’une preuve par récurrence : un cas de base et une étape qui réduit le problème.',
    essentiel: [
      'Base : vérifier P(n₀) en calculant les deux membres.',
      'Hérédité : supposer P(k), montrer P(k + 1).',
      'Somme : isoler le dernier terme, appliquer l’hypothèse.',
      'Conclure par le principe de récurrence.',
    ],
  },
};
