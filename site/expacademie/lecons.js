const LESSON_APP = 'ExpAcadémie';
// ExpAcadémie : schémas interactifs et compléments de chaque leçon (théorie). Moteur : ../commun/lecon.js
const LESSON_EXAM_TITLE = 'À l’examen';
const $$ = (el, s) => el.querySelector(s);
const vzPick = (el, parts, cur, show) => {
  vzSeg($$(el, '[data-k]'), parts, cur, show);
  show(cur);
};

// ---------- intro ----------
VIZ.couches = {
  title: 'Les couches d’un système informatique',
  html: () => `<div class="u-col vz-stack" data-s></div><p class="vz-note" data-n></p>`,
  init(el) {
    const L = [
      ['👤 Utilisateur', 'Toi : tu cliques, tu tapes des commandes.'],
      [
        '🧩 Applications',
        'Firefox, VS Code, `ls`… Elles ne parlent **jamais directement** au matériel.',
      ],
      [
        '🐚 Shell / interface graphique',
        'Traduit tes actions en demandes au système (le shell lance les programmes).',
      ],
      [
        '⚙️ Noyau (kernel)',
        'Le cœur de l’OS : gère le CPU, la mémoire, les fichiers et les périphériques. Les programmes lui parlent par des **appels système**.',
      ],
      ['🔌 Pilotes', 'Un pilote par périphérique : il masque ses spécificités au reste du noyau.'],
      ['🖥️ Matériel', 'CPU, RAM, disque, clavier, écran, réseau.'],
    ];
    const show = k => {
      el.querySelectorAll('[data-s] > div').forEach((d, i) => d.classList.toggle('top', i === k));
      $$(el, '[data-n]').innerHTML = md(L[k][1]);
    };
    $$(el, '[data-s]').innerHTML = L.map(
      ([t], i) =>
        `<div class="vz-frame" style="cursor:pointer;margin-left:${i > 2 ? 0 : (3 - i) * 0}px" data-i="${i}">${t}</div>`,
    ).join('');
    $$(el, '[data-s]').onclick = e => {
      const d = e.target.closest('[data-i]');
      if (d) show(+d.dataset.i);
    };
    show(3);
  },
  hint: 'Clique sur une couche. Une distribution (Ubuntu, Debian…) = le noyau Linux + des applications + des outils d’installation.',
};
VIZ.cmdparts = {
  title: 'Décortiquer une commande',
  html: () =>
    `<div class="vz-row"><input class="u-grow vz-mono" data-i value="head -n 3 notes.txt" aria-label="Commande"></div><div class="vz-seg">${['ls -l -a /home', 'ls -la ~', 'head -n 3 notes.txt', 'sort -t "," -k 2 -n f.csv', 'find . -name "*.txt"', 'cp -r src dst'].map(x => `<button class="vz-btn" data-x='${esc(x)}'>${esc(x)}</button>`).join('')}</div><div data-v></div>`,
  init(el) {
    const VAL = ['-n', '-k', '-t', '-d', '-f', '-name', '-type', '-size', '-c', '-s', '-m'];
    const C = {
      cmd: ['#0a84ff', 'commande'],
      opt: ['#bf5af2', 'option'],
      par: ['#ff9f0a', 'paramètre d’option'],
      arg: ['#34c759', 'argument'],
    };
    const show = () => {
      const t = $$(el, '[data-i]').value.match(/"[^"]*"|'[^']*'|\S+/g) || [];
      const k = t.map((w, i) =>
        !i ? 'cmd' : w.startsWith('-') ? 'opt' : VAL.includes(t[i - 1]) ? 'par' : 'arg',
      );
      $$(el, '[data-v]').innerHTML =
        `<div class="vz-cells">${t.map((w, i) => `<div class="vz-cell"><span class="c" style="background:${C[k[i]][0]}26;border-color:${C[k[i]][0]}">${esc(w)}</span><span class="i">${C[k[i]][1]}</span></div>`).join('')}</div>` +
        vzNote(
          k.includes('opt')
            ? 'Une **option** commence par `-` (courte : `-l`) ou `--` (longue : `--all`) et modifie le comportement. Plusieurs options courtes se combinent : `-la` = `-l -a`.'
            : 'Le **premier mot** est la commande ; les suivants sont ses arguments, séparés par des espaces.',
        );
    };
    $$(el, '[data-i]').oninput = show;
    el.querySelectorAll('[data-x]').forEach(
      b =>
        (b.onclick = () => {
          $$(el, '[data-i]').value = b.dataset.x;
          show();
        }),
    );
    show();
  },
};

// ---------- arborescence ----------
VIZ.arbre = {
  title: 'Chemins absolus et relatifs',
  html: () => `<div data-v></div>`,
  init(el) {
    const T = [
      '/',
      '/bin',
      '/etc',
      '/home',
      '/home/lea',
      '/home/lea/cours',
      '/home/lea/cours/exp1',
      '/home/lea/cours/dev1',
      '/home/lea/Documents',
      '/home/sam',
      '/tmp',
    ];
    let cwd = '/home/lea/cours/exp1',
      dst = '/home/lea/Documents';
    const rel = (a, b) => {
      const A = a.split('/').filter(Boolean),
        B = b.split('/').filter(Boolean);
      let i = 0;
      while (i < A.length && A[i] === B[i]) i++;
      const r = [...Array(A.length - i).fill('..'), ...B.slice(i)].join('/');
      return r || '.';
    };
    const tilde = p => (p.startsWith('/home/lea') ? '~' + p.slice(9) : null);
    const show = () => {
      $$(el, '[data-v]').innerHTML =
        `<div class="u-mono u-lh19">${T.map(p => {
          const d = p === '/' ? 0 : p.split('/').length - 1,
            n = p === '/' ? '/' : p.split('/').pop();
          return `<div style="padding-left:${d * 22}px">${d ? '└─ ' : ''}<button class="vz-btn" data-p="${p}" style="padding:2px 9px;${p === cwd ? 'background:var(--accent-fill);color:var(--on-accent)' : p === dst ? 'outline:2px solid #34c759' : ''}">${p === cwd ? '📍 ' : '📁 '}${esc(n)}</button></div>`;
        }).join('')}</div>` +
        `<div class="vz-out">$ pwd\n${cwd}\n\n# aller dans ${dst} :\ncd ${dst}${' '.repeat(Math.max(1, 30 - dst.length))}# absolu : part de /\ncd ${rel(cwd, dst)}${' '.repeat(Math.max(1, 30 - rel(cwd, dst).length))}# relatif : part d’ici${tilde(dst) ? `\ncd ${tilde(dst)}${' '.repeat(Math.max(1, 30 - tilde(dst).length))}# ~ = ton home` : ''}</div>` +
        `<div class="row"><button class="vz-btn" data-go>📍 Y aller (cd)</button></div>` +
        vzNote(
          '`..` = le dossier parent, `.` = le dossier courant. Clique un dossier pour le choisir comme destination.',
        );
    };
    el.onclick = e => {
      const p = e.target.closest('[data-p]')?.dataset.p;
      if (p) {
        dst = p;
        show();
      }
      if (e.target.closest('[data-go]')) {
        cwd = dst;
        show();
      }
    };
    show();
  },
};

// ---------- commandes ----------
VIZ.globs = {
  title: 'Les jokers (globs)',
  html: () =>
    `<div class="vz-row"><input class="vz-mono" data-i value="*.txt" aria-label="Motif"><span class="vz-seg">${['*', '*.txt', 'photo?.jpg', '[abc]*', '*[0-9]*', '.*'].map(x => `<button class="vz-btn" data-x="${x}">${x}</button>`).join('')}</span></div><div data-v></div>`,
  init(el) {
    const F = [
      'notes.txt',
      'cours.txt',
      'photo1.jpg',
      'photo12.jpg',
      'photo2.jpg',
      'a.c',
      'b.c',
      'archive.tar',
      'TD1.pdf',
      '.bashrc',
      '.cache.txt',
    ];
    const re = p =>
      new RegExp(
        '^' +
          p
            .replace(/[.+^${}()|\\]/g, '\\$&')
            .replace(/\*/g, '.*')
            .replace(/\?/g, '.') +
          '$',
      );
    const show = () => {
      const p = $$(el, '[data-i]').value;
      let r;
      try {
        r = re(p);
      } catch {
        r = /$^/;
      }
      const ok = f => r.test(f) && (!f.startsWith('.') || p.startsWith('.')),
        m = F.filter(ok);
      $$(el, '[data-v]').innerHTML =
        vzCells(
          F,
          i => ok(F[i]),
          i => !ok(F[i]),
          () => '',
        ) +
        `<div class="vz-out">$ ls ${esc(p)}\n${m.length ? m.join('  ') : `ls: cannot access '${esc(p)}': No such file or directory`}</div>` +
        vzNote(
          '`*` = n’importe quelle suite (même vide), `?` = **un** caractère, `[abc]` = un caractère parmi a, b, c. Les fichiers cachés (`.`) ne sont pris que si le motif commence par un point. C’est le **shell** qui remplace le motif avant de lancer la commande.',
        );
    };
    $$(el, '[data-i]').oninput = show;
    el.querySelectorAll('[data-x]').forEach(
      b =>
        (b.onclick = () => {
          $$(el, '[data-i]').value = b.dataset.x;
          show();
        }),
    );
    show();
  },
};

// ---------- droits ----------
VIZ.droits = {
  title: 'rwx ↔ octal',
  html: () =>
    `<table class="vz-table" data-t></table><div class="vz-row"><label>octal <input class="u-w70 vz-mono" data-o value="750" maxlength="3"></label></div><div class="vz-out" data-r></div>`,
  init(el) {
    let m = 0o750;
    const draw = () => {
      $$(el, '[data-t]').innerHTML =
        `<tr><th></th><th>r (4)</th><th>w (2)</th><th>x (1)</th><th>=</th></tr>${[
          ['u', 'propriétaire', 6],
          ['g', 'groupe', 3],
          ['o', 'autres', 0],
        ]
          .map(
            ([w, n, s]) =>
              `<tr><th>${w} · ${n}</th>${[4, 2, 1].map(b => `<td><input type="checkbox" data-b="${b << s}" ${m & (b << s) ? 'checked' : ''} aria-label="${w} ${b}"></td>`).join('')}<td class="hi">${(m >> s) & 7}</td></tr>`,
          )
          .join('')}`;
      $$(el, '[data-o]').value = m.toString(8).padStart(3, '0');
      $$(el, '[data-r]').textContent =
        `$ chmod ${m.toString(8).padStart(3, '0')} fichier\n$ ls -l fichier\n${shModeStr({ type: 'f', mode: m })} 1 lea etudiants 120 janv. 14 14:30 fichier`;
    };
    $$(el, '[data-t]').onchange = e => {
      const b = +e.target.dataset.b;
      if (b) {
        m ^= b;
        draw();
      }
    };
    $$(el, '[data-o]').oninput = e => {
      if (/^[0-7]{3}$/.test(e.target.value)) {
        m = parseInt(e.target.value, 8);
        draw();
      }
    };
    draw();
  },
  hint: 'Sur un dossier : r = lister son contenu, w = créer/supprimer dedans, x = y entrer (cd).',
};
VIZ.chmodsym = {
  title: 'chmod en notation symbolique',
  html: () =>
    `<div class="vz-row vz-mono">chmod <input class="u-w140 vz-mono" data-i value="u+x,o-r" aria-label="Mode symbolique"> fichier <span class="vz-seg">${['u+x', 'go-w', 'o-r', 'g=rwx', 'a+r', 'u-wx+r'].map(x => `<button class="vz-btn" data-x="${x}">${x}</button>`).join('')}</span></div><div class="vz-out" data-o></div>`,
  init(el) {
    const show = () => {
      const v = $$(el, '[data-i]').value,
        n = { mode: 0o644 };
      let ok = true;
      for (const part of v.split(',')) {
        const r = part.match(/^([ugoa]*)((?:[+\-=][rwx]*)+)$/);
        if (!r) {
          ok = false;
          break;
        }
        const who = new Set((r[1] || 'a').replace('a', 'ugo'));
        for (const [, op, bs] of r[2].matchAll(/([+\-=])([rwx]*)/g)) {
          const bits =
            (bs.includes('r') ? 4 : 0) | (bs.includes('w') ? 2 : 0) | (bs.includes('x') ? 1 : 0);
          for (const w of who) {
            const s = { u: 6, g: 3, o: 0 }[w],
              b = bits << s;
            n.mode = op === '+' ? n.mode | b : op === '-' ? n.mode & ~b : (n.mode & ~(7 << s)) | b;
          }
        }
      }
      $$(el, '[data-o]').textContent = ok
        ? `avant : -rw-r--r--  (644)\naprès : ${shModeStr({ type: 'f', mode: n.mode })}  (${n.mode.toString(8)})`
        : `chmod: invalid mode: '${v}'`;
    };
    $$(el, '[data-i]').oninput = show;
    el.querySelectorAll('[data-x]').forEach(
      b =>
        (b.onclick = () => {
          $$(el, '[data-i]').value = b.dataset.x;
          show();
        }),
    );
    show();
  },
  hint: 'qui (u, g, o, a) + opération (+ ajoute, − retire, = fixe) + droits (r, w, x). umask 022 : 666 − 022 = 644 (fichiers), 777 − 022 = 755 (dossiers).',
};

// ---------- redirections ----------
VIZ.flux = {
  title: 'Les trois flux et leurs redirections',
  html: () => `<div class="vz-seg" data-k></div><div data-v></div>`,
  init(el) {
    const R = {
      '': [
        '⌨️ clavier',
        '🖥️ écran',
        '🖥️ écran',
        'Par défaut : on lit le clavier, résultats et erreurs vont à l’écran.',
      ],
      '> res.txt': [
        '⌨️ clavier',
        '📄 res.txt (écrasé)',
        '🖥️ écran',
        '`>` envoie la sortie standard dans un fichier, **en l’écrasant**. Les erreurs restent à l’écran.',
      ],
      '>> res.txt': [
        '⌨️ clavier',
        '📄 res.txt (ajout à la fin)',
        '🖥️ écran',
        '`>>` **ajoute** à la fin du fichier.',
      ],
      '2> err.txt': [
        '⌨️ clavier',
        '🖥️ écran',
        '📄 err.txt',
        '`2>` redirige le flux n° 2 : les **erreurs**.',
      ],
      '< data.txt': [
        '📄 data.txt',
        '🖥️ écran',
        '🖥️ écran',
        '`<` : la commande lit le fichier à la place du clavier.',
      ],
      '> tout.txt 2>&1': [
        '⌨️ clavier',
        '📄 tout.txt',
        '📄 tout.txt (comme 1)',
        '`2>&1` : « envoie 2 là où va déjà 1 ». L’ordre compte : d’abord `> tout.txt`.',
      ],
      '2> /dev/null': [
        '⌨️ clavier',
        '🖥️ écran',
        '🕳️ /dev/null (jeté)',
        '`/dev/null` est une poubelle : les erreurs disparaissent.',
      ],
    };
    const show = k => {
      const [i, o, e, n] = R[k];
      $$(el, '[data-v]').innerHTML =
        `<div class="vz-out">$ cmd ${esc(k)}</div><div class="u-mt10 vz-flow"><div class="${k.includes('<') ? 'hi' : ''}"><small>0 · stdin</small><br>${i}</div><span class="arr">→</span><div><b>⚙️ cmd</b></div><span class="arr">→</span><div class="u-stack"><div class="vz-frame ${/^>|^> |>>|> tout/.test(k) ? 'top' : ''}"><small>1 · stdout</small> → ${o}</div><div class="vz-frame ${k.includes('2') ? 'err' : ''}"><small>2 · stderr</small> → ${e}</div></div></div>` +
        vzNote(n);
    };
    vzPick(
      el,
      Object.keys(R).map(k => [k, k || 'aucune']),
      '',
      show,
    );
  },
};
VIZ.tuyau = {
  title: 'Le tuyau | : la sortie de l’une devient l’entrée de la suivante',
  init(el) {
    const F = ['pomme', 'kiwi', 'banane', 'kiwi', 'pomme', 'kiwi', 'poire'];
    const s1 = [...F].sort(),
      cnt = [];
    s1.forEach(x => {
      const l = cnt[cnt.length - 1];
      l && l[1] === x ? l[0]++ : cnt.push([1, x]);
    });
    const s3 = [...cnt].sort((a, b) => b[0] - a[0] || a[1].localeCompare(b[1])),
      fmt = c => c.map(([n, x]) => `${String(n).padStart(7)} ${x}`);
    const st = [
      ['cat fruits.txt', F, 'Le fichier, ligne par ligne.'],
      ['sort', s1, '`sort` trie : les doublons deviennent **voisins**.'],
      [
        'uniq -c',
        fmt(cnt),
        '`uniq -c` fusionne les lignes **voisines** identiques et compte (d’où le `sort` avant !).',
      ],
      ['sort -nr', fmt(s3), '`-n` numérique, `-r` du plus grand au plus petit.'],
      [
        'head -n 1',
        fmt(s3).slice(0, 1),
        'On ne garde que la première ligne : le fruit le plus fréquent.',
      ],
    ];
    stepper(
      el,
      st.map((_, i) => i),
      i =>
        `<div class="vz-flow">${st.map(([c], k) => `${k ? '<span class="arr">|</span>' : ''}<div class="${k === i ? 'hi' : ''}" style="${k > i ? 'opacity:.4' : ''};min-width:90px"><code>${esc(c)}</code></div>`).join('')}</div><div class="vz-out">${esc(st[i][1].join('\n'))}</div>${vzNote(st[i][2])}`,
    );
  },
};

// ---------- noyau ----------
VIZ.appel = {
  title: 'Un appel système : lire un fichier',
  init: el =>
    stepper(
      el,
      [
        [
          0,
          '👤 mode utilisateur',
          'Le programme (ring 3) veut lire `notes.txt`. Il n’a **pas le droit** d’accéder au disque lui-même.',
        ],
        [
          1,
          '⚙️ mode noyau',
          'Il fait l’**appel système** `open` puis `read` (n° 0) : le CPU passe en **mode noyau** (ring 0).',
        ],
        [
          2,
          '⚙️ mode noyau',
          'Le noyau vérifie les droits et demande au **pilote** du disque. Le processus est **bloqué** pendant la lecture.',
        ],
        [
          3,
          '🔔 interruption',
          'Le disque a fini : il envoie une **interruption**. Le noyau copie les données et rend le processus **prêt**.',
        ],
        [0, '👤 mode utilisateur', 'Retour en mode utilisateur avec les données ; puis `close`.'],
      ],
      ([k, mode, n]) =>
        `<div class="vz-flow">${['📄 programme', '⚙️ noyau', '🔌 pilote', '💽 disque'].map((x, i) => `${i ? '<span class="arr">⇄</span>' : ''}<div class="${i === k ? 'hi' : ''}">${x}</div>`).join('')}</div><p class="u-mt10 chip">${mode}</p>${vzNote(n)}`,
    ),
};
VIZ.boot = {
  title: 'Le démarrage en deux étapes',
  init: el =>
    stepper(
      el,
      [
        [
          0,
          'Mise sous tension : le CPU exécute le **firmware** (BIOS ou UEFI) stocké en **ROM**. Il teste le matériel.',
        ],
        [1, 'Le firmware trouve et charge le **bootloader** (Grub, Lilo ; NTLDR sous Windows).'],
        [2, 'Le bootloader **charge le noyau de l’OS en RAM** et lui passe la main.'],
        [
          3,
          'Le noyau démarre le premier processus, **init / systemd (pid 1)**, qui lance les **démons** puis l’écran de connexion.',
        ],
      ],
      ([k, n]) =>
        `<div class="vz-flow">${['🔌 Firmware (ROM)', '🥾 Bootloader', '⚙️ Noyau → RAM', '🌱 systemd · démons'].map((x, i) => `${i ? '<span class="arr">→</span>' : ''}<div class="${i === k ? 'hi' : ''}" style="${i > k ? 'opacity:.4' : ''}">${x}</div>`).join('')}</div>${vzNote(n)}`,
    ),
};
VIZ.rings = {
  title: 'Les anneaux de protection',
  html: () => `<div class="vz-seg" data-k></div><div data-v></div>`,
  init(el) {
    const show = k => {
      const r0 = k === '0';
      $$(el, '[data-v]').innerHTML =
        `<svg class="u-img260" viewBox="0 0 240 240"><circle cx="120" cy="120" r="110" fill="${r0 ? 'var(--fill)' : 'color-mix(in srgb, var(--accent) 30%, transparent)'}" stroke="var(--line)"/><circle cx="120" cy="120" r="80" fill="var(--fill)" stroke="var(--line)"/><circle cx="120" cy="120" r="50" fill="var(--fill)" stroke="var(--line)"/><circle cx="120" cy="120" r="28" fill="${r0 ? 'color-mix(in srgb, var(--accent) 55%, transparent)' : 'var(--fill)'}" stroke="var(--line)"/>
        <text x="120" y="125" text-anchor="middle" fill="var(--text)" font-weight="700">0</text><text x="120" y="83" text-anchor="middle" fill="var(--muted)">1</text><text x="120" y="54" text-anchor="middle" fill="var(--muted)">2</text><text x="120" y="25" text-anchor="middle" fill="var(--text)" font-weight="700">3</text></svg>` +
        vzNote(
          r0
            ? '**Ring 0** : le noyau. Tous les droits sur le matériel et la mémoire.'
            : '**Ring 3** : les programmes utilisateur. Accès limité : pour toucher au matériel, ils doivent passer par un **appel système**.',
        );
    };
    vzPick(
      el,
      [
        ['3', 'Ring 3 · programmes'],
        ['0', 'Ring 0 · noyau'],
      ],
      '3',
      show,
    );
  },
};

// ---------- disque ----------
VIZ.blocs = {
  title: 'Allocation contiguë ou par blocs',
  html: () => `<div class="vz-seg" data-k></div><div data-v></div>`,
  init(el) {
    const col = { A: '#0a84ff', B: '#ff9f0a', C: '#bf5af2', D: '#34c759' };
    const disk = (d, n) =>
      `<div class="vz-cells">${d.map((x, i) => `<div class="vz-cell"><span class="c" style="${x ? `background:${col[x]};color:#111` : ''}">${x || '·'}</span><span class="i">${i}</span></div>`).join('')}</div>${vzNote(n)}`;
    const show = k => {
      const c = k === 'c',
        base = 'AAAABBBCCCC'.split('').concat(Array(5).fill(''));
      const del = base.map(x => (x === 'B' ? '' : x)),
        add = [...del];
      let ok = true;
      if (c) {
        ok = false;
      } else {
        let n = 5;
        add.forEach((x, i) => {
          if (!x && n) {
            add[i] = 'D';
            n--;
          }
        });
      }
      stepper(
        $$(el, '[data-v]'),
        [
          [base, 'Disque de 16 blocs : A (4), B (3) et C (4).'],
          [del, 'On supprime **B** : un trou de 3 blocs au milieu.'],
          [
            c ? del : add,
            c
              ? '❌ On veut écrire **D (5 blocs)** : 8 blocs libres au total, mais **aucun trou de 5 consécutifs**. C’est la **fragmentation externe**.'
              : '✅ **D (5 blocs)** se répartit dans les blocs libres (3 + 2). Plus souple, mais le fichier D est **fragmenté** (lecture plus lente sur HDD).',
          ],
        ],
        ([d, n]) => disk(d, n),
      );
    };
    vzPick(
      el,
      [
        ['c', 'Contiguë'],
        ['b', 'Par blocs'],
      ],
      'c',
      show,
    );
  },
};
VIZ.fat = {
  title: 'Suivre un fichier dans la FAT',
  init(el) {
    const FAT = { 2: 5, 5: 3, 3: 9, 9: -1 },
      chain = [2, 5, 3, 9],
      data = { 2: 'Bon', 5: 'jou', 3: 'r à', 9: ' tous' };
    stepper(
      el,
      chain.map((_, i) => i),
      i =>
        `<p class="vz-legend">Répertoire : <b>salut.txt → bloc de départ 2</b></p><table class="vz-table"><tr><th>bloc</th>${Array.from({ length: 11 }, (_, k) => `<th>${k}</th>`).join('')}</tr><tr><th>FAT</th>${Array.from({ length: 11 }, (_, k) => `<td class="${k === chain[i] ? 'hi' : chain.slice(0, i).includes(k) ? 'add' : ''}">${FAT[k] ?? (k < 2 ? '' : '0')}</td>`).join('')}</tr></table>` +
        `<div class="vz-out">contenu lu : "${chain
          .slice(0, i + 1)
          .map(b => data[b])
          .join('')}"</div>` +
        vzNote(
          FAT[chain[i]] === -1
            ? `Bloc ${chain[i]} : l’entrée vaut **-1** → c’est le dernier bloc. Fichier entièrement lu.`
            : `Bloc ${chain[i]} lu. L’entrée ${chain[i]} de la FAT indique le **bloc suivant** : ${FAT[chain[i]]}.`,
        ),
    );
  },
  hint: '0 = bloc libre. Avec les inodes (Unix), l’inode contient directement la liste des blocs du fichier.',
};

// ---------- processus ----------
VIZ.procarbre = {
  title: 'Chaque processus a un parent',
  init: el =>
    stepper(
      el,
      [
        [
          ['systemd (1)'],
          'Au démarrage, le noyau lance **systemd** (ou init) : pid **1**, l’ancêtre de tous.',
        ],
        [['systemd (1)', 'sshd (512)'], 'systemd lance les démons, comme sshd.'],
        [
          ['systemd (1)', 'sshd (512)', 'bash (1203)'],
          'Tu te connectes : un **bash** est créé. Son ppid (parent) est 512.',
        ],
        [
          ['systemd (1)', 'sshd (512)', 'bash (1203)', 'ls (1250)'],
          'Tu tapes `ls` : bash crée un **processus fils** (fork) qui exécute le programme ls.',
        ],
        [
          ['systemd (1)', 'sshd (512)', 'bash (1203)'],
          '`ls` se termine (exit) : le bash reprend la main. Le programme sur disque, lui, reste : un **processus** est un programme **en cours d’exécution**.',
        ],
      ],
      ([t, n]) =>
        `<div class="u-mono">${t.map((p, i) => `<div style="padding-left:${i * 26}px;margin:4px 0">${i ? '└─ ' : ''}<span class="u-ib-pad vz-frame ${i === t.length - 1 ? 'top' : ''}">${p}</span></div>`).join('')}</div>${vzNote(n)}`,
    ),
  hint: 'Voir l’arbre réel : `pstree` ou `ps -ef` (colonnes PID et PPID).',
};

// ---------- ordonnancement ----------
VIZ.etats = {
  title: 'Les états d’un processus',
  html: () => `<div data-v></div>`,
  init(el) {
    const T = [
      ['pret', 'elu', 'Élection par l’ordonnanceur'],
      ['elu', 'pret', 'Quantum épuisé'],
      ['elu', 'bloque', 'Attend une ressource (E/S)'],
      ['bloque', 'pret', 'Ressource disponible'],
      ['elu', 'fin', 'Se termine'],
    ];
    const N = { pret: '🟡 Prêt', elu: '🟢 Élu', bloque: '🔴 Bloqué', fin: '⚫ Terminé' };
    let cur = 'pret',
      log = [];
    const show = () => {
      $$(el, '[data-v]').innerHTML =
        `<div class="vz-flow">${['pret', 'elu', 'bloque', 'fin'].map(s => `<div class="${s === cur ? 'hi' : ''}">${N[s]}</div>`).join('')}</div>` +
        `<div class="vz-row">${T.map(([a, b, t], i) => `<button class="u-o35 vz-btn" data-t="${i}" ${a !== cur ? 'disabled' : ''}>${t} → ${N[b]}</button>`).join('')}<button class="vz-btn" data-r>↺</button></div>` +
        `<div class="vz-out">${log.slice(-5).join('\n') || 'Le processus est prêt : il attend le CPU.'}</div>` +
        vzNote(
          '**Impossibles** : Prêt → Bloqué (il faut être élu pour demander une ressource) et Bloqué → Élu (il repasse d’abord par Prêt).',
        );
    };
    el.onclick = e => {
      const b = e.target.closest('[data-t]');
      if (e.target.closest('[data-r]')) {
        cur = 'pret';
        log = [];
      } else if (b && !b.disabled) {
        const [a, c, t] = T[+b.dataset.t];
        log.push(`${N[a]} → ${N[c]} : ${t}`);
        cur = c;
      }
      show();
    };
    show();
  },
};
VIZ.tourniquet = {
  title: 'Le tourniquet (round robin)',
  html: () =>
    `<div class="vz-row"><label>quantum = <b data-qv>2</b></label><input type="range" min="1" max="6" value="2" data-q aria-label="Quantum"></div><div data-v></div>`,
  init(el) {
    const P = [
      ['P1', 5, '#0a84ff'],
      ['P2', 3, '#ff9f0a'],
      ['P3', 4, '#bf5af2'],
    ];
    const show = () => {
      const q = +$$(el, '[data-q]').value;
      $$(el, '[data-qv]').textContent = q;
      const left = P.map(p => p[1]),
        file = [0, 1, 2],
        tl = [],
        end = {};
      let t = 0,
        sw = 0;
      while (file.length) {
        const i = file.shift(),
          d = Math.min(q, left[i]);
        for (let k = 0; k < d; k++) tl.push(i);
        t += d;
        left[i] -= d;
        if (left[i]) file.push(i);
        else end[P[i][0]] = t;
        if (file.length) sw++;
      }
      $$(el, '[data-v]').innerHTML =
        `<div class="vz-cells">${tl.map((i, k) => `<div class="vz-cell"><span class="c" style="background:${P[i][2]};color:#111;font-size:.8rem">${P[i][0]}</span><span class="i">${k}</span></div>`).join('')}</div>` +
        `<div class="vz-out">Durées : P1 = 5, P2 = 3, P3 = 4\nFin : ${Object.entries(end)
          .map(([p, x]) => `${p} à t=${x}`)
          .join(', ')}\nChangements de contexte : ${sw}</div>` +
        vzNote(
          q >= 5
            ? 'Quantum **long** : peu de changements de contexte (bonne efficacité), mais les autres attendent longtemps (temps de réponse dégradé).'
            : 'Quantum **court** : chacun avance vite (bon temps de réponse), mais beaucoup de changements de contexte (efficacité dégradée).',
        );
    };
    el.oninput = show;
    show();
  },
};

// ---------- interface graphique ----------
VIZ.fenetre = {
  title: 'Anatomie d’une fenêtre',
  html: () =>
    `<div class="vz-seg" data-k></div><svg class="u-img460" viewBox="0 0 360 210" data-s></svg><p class="vz-note" data-n></p>`,
  init(el) {
    const Z = {
      titre: [
        0,
        0,
        360,
        28,
        'La **barre de titre** : le nom de l’application et du document. Double-clic : agrandir. Glisser : déplacer.',
      ],
      boutons: [282, 0, 78, 28, 'Réduire, agrandir/restaurer, **fermer**.'],
      menus: [
        0,
        28,
        360,
        22,
        'La **barre de menus** : Fichier, Édition, Affichage… (ou un ruban).',
      ],
      contenu: [0, 50, 340, 136, 'La **zone de travail** : le document lui-même.'],
      defil: [340, 50, 20, 136, 'La **barre de défilement** quand le contenu dépasse.'],
      etat: [0, 186, 360, 24, 'La **barre d’état** : informations (page, nombre de mots…).'],
    };
    const show = k => {
      $$(el, '[data-s]').innerHTML =
        `<rect x="1" y="1" width="358" height="208" rx="10" fill="var(--solid)" stroke="var(--line)"/><rect x="0" y="0" width="360" height="28" rx="10" fill="var(--fill)"/><circle cx="300" cy="14" r="5" fill="#ffbd2e"/><circle cx="320" cy="14" r="5" fill="#28c940"/><circle cx="340" cy="14" r="5" fill="#ff5f57"/><text x="14" y="19" font-size="12" fill="var(--text)">rapport.odt — Writer</text><text x="12" y="44" font-size="11" fill="var(--muted)">Fichier   Édition   Affichage   Insertion</text>${[70, 86, 102, 118, 134, 150].map(y => `<rect x="20" y="${y}" width="${280 - (y % 3) * 30}" height="6" rx="3" fill="var(--fill)"/>`).join('')}<rect x="344" y="56" width="10" height="50" rx="5" fill="var(--muted)" opacity=".5"/><text x="12" y="202" font-size="10" fill="var(--muted)">Page 1 / 3 · 245 mots</text>` +
        (() => {
          const [x, y, w, h] = Z[k];
          return `<rect x="${x + 2}" y="${y + 2}" width="${w - 4}" height="${h - 4}" rx="6" fill="none" stroke="var(--accent)" stroke-width="3"/>`;
        })();
      $$(el, '[data-n]').innerHTML = md(Z[k][4]);
    };
    vzPick(
      el,
      Object.keys(Z).map(k => [
        k,
        {
          titre: 'Barre de titre',
          boutons: 'Boutons',
          menus: 'Menus',
          contenu: 'Contenu',
          defil: 'Défilement',
          etat: 'Barre d’état',
        }[k],
      ]),
      'titre',
      show,
    );
  },
};

// ---------- fichiers ----------
VIZ.cpmv = {
  title: 'cp, mv, rm : avant / après',
  html: () => `<div class="vz-seg" data-k></div><div data-v></div>`,
  init(el) {
    const C = {
      cp: [
        'cp notes.txt sauvegarde/',
        ['notes.txt', 'brouillon.txt'],
        ['notes.txt'],
        '`cp` **copie** : l’original reste, une copie apparaît.',
      ],
      mv: [
        'mv brouillon.txt sauvegarde/',
        ['notes.txt'],
        ['brouillon.txt'],
        '`mv` **déplace** : le fichier quitte le dossier d’origine.',
      ],
      ren: [
        'mv brouillon.txt final.txt',
        ['notes.txt', 'final.txt'],
        [],
        'Renommer = `mv` dans le **même** dossier.',
      ],
      rm: [
        'rm brouillon.txt',
        ['notes.txt'],
        [],
        '`rm` supprime **définitivement** : pas de corbeille dans le terminal !',
      ],
      cpr: [
        'cp -r sauvegarde copie',
        ['notes.txt', 'brouillon.txt'],
        [],
        'Copier un **dossier** demande `-r` (récursif). Ici on obtient un dossier `copie/`.',
      ],
    };
    const box = (t, f) =>
      `<div><b>📁 ${t}</b>${f.map(x => `<div class="u-mt6 vz-frame">📄 ${x}</div>`).join('') || '<p class="muted small">(vide)</p>'}</div>`;
    const show = k => {
      const [c, a, b, n] = C[k];
      $$(el, '[data-v]').innerHTML =
        `<div class="vz-out">$ ${c}</div><div class="u-mt10 vz-flow">${box('~ avant', ['notes.txt', 'brouillon.txt'])}${box('sauvegarde/ avant', [])}<span class="arr">→</span>${box('~ après', a.concat(k === 'cpr' ? ['📁 copie/'] : []))}${box('sauvegarde/ après', b)}</div>` +
        vzNote(n);
    };
    vzPick(
      el,
      [
        ['cp', 'cp'],
        ['mv', 'mv'],
        ['ren', 'renommer'],
        ['rm', 'rm'],
        ['cpr', 'cp -r'],
      ],
      'cp',
      show,
    );
  },
};

// ---------- ssh ----------
VIZ.ssh = {
  title: 'Se connecter avec une paire de clés',
  init: el =>
    stepper(
      el,
      [
        [
          'ssh-keygen -t ed25519',
          '🔑 privée + 🔓 publique',
          '',
          'Sur ton PC : une **paire** de clés. La **privée** (`~/.ssh/id_ed25519`) ne quitte **jamais** ton PC.',
        ],
        [
          'ssh-copy-id lea@serveur',
          '🔑',
          '🔓 dans authorized_keys',
          'La clé **publique** est copiée sur le serveur, dans `~/.ssh/authorized_keys`.',
        ],
        [
          'ssh lea@serveur',
          '🔑',
          '🔓 🎲 défi',
          'À la connexion, le serveur envoie un **défi** (un nombre aléatoire).',
        ],
        ['', '🔑 ✍️ signe le défi', '🔓', 'Ton PC **signe** le défi avec la clé privée.'],
        [
          '',
          '🔑',
          '🔓 ✅ signature vérifiée',
          'Le serveur vérifie la signature avec la clé publique : connexion **sans mot de passe**, et la clé privée n’a jamais circulé.',
        ],
      ],
      ([c, a, b, n]) =>
        `${c ? `<div class="vz-out">$ ${c}</div>` : ''}<div class="u-mt10 vz-flow"><div><b>💻 Ton PC</b><br>${a}</div><span class="arr">⇄</span><div><b>🖧 Serveur (port 22)</b><br>${b || '—'}</div></div>${vzNote(n)}`,
    ),
  hint: 'VirtualBox : une redirection de port (hôte 2222 → invité 22) permet `ssh -p 2222 lea@localhost`.',
};

// ---------- git ----------
VIZ.git = {
  title: 'Les trois zones de Git',
  html: () => `<div data-v></div>`,
  init(el) {
    let f = { w: 'v1', s: 'v1', r: 'v1' },
      log = ['a1b2c3 premier commit'],
      msg = 'Le fichier main.py est à jour partout.';
    const show = () => {
      const st =
        f.w !== f.s
          ? 'modified (non indexé)'
          : f.s !== f.r
            ? 'staged (prêt à être commité)'
            : 'à jour';
      $$(el, '[data-v]').innerHTML =
        `<div class="vz-flow"><div class="${f.w !== f.s ? 'hi' : ''}"><b>📝 Répertoire de travail</b><br>main.py ${f.w}</div><span class="arr">→</span><div class="${f.s !== f.r ? 'hi' : ''}"><b>📦 Zone de transit</b><br>main.py ${f.s}</div><span class="arr">→</span><div><b>🗄️ Dépôt</b><br>main.py ${f.r}</div></div>` +
        `<div class="vz-row"><button class="vz-btn" data-a="edit">✏️ Modifier main.py</button><button class="vz-btn" data-a="add">git add main.py</button><button class="vz-btn" data-a="commit">git commit -m "…"</button><button class="vz-btn" data-a="restore">git checkout -- main.py</button></div>` +
        `<div class="vz-out">$ git status\n${st}\n$ git log --oneline\n${[...log].reverse().join('\n')}</div>` +
        vzNote(msg);
    };
    const A = {
      edit: () => {
        f.w = 'v' + (+f.w.slice(1) + 1);
        msg =
          'Modifié dans le répertoire de travail seulement. `git diff` montre la différence avec la zone de transit.';
      },
      add: () => {
        msg =
          f.w === f.s
            ? 'Rien de nouveau à indexer.'
            : '`git add` copie la version dans la **zone de transit**. `git diff --staged` la compare au dernier commit.';
        f.s = f.w;
      },
      commit: () => {
        if (f.s === f.r) {
          msg = '« nothing to commit » : il faut d’abord `git add`.';
          return;
        }
        f.r = f.s;
        log.push(Math.random().toString(16).slice(2, 8) + ' main.py ' + f.r);
        msg = '`git commit` enregistre un **instantané** de la zone de transit dans le dépôt.';
      },
      restore: () => {
        f.w = f.s;
        msg = '`git checkout -- main.py` annule les modifications non indexées.';
      },
    };
    el.onclick = e => {
      const a = e.target.closest('[data-a]')?.dataset.a;
      if (a) {
        A[a]();
        show();
      }
    };
    show();
  },
  hint: 'Puis `git push` envoie tes commits vers le dépôt distant (GitHub), `git pull` récupère ceux des autres.',
};

// ---------- raccourcis ----------
VIZ.signaux = {
  title: 'Ctrl+C, Ctrl+Z, jobs, fg, bg',
  html: () => `<div data-v></div>`,
  init(el) {
    let s = 'run',
      log = ['$ sleep 100'];
    const N = {
      run: '🟢 au premier plan (le terminal est occupé)',
      stop: '⏸️ suspendue (Stopped)',
      bg: '🔵 en arrière-plan (le terminal est libre)',
      dead: '⚫ terminée',
    };
    const A = {
      'Ctrl+C': [['run'], 'dead', '^C'],
      'Ctrl+Z': [['run'], 'stop', '^Z\n[1]+  Stopped                 sleep 100'],
      bg: [['stop'], 'bg', '$ bg\n[1]+ sleep 100 &'],
      fg: [['stop', 'bg'], 'run', '$ fg\nsleep 100'],
      jobs: [['stop', 'bg'], null, '$ jobs'],
      'kill %1': [['stop', 'bg'], 'dead', '$ kill %1\n[1]+  Terminated              sleep 100'],
      relancer: [['dead'], 'run', '$ sleep 100'],
    };
    const show = () => {
      $$(el, '[data-v]').innerHTML =
        `<p><b>sleep 100</b> : ${N[s]}</p><div class="vz-row">${Object.keys(A)
          .map(
            k =>
              `<button class="u-o35 vz-btn" data-a="${k}" ${A[k][0].includes(s) ? '' : 'disabled'}>${k}</button>`,
          )
          .join('')}</div><div class="vz-out">${esc(log.slice(-8).join('\n'))}</div>` +
        vzNote(
          '`Ctrl+C` **interrompt** (signal SIGINT), `Ctrl+Z` **suspend** (SIGTSTP). `bg` relance en arrière-plan, `fg` ramène au premier plan.',
        );
    };
    el.onclick = e => {
      const k = e.target.closest('[data-a]')?.dataset.a;
      if (!k || !A[k][0].includes(s)) return;
      const [, n, o] = A[k];
      log.push(
        k === 'jobs'
          ? `$ jobs\n[1]+  ${s === 'stop' ? 'Stopped' : 'Running'}                 sleep 100${s === 'bg' ? ' &' : ''}`
          : o,
      );
      if (n) s = n;
      show();
    };
    show();
  },
};

// ---------- compléments de chaque leçon ----------
const LESSON_EXTRA = {
  intro: {
    viz: [
      [1, 'couches'],
      [4, 'cmdparts'],
    ],
    situation:
      'L’OS est le **chef d’orchestre** de ton ordinateur : les musiciens (programmes) ne se battent pas pour la scène (CPU, mémoire), c’est lui qui distribue la parole.',
    essentiel: [
      'OS = noyau + outils ; distribution = noyau Linux + logiciels + installateur.',
      'Le noyau gère le CPU, la mémoire, les fichiers et les périphériques.',
      'Commande = nom + options (`-x`, `--long`) + arguments, séparés par des espaces.',
      'Aide : `man cmd`, `cmd --help`, `help` (commandes internes).',
    ],
  },
  arbo: {
    viz: [[1, 'arbre']],
    situation:
      'Un chemin, c’est une **adresse**. Absolu : « 12 rue de la Gare, Bruxelles » (valable partout). Relatif : « la maison à côté » (valable seulement depuis ici).',
    essentiel: [
      'Une seule arborescence qui part de `/` (la racine).',
      'Absolu : commence par `/`. Relatif : part du dossier courant.',
      '`.` dossier courant, `..` parent, `~` ton home.',
      'Partitionner puis formater (créer un système de fichiers).',
      '1 Kio = 1024 octets ; 1 Ko = 1000 octets.',
    ],
  },
  cmd: {
    viz: [
      [2, 'cmdparts'],
      [3, 'globs'],
    ],
    situation:
      'Trier 300 photos de vacances à la main ou taper `mv *.jpg photos/` : les jokers font en une ligne ce qui prendrait des minutes à la souris.',
    essentiel: [
      'Le shell cherche la commande dans les dossiers du `PATH`.',
      'Options courtes combinables : `ls -la`.',
      '`*` toute suite, `?` un caractère, `[abc]` un caractère parmi.',
      'C’est le shell qui remplace les jokers avant de lancer la commande.',
    ],
  },
  droits: {
    viz: [[2, 'droits']],
    situation:
      'Ton casier à l’école : toi (propriétaire) tu l’ouvres et y ranges tes affaires, ton groupe de projet peut seulement regarder dedans, les autres n’y touchent pas. C’est `rwxr-x---`.',
    essentiel: [
      '3 catégories : propriétaire (u), groupe (g), autres (o).',
      'r = 4, w = 2, x = 1 : `chmod 750` = rwxr-x---.',
      'Symbolique : `chmod u+x`, `go-w`, `o=r`.',
      'Sur un dossier : x = entrer, r = lister, w = créer/supprimer.',
      '`sudo` exécute une commande en root.',
    ],
  },
  redir: {
    viz: [
      [1, 'flux'],
      [4, 'tuyau'],
    ],
    situation:
      'Un tuyau d’arrosage : l’eau (le texte) sort d’une commande et coule directement dans la suivante, sans passer par un seau (un fichier temporaire).',
    essentiel: [
      '0 stdin (clavier), 1 stdout (écran), 2 stderr (écran).',
      '`>` écrase, `>>` ajoute, `2>` erreurs, `<` lit un fichier.',
      '`> f 2>&1` : sortie et erreurs dans le même fichier.',
      '`cmd1 | cmd2` : la sortie de cmd1 devient l’entrée de cmd2.',
    ],
  },
  noyau: {
    viz: [
      [2, 'appel'],
      [4, 'boot'],
      [5, 'rings'],
    ],
    situation:
      'Au restaurant, tu ne vas pas en cuisine : tu passes commande au **serveur** (appel système), qui transmet au cuisinier (le pilote) et te rapporte le plat.',
    essentiel: [
      '3 services : machine étendue, gestionnaire de ressources, démarrage.',
      'Le code de l’OS s’exécute sur **appel système** ou sur **interruption**.',
      'Appels système : numéro + nom (0 read, 2 open, 57 fork, 60 exit).',
      'Firmware (ROM) → bootloader → OS chargé en RAM.',
      'Ring 0 : noyau ; ring 3 : programmes utilisateur.',
    ],
  },
  disque: {
    viz: [
      [2, 'blocs'],
      [4, 'fat'],
    ],
    situation:
      'Ranger des livres sur une étagère : si tu exiges que chaque série soit **côte à côte** (contigu), il reste des trous inutilisables ; si tu acceptes de les répartir (blocs), il faut une **liste** pour les retrouver (FAT, inodes).',
    essentiel: [
      'Fonctions : allouer, localiser, gérer l’espace libre.',
      'Contiguë : rapide mais fragmentation externe. Par blocs : souple mais fichiers fragmentés.',
      'Un fichier d’1 octet occupe 1 bloc entier (`ls -l` taille, `du` espace occupé).',
      'FAT : chaque entrée donne le bloc suivant, -1 = fin. Unix : inodes.',
      'Espace libre : liste ou table de bits.',
    ],
  },
  proc: {
    viz: [[1, 'procarbre']],
    situation:
      'Une recette (le **programme**) dort dans un livre ; quand un cuisinier la suit en ce moment, c’est un **processus**. Deux cuisiniers, même recette : deux processus.',
    essentiel: [
      'Processus = programme en cours d’exécution (avec son pid).',
      'Chaque processus a un parent (ppid), sauf le premier.',
      'systemd / init a le pid 1.',
      '`ps`, `pstree`, `top` pour les observer.',
    ],
  },
  ordo: {
    viz: [
      [1, 'etats'],
      [3, 'tourniquet'],
    ],
    situation:
      'Un seul micro pour une classe entière : le professeur (l’ordonnanceur) donne la parole à tour de rôle, quelques secondes chacun (le quantum). Celui qui cherche ses notes (E/S) laisse passer son tour.',
    essentiel: [
      'Un seul processus par cœur à la fois.',
      'États : élu, prêt, bloqué. Impossibles : prêt → bloqué, bloqué → élu.',
      'Changement de contexte : sauvegarde/restauration des registres.',
      'Quantum long → temps de réponse dégradé ; court → efficacité dégradée.',
      'Priorité statique : risque de famine.',
    ],
  },
  gui: {
    viz: [[1, 'fenetre']],
    situation:
      'L’interface graphique, c’est le **tableau de bord** d’une voiture : on n’a pas besoin de connaître le moteur pour conduire.',
    essentiel: [
      'Bureau, barre des tâches, fenêtres, menus.',
      'Les éléments d’une fenêtre : titre, menus, contenu, défilement, barre d’état.',
      'Sous Windows : `C:\\Users\\...` avec des `\\`.',
      'Raccourcis : Ctrl+C/V/X/Z, Alt+Tab, Win+E…',
    ],
  },
  console: {
    viz: [[0, 'arbre']],
    situation:
      'Dans un bâtiment inconnu, tu regardes le plan « Vous êtes ici » (`pwd`), la liste des salles (`ls`), puis tu te déplaces (`cd`).',
    essentiel: [
      '`pwd` où suis-je, `ls` que contient le dossier, `cd` se déplacer.',
      '`cd` seul : home ; `cd -` : dossier précédent ; `cd ..` : parent.',
      '`ls -l` détails, `-a` fichiers cachés, `-h` tailles lisibles.',
      '`which` et `type` : où se trouve une commande.',
    ],
  },
  fichiers: {
    viz: [[1, 'cpmv']],
    situation:
      'Photocopier une feuille (cp), la déplacer dans un autre classeur (mv), la passer au broyeur (rm) : dans le terminal, **le broyeur ne pardonne pas**.',
    essentiel: [
      '`mkdir -p a/b` crée aussi les parents ; `touch f` crée un fichier vide.',
      '`cp` copie (dossier : `-r`), `mv` déplace ou renomme.',
      '`rm` supprime sans corbeille ; `rmdir` seulement les dossiers vides ; `rm -r` un dossier plein.',
      '`find . -name "*.txt"` cherche récursivement.',
    ],
  },
  filtres: {
    viz: [[2, 'tuyau']],
    situation:
      'Trouver les 3 meilleurs scores d’un fichier de 10 000 lignes en une ligne de commande, au lieu d’ouvrir un tableur.',
    essentiel: [
      '`cat`, `head -n`, `tail -n` lisent.',
      '`wc -l` compte les lignes.',
      '`sort` (`-n` numérique, `-r` inverse, `-k` colonne, `-t` séparateur).',
      '`uniq` ne fusionne que les lignes **voisines** : `sort` d’abord.',
      '`cut -d ":" -f 1` extrait une colonne ; `tr` remplace des caractères ; `grep` filtre.',
    ],
  },
  admin: {
    viz: [[3, 'chmodsym']],
    situation:
      'Installer un logiciel sous Linux, c’est demander au magasin officiel (`apt`) : il vérifie, télécharge et installe tout seul les dépendances.',
    essentiel: [
      '`sudo apt update` (la liste) avant `sudo apt upgrade` ou `install`.',
      '`adduser`, `deluser`, `passwd`, `chsh`.',
      '`groups`, `addgroup`, `id -nu`.',
      '`chmod` symbolique ou octal ; `chown user:groupe f`.',
      'umask 022 → fichiers 644, dossiers 755.',
    ],
  },
  ssh: {
    viz: [[1, 'ssh']],
    situation:
      'SSH, c’est une **télécommande sécurisée** : tu tapes des commandes chez toi, elles s’exécutent sur une machine distante, et personne ne peut lire ce qui passe.',
    essentiel: [
      'Serveur : `sudo apt install openssh-server`, config dans `/etc/ssh/sshd_config`.',
      '`sudo service ssh status|start|restart`.',
      '`ssh-keygen` crée une paire : la privée reste chez toi.',
      'Port 22 par défaut ; redirection de port avec VirtualBox.',
    ],
  },
  git: {
    viz: [[1, 'git']],
    situation:
      'Git, c’est un **jeu vidéo avec des points de sauvegarde** : chaque commit est une sauvegarde à laquelle tu peux revenir, et les branches sont des parties parallèles.',
    essentiel: [
      'Parcours : `init`/`clone` → `add` → `commit` → `push`.',
      '3 zones : travail → transit (`add`) → dépôt (`commit`).',
      '`git status` à tout moment ; `git log` l’historique.',
      '`.gitignore` : les fichiers à ne pas versionner.',
    ],
  },
  raccourcis: {
    viz: [[1, 'signaux']],
    situation:
      'Un programme qui ne s’arrête pas ? Pas besoin de fermer le terminal : `Ctrl+C`. Besoin du terminal deux secondes ? `Ctrl+Z`, puis `fg`.',
    essentiel: [
      '`Ctrl+C` interrompt, `Ctrl+Z` suspend, `Ctrl+D` fin de saisie.',
      '`Ctrl+R` cherche dans l’historique, **Tab** complète.',
      '`jobs`, `fg`, `bg`, `kill %1`.',
      '`Ctrl+L` ou `clear` efface l’écran.',
    ],
  },
};
