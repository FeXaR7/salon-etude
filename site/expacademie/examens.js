// Examens blancs EXP1, au format des examens réels :
//  - théorie (EXP1T) : 13 questions sur 1 point, 40 minutes, sans notes ;
//  - pratique (laboratoire) : /20, environ 1 heure, dans un vrai terminal, sur un dossier généré par un script de préparation.
// Chargé AVANT app.js (qui fournit md, esc, code, save, S…, utilisés seulement à l'exécution).

// ---------- outils ----------
const xnorm = s =>
  String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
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
const mix = (r, a) => {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const hhmm = s =>
  `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

// ---------- banque de questions théoriques ----------
// t : 'short' (réponse courte, ok = groupes de regex qui doivent TOUS correspondre), 'check' (cases), 'fat' (table FAT),
//     'open' (explication auto-évaluée avec les points clés), 'radio_open' (choix corrigé + justification auto-évaluée).
const T_JAN25 = [
  {
    t: 'short',
    ch: 4,
    q: 'Soit un fichier `file` se trouvant dans un dossier `dir`. Quel droit faut-il pour pouvoir **supprimer** le fichier `file` ?',
    code: '[examen] tree dir\ndir\n|-- file',
    ok: [['\\bw\\b|ecriture|ecrire|write', 'dossier|repertoire|\\bdir\\b']],
    model:
      'Le droit `w` (écriture) sur le **dossier** `dir` (et `x` pour pouvoir y accéder). Les droits du fichier lui-même ne comptent pas.',
  },
  {
    t: 'short',
    ch: 7,
    q: 'Quel est le nom de la commande qui permet de connecter plusieurs systèmes de fichiers à la même arborescence ?',
    ok: [['\\bmount\\b']],
    model: '`mount`',
  },
  {
    t: 'check',
    ch: 1,
    q: 'Parmi les éléments suivants, lesquels sont **hardware** ?',
    c: ['noyau', 'périphérique', 'appel système', 'RAM', 'pilote'],
    a: [1, 3],
    model: 'Périphérique et RAM. Le noyau, les appels système et les pilotes sont du logiciel.',
  },
  {
    t: 'short',
    ch: 8,
    q: 'Quel sera le processus parent d’une commande `ps` exécutée depuis le terminal ?',
    ok: [['bash|shell|\\bsh\\b|zsh']],
    model: 'Le shell, par exemple `bash`.',
  },
  {
    t: 'open',
    ch: 8,
    q: 'Quelle est la différence entre les termes *programme* et *processus* ?',
    keys: [
      'Un programme est une suite d’instructions dans un fichier exécutable (sur le disque).',
      'Un processus est un programme chargé en RAM et en cours d’exécution (identifié par un pid).',
    ],
  },
  {
    t: 'fat',
    ch: 7,
    q: 'Sachant que le fichier `F` occupe les blocs 17, 12, 14 et 11, dans cet ordre, remplissez ce que vous pouvez dans la table FAT ci-dessous.',
    blocks: [17, 12, 14, 11],
    from: 10,
    to: 18,
  },
  {
    t: 'open',
    ch: 7,
    q: 'Que signifie le terme *fragmentation des fichiers* ? Quel type de gestion de l’espace libre (parmi les 2 vues) permet de la réduire ?',
    keys: [
      'Les blocs d’un même fichier sont dispersés (non consécutifs) sur le disque, ce qui ralentit la lecture.',
      'La table de bits permet de la réduire : il est plus facile d’y trouver des blocs consécutifs (contrairement à la liste des blocs libres).',
    ],
  },
  {
    t: 'radio_open',
    ch: 7,
    q: 'Avec une allocation par blocs, si on diminue la taille des blocs, la taille de la table FAT va-t-elle diminuer ou augmenter ? Justifiez.',
    c: ['Elle augmente', 'Elle diminue'],
    a: 0,
    keys: [
      'Pour un même disque, des blocs plus petits sont plus nombreux : la FAT a une entrée par bloc, elle a donc plus d’entrées.',
    ],
  },
  {
    t: 'short',
    ch: 9,
    q: 'Dans un ordonnanceur avec priorité dynamique, quelle sera la nouvelle priorité d’un processus qui a épuisé tout son *quantum* ?',
    ok: [['(^|\\D)1(\\D|$)|\\bun\\b']],
    model:
      '1 (priorité = quantum / portion utilisée = q / q = 1), c’est-à-dire la priorité la plus faible.',
  },
  {
    t: 'open',
    ch: 9,
    q: 'Donnez un exemple de transition d’état impossible pour un processus et expliquez pourquoi elle est impossible.',
    keys: [
      'Exemple : prêt → bloqué (ou bloqué → élu).',
      'Justification : un processus prêt ne s’exécute pas, il ne peut donc pas demander une ressource et se bloquer (un processus bloqué doit d’abord repasser par prêt).',
    ],
  },
  {
    t: 'open',
    ch: 7,
    q: 'Expliquez pourquoi, à taille égale sur le disque, la solution adoptée par ext2 pour le chaînage des blocs dans l’*inode* économise de la place en mémoire RAM par rapport à une table d’index FAT.',
    keys: [
      'La FAT couvre tout le disque : elle est volumineuse et doit être chargée entièrement en RAM.',
      'Avec ext2, la liste des blocs est dans l’inode de chaque fichier : seuls les inodes des fichiers utilisés doivent être chargés en RAM.',
    ],
  },
  {
    t: 'open',
    ch: 6,
    q: 'Citez deux limitations du RING3 par rapport au RING0.',
    keys: [
      'Le code en ring 3 ne peut pas exécuter les instructions privilégiées du processeur.',
      'Il ne peut pas accéder directement au matériel (ni à la mémoire du système) : il doit passer par des appels système.',
    ],
  },
  {
    t: 'open',
    ch: 1,
    q: 'Que signifient les lettres du sigle ROM ? Dans quel contexte la ROM est-elle utilisée ?',
    keys: [
      'ROM = Read-Only Memory : mémoire morte, non volatile.',
      'Elle contient le firmware (BIOS/UEFI) utilisé au démarrage de l’ordinateur.',
    ],
  },
];
const T_BANK = [
  {
    t: 'short',
    ch: 1,
    q: 'Quel est le nom de l’interpréteur de commandes utilisé par défaut au laboratoire ?',
    ok: [['bash']],
    model: '`bash` (un shell ; d’autres existent : sh, zsh, csh).',
  },
  {
    t: 'check',
    ch: 1,
    q: 'Parmi ces mémoires, lesquelles sont **volatiles** ?',
    c: ['RAM', 'ROM', 'registres du processeur', 'disque dur'],
    a: [0, 2],
    model: 'La RAM et les registres perdent leur contenu à l’extinction ; la ROM et le disque non.',
  },
  {
    t: 'open',
    ch: 1,
    q: 'Citez trois rôles du noyau.',
    keys: [
      'Trois parmi : ordonnanceur, chargeur du système, chargeur de programmes, pilotes, systèmes de fichiers.',
    ],
  },
  {
    t: 'short',
    ch: 2,
    q: 'Quelle commande affiche les disques, leurs partitions et leurs points de montage ?',
    ok: [['\\blsblk\\b']],
    model: '`lsblk`',
  },
  {
    t: 'short',
    ch: 2,
    q: 'Donnez le chemin absolu du dossier personnel de l’utilisateur `mba`.',
    ok: [['^/home/mba/?$']],
    model: '`/home/mba`',
  },
  {
    t: 'open',
    ch: 2,
    q: 'Quelle est la différence entre partitionner et formater un disque ?',
    keys: [
      'Partitionner (fdisk) découpe le disque en partitions (sda1, sda2…).',
      'Formater (mkfs) inscrit dans une partition les métadonnées d’un système de fichiers.',
    ],
  },
  {
    t: 'check',
    ch: 3,
    q: 'Un dossier contient `temp`, `temp1`, `temp10` et `a.txt`. Lesquels sont désignés par `temp?` ?',
    c: ['temp', 'temp1', 'temp10', 'a.txt'],
    a: [1],
    model: '`?` remplace exactement un caractère : seulement `temp1`.',
  },
  {
    t: 'short',
    ch: 3,
    q: 'Qui remplace les jokers (`*`, `?`) par les noms de fichiers correspondants ?',
    ok: [['shell|bash|interpreteur']],
    model: 'Le shell (bash), avant de lancer la commande.',
  },
  {
    t: 'open',
    ch: 3,
    q: 'À quoi sert la variable `PATH` ?',
    keys: [
      'Elle contient une liste de dossiers, séparés par `:`.',
      'Le shell y cherche l’exécutable d’une commande tapée par son seul nom.',
    ],
  },
  {
    t: 'short',
    ch: 4,
    q: 'Quelle valeur octale correspond aux droits `rwxr-x---` ?',
    ok: [['\\b750\\b']],
    model: '`750` (rwx = 7, r-x = 5, --- = 0).',
  },
  {
    t: 'check',
    ch: 4,
    q: 'Quel(s) droit(s) sur le dossier `dir` faut-il pour pouvoir faire `cd dir` ?',
    c: ['r', 'w', 'x'],
    a: [2],
    model: '`x` : c’est le droit de traverser (ouvrir) un dossier.',
  },
  {
    t: 'open',
    ch: 4,
    q: 'Quelle est la différence entre `su` et `sudo` ?',
    keys: [
      '`su root` permet de devenir root ; il demande le mot de passe de root.',
      '`sudo cmd` exécute une seule commande en root ; il demande le mot de passe de l’utilisateur.',
    ],
  },
  {
    t: 'short',
    ch: 5,
    q: 'Quel est le numéro du flux de sortie d’erreurs (stderr) ?',
    ok: [['(^|\\D)2(\\D|$)|\\bdeux\\b']],
    model: '2',
  },
  {
    t: 'open',
    ch: 5,
    q: 'Que fait la commande `cat <f1 >f2` ? Qui ouvre les fichiers `f1` et `f2` ?',
    keys: [
      'Elle copie le contenu de f1 dans f2 (f2 est créé ou vidé).',
      'C’est le shell (bash) qui ouvre les fichiers et met en place les redirections ; cat lit son entrée et écrit sur sa sortie sans le savoir.',
    ],
  },
  {
    t: 'check',
    ch: 6,
    q: 'Parmi les éléments suivants, lesquels sont des **appels système** ?',
    c: ['read', 'open', 'ls', 'fork', 'bash'],
    a: [0, 1, 3],
    model:
      '`read`, `open` et `fork`. `ls` et `bash` sont des programmes, qui utilisent des appels système.',
  },
  {
    t: 'open',
    ch: 6,
    q: 'Décrivez les deux étapes du démarrage d’un ordinateur.',
    keys: [
      'Le firmware (BIOS ou UEFI, en ROM) s’exécute et charge le bootloader.',
      'Le bootloader (Grub, Lilo, NTLDR) charge le système d’exploitation en RAM.',
    ],
  },
  {
    t: 'open',
    ch: 6,
    q: 'Dans quels deux cas un bout de code de l’OS s’exécute-t-il ?',
    keys: [
      'Sur appel système : à la demande d’un programme.',
      'Sur interruption : à la suite d’un événement matériel.',
    ],
  },
  {
    t: 'fat',
    ch: 7,
    q: 'Sachant que le fichier `G` occupe les blocs indiqués, dans cet ordre, remplissez ce que vous pouvez dans la table FAT ci-dessous.',
    gen: true,
  },
  {
    t: 'short',
    ch: 7,
    q: 'Avec des blocs de 4 KiB (4096 octets), combien de blocs occupe un fichier de 9000 octets ?',
    ok: [['(^|\\D)3(\\D|$)|\\btrois\\b']],
    model: '3 blocs (2 blocs pleins = 8192 octets, le reste dans un 3e bloc).',
  },
  {
    t: 'open',
    ch: 7,
    q: 'Quelle est la différence entre la fragmentation interne et la fragmentation externe ?',
    keys: [
      'Interne : place perdue à la fin du dernier bloc d’un fichier (allocation par blocs).',
      'Externe : trous inutilisables entre des zones allouées (allocation contiguë).',
    ],
  },
  {
    t: 'radio_open',
    ch: 7,
    q: 'Si on augmente la taille des blocs, la fragmentation interne augmente-t-elle ou diminue-t-elle ? Justifiez.',
    c: ['Elle augmente', 'Elle diminue'],
    a: 0,
    keys: [
      'La place perdue dans le dernier bloc d’un fichier peut aller jusqu’à presque un bloc : des blocs plus grands perdent plus de place.',
    ],
  },
  {
    t: 'short',
    ch: 8,
    q: 'Quel processus a généralement le pid 1 ?',
    ok: [['init|systemd']],
    model: '`init` ou `systemd`, le premier processus, sans parent.',
  },
  {
    t: 'short',
    ch: 9,
    q: 'Quantum de 100 ms, un processus fait une E/S après 10 ms. Quelle est sa priorité dynamique ?',
    ok: [['(^|\\D)10(\\D|$)|\\bdix\\b']],
    model: '100 / 10 = 10.',
  },
  {
    t: 'radio_open',
    ch: 9,
    q: 'Dans un tourniquet, un quantum très court dégrade surtout… Justifiez.',
    c: ['le temps de réponse', 'l’efficacité du CPU'],
    a: 1,
    keys: [
      'Le CPU passe une plus grande part de son temps en changements de contexte, au lieu d’exécuter les processus.',
    ],
  },
  {
    t: 'check',
    ch: 9,
    q: 'Quelles transitions d’état sont **possibles** ?',
    c: ['élu → prêt', 'prêt → bloqué', 'bloqué → prêt', 'bloqué → élu', 'prêt → élu'],
    a: [0, 2, 4],
    model:
      'Élu → prêt (quantum épuisé), bloqué → prêt (ressource disponible), prêt → élu (élection).',
  },
  {
    t: 'open',
    ch: 9,
    q: 'Dans un ordonnanceur à files multiples, pourquoi donne-t-on une priorité forte et un petit quantum aux processus qui font beaucoup d’E/S ?',
    keys: [
      'Ils utilisent peu le CPU avant de se bloquer : un petit quantum leur suffit.',
      'Les servir vite garde de bons temps de réponse (processus interactifs), alors que les processus de calcul, moins prioritaires, reçoivent de grands quantums.',
    ],
  },
];

function fatGen(r) {
  const from = 10 + Math.floor(r() * 10),
    to = from + 8,
    pool = mix(
      r,
      [...Array(9)].map((_, i) => from + i),
    );
  return { blocks: pool.slice(0, 3 + Math.floor(r() * 2)), from, to };
}
function theoryExam(kind, seed) {
  const r = rng(seed);
  let qs =
    kind === 'jan25'
      ? T_JAN25.map(q => ({ ...q }))
      : mix(r, T_BANK)
          .slice(0, 13)
          .map(q => ({ ...q }));
  if (kind !== 'jan25' && !qs.some(q => q.t === 'fat'))
    qs[12] = { ...T_BANK.find(q => q.t === 'fat') };
  qs.forEach(q => {
    if (q.t === 'fat' && q.gen)
      Object.assign(q, fatGen(r), {
        q: `Sachant que le fichier \`G\` occupe les blocs ${'BLOCS'}, dans cet ordre, remplissez ce que vous pouvez dans la table FAT ci-dessous.`,
      });
  });
  qs.forEach(q => {
    if (q.t === 'fat') q.q = q.q.replace('BLOCS', q.blocks.join(', '));
  });
  return qs;
}
const fatExpected = q => {
  const e = {};
  q.blocks.forEach((b, i) => {
    e[b] = i + 1 < q.blocks.length ? String(q.blocks[i + 1]) : '-1';
  });
  return e;
};

// ---------- examen pratique : génération d'une variante ----------
const P_NOMS = [
  'Dupont',
  'Martin',
  'Lambert',
  'Dubois',
  'Leroy',
  'Simon',
  'Laurent',
  'Michel',
  'Garcia',
  'Renard',
  'Lefevre',
  'Mertens',
  'Peeters',
  'Janssens',
  'Claes',
  'Willems',
  'Maes',
  'Jacobs',
];
const P_PRENOMS = [
  'Lea',
  'Noah',
  'Emma',
  'Louis',
  'Alice',
  'Adam',
  'Ines',
  'Hugo',
  'Jade',
  'Nathan',
  'Sarah',
  'Lucas',
  'Zoe',
  'Mehdi',
  'Nina',
  'Yanis',
  'Clara',
  'Elias',
];
const P_TXT = [
  'Un système d’exploitation gère les ressources de la machine.',
  'Le noyau répartit le temps du processeur entre les processus.',
  'Chaque fichier possède un propriétaire et un groupe.',
  'Les redirections permettent de changer la sortie d’une commande.',
  'Un tuyau relie la sortie d’une commande à l’entrée d’une autre.',
  'La commande find parcourt une arborescence de dossiers.',
  'Un disque est découpé en partitions avant d’être formaté.',
  'Les inodes contiennent les métadonnées des fichiers.',
  'Le shell développe les jokers avant de lancer la commande.',
  'Un processus est créé par un autre processus, son parent.',
  'La RAM est une mémoire volatile.',
  'Le firmware charge le chargeur de démarrage.',
  'Les démons tournent en permanence en arrière-plan.',
  'La variable PATH contient une liste de dossiers.',
  'Un quantum est une tranche de temps processeur.',
  'Le contexte d’un processus est sauvegardé à chaque changement.',
  'Git garde l’historique des versions d’un projet.',
  'SSH permet de se connecter à une machine distante.',
  'Les droits rwx s’appliquent au propriétaire, au groupe et aux autres.',
  'Un lien symbolique contient le chemin d’un autre fichier.',
  'La table FAT indique le bloc suivant de chaque fichier.',
  'Le tourniquet donne un quantum à chaque processus prêt.',
];
const P_LOG = [
  'La logique booléenne est à la base des circuits.',
  'Il faut une démarche logique pour déboguer un script.',
  'Un volume logique peut regrouper plusieurs partitions.',
  'La suite logique de cette commande est un tuyau.',
  'Cette erreur a une explication logique.',
  'Un raisonnement logique évite bien des pièges.',
];
const P_BROL = [
  'rapport.pdf',
  'photo.jpg',
  'notes.md',
  'archive.tar',
  'video.mp4',
  'donnees.csv',
  'musique.mp3',
  'presentation.odp',
];
const P_VIDES = [
  'textes/vide.txt',
  'brol/temp.log',
  'scripts/todo.txt',
  'brol/archives/ancien.log',
  'notes.txt',
  'textes/brouillon.md',
  'brol/archives/.cache',
];

function practicalExam(seed) {
  const r = rng(seed);
  const lines = mix(r, P_TXT).slice(0, 18),
    logIdx = mix(
      r,
      [...Array(18)].map((_, i) => i),
    )
      .slice(0, 3)
      .sort((a, b) => a - b),
    logs = mix(r, P_LOG);
  logIdx.forEach((li, k) => lines.splice(li, 0, logs[k])); // insère 3 lignes contenant « logique »
  const logLines = lines.map((l, i) => (l.includes('logique') ? i + 1 : 0)).filter(Boolean);
  const noms = mix(r, P_NOMS),
    prenoms = mix(r, P_PRENOMS),
    n = 12 + Math.floor(r() * 4);
  const ages = [...Array(n)].map(() => 18 + Math.floor(r() * 9)),
    maxI = Math.floor(r() * n);
  ages[maxI] = 27 + Math.floor(r() * 4); // un seul âge maximum
  const etu = [...Array(n)].map((_, i) => ({
    mat: 50000 + Math.floor(r() * 9999),
    nom: noms[i % noms.length],
    prenom: prenoms[i % prenoms.length],
    age: ages[i],
  }));
  const brol = mix(r, P_BROL).slice(0, 5),
    sizes = mix(r, [5200, 8100, 12400, 23700, 41300, 67900, 88800]).slice(0, 5);
  const big = brol[sizes.indexOf(Math.max(...sizes))];
  const vides = mix(r, P_VIDES).slice(0, 3 + Math.floor(r() * 3));
  const commits = 3 + Math.floor(r() * 5);
  return { seed, lines, logLines, etu, oldest: etu[maxI], brol, sizes, big, vides, commits };
}

const SCRIPT1 = `#!/bin/bash
# script1.sh
nb=$(ls | wc -l)
echo "Le dossier $(pwd) contient $nb éléments."`;

function setupScript(v) {
  const L = [];
  L.push(
    '#!/bin/bash',
    `# Préparation de l'examen blanc pratique EXP1 (ExpAcadémie) - variante ${v.seed}`,
    "# Crée ~/examen1g12345 et ~/examen-git. ATTENTION : ces deux dossiers sont d'abord supprimés s'ils existent.",
    'cd ~ || exit 1',
    'rm -rf examen1g12345 examen-git',
    'mkdir -p examen1g12345/textes examen1g12345/brol/archives examen1g12345/scripts examen-git',
    'cd examen1g12345 || exit 1',
    "cat > textes/txt1.txt <<'FIN'",
    ...v.lines,
    'FIN',
    "cat > textes/txt2.txt <<'FIN'",
    'Ce fichier ne sert qu’à remplir le dossier textes.',
    'FIN',
    "cat > etudiants.csv <<'FIN'",
    ...v.etu.map(e => `${e.mat},${e.nom},${e.prenom},${e.age}`),
    'FIN',
    ...v.brol.map((f, i) => `head -c ${v.sizes[i]} /dev/zero | tr '\\0' 'x' > brol/${f}`),
    ...v.vides.map(f => `: > ${f}`),
    "cat > scripts/script1.sh <<'FIN'",
    SCRIPT1,
    'FIN',
    'chmod 744 scripts/script1.sh',
    'mkdir -p vide_a_supprimer',
    '# Dépôt git « serveur » avec des commits déjà effectués',
    'cd ~/examen-git || exit 1',
    'git init -q --bare serveur.git',
    'git init -q travail',
    'cd travail || exit 1',
    'git config core.autocrlf false',
  );
  for (let i = 1; i <= v.commits; i++)
    L.push(
      `echo "Étape ${i}" >> journal.txt`,
      'git add journal.txt',
      `git -c user.name="Enseignant" -c user.email="enseignant@example.org" commit -q -m "Étape ${i}"`,
    );
  L.push(
    'git push -q ../serveur.git HEAD:refs/heads/main',
    'git --git-dir=../serveur.git symbolic-ref HEAD refs/heads/main',
    'cd .. && rm -rf travail',
    'echo "C’est prêt : dossier ~/examen1g12345 et dépôt ~/examen-git/serveur.git"',
  );
  return L.join('\n') + '\n';
}

// Vérifications des commandes de l'examen pratique (sur la commande normalisée).
const nc = v =>
  String(v || '')
    .trim()
    .replace(/'/g, '"')
    .replace(/\s*(\||>>|>|<)\s*/g, ' $1 ')
    .replace(/\s+/g, ' ');
const P_CHECKS = {
  grep: c =>
    /logique/.test(c) &&
    /textes\/txt1\.txt/.test(c) &&
    (/\bgrep\b[^|]*\s-\w*n/.test(c) || (/\b(cat -\w*n|nl)\b/.test(c) && /\| grep/.test(c))),
  sort: c =>
    /etudiants\.csv/.test(c) &&
    /\bsort\b/.test(c) &&
    /-t ?"?,"?/.test(c) &&
    /-k ?4/.test(c) &&
    /\bsort\b[^|]*-\w*[ng]/.test(c) &&
    /\bcut\b/.test(c) &&
    /-d ?"?,"?/.test(c) &&
    /-f ?(2-4|2,3,4|2-)\b/.test(c) &&
    (/\bsort\b[^|]*-\w*r/.test(c) ? /\bhead\b/.test(c) : /\btail\b/.test(c)),
  vides: c =>
    /\bfind\b/.test(c) &&
    (/-size \+?0c?\b|-size 0/.test(c) || (/-empty/.test(c) && /-type f/.test(c))) &&
    /\| wc -l/.test(c) &&
    /> mesInfos\.txt/.test(c),
  taille: c =>
    /brol/.test(c) &&
    ((/\bls\b[^|]*-\w*S/.test(c) && /\| head/.test(c)) ||
      (/\b(du|ls)\b/.test(c) && /\| sort/.test(c) && /\b(head|tail)\b/.test(c))),
  chmod: c =>
    /^chmod (555|a=rx|a=xr|ugo=rx|ugo=xr|=rx|a\+rx,a-w|a-w,a\+rx|ugo\+rx,ugo-w|ugo-w,ugo\+rx) scripts\/script1\.sh$/.test(
      c,
    ),
};

// ---------- vue « Examens blancs » ----------
let XB = null; // examen en cours : { type: 'theo' | 'prat', kind, seed, start, limit, qs | v, answers, done, self }
function examens(arg) {
  if (XB && !XB.graded && arg === 'session') return XB.type === 'theo' ? theoView() : pratView();
  if (XB && XB.graded && arg === 'session') return XB.type === 'theo' ? theoResult() : pratResult();
  const best = t => {
    const l = (S.mocksX || []).filter(x => x.type === t);
    return l.length
      ? `Meilleure note : ${Math.max(...l.map(x => x.score))}/${t === 'theo' ? 13 : 20}`
      : 'Pas encore tenté';
  };
  return `<h1>📝 Examens blancs</h1>
  <p class="muted">Au format des examens EXP1 : une partie <b>théorique</b> (13 questions, 40 minutes, sans notes) et une partie <b>pratique</b> de laboratoire (/20, environ 1 heure, dans un vrai terminal).</p>
  <h2>Théorie · EXP1T</h2>
  <div class="grid two">
    <button class="card mode-card" onclick="xbStart('theo','jan25')"><span class="mod-ico">🗓️</span><b>Janvier 2025 (v3A)</b><small class="muted">Les 13 questions de l’examen de janvier 2025, en 40 minutes.</small><span class="chip">${best('theo')}</span></button>
    <button class="card mode-card" onclick="xbStart('theo','random')"><span class="mod-ico">🎲</span><b>Examen blanc aléatoire</b><small class="muted">13 questions tirées d’une banque dans le même style, chaque fois différentes.</small></button>
  </div>
  <h2>Pratique · laboratoire</h2>
  <div class="grid two">
    <button class="card mode-card" onclick="xbStart('prat')"><span class="mod-ico">🖥️</span><b>Examen pratique (variante aléatoire)</b><small class="muted">Sur le modèle de juin 2026 : grep, sort/cut, find, ls -S, chemins, chmod, script bash, puis Git. Données différentes à chaque variante.</small><span class="chip">${best('prat')}</span></button>
  </div>
  <div class="card tip"><b>💡 Comment c’est corrigé</b><p>Les réponses précises (commandes, valeurs, cases, table FAT) sont corrigées automatiquement. Les explications en français sont <b>auto-évaluées</b> : tu compares ta réponse aux points clés attendus et tu t’attribues 0, ½ ou 1 point, honnêtement.</p></div>`;
}

function xbStart(type, kind) {
  const seed = Math.floor(Math.random() * 1e6);
  if (type === 'theo')
    XB = {
      type,
      kind,
      seed,
      qs: theoryExam(kind, seed),
      start: Date.now(),
      limit: 40 * 60,
      answers: {},
      self: {},
    };
  else
    XB = { type, seed, v: practicalExam(seed), start: null, limit: 60 * 60, answers: {}, self: {} };
  if (location.hash === '#/examens/session') {
    render();
    showTitle($('#view h1'));
  } else location.hash = '#/examens/session';
}
function xbQuit() {
  return !XB || XB.graded || confirm('Quitter l’examen ? Tes réponses seront perdues.')
    ? ((XB = XB?.graded ? XB : null), true)
    : false;
}
function xbSave(el) {
  XB.answers[el.name] =
    el.type === 'checkbox'
      ? [...document.querySelectorAll(`[name="${el.name}"]:checked`)].map(x => +x.value)
      : el.value;
}
function xbRestore() {
  Object.entries(XB.answers).forEach(([k, v]) =>
    document.querySelectorAll(`[name="${k}"]`).forEach(el => {
      if (el.type === 'checkbox') el.checked = v.includes(+el.value);
      else if (el.type === 'radio') el.checked = el.value === v;
      else el.value = v;
    }),
  );
}
const xbHead = (
  title,
  sub,
  pts,
) => `<div class="exam-bar"><a class="back" href="#/examens" onclick="return xbQuit()" aria-label="Retour">←</a><h1 class="exam-title">${title}</h1>
  <span class="chip sub">${sub}</span><span class="chip timer" id="xbT">${hhmm(XB.limit)}</span><button class="btn sm" onclick="xbSubmit()">Remettre (/${pts})</button></div>`;

function theoView() {
  CODES.length = 0;
  const field = (q, i) => {
    const n = 'q' + i;
    if (q.t === 'check')
      return `<div class="xb-opts" role="group" aria-labelledby="t_${n}">${q.c.map((c, k) => `<label><input type="checkbox" name="${n}" value="${k}" onchange="xbSave(this)"> ${md(c)}</label>`).join('')}</div>`;
    if (q.t === 'fat') {
      const idx = [...Array(q.to - q.from + 1)].map((_, k) => q.from + k);
      return `<div class="fat"><table><tr><th>indices</th>${idx.map(b => `<th>${b}</th>`).join('')}<th></th></tr><tr><td>…</td>${idx.map(b => `<td><input name="${n}_${b}" inputmode="numeric" onchange="xbSave(this)" aria-label="Entrée ${b}"></td>`).join('')}<td>…</td></tr></table></div>`;
    }
    const radio =
      q.t === 'radio_open'
        ? `<div class="xb-opts" role="radiogroup" aria-labelledby="t_${n}">${q.c.map((c, k) => `<label><input type="radio" name="${n}r" value="${k}" onchange="xbSave(this)"> ${c}</label>`).join('')}</div>`
        : '';
    return (
      radio +
      (q.t === 'short'
        ? `<input class="xb-in" name="${n}" aria-labelledby="t_${n}" autocomplete="off" onchange="xbSave(this)">`
        : `<textarea name="${n}" aria-labelledby="t_${n}" rows="4" onchange="xbSave(this)"></textarea>`)
    );
  };
  return `${xbHead(XB.kind === 'jan25' ? 'EXP1T · Janvier 2025 (v3A)' : 'EXP1T · Examen blanc', 'Théorie · sans notes', 13)}
  <div class="card"><b>Consignes</b><ol class="small"><li>L’examen dure <b>40 minutes</b> et se déroule sans note ni PC (ici : sans regarder le cours).</li><li>Réponds de façon précise et complète, comme sur papier.</li></ol></div>
  ${XB.qs.map((q, i) => `<div class="card exq"><div class="exq-h"><span class="qn">${i + 1}</span><h2 class="h3 u-grow" id="t_q${i}">${md(q.q).replace(/\*([^*]+)\*/g, '<i>$1</i>')}</h2><span class="muted small">/1</span></div>${q.code ? `<pre class="console-ex">${esc(q.code)}</pre>` : ''}${field(q, i)}</div>`).join('')}
  <div class="row center"><button class="btn big" onclick="xbSubmit()">Remettre ma copie</button></div>`;
}

function pratView() {
  CODES.length = 0;
  const v = XB.v,
    inp = (n, ph = '') =>
      `<input class="xb-in mono" name="${n}" aria-labelledby="t_p${n[1]} l_${n}" placeholder="${ph}" autocomplete="off" autocapitalize="off" spellcheck="false" onchange="xbSave(this)">`;
  const ta = (n, rows = 3, mono) =>
    `<textarea name="${n}" aria-labelledby="t_p${n[1]} l_${n}" rows="${rows}" class="${mono ? 'mono' : ''}" spellcheck="false" onchange="xbSave(this)"></textarea>`;
  const lbl = (n, t) => `<p class="u-m12-4 small" id="l_${n}">${t}</p>`;
  const Q = (n, t, pts, body) =>
    `<div class="card exq"><div class="exq-h"><span class="qn">${n}</span><h3 class="u-grow" id="t_p${n}">${t}</h3><span class="muted small">(${pts} point${pts > 1 ? 's' : ''})</span></div>${body}</div>`;
  return `${xbHead('Examen pratique · Laboratoire', `Variante ${v.seed}`, 20)}
  <div class="card"><b>Consignes</b><ol class="small"><li>Cette partie dure environ <b>1 heure</b>.</li><li>Tu peux utiliser tes notes, mais pas internet.</li><li>Les lignes de commande doivent être données avec leurs options et arguments. Des <b>jokers</b> doivent être utilisés dans la mesure du possible.</li><li>Les deux parties sont indépendantes. Les questions marquées ⋆ sont nécessaires pour la suite.</li></ol></div>
  <h2 class="part"><span class="pn">1</span>Sur Linux</h2>
  ${Q(
    '1',
    '⋆ Préparation de l’environnement',
    0,
    `<p>À l’examen, tu te connectes au serveur <code>linux1</code> et tu lances une commande qui crée ton dossier. Ici, un script crée le même genre de dossier sur ta machine : <code>~/examen1g12345</code> (et un dépôt Git dans <code>~/examen-git</code>).</p>
    <ol class="small"><li>Télécharge le script, puis ouvre <b>Git-Bash</b> (ou un terminal Linux : machine virtuelle, WSL…).</li><li>Lance-le : <code>bash ~/Downloads/preparer-examen-exp1.sh</code> (adapte le chemin au dossier de téléchargement).</li><li>Rentre dans le dossier : <code>cd ~/examen1g12345</code>.</li></ol>
    <div class="row"><button class="btn" onclick="xbDownload()">⬇️ Télécharger le script</button><button class="btn ghost" onclick="xbCopy(this)">Copier le script</button>${XB.start ? '' : '<button class="btn good" onclick="xbGo()">▶ Lancer le chrono (1 h)</button>'}</div>
    <p class="muted small">Le script supprime d’abord <code>~/examen1g12345</code> et <code>~/examen-git</code> s’ils existent. Sous Git-Bash, Windows ne gère pas vraiment les droits Unix : pour la question 6, la sortie de <code>ls -l</code> sur un vrai Linux serait <code>-rwxr--r--</code> pour <code>script1.sh</code>.</p>`,
  )}
  <div class="card warn-card small">Dans la suite, on ne s’intéresse qu’au dossier <code>examen1g12345</code>. Les chemins relatifs supposent que tu te trouves dans ce dossier.</div>
  ${Q('2', 'La logique', 3, `<p id="l_p2a">Quels sont les numéros de ligne du fichier <code>textes/txt1.txt</code> contenant le mot "logique" ?</p>${inp('p2a', 'ex. : 3, 8, 15')}${lbl('p2b', 'Donne une commande permettant d’obtenir cette réponse :')}${inp('p2b', '$ …')}`)}
  ${Q('3', 'Les étudiants', 3, `<p id="l_p3a">Le fichier <code>etudiants.csv</code> contient des données fictives : un matricule, un nom, un prénom et un âge. Quel est l’âge maximum d’un(e) étudiant(e) de la liste ? Inscris le nom et le prénom d’une personne ayant cet âge maximum.</p>${inp('p3a', 'Nom Prénom, âge')}${lbl('p3b', 'Fournis une commande affichant une ligne comprenant <b>exactement</b> : nom,prénom,âge (sans le matricule) d’une personne ayant l’âge maximum :')}${inp('p3b', '$ …')}`)}
  ${Q('4', 'Les fichiers vides', 2, `<p>Au moyen d’une seule commande : compte le nombre de fichiers vides (taille 0) présents dans le dossier <code>examen1g12345</code> et ses sous-dossiers, et stocke ce résultat dans un fichier nommé <code>mesInfos.txt</code>.</p>${lbl('p4a', 'La commande utilisée est :')}${inp('p4a', '$ …')}${lbl('p4b', 'Pour t’entraîner (non noté) : que contient <code>mesInfos.txt</code> ?')}${inp('p4b')}`)}
  ${Q('5', 'Les tailles', 3, `<p id="l_p5a">Quelle commande utiliser pour afficher dans le terminal le nom du fichier le plus volumineux du dossier <code>brol</code> (ce fichier est unique) ?</p>${inp('p5a', '$ …')}${lbl('p5b', 'Fournis un <b>chemin d’accès absolu</b> vers celui-ci :')}${inp('p5b')}${lbl('p5c', 'Fournis un <b>chemin d’accès relatif au sous-dossier</b> <code>textes</code> vers ce même fichier :')}${inp('p5c')}`)}
  ${Q(
    '6',
    'Les scripts',
    5,
    `<p id="l_p6a">Qui possède les droits en exécution sur le script <code>scripts/script1.sh</code> ?</p>
    <select name="p6a" aria-labelledby="t_p6 l_p6a" onchange="xbSave(this)"><option value="">à choisir</option><option>le propriétaire seulement</option><option>le propriétaire et le groupe</option><option>tout le monde</option><option>personne</option></select>
    ${lbl('p6b', 'Modifie les permissions pour que tout le monde puisse le lire et l’exécuter, mais pas le modifier. La commande utilisée est :')}${inp('p6b', '$ …')}
    ${lbl('p6c', 'Exécute ce script. Explique en une phrase en français ce qu’il fait :')}${ta('p6c', 2)}
    ${lbl('p6d', 'Écris toi-même, dans le dossier <code>scripts</code>, un script <code>monScript.sh</code> qui : 1. essaie de supprimer le dossier vide (du dossier courant) dont le nom est le premier paramètre du script ; 2. affiche "Dossier supprimé avec succès" si la suppression réussit ; 3. affiche un message d’erreur si la commande échoue (quelle que soit la raison). Le code de ton script est :')}${ta('p6d', 7, true)}
    <p class="muted small">Pour tester : le script de préparation a créé un dossier vide <code>vide_a_supprimer</code>. (L’énoncé original parle de « commande de création » au point 3 : il s’agit bien de la suppression.)</p>`,
  )}
  <h2 class="part"><span class="pn">2</span>Git</h2>
  <div class="card warn-card small">Pour répondre aux questions qui suivent, travaille avec Git-Bash. Ici, le « serveur » est le dépôt <code>~/examen-git/serveur.git</code> créé par le script.</div>
  ${Q('7', '⋆ Git · clone', 0, `<p>Clone le dépôt <code>~/examen-git/serveur.git</code> dans un dossier <code>~/examen-git/examen12345</code>.</p>`)}
  ${Q('8', 'Git · Les commits', 1, `<p id="l_p8">Combien de commits ont déjà été effectués sur ce dépôt ?</p>${inp('p8', 'nombre')}`)}
  ${Q(
    '9',
    'Git · Enregistre ton travail',
    3,
    `<p>Ajoute à la racine du dépôt cloné un nouveau fichier texte nommé <code>infos.txt</code> contenant ton nom, ton prénom et ton matricule. Commite ce changement avec le message "ajout de mes informations". Propage le changement sur le serveur.</p>
    ${lbl('p9', 'Pour la correction : lance <code>git --git-dir="$HOME/examen-git/serveur.git" log --name-only --oneline -1</code> et colle sa sortie ici :')}${ta('p9', 3, true)}`,
  )}
  <div class="row center"><button class="btn big" onclick="xbSubmit()">Remettre ma copie</button></div>`;
}
function xbDownload() {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([setupScript(XB.v)], { type: 'text/x-sh' }));
  a.download = 'preparer-examen-exp1.sh';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
function xbCopy(btn) {
  navigator.clipboard?.writeText(setupScript(XB.v)).then(() => {
    btn.textContent = 'Copié ✓';
    setTimeout(() => (btn.textContent = 'Copier le script'), 1500);
  });
}
function xbGo() {
  XB.start = Date.now();
  render();
  showTitle($('#view h1'));
}

// ---------- correction ----------
function gradeTheo() {
  return XB.qs.map((q, i) => {
    const a = XB.answers['q' + i];
    if (q.t === 'short') {
      const ok = q.ok.some(g => g.every(re => new RegExp(re).test(xnorm(a))));
      return { auto: ok ? 1 : 0, your: a || '' };
    }
    if (q.t === 'check') {
      const s = [...(a || [])].sort().join(),
        ok = s === [...q.a].sort().join();
      return { auto: ok ? 1 : 0, your: (a || []).map(k => q.c[k]).join(', ') };
    }
    if (q.t === 'fat') {
      const e = fatExpected(q),
        idx = [...Array(q.to - q.from + 1)].map((_, k) => q.from + k);
      const ok = idx.every(b => String(XB.answers[`q${i}_${b}`] || '').trim() === (e[b] || ''));
      return {
        auto: ok ? 1 : 0,
        your: idx.map(b => `${b}:${XB.answers[`q${i}_${b}`] || '·'}`).join('  '),
      };
    }
    if (q.t === 'radio_open') {
      const r = XB.answers[`q${i}r`];
      return {
        auto: String(r) === String(q.a) ? 0.5 : 0,
        self: 0.5,
        your: `${r != null ? q.c[r] : '(aucun choix)'} — ${a || ''}`,
      };
    }
    return { self: 1, your: a || '' };
  });
}
function gradePrat() {
  const v = XB.v,
    A = XB.answers,
    R = [];
  const nums =
    String(A.p2a || '')
      .match(/\d+/g)
      ?.map(Number) || [];
  R.push({
    n: 2,
    pts: 3,
    checks: [
      [
        2,
        nums.length === v.logLines.length && v.logLines.every(x => nums.includes(x)),
        `Numéros de ligne : ${v.logLines.join(', ')}`,
      ],
      [1, P_CHECKS.grep(nc(A.p2b)), 'Commande : grep -n logique textes/txt1.txt'],
    ],
  });
  const o = v.oldest,
    a3 = xnorm(A.p3a);
  R.push({
    n: 3,
    pts: 3,
    checks: [
      [
        1.5,
        a3.includes(xnorm(o.nom)) && a3.includes(xnorm(o.prenom)),
        `Âge maximum : ${o.age} ans (${o.nom} ${o.prenom})`,
      ],
      [
        1.5,
        P_CHECKS.sort(nc(A.p3b)),
        'Commande : sort -t "," -k 4 -n etudiants.csv | tail -n 1 | cut -d "," -f 2-4',
      ],
    ],
  });
  R.push({
    n: 4,
    pts: 2,
    checks: [
      [2, P_CHECKS.vides(nc(A.p4a)), 'Commande : find . -type f -size 0 | wc -l > mesInfos.txt'],
    ],
    note: `Il y a ${v.vides.length} fichiers vides. Selon le moment où le shell crée <code>mesInfos.txt</code> (vide lui aussi), le résultat peut être ${v.vides.length} ou ${v.vides.length + 1} : c’est la redirection qui crée le fichier avant que find ait fini.`,
  });
  const b5 = String(A.p5b || '').trim(),
    c5 = String(A.p5c || '').trim();
  R.push({
    n: 5,
    pts: 3,
    checks: [
      [1, P_CHECKS.taille(nc(A.p5a)), 'Commande : ls -S brol | head -n 1'],
      [
        1,
        new RegExp(`^(/|~).*/examen1g12345/brol/${v.big.replace('.', '\\.')}$`).test(b5),
        `Chemin absolu : ~/examen1g12345/brol/${v.big} (ou /home/…/examen1g12345/brol/${v.big})`,
      ],
      [
        1,
        /^(\.\/)?\.\.\/brol\//.test(c5) && c5.endsWith('/' + v.big),
        `Chemin relatif depuis textes : ../brol/${v.big}`,
      ],
    ],
  });
  const s = String(A.p6d || '');
  R.push({
    n: 6,
    pts: 5,
    checks: [
      [
        1,
        A.p6a === 'le propriétaire seulement',
        'Droits -rwxr--r-- : seul le propriétaire peut l’exécuter',
      ],
      [
        1,
        P_CHECKS.chmod(nc(A.p6b)),
        'Commande : chmod 555 scripts/script1.sh (ou chmod a=rx scripts/script1.sh)',
      ],
      [
        0.5,
        /\brmdir\b[^\n]*(\$1\b|\$\{1\})/.test(s),
        'monScript.sh utilise rmdir sur le 1er paramètre ($1)',
      ],
      [0.5, /Dossier supprimé avec succès/.test(s), 'Affiche « Dossier supprimé avec succès »'],
      [0.5, /\bif\b[\s\S]*\bthen\b|&&/.test(s), 'Teste la réussite de rmdir (if … then, ou &&)'],
      [
        0.5,
        /\belse\b[\s\S]*\becho\b|\|\|\s*echo/.test(s),
        'Affiche un message d’erreur en cas d’échec (else, ou ||)',
      ],
    ],
    selfQ: {
      key: 'p6c',
      pts: 1,
      your: A.p6c || '',
      model:
        'Il affiche le chemin du dossier courant et le nombre d’éléments (fichiers et dossiers non cachés) qu’il contient.',
    },
  });
  R.push({
    n: 8,
    pts: 1,
    checks: [
      [
        1,
        String(A.p8 || '').trim() === String(v.commits),
        `${v.commits} commits (git log --oneline | wc -l)`,
      ],
    ],
  });
  const p9 = String(A.p9 || '');
  R.push({
    n: 9,
    pts: 3,
    checks: [
      [
        1.5,
        /ajout de mes informations/.test(p9),
        'Le dernier commit du serveur a le message « ajout de mes informations »',
      ],
      [
        1.5,
        /\binfos\.txt\b/.test(p9),
        'Il contient le fichier infos.txt (donc le push a bien eu lieu)',
      ],
    ],
  });
  return R;
}
function xbSubmit(auto) {
  if (!XB || XB.graded) return;
  if (!auto && !confirm('Remettre ta copie ?')) return;
  document.querySelectorAll('#view [name]').forEach(el => {
    if (el.type !== 'checkbox' && el.type !== 'radio') xbSave(el);
    else if (el.checked) xbSave(el);
  });
  XB.secs = Math.round((Date.now() - (XB.start || Date.now())) / 1000);
  XB.res = XB.type === 'theo' ? gradeTheo() : gradePrat();
  XB.graded = true;
  render();
  showTitle($('#view h1'));
  window.scrollTo(0, 0);
}
const selfSeg = (i, vals, labels) =>
  `<div class="seg self" role="group" aria-label="Valeur de ta réponse">${vals.map((v, k) => `<button aria-pressed="${XB.self[i] === v}" onclick="xbSelf(${i},${v},this)">${labels[k]}</button>`).join('')}</div>`;
function xbSelf(i, v, el) {
  XB.self[i] = v;
  el.parentNode.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === el));
  xbTotal();
}
function xbTotal() {
  let tot = 0,
    missing = 0;
  if (XB.type === 'theo')
    XB.res.forEach((r, i) => {
      tot += r.auto || 0;
      if (r.self) {
        if (XB.self[i] == null) missing++;
        else tot += XB.self[i] * r.self;
      }
    });
  else
    XB.res.forEach(r => {
      r.checks.forEach(([p, ok]) => {
        if (ok) tot += p;
      });
      if (r.selfQ) {
        if (XB.self[r.n] == null) missing++;
        else tot += XB.self[r.n] * r.selfQ.pts;
      }
    });
  tot = Math.round(tot * 2) / 2;
  const max = XB.type === 'theo' ? 13 : 20,
    el = $('#xbScore');
  if (el) {
    el.innerHTML = `${tot}<small>/${max}</small>`;
    el.style.setProperty('--p', (tot / max) * 100);
  }
  const m = $('#xbMissing');
  if (m)
    m.textContent = missing
      ? `Encore ${missing} réponse${missing > 1 ? 's' : ''} à auto-évaluer avant d’enregistrer ta note.`
      : '';
  const b = $('#xbSave');
  if (b) b.disabled = !!missing || XB.saved;
  return { tot, max, missing };
}
function xbRecord() {
  const { tot, max } = xbTotal();
  if (XB.saved) return;
  XB.saved = true;
  (S.mocksX ||= []).push({
    type: XB.type,
    kind: XB.kind || 'prat',
    date: today(),
    score: tot,
    secs: XB.secs,
  });
  S.mocks.push({ date: today(), score: Math.round((tot / max) * 40) / 2 });
  save();
  addXP(Math.round((tot / max) * 40), 'examen blanc');
  checkBadges();
  if (tot / max >= 0.7) celebrate(null, 150);
  $('#xbSave').disabled = true;
  $('#xbSave').textContent = 'Note enregistrée ✓';
}
function theoResult() {
  CODES.length = 0;
  return `<a class="back" href="#/examens">← Examens blancs</a>
  <div class="card center"><h1 class="eyebrow muted">EXP1T · ${XB.kind === 'jan25' ? 'Janvier 2025' : 'Examen blanc'} · ${Math.floor(XB.secs / 60)} min</h1><div class="u-p0 score" id="xbScore">0<small>/13</small></div>
    <p class="muted" id="xbMissing" role="status"></p><button class="btn" id="xbSave" onclick="xbRecord()" disabled>Enregistrer ma note</button></div>
  ${XB.qs
    .map((q, i) => {
      const r = XB.res[i];
      const model =
        q.t === 'fat'
          ? `<p class="good-t">Table attendue : ${Object.entries(fatExpected(q))
              .sort((a, b) => a[0] - b[0])
              .map(([k, v]) => `${k} → ${v}`)
              .join(' · ')} (les autres cases restent vides)</p>`
          : q.keys
            ? `<p class="good-t">Points clés attendus :</p><ul class="small">${q.keys.map(k => `<li>${md(k)}</li>`).join('')}</ul>`
            : `<p class="good-t">Réponse : ${md(q.model)}</p>`;
      const sc = r.self
        ? `<div class="row"><span class="small">${r.auto != null ? `Choix : ${r.auto ? '✓ +0,5' : '✗ 0'} · ` : ''}Ta justification vaut :</span>${r.self === 0.5 ? `${selfSeg(i, [0, 1], ['0', '½'])}` : `${selfSeg(i, [0, 0.5, 1], ['0', '½', '1'])}`}</div>`
        : `<span class="exq-score ${r.auto ? 'full' : 'zero'}">${r.auto} / 1</span>`;
      return `<div class="card exq"><div class="exq-h"><span class="qn">${i + 1}</span><h2 class="h3 u-grow">${md(q.q).replace(/\*([^*]+)\*/g, '<i>$1</i>')}</h2></div>
      <p class="small">Ta réponse : <span class="mono">${esc(r.your) || '<i class="muted">(vide)</i>'}</span></p>${model}${sc}</div>`;
    })
    .join('')}
  <div class="row center"><a class="btn ghost" href="#/examens">Autres examens</a></div>`;
}
theoResult.after = () => xbTotal();
function pratResult() {
  CODES.length = 0;
  const v = XB.v;
  return `<a class="back" href="#/examens">← Examens blancs</a>
  <div class="card center"><h1 class="eyebrow muted">Examen pratique · variante ${v.seed} · ${Math.floor(XB.secs / 60)} min</h1><div class="u-p0 score" id="xbScore">0<small>/20</small></div>
    <p class="muted" id="xbMissing" role="status"></p><button class="btn" id="xbSave" onclick="xbRecord()" disabled>Enregistrer ma note</button></div>
  ${XB.res
    .map(r => {
      const got = r.checks.reduce((a, [p, ok]) => a + (ok ? p : 0), 0);
      return `<div class="card exq"><div class="exq-h"><span class="qn">${r.n}</span><h2 class="h3 u-grow">Question ${r.n}</h2><span class="exq-score ${got === r.pts ? 'full' : got ? 'part' : 'zero'}">${got}${r.selfQ ? ' + ?' : ''} / ${r.pts}</span></div>
      <ul class="checks">${r.checks.map(([p, ok, m]) => `<li class="${ok ? 'okc' : 'bad-t'}">${ok ? '✓' : '✗'} ${esc(m)} <span class="muted">(${p} pt)</span></li>`).join('')}</ul>
      ${r.note ? `<p class="muted small">${r.note}</p>` : ''}
      ${r.selfQ ? `<div class="exq-res"><p class="small">Ton explication de script1.sh : <i>${esc(r.selfQ.your) || '(vide)'}</i></p><p class="good-t small">Attendu : ${r.selfQ.model}</p><div class="row"><span class="small">Elle vaut :</span>${selfSeg(r.n, [0, 0.5, 1], ['0', '½', '1'])}</div></div>` : ''}
      ${r.n === 6 ? `<details class="sol"><summary>Voir une solution pour monScript.sh</summary><pre class="console-ex">${esc('#!/bin/bash\nif rmdir "$1"; then\n    echo "Dossier supprimé avec succès"\nelse\n    echo "Erreur : impossible de supprimer le dossier $1" >&2\nfi')}</pre></details>` : ''}
      ${r.n === 9 ? `<details class="sol"><summary>Voir les commandes attendues</summary><pre class="console-ex">${esc('cd ~/examen-git\ngit clone serveur.git examen12345\ncd examen12345\ngit log --oneline | wc -l\necho "Nom Prénom 12345" > infos.txt\ngit add infos.txt\ngit commit -m "ajout de mes informations"\ngit push')}</pre></details>` : ''}</div>`;
    })
    .join('')}
  <div class="card tip"><b>Analyse tes erreurs</b><p>Pour chaque point perdu, rejoue la commande dans ton terminal jusqu’à obtenir le bon résultat, puis refais une autre variante dans quelques jours.</p></div>
  <div class="row center"><a class="btn ghost" href="#/examens">Autres examens</a></div>`;
}
pratResult.after = () => xbTotal();
examens.after = arg => {
  if (arg !== 'session' || !XB) return;
  if (!XB.graded) xbRestore();
  else (XB.type === 'theo' ? theoResult : pratResult).after();
};
setInterval(() => {
  if (!XB || XB.graded || !XB.start) return;
  const left = XB.limit - Math.floor((Date.now() - XB.start) / 1000),
    t = $('#xbT');
  if (t) {
    t.textContent = '⏱ ' + hhmm(Math.max(0, left));
    t.classList.toggle('low', left < 300);
  }
  if (left <= 0) {
    toast('⏰ Temps écoulé : copie remise automatiquement');
    xbSubmit(true);
  }
}, 500);
