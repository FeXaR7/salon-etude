const LESSON_APP = 'PyAcadémie';
// PyAcadémie : schémas interactifs et compléments de chaque leçon (théorie). Moteur : ../commun/lecon.js
const LESSON_EXAM_TITLE = 'En pratique : TD et examens';
const $$ = (el, s) => el.querySelector(s);

// ---------- intro ----------
VIZ.erreurs4 = {
  title: 'Les 4 types d’erreurs : quand sont-elles détectées ?',
  html: () =>
    `<div class="vz-seg" data-k></div><div class="vz-out" data-o></div><div class="u-mt12 vz-flow" data-f><div>✍️ J’écris</div><span class="arr">→</span><div>🔍 Python lit tout le fichier</div><span class="arr">→</span><div>▶️ Python exécute ligne par ligne</div><span class="arr">→</span><div>📤 Résultat</div></div><p class="vz-note" data-n></p>`,
  init(el) {
    const E = {
      syn: [
        'print("Bonjour"     # ← il manque la )  (erreur voulue)',
        1,
        '**Erreur de syntaxe** (`SyntaxError`) : la parenthèse n’est pas fermée. Python refuse de lancer le programme, **aucune ligne n’est exécutée**.',
      ],
      exe: [
        'x = 10\nprint(x / 0)',
        2,
        '**Erreur d’exécution** (`ZeroDivisionError`) : le code est bien écrit, mais il plante **pendant** l’exécution, à la ligne fautive.',
      ],
      sem: [
        '# moyenne de 12 et 16\nprint(12 + 16 / 2)',
        3,
        '**Erreur sémantique** : aucun message ! Le programme affiche 20.0 au lieu de 14.0. Seuls des **tests** la révèlent.',
      ],
      lex: [
        'prix€ = 5',
        1,
        '**Erreur lexicale** : le symbole `€` n’existe pas dans le vocabulaire de Python (signalée comme une SyntaxError).',
      ],
    };
    const show = k => {
      const [c, at, n] = E[k];
      $$(el, '[data-o]').textContent = c;
      $$(el, '[data-n]').innerHTML = md(n);
      el.querySelectorAll('[data-f] > div').forEach((d, i) => d.classList.toggle('hi', i === at));
    };
    vzSeg(
      $$(el, '[data-k]'),
      [
        ['syn', 'Syntaxe'],
        ['lex', 'Lexicale'],
        ['exe', 'Exécution'],
        ['sem', 'Sémantique'],
      ],
      'syn',
      show,
    );
    show('syn');
  },
  hint: 'Clique sur chaque type : la case en surbrillance montre l’étape où Python s’en aperçoit.',
};

// ---------- bases ----------
VIZ.types = {
  title: 'Quel est le type de cette valeur ?',
  html: () =>
    `<div class="vz-row"><input class="vz-mono" data-i value="&quot;42&quot;" aria-label="Valeur Python"> <span class="vz-seg">${['42', '3.5', '"42"', 'True', '7 / 2', '7 // 2', 'int("8")', '"3" + "4"'].map(x => `<button class="vz-btn" data-x='${esc(x)}'>${esc(x)}</button>`).join('')}</span></div><div class="vz-out" data-o></div>`,
  init(el) {
    const inp = $$(el, '[data-i]'),
      out = $$(el, '[data-o]');
    const type = v => {
      v = v.trim();
      if (/^-?\d+$/.test(v)) return ['int', 'un entier'];
      if (/^-?\d*\.\d+$|^-?\d+\.\d*$/.test(v))
        return ['float', 'un nombre à virgule (avec un point !)'];
      if (/^(["']).*\1$/.test(v))
        return ['str', 'une chaîne : les guillemets font tout, même si elle contient des chiffres'];
      if (/^(True|False)$/.test(v)) return ['bool', 'un booléen (majuscule obligatoire)'];
      if (/^\S+ \/ \S+$/.test(v)) return ['float', '`/` donne TOUJOURS un float'];
      if (/^\S+ \/\/ \S+$/.test(v)) return ['int', '`//` entre deux int donne un int'];
      if (/^int\(/.test(v)) return ['int', 'int(...) convertit en entier'];
      if (/^(["']).*\1 \+ (["']).*\2$/.test(v))
        return ['str', '`+` entre deux str **concatène** : "34", pas 7'];
      return ['?', 'pas reconnu : essaie un nombre, du texte entre guillemets, True ou False'];
    };
    const show = () => {
      const [t, w] = type(inp.value);
      out.innerHTML = `type(${esc(inp.value)}) → <b>&lt;class '${t}'&gt;</b>\n<span class="u-slate">${md(w)}</span>`;
    };
    inp.oninput = show;
    el.querySelectorAll('[data-x]').forEach(
      b =>
        (b.onclick = () => {
          inp.value = b.dataset.x;
          show();
        }),
    );
    show();
  },
};
VIZ.affectation = {
  title: 'Une variable est une étiquette collée sur une valeur',
  init: el =>
    stepper(
      el,
      [
        [
          0,
          [{ l: ['x'], v: '5', c: 'new' }],
          '`x = 5` : Python crée la valeur 5, puis colle l’étiquette `x` dessus.',
        ],
        [
          1,
          [{ l: ['x', 'y'], v: '5', c: 'new' }],
          '`y = x` : on ne copie pas, on colle une **deuxième étiquette** sur la même valeur.',
        ],
        [
          2,
          [
            { l: ['y'], v: '5' },
            { l: ['x'], v: '6', c: 'new' },
          ],
          '`x = x + 1` : à droite, Python calcule 5 + 1 = 6 (nouvelle valeur). Puis l’étiquette `x` est **déplacée**. `y` vaut toujours 5.',
        ],
        [
          3,
          [
            { l: ['y'], v: '5' },
            { l: ['x'], v: '6' },
          ],
          '`a, b = b, a` permet d’échanger deux variables : la droite est calculée **avant** d’affecter.',
        ],
      ],
      ([k, objs, n]) =>
        vzCode(['x = 5', 'y = x', 'x = x + 1', 'print(x, y)   # 6 5'], k) + vzMem(objs) + vzNote(n),
    ),
};

// ---------- opérateurs ----------
VIZ.priorite = {
  title: 'Python calcule une expression étape par étape',
  init: el =>
    stepper(
      el,
      [
        ['2 + 3 * 4 ** 2 // 5', 'L’expression de départ. Qui commence ?'],
        ['2 + 3 * [16] // 5', '`**` (puissance) est prioritaire : 4 ** 2 = 16.'],
        [
          '2 + [48] // 5',
          '`*` et `//` ont la même priorité : de **gauche à droite**. 3 * 16 = 48.',
        ],
        ['2 + [9]', '48 // 5 = 9 (division entière : on garde la partie entière).'],
        [
          '[11]',
          'Enfin `+` : 2 + 9 = **11**. Ordre : `**` puis `* / // %` puis `+ -` puis comparaisons puis `not`, `and`, `or`.',
        ],
      ],
      ([e, n]) =>
        `<div class="u-fs125 vz-out">${esc(e).replace(/\[(\d+)\]/g, '<b class="u-gold">$1</b>')}</div>${vzNote(n)}`,
    ),
};
VIZ.divmod = {
  title: 'Quotient // et reste % : faire des paquets',
  html: () =>
    `<div class="vz-row"><label>a = <input type="number" data-a value="17" min="0" max="60"></label><label>b = <input type="number" data-b value="5" min="1" max="12"></label></div><div data-v></div><div class="vz-out" data-o></div>`,
  init(el) {
    const show = () => {
      const a = Math.max(0, Math.min(60, +$$(el, '[data-a]').value || 0)),
        b = Math.max(1, Math.min(12, +$$(el, '[data-b]').value || 1)),
        q = Math.floor(a / b),
        r = a % b;
      $$(el, '[data-v]').innerHTML =
        `<div class="vz-cells">${Array.from({ length: q }, () => `<div class="vz-cell"><span class="u-fs08 c">${'●'.repeat(b)}</span><span class="i">paquet</span></div>`).join('')}${r ? `<div class="vz-cell on"><span class="u-fs08 c">${'●'.repeat(r)}</span><span class="i">reste</span></div>` : ''}</div>`;
      $$(el, '[data-o]').textContent =
        `${a} // ${b} = ${q}    (nombre de paquets complets)\n${a} % ${b}  = ${r}    (ce qui reste)\n${a} / ${b}  = ${+(a / b).toFixed(4)}  (division « normale » : toujours un float)`;
    };
    el.oninput = show;
    show();
  },
  hint: 'Exemple d’examen : 135 secondes → 135 // 60 = 2 minutes et 135 % 60 = 15 secondes.',
};

// ---------- fonctions ----------
VIZ.printreturn = {
  title: 'print affiche, return renvoie',
  html: () => `<div class="vz-seg" data-k></div><div data-v></div>`,
  init(el) {
    const show = k => {
      const ret = k === 'r';
      $$(el, '[data-v]').innerHTML =
        vzCode(
          [
            'def double(x):',
            `    ${ret ? 'return' : 'print('}x * 2${ret ? '' : ')'}`,
            '',
            'r = double(5)',
            'print("r vaut", r)',
          ],
          -1,
        ) +
        `<div class="vz-flow"><div><b>Écran</b><div class="vz-out">${ret ? 'r vaut 10' : '10\nr vaut None'}</div></div><div><b>Valeur de r</b>${vzMem([{ l: ['r'], v: ret ? '10' : 'None', c: ret ? 'new' : 'gone' }])}</div></div>` +
        vzNote(
          ret
            ? '`return` **renvoie** 10 à l’appelant : on peut le stocker, le réutiliser, le tester.'
            : '`print` **affiche** 10 à l’écran, puis la fonction se termine sans `return` : elle renvoie `None`. Le 10 est perdu pour le programme.',
        );
    };
    vzSeg(
      $$(el, '[data-k]'),
      [
        ['p', 'Avec print'],
        ['r', 'Avec return'],
      ],
      'p',
      show,
    );
    show('p');
  },
};
VIZ.pile = {
  title: 'La pile d’appels : qui appelle qui ?',
  init: el =>
    stepper(
      el,
      [
        [6, ['main']],
        [7, ['main', 'moyenne([12, 16, 8])']],
        [2, ['main', 'moyenne([12, 16, 8])', 'somme([12, 16, 8])']],
        [3, ['main', 'moyenne([12, 16, 8])', 'somme → renvoie 36'], 1],
        [4, ['main', 'moyenne → renvoie 12.0'], 1],
        [7, ['main : m = 12.0']],
      ],
      ([k, st, ret]) =>
        vzCode(
          [
            'def somme(l):',
            '    t = 0',
            '    for x in l: t += x',
            '    return t',
            'def moyenne(l):',
            '    return somme(l) / len(l)',
            '',
            'm = moyenne([12, 16, 8])',
          ],
          k,
        ) +
        `<div class="vz-stack">${st.map((f, i) => `<div class="vz-frame ${i === st.length - 1 ? (ret ? 'ok' : 'top') : ''}">${esc(f)}</div>`).join('')}</div>` +
        vzNote(
          ret
            ? 'Le `return` **dépile** la fonction et rend la valeur à celle du dessous.'
            : 'Chaque appel **empile** une case avec ses propres variables locales.',
        ),
    ),
};

// ---------- muable ----------
VIZ.param = {
  title: 'Passer une liste à une fonction',
  html: () => `<div class="vz-seg" data-k></div><div data-v></div>`,
  init(el) {
    const S2 = {
      app: [
        [
          'def ajoute(l):',
          '    l.append(4)',
          '',
          'nums = [1, 2, 3]',
          'ajoute(nums)',
          'print(nums)   # [1, 2, 3, 4]',
        ],
        [{ l: ['nums', 'l'], v: '[1, 2, 3, 4]', c: 'new' }],
        '`l` et `nums` sont deux étiquettes sur **la même liste**. `append` modifie l’objet : `nums` voit le changement (effet de bord).',
      ],
      rep: [
        [
          'def remplace(l):',
          '    l = [0]',
          '',
          'nums = [1, 2, 3]',
          'remplace(nums)',
          'print(nums)   # [1, 2, 3]',
        ],
        [
          { l: ['nums'], v: '[1, 2, 3]' },
          { l: ['l'], v: '[0]', c: 'new' },
        ],
        '`l = [0]` **déplace** l’étiquette locale vers une nouvelle liste. `nums` n’est pas touché.',
      ],
      int: [
        ['def plus_un(n):', '    n = n + 1', '', 'x = 5', 'plus_un(x)', 'print(x)      # 5'],
        [
          { l: ['x'], v: '5' },
          { l: ['n'], v: '6', c: 'new' },
        ],
        'Un `int` est **immuable** : `n + 1` crée un nouvel objet. `x` ne change jamais.',
      ],
    };
    const show = k => {
      const [c, m, n] = S2[k];
      $$(el, '[data-v]').innerHTML = vzCode(c, 1) + vzMem(m) + vzNote(n);
    };
    vzSeg(
      $$(el, '[data-k]'),
      [
        ['app', 'l.append(4)'],
        ['rep', 'l = [0]'],
        ['int', 'avec un int'],
      ],
      'app',
      show,
    );
    show('app');
  },
};
VIZ.portee = {
  title: 'Portée : locale ou globale ?',
  init: el =>
    stepper(
      el,
      [
        [0, { g: 'x = 10' }, 'Variable **globale** `x`, créée hors de toute fonction.'],
        [4, { g: 'x = 10', f: 'f() : (vide)' }, 'Appel de `f()` : une boîte **locale** est créée.'],
        [
          2,
          { g: 'x = 10', f: 'f() : x = 99' },
          '`x = 99` dans f crée une **nouvelle variable locale** `x`. La globale n’est pas modifiée.',
        ],
        [5, { g: 'x = 10' }, 'Fin de f : la boîte locale disparaît. `print(x)` affiche **10**.'],
      ],
      ([k, b, n]) =>
        vzCode(
          [
            'x = 10',
            'def f():',
            '    x = 99',
            '    print("dans f :", x)',
            'f()',
            'print("dehors :", x)',
          ],
          k,
        ) +
        `<div class="vz-flow"><div><b>🌍 global</b><div class="vz-out">${esc(b.g)}</div></div>${b.f ? `<div class="hi"><b>📦 local</b><div class="vz-out">${esc(b.f)}</div></div>` : ''}</div>` +
        vzNote(n),
    ),
};

// ---------- modules ----------
VIZ.modules = {
  title: 'Les formes d’import',
  html: () => `<div class="vz-seg" data-k></div><div data-v></div>`,
  init(el) {
    const F = {
      a: [
        'import math',
        'math.sqrt(16)',
        'Le nom `math` est importé. On préfixe : `math.sqrt`, `math.pi`. **Le plus clair.**',
      ],
      b: [
        'from math import sqrt, pi',
        'sqrt(16)',
        'Seuls `sqrt` et `pi` sont importés, sans préfixe. `math` lui-même n’existe pas.',
      ],
      c: [
        'import math as m',
        'm.sqrt(16)',
        'Un alias plus court. `math` n’existe pas, seul `m` existe.',
      ],
      d: [
        'from math import *',
        'sqrt(16)',
        'Importe tout sans préfixe : **déconseillé**, on ne sait plus d’où vient un nom (et ça peut écraser les tiens).',
      ],
    };
    const show = k => {
      const [i, u, n] = F[k];
      $$(el, '[data-v]').innerHTML = vzCode([i, '', `print(${u})   # 4.0`], 0) + vzNote(n);
    };
    vzSeg(
      $$(el, '[data-k]'),
      [
        ['a', 'import math'],
        ['b', 'from … import'],
        ['c', 'import … as'],
        ['d', 'import *'],
      ],
      'a',
      show,
    );
    show('a');
  },
};

// ---------- conditions ----------
VIZ.ifflow = {
  title: 'if / elif / else : un seul chemin est suivi',
  html: () =>
    `<div class="vz-row"><label>note = <b data-nv>12</b></label><input type="range" min="0" max="20" value="12" data-n aria-label="Note"></div><div data-v></div>`,
  init(el) {
    const R = [
      ['note >= 16', 'Très bien'],
      ['note >= 14', 'Bien'],
      ['note >= 10', 'Réussi'],
      [null, 'Échec'],
    ];
    const show = () => {
      const n = +$$(el, '[data-n]').value;
      $$(el, '[data-nv]').textContent = n;
      const hit = R.findIndex(([c], i) => c === null || n >= [16, 14, 10][i]);
      $$(el, '[data-v]').innerHTML =
        `<div class="u-col vz-stack">${R.map(([c, r], i) => `<div class="vz-frame ${i === hit ? 'ok' : i < hit ? 'err' : ''}" style="${i > hit ? 'opacity:.7' : ''}">${i ? (c ? 'elif' : 'else') : 'if'} ${c ? esc(c) + ' ' : ''}: → "${r}" ${i < hit ? '✗ faux, on continue' : i === hit ? '✓ exécuté, on sort' : '(jamais testé)'}</div>`).join('')}</div>` +
        vzNote(
          'Python teste **de haut en bas** et s’arrête au **premier** vrai. D’où la règle : la condition la plus contraignante d’abord (16 avant 10).',
        );
    };
    el.oninput = show;
    show();
  },
};

// ---------- boucles ----------
VIZ.range = {
  title: 'range(début, fin, pas) : la fin est exclue',
  html: () =>
    `<div class="vz-row"><label>début <input type="number" data-a value="2"></label><label>fin <input type="number" data-b value="12"></label><label>pas <input type="number" data-c value="3"></label></div><div data-v></div><div class="vz-out" data-o></div>`,
  init(el) {
    const show = () => {
      const a = +$$(el, '[data-a]').value || 0,
        b = +$$(el, '[data-b]').value || 0,
        c = +$$(el, '[data-c]').value || 0,
        out = $$(el, '[data-o]');
      if (!c) {
        $$(el, '[data-v]').innerHTML = '';
        out.textContent = 'ValueError: range() arg 3 must not be zero';
        return;
      }
      const lo = Math.min(a, b),
        hi = Math.max(a, b);
      if (hi - lo > 40) {
        out.textContent = 'Choisis un intervalle plus petit (40 max).';
        return;
      }
      const vals = [];
      for (let x = a; c > 0 ? x < b : x > b; x += c) vals.push(x);
      const axis = [];
      for (let x = lo; x <= hi; x++) axis.push(x);
      $$(el, '[data-v]').innerHTML = vzCells(
        axis,
        i => vals.includes(axis[i]),
        i => axis[i] === b,
        i => (axis[i] === b ? 'fin ✗' : ''),
      );
      out.textContent = `list(range(${a}, ${b}, ${c})) → [${vals.join(', ')}]   (${vals.length} tour${vals.length > 1 ? 's' : ''} de boucle)`;
    };
    el.oninput = show;
    show();
  },
  hint: 'Essaie un pas négatif : range(10, 0, -2). Et range(5, 2) : aucune valeur !',
};
VIZ.accu = {
  title: 'L’accumulateur, tour par tour',
  init(el) {
    const L = [3, 5, 2, 7],
      fr = [[0, null, 0]];
    let t = 0;
    L.forEach(n => {
      fr.push([2, n, t]);
      t += n;
      fr.push([3, n, t]);
    });
    fr.push([4, null, t]);
    stepper(
      el,
      fr,
      ([k, n, tot], i) =>
        vzCode(
          [
            'total = 0',
            'for n in [3, 5, 2, 7]:',
            '    # tour avec n',
            '    total = total + n',
            'print(total)   # 17',
          ],
          k,
        ) +
        `<table class="vz-table"><tr><th>n</th><th>total</th></tr>${fr
          .slice(0, i + 1)
          .filter(f => f[0] === 3)
          .map(f => `<tr><td>${f[1]}</td><td>${f[2]}</td></tr>`)
          .join('')}<tr><td>${n ?? '–'}</td><td class="hi">${tot}</td></tr></table>` +
        vzNote(
          k === 0
            ? 'On initialise l’accumulateur **avant** la boucle (sinon il repart à 0 à chaque tour).'
            : k === 4
              ? 'Après la boucle : total = **17**.'
              : `n vaut ${n} : total devient ${k === 3 ? tot : tot + n}.`,
        ),
    );
  },
};

// ---------- imbrication ----------
VIZ.nested = {
  title: 'Boucles imbriquées : le triangle d’étoiles',
  init(el) {
    const fr = [];
    for (let i = 1; i <= 4; i++) {
      for (let j = 0; j < i; j++) fr.push([i, j]);
    }
    stepper(el, fr, ([i, j], k) => {
      const rows = [];
      for (let r = 1; r <= 4; r++)
        rows.push(r < i ? '*'.repeat(r) : r === i ? '*'.repeat(j + 1) : '');
      return (
        vzCode(
          [
            'for i in range(1, 5):        # ligne',
            '    for j in range(i):       # étoiles de la ligne',
            '        print("*", end="")',
            '    print()',
          ],
          2,
        ) +
        `<div class="vz-flow"><div><b>i = ${i}</b> (boucle externe)</div><div class="hi"><b>j = ${j}</b> (boucle interne, ${i} tours)</div></div><div class="vz-out">${rows.join('\n')}</div>` +
        vzNote(
          `La boucle interne fait **tous ses tours** (${i}) pour chaque tour de la boucle externe. Étoile n° ${k + 1} / 10.`,
        )
      );
    });
  },
};
VIZ.recursion = {
  title: 'La récursivité : factorielle(4)',
  init(el) {
    const f = ['fact(4)', 'fact(3)', 'fact(2)', 'fact(1)'],
      fr = [];
    for (let d = 1; d <= 4; d++) fr.push([d, null]);
    [1, 2, 6, 24].forEach((v, k) => fr.push([4 - k, v]));
    stepper(
      el,
      fr,
      ([d, v]) =>
        vzCode(
          [
            'def fact(n):',
            '    if n == 1:          # cas de base',
            '        return 1',
            '    return n * fact(n - 1)',
          ],
          v === null ? (d === 4 ? 2 : 3) : d === 4 ? 2 : 3,
        ) +
        `<div class="vz-stack">${f
          .slice(0, d)
          .map(
            (x, i) =>
              `<div class="vz-frame ${i === d - 1 ? (v === null ? 'top' : 'ok') : ''}">${x}${i === d - 1 && v !== null ? ` → renvoie ${v}` : i === d - 1 && d === 4 ? ' → cas de base !' : ' attend…'}</div>`,
          )
          .join('')}</div>` +
        vzNote(
          v === null
            ? d < 4
              ? `fact(${5 - d}) a besoin de fact(${4 - d}) : on **empile** un nouvel appel.`
              : 'n == 1 : le **cas de base** arrête la descente.'
            : v === 24
              ? 'Résultat : 4 × 3 × 2 × 1 = **24**. Sans cas de base : RecursionError.'
              : `On **remonte** : le résultat ${v} est multiplié par l’appel du dessous.`,
        ),
    );
  },
};

// ---------- chaînes ----------
VIZ.slicing = {
  title: 'Indices et tranches : s[début:fin:pas]',
  html: () =>
    `<div class="vz-row"><label>s = <input data-s value="Python!" maxlength="16" class="vz-mono"></label></div><div class="vz-row vz-mono">s[<input type="number" data-a value="1" aria-label="Début">:<input type="number" data-b value="4" aria-label="Fin">:<input type="number" data-c value="1" aria-label="Pas">]</div><div data-v></div><div class="vz-out" data-o></div>`,
  init(el) {
    const show = () => {
      const s = [...$$(el, '[data-s]').value],
        n = s.length,
        g = k => $$(el, `[data-${k}]`).value,
        c = g('c') === '' ? 1 : +g('c');
      if (!c) {
        $$(el, '[data-o]').textContent = 'ValueError: slice step cannot be zero';
        return;
      }
      const norm = (v, d) => {
        if (v === '') return d;
        v = +v;
        if (v < 0) v += n;
        return c > 0 ? Math.max(0, Math.min(n, v)) : Math.max(-1, Math.min(n - 1, v));
      };
      const a = norm(g('a'), c > 0 ? 0 : n - 1),
        b = norm(g('b'), c > 0 ? n : -1),
        idx = [];
      for (let i = a; c > 0 ? i < b : i > b; i += c) idx.push(i);
      $$(el, '[data-v]').innerHTML = vzCells(
        s,
        i => idx.includes(i),
        () => false,
        i => `${i}<br>${i - n}`,
      );
      $$(el, '[data-o]').textContent =
        `s[${g('a')}:${g('b')}:${g('c')}] → "${idx.map(i => s[i]).join('')}"`;
    };
    el.oninput = show;
    show();
  },
  hint: 'Sous chaque case : indice positif / négatif. Laisse une case vide pour « depuis le début » ou « jusqu’à la fin ». Essaie s[::-1].',
};

// ---------- listes ----------
VIZ.listops = {
  title: 'Ce qui modifie la liste, ce qui renvoie une valeur',
  html: () =>
    `<div class="vz-seg">${['l.append(9)', 'l.insert(0, 7)', 'l.pop()', 'l.remove(3)', 'l.sort()', 'sorted(l)', 'l.reverse()', 'len(l)', 'l.index(5)', 'l = l + [1]'].map(x => `<button class="vz-btn" data-x="${x}">${x}</button>`).join('')}<button class="vz-btn" data-x="reset">↺</button></div><div data-v></div>`,
  init(el) {
    let l, log;
    const reset = () => {
      l = [5, 3, 8];
      log = 'l = [5, 3, 8]';
    };
    const ops = {
      'l.append(9)': () => (l.push(9), 'None'),
      'l.insert(0, 7)': () => (l.unshift(7), 'None'),
      'l.pop()': () => (l.length ? l.pop() : 'IndexError: pop from empty list'),
      'l.remove(3)': () => {
        const i = l.indexOf(3);
        if (i < 0) return 'ValueError: list.remove(x): x not in list';
        l.splice(i, 1);
        return 'None';
      },
      'l.sort()': () => (l.sort((a, b) => a - b), 'None'),
      'sorted(l)': () => `[${[...l].sort((a, b) => a - b).join(', ')}]  (l n’est PAS modifiée)`,
      'l.reverse()': () => (l.reverse(), 'None'),
      'len(l)': () => l.length,
      'l.index(5)': () => (l.includes(5) ? l.indexOf(5) : 'ValueError: 5 is not in list'),
      'l = l + [1]': () => ((l = [...l, 1]), '(nouvelle liste, l est déplacée)'),
    };
    const show = (x, r) => {
      $$(el, '[data-v]').innerHTML =
        vzCells(l.map(String)) +
        `<div class="vz-out">${esc(log)}${x ? `\n>>> ${esc(x)}\n${esc(r)}` : ''}</div>` +
        vzNote(
          x
            ? String(r).startsWith('None')
              ? '**Modifie** la liste en place et renvoie `None` : écrire `l = l.sort()` détruirait ta liste !'
              : /Error/.test(r)
                ? 'Une erreur : lis le message.'
                : 'Renvoie une valeur.'
            : 'Clique sur une opération.',
        );
    };
    el.onclick = e => {
      const x = e.target.closest('[data-x]')?.dataset.x;
      if (!x) return;
      if (x === 'reset') {
        reset();
        return show();
      }
      const r = ops[x]();
      log = `l = [${l.join(', ')}]`;
      show(x, r);
    };
    reset();
    show();
  },
};
VIZ.alias = {
  title: 'l3 = l1 ne copie pas la liste',
  html: () => `<div class="vz-seg" data-k></div><div data-v></div>`,
  init(el) {
    const show = k => {
      const al = k === 'a';
      $$(el, '[data-v]').innerHTML =
        vzCode(
          [
            'l1 = [1, 2, 3]',
            al ? 'l3 = l1' : 'l3 = l1.copy()    # ou list(l1), l1[:]',
            'l3.append(4)',
            'print(l1)   # ' + (al ? '[1, 2, 3, 4] 😱' : '[1, 2, 3]'),
          ],
          2,
        ) +
        vzMem(
          al
            ? [{ l: ['l1', 'l3'], v: '[1, 2, 3, 4]', c: 'new' }]
            : [
                { l: ['l1'], v: '[1, 2, 3]' },
                { l: ['l3'], v: '[1, 2, 3, 4]', c: 'new' },
              ],
        ) +
        vzNote(
          al
            ? 'Une seule liste, **deux étiquettes** : modifier via l3 modifie aussi ce que voit l1. `l1 is l3` → True.'
            : 'Deux listes distinctes : l3 est une **copie**. `l1 is l3` → False.',
        );
    };
    vzSeg(
      $$(el, '[data-k]'),
      [
        ['a', 'l3 = l1'],
        ['c', 'l3 = l1.copy()'],
      ],
      'a',
      show,
    );
    show('a');
  },
};

// ---------- tuples / ensembles ----------
VIZ.venn = {
  title: 'Opérations sur les ensembles',
  html: () => `<div class="vz-seg" data-k></div><div data-v></div>`,
  init(el) {
    const A = [1, 2, 3, 4],
      B = [3, 4, 5, 6];
    const O = {
      '|': ['union', x => A.includes(x) || B.includes(x)],
      '&': ['intersection', x => A.includes(x) && B.includes(x)],
      '-': ['différence', x => A.includes(x) && !B.includes(x)],
      '^': ['différence symétrique', x => A.includes(x) !== B.includes(x)],
    };
    const show = k => {
      const [nm, f] = O[k],
        c = x => (f(x) ? 'var(--accent)' : 'var(--fill)'),
        t = x => (f(x) ? 'var(--on-accent)' : 'var(--text)');
      const dot = (x, cx) =>
        `<circle cx="${cx}" cy="80" r="16" fill="${c(x)}"/><text x="${cx}" y="86" text-anchor="middle" fill="${t(x)}" font-weight="700">${x}</text>`;
      $$(el, '[data-v]').innerHTML =
        `<svg class="u-mw420" viewBox="0 0 340 160"><circle cx="125" cy="80" r="70" fill="none" stroke="var(--accent)" stroke-width="2"/><circle cx="215" cy="80" r="70" fill="none" stroke="var(--accent2)" stroke-width="2"/><text x="70" y="20" fill="var(--muted)">A</text><text x="262" y="20" fill="var(--muted)">B</text>${dot(1, 75)}${dot(2, 110)}${dot(3, 158)}${dot(4, 182)}${dot(5, 230)}${dot(6, 265)}</svg>` +
        `<div class="vz-out">A = {1, 2, 3, 4}\nB = {3, 4, 5, 6}\nA ${k} B → {${[1, 2, 3, 4, 5, 6].filter(f).join(', ')}}   # ${nm}</div>`;
    };
    vzSeg(
      $$(el, '[data-k]'),
      [
        ['|', 'A | B'],
        ['&', 'A & B'],
        ['-', 'A - B'],
        ['^', 'A ^ B'],
      ],
      '|',
      show,
    );
    show('|');
  },
  hint: 'Un ensemble n’a ni ordre ni doublons : set([1, 1, 2]) → {1, 2}.',
};

// ---------- dictionnaires ----------
VIZ.dict = {
  title: 'Construire un dictionnaire de fréquences',
  html: () =>
    `<div class="vz-row"><input class="u-grow" data-t value="le chat et le chien et le rat" aria-label="Phrase"></div><div data-v></div>`,
  init(el) {
    const run = () => {
      const w = $$(el, '[data-t]').value.trim().split(/\s+/).filter(Boolean).slice(0, 14),
        fr = [];
      const d = {};
      w.forEach((m, i) => {
        const had = m in d;
        d[m] = (d[m] || 0) + 1;
        fr.push([i, m, had, { ...d }]);
      });
      if (!fr.length) {
        $$(el, '[data-v]').innerHTML = '<p class="muted">Écris une phrase.</p>';
        return;
      }
      stepper(
        $$(el, '[data-v]'),
        fr,
        ([i, m, had, dd]) =>
          vzCode(
            [
              'freq = {}',
              'for mot in phrase.split():',
              '    if mot in freq:',
              '        freq[mot] += 1',
              '    else:',
              '        freq[mot] = 1',
            ],
            had ? 3 : 5,
          ) +
          vzCells(
            w,
            k => k === i,
            k => k > i,
          ) +
          `<table class="vz-table"><tr><th>clé</th><th>valeur</th></tr>${Object.entries(dd)
            .map(
              ([k, v]) =>
                `<tr><td>"${esc(k)}"</td><td class="${k === m ? (had ? 'rep' : 'add') : ''}">${v}</td></tr>`,
            )
            .join('')}</table>` +
          vzNote(
            had
              ? `"${m}" est **déjà une clé** : on **remplace** sa valeur par valeur + 1.`
              : `"${m}" n’est pas encore une clé : on l’**ajoute** avec la valeur 1.`,
          ),
      );
    };
    $$(el, '[data-t]').onchange = run;
    run();
  },
  hint: 'Change la phrase puis appuie sur Entrée. Vert = clé ajoutée, orange = valeur remplacée.',
};
VIZ.choix = {
  title: 'Quelle structure choisir ?',
  html: () => `<div class="vz-seg" data-k></div><div data-v></div>`,
  init(el) {
    const C = {
      l: [
        'liste `[ ]`',
        'Une suite ordonnée que je vais modifier (ajouter, trier…)',
        'notes = [12, 15, 9]',
      ],
      t: [
        'tuple `( )`',
        'Quelques valeurs fixes qui vont ensemble (coordonnées, domino)',
        'point = (3, 5)',
      ],
      s: [
        'ensemble `{ }`',
        'Éliminer les doublons, tester « est-ce dedans ? » très vite',
        'vus = {"a", "b"}',
      ],
      d: [
        'dictionnaire `{clé: valeur}`',
        'Retrouver une valeur à partir d’une clé (nom → note, mot → nombre)',
        'notes = {"Ana": 15}',
      ],
    };
    const show = k => {
      const [n, u, ex] = C[k];
      $$(el, '[data-v]').innerHTML =
        `<table class="vz-table"><tr><th></th><th>ordonné</th><th>modifiable</th><th>doublons</th><th>accès</th></tr>${[
          ['l', 'liste', '✓', '✓', '✓', 'indice'],
          ['t', 'tuple', '✓', '✗', '✓', 'indice'],
          ['s', 'ensemble', '✗', '✓', '✗', '—'],
          ['d', 'dict', '✓*', '✓', 'clés uniques', 'clé'],
        ]
          .map(
            ([id, ...r]) =>
              `<tr>${r.map(x => `<td class="${id === k ? 'hi' : ''}">${x}</td>`).join('')}</tr>`,
          )
          .join('')}</table>` + vzNote(`**${n}** : ${u}. Exemple : \`${ex}\``);
    };
    vzSeg(
      $$(el, '[data-k]'),
      [
        ['l', 'Une liste de notes à trier'],
        ['t', 'Des coordonnées (x, y)'],
        ['s', 'Sans doublons'],
        ['d', 'Nom → note'],
      ],
      'l',
      show,
    );
    show('l');
  },
  hint: '* un dict garde l’ordre d’insertion depuis Python 3.7.',
};

// ---------- exceptions ----------
VIZ.exception = {
  title: 'Une exception remonte la pile d’appels',
  html: () => `<div class="vz-seg" data-k></div><div data-v></div>`,
  init(el) {
    const show = k => {
      const t = k === 't';
      stepper(
        $$(el, '[data-v]'),
        [
          [['main', 'lire_age()', 'int("abc")'], 2, 'top', '`int("abc")` lève une **ValueError**.'],
          [
            ['main', 'lire_age()', 'int("abc") 💥'],
            2,
            'err',
            'Pas de `try` dans int : l’exception **remonte** vers lire_age.',
          ],
          [
            ['main', 'lire_age() 💥'],
            1,
            'err',
            'Pas de `try` dans lire_age non plus : elle remonte encore.',
          ],
          t
            ? [
                ['main ✓ except ValueError'],
                6,
                'ok',
                'Le `try` de main **attrape** l’erreur : on affiche un message, le programme continue.',
              ]
            : [
                ['main 💥'],
                5,
                'err',
                'Personne ne l’attrape : le programme **s’arrête** et affiche le Traceback (lu de bas en haut).',
              ],
        ],
        ([st, k2, c, n]) =>
          vzCode(
            [
              'def lire_age():',
              '    return int(input("Âge : "))',
              '',
              ...(t
                ? [
                    'try:',
                    '    age = lire_age()',
                    'except ValueError:',
                    '    print("Ce n’est pas un nombre")',
                  ]
                : ['age = lire_age()', '', 'print("fin")']),
            ],
            t ? (k2 === 6 ? 6 : k2 === 1 ? 1 : 4) : k2 === 5 ? 3 : 1,
          ) +
          `<div class="vz-stack">${st.map((f, i) => `<div class="vz-frame ${i === st.length - 1 ? c : ''}">${esc(f)}</div>`).join('')}</div>` +
          vzNote(n),
      );
    };
    vzSeg(
      $$(el, '[data-k]'),
      [
        ['n', 'Sans try'],
        ['t', 'Avec try / except'],
      ],
      'n',
      show,
    );
    show('n');
  },
};

// ---------- fichiers ----------
VIZ.modes = {
  title: 'Modes d’ouverture : r, w, a',
  html: () => `<div class="vz-seg" data-k></div><div data-v></div>`,
  init(el) {
    const M = {
      r: [
        'open("notes.txt", "r")',
        'Ligne 1\nLigne 2',
        'Lecture seule. Le fichier doit exister, sinon **FileNotFoundError**.',
        'lit : "Ligne 1\\nLigne 2"',
      ],
      w: [
        'open("notes.txt", "w")',
        'Nouvelle ligne',
        '**Écrase** tout le contenu (ou crée le fichier s’il n’existe pas).',
        'f.write("Nouvelle ligne")',
      ],
      a: [
        'open("notes.txt", "a")',
        'Ligne 1\nLigne 2\nNouvelle ligne',
        '**Ajoute** à la fin, sans rien effacer (crée le fichier s’il n’existe pas).',
        'f.write("\\nNouvelle ligne")',
      ],
    };
    const show = k => {
      const [o, after, n, act] = M[k];
      $$(el, '[data-v]').innerHTML =
        vzCode([`with ${o} as f:`, `    ${k === 'r' ? 'contenu = f.read()' : act}`], 1) +
        `<div class="vz-flow"><div><b>Avant</b><div class="vz-out">Ligne 1\nLigne 2</div></div><span class="arr">→</span><div class="hi"><b>Après</b><div class="vz-out">${esc(k === 'r' ? 'Ligne 1\nLigne 2' : after)}</div></div></div>` +
        vzNote(n + ' `with` ferme le fichier automatiquement.');
    };
    vzSeg(
      $$(el, '[data-k]'),
      [
        ['r', '"r" lire'],
        ['w', '"w" écrire'],
        ['a', '"a" ajouter'],
      ],
      'r',
      show,
    );
    show('r');
  },
};
VIZ.cesar = {
  title: 'Le chiffre de César',
  html: () =>
    `<div class="vz-row"><input data-t value="Bonjour" maxlength="30" aria-label="Texte"><label>décalage <b data-kv>3</b></label><input type="range" min="0" max="25" value="3" data-k aria-label="Décalage"></div><div data-v></div><div class="vz-out" data-o></div>`,
  init(el) {
    const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const show = () => {
      const k = +$$(el, '[data-k]').value,
        t = $$(el, '[data-t]').value;
      $$(el, '[data-kv]').textContent = k;
      const used = new Set(t.toUpperCase().replace(/[^A-Z]/g, ''));
      $$(el, '[data-v]').innerHTML = `<div class="u-scrollx">${vzCells(
        [...A],
        i => used.has(A[i]),
        () => false,
        () => '',
      )}${vzCells(
        [...A].map((_, i) => A[(i + k) % 26]),
        i => used.has(A[i]),
        () => false,
        () => '↑',
      )}</div>`;
      const enc = [...t]
        .map(c => {
          const up = c.toUpperCase(),
            i = A.indexOf(up);
          if (i < 0) return c;
          const r = A[(i + k) % 26];
          return c === up ? r : r.toLowerCase();
        })
        .join('');
      $$(el, '[data-o]').textContent =
        `"${t}" → "${enc}"\n# chr((ord(c) - ord('a') + ${k}) % 26 + ord('a'))`;
    };
    el.oninput = show;
    show();
  },
  hint: 'Le % 26 fait « tourner » l’alphabet : après Z on revient à A. Déchiffrer = décaler de 26 − k.',
};

// ---------- compléments de chaque leçon ----------
const LESSON_EXTRA = {
  intro: {
    viz: [[2, 'erreurs4']],
    situation:
      'Une recette de cuisine est un **algorithme** : des étapes précises, dans l’ordre. Le programme, c’est cette recette traduite dans une langue que la machine comprend (Python).',
    essentiel: [
      'Algorithme = la méthode ; programme = sa traduction dans un langage.',
      'Mode interactif (`>>>`) pour tester une ligne ; mode script (`.py`) pour un vrai programme.',
      '4 erreurs : **lexicale**, **syntaxe** (avant l’exécution), **exécution** (pendant), **sémantique** (aucun message, résultat faux).',
      'Un Traceback se lit **de bas en haut** : type d’erreur, message, puis numéro de ligne.',
    ],
  },
  bases: {
    viz: [
      [0, 'affectation'],
      [3, 'types'],
    ],
    situation:
      'Une variable, c’est comme un **post-it** collé sur une boîte : `age = 19` colle l’étiquette « age » sur la valeur 19. Recoller ailleurs ne change pas la boîte d’origine.',
    essentiel: [
      '`=` affecte : la droite est calculée **d’abord**, puis l’étiquette est collée.',
      '4 types de base : `int`, `float`, `str`, `bool`. `type(x)` te le dit.',
      '`input()` renvoie **toujours** un `str` : convertis avec `int()` ou `float()`.',
      'Échanger : `a, b = b, a`.',
    ],
  },
  operateurs: {
    viz: [
      [1, 'divmod'],
      [2, 'priorite'],
    ],
    situation:
      'Convertir 135 secondes en « 2 min 15 s », savoir si un nombre est pair (`n % 2 == 0`), répartir 17 élèves en groupes de 5 : `//` et `%` servent tout le temps.',
    essentiel: [
      '`/` donne toujours un float ; `//` le quotient entier ; `%` le reste.',
      'Priorités : `**` > `* / // %` > `+ -` > comparaisons > `not` > `and` > `or`. À égalité : de gauche à droite.',
      '`and` / `or` sont **paresseux** : le second membre n’est évalué que si nécessaire.',
      'Ne compare jamais deux float avec `==` : `abs(a - b) < 1e-9`.',
    ],
  },
  fonctions: {
    viz: [
      [1, 'printreturn'],
      [6, 'pile'],
    ],
    situation:
      'Une fonction, c’est une **machine** : on lui donne des ingrédients (paramètres), elle rend un produit (`return`). Une machine à café qui « affiche » un café sur un écran ne te donne rien à boire : c’est la différence entre `print` et `return`.',
    essentiel: [
      '`def nom(params):` définit ; `nom(args)` appelle.',
      '`return` **renvoie** une valeur et **arrête** la fonction. Sans `return` : `None`.',
      'À l’examen, « renvoyer » = `return`, jamais `print`.',
      '`return a > b` plutôt que `if a > b: return True else: return False`.',
      'Les paramètres par défaut se placent **après** les autres.',
    ],
  },
  muable: {
    viz: [
      [1, 'param'],
      [4, 'portee'],
    ],
    situation:
      'Partager un Google Doc (objet muable) : si ton ami le modifie, tu vois la modification. Lui envoyer une **copie PDF** : il ne peut rien changer chez toi.',
    essentiel: [
      'Immuables : `int`, `float`, `str`, `bool`, `tuple`. Muables : `list`, `dict`, `set`.',
      'Modifier l’objet (`l.append`) ≠ déplacer l’étiquette (`l = ...`).',
      'Une fonction qui modifie une liste reçue a un **effet de bord** visible dehors.',
      '`mots = mots.append(x)` met `None` dans mots !',
      'Une affectation dans une fonction crée une variable **locale**.',
    ],
  },
  modules: {
    viz: [[0, 'modules']],
    situation:
      'Un module, c’est une **boîte à outils** : plutôt que de fabriquer ton tournevis, tu ouvres la boîte `math` et tu prends `sqrt`.',
    essentiel: [
      '`import math` puis `math.sqrt(x)` : la forme la plus claire.',
      '`random.randint(a, b)` inclut **a et b** ; `random.choice`, `shuffle` (modifie), `sample` (renvoie).',
      'Ton propre module = un fichier `.py` importé par son nom (sans `.py`).',
      '`if __name__ == "__main__":` : code exécuté seulement si le fichier est lancé directement.',
      'Une docstring `"""..."""` sous le `def` documente la fonction.',
    ],
  },
  conditions: {
    viz: [[0, 'ifflow']],
    situation:
      'Un distributeur de boissons : **si** tu as mis assez d’argent **et** que la boisson est disponible, il la sert ; **sinon si** il manque de l’argent, il affiche « Crédit insuffisant » ; **sinon** « Épuisé ».',
    essentiel: [
      '`if` / `elif` / `else` : **un seul** bloc exécuté, le premier dont la condition est vraie.',
      'La condition la plus contraignante en premier.',
      'Plusieurs `if` indépendants peuvent **tous** s’exécuter, contrairement à `elif`.',
      '`in` teste l’appartenance : `if c in "aeiouy":`.',
      'Sont « faux » : `0`, `""`, `[]`, `None`, `False`.',
    ],
  },
  boucles: {
    viz: [
      [3, 'range'],
      [5, 'accu'],
    ],
    situation:
      'Un code PIN : on **redemande tant que** le code est faux (`while`). Distribuer une copie à **chacun** des 25 élèves de la liste : `for`.',
    essentiel: [
      '`while condition:` quand on ne sait pas combien de tours ; `for` quand on parcourt une séquence connue.',
      '`range(a, b)` va de a à **b − 1** ; `range(n)` de 0 à n − 1.',
      'Un accumulateur s’initialise **avant** la boucle.',
      '`enumerate(l)` donne `(indice, valeur)`.',
      'Dans un `while`, la condition doit pouvoir devenir fausse, sinon boucle infinie.',
    ],
  },
  imbrication: {
    viz: [
      [0, 'nested'],
      [4, 'recursion'],
    ],
    situation:
      'Un tableau de cinéma : pour **chaque rangée**, on parcourt **chaque siège**. C’est une boucle dans une boucle.',
    essentiel: [
      'La boucle interne fait **tous ses tours** pour chaque tour de l’externe : n × m répétitions.',
      'Le `print()` vide après la boucle interne passe à la ligne.',
      'Une fonction récursive s’appelle elle-même sur un problème **plus petit**.',
      'Toujours un **cas de base** qui arrête la récursion, sinon RecursionError.',
    ],
  },
  chaines: {
    viz: [[0, 'slicing']],
    situation:
      'Extraire l’année de « 2025-01-14 » (`date[:4]`), vérifier qu’un mot de passe contient un chiffre, mettre un nom en majuscules : les chaînes sont partout.',
    essentiel: [
      'Indices de 0 à `len(s) - 1` ; `s[-1]` = dernier caractère.',
      '`s[a:b]` : de a inclus à b **exclu**. `s[::-1]` inverse.',
      'Les méthodes (`upper`, `replace`, `strip`…) **renvoient** une nouvelle chaîne : `s = s.upper()`.',
      'Une chaîne est **immuable** : `s[0] = "X"` → TypeError.',
      '`ord("a")` → 97, `chr(97)` → "a".',
    ],
  },
  listes: {
    viz: [
      [1, 'listops'],
      [2, 'alias'],
    ],
    situation:
      'Ta liste de courses : tu ajoutes (`append`), tu barres (`remove`), tu tries par rayon (`sort`). Si tu la photocopies (`copy`), barrer sur la copie ne change pas l’original.',
    essentiel: [
      '`append`, `insert`, `remove`, `sort`, `reverse` **modifient** et renvoient `None`.',
      '`sorted(l)`, `len(l)`, `l.index(x)`, `l.count(x)` **renvoient** une valeur sans modifier.',
      '`l3 = l1` ne copie pas : utilise `l1.copy()` ou `list(l1)`.',
      'Pour modifier les éléments : `for i in range(len(l)): l[i] = ...`.',
      '`[x * 2 for x in l if x > 0]` : compréhension.',
    ],
  },
  tuples: {
    viz: [[3, 'venn']],
    situation:
      'Les coordonnées GPS (latitude, longitude) ne changent pas : un **tuple**. La liste des pays visités sans doublon : un **ensemble**.',
    essentiel: [
      'Tuple `(a, b)` : immuable, ordonné ; `(5,)` pour un seul élément.',
      'Déballage : `x, y = point` ; le nombre de variables doit correspondre.',
      'Ensemble `{...}` : pas d’ordre, pas de doublons ; `set()` pour un ensemble vide.',
      '`|` union, `&` intersection, `-` différence, `^` différence symétrique.',
    ],
  },
  dicos: {
    viz: [
      [3, 'dict'],
      [5, 'choix'],
    ],
    situation:
      'Un **répertoire téléphonique** : on cherche par **nom** (la clé) pour trouver le numéro (la valeur), pas par position.',
    essentiel: [
      '`d[k] = v` **ajoute** si k est nouvelle, **remplace** sinon.',
      '`d[k]` sur une clé absente → KeyError ; `d.get(k, défaut)` est sûr.',
      'Parcours : `for k, v in d.items():`.',
      'Ne supprime pas de clé pendant un parcours : parcours `list(d)`.',
      'Fréquences : `d[x] = d.get(x, 0) + 1`.',
    ],
  },
  exceptions: {
    viz: [[4, 'exception']],
    situation:
      'Un GPS qui tombe sur une route fermée ne plante pas : il **gère l’imprévu** et recalcule. `try` / `except`, c’est prévoir l’imprévu.',
    essentiel: [
      '`try:` le code risqué ; `except TypeErreur:` la réaction.',
      'Attrape une erreur **précise** (`ValueError`), pas tout.',
      'TypeError : mauvais type ; ValueError : bon type, mauvaise valeur.',
      '`raise ValueError("message")` signale une erreur toi-même.',
      'Non attrapée, l’exception remonte la pile jusqu’à arrêter le programme.',
    ],
  },
  fichiers: {
    viz: [
      [0, 'modes'],
      [1, 'cesar'],
    ],
    situation:
      'Sauvegarder les meilleurs scores d’un jeu : sans fichier, tout disparaît à la fermeture du programme.',
    essentiel: [
      '`with open(nom, mode, encoding="utf-8") as f:` ferme le fichier tout seul.',
      '`"r"` lit (le fichier doit exister), `"w"` **écrase**, `"a"` ajoute à la fin.',
      '`f.read()` tout, `f.readlines()` une liste de lignes, `for ligne in f:` ligne par ligne.',
      '`f.write()` n’ajoute pas de `\\n` : à toi de le mettre.',
      '`ligne.strip()` enlève le `\\n` de fin.',
    ],
  },
};
