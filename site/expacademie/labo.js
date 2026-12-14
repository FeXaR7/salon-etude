// Labo d'ExpAcadémie : exercices dans un terminal Linux simulé (shell.js), vérifiés automatiquement.
// Chargé avant app.js : les fonctions de l'app (md, esc, addXP, S…) ne sont utilisées qu'à l'exécution.

// ---------- fichiers de départ ----------
const L_JOURNAL =
  [
    'INFO démarrage du système',
    'INFO montage de /home',
    'ATTENTION disque presque plein',
    'INFO connexion de lea',
    'ERREUR impossible de lire /etc/shadow',
    'INFO lancement de bash',
    'INFO commande ls',
    'ERREUR fichier introuvable : notes.tx',
    'INFO commande cd',
    'ATTENTION mot de passe expire bientôt',
    'INFO commande sort',
    'INFO commande uniq',
    'ERREUR permission refusée sur /root',
    'INFO connexion de sam',
    'INFO commande grep',
    'INFO commande find',
    'ERREUR commande inconnue : lss',
    'INFO déconnexion de sam',
    'ATTENTION trop de processus',
    'INFO sauvegarde terminée',
    'INFO commande wc',
    'INFO déconnexion de lea',
    'INFO arrêt du système',
  ].join('\n') + '\n';
const L_FRUITS =
  [
    'pomme',
    'kiwi',
    'banane',
    'kiwi',
    'pomme',
    'cerise',
    'kiwi',
    'banane',
    'kiwi',
    'poire',
    'pomme',
    'kiwi',
  ].join('\n') + '\n';
const L_USERS =
  'lea:x:1000:1000:Lea:/home/lea:/bin/bash\nroot:x:0:0:root:/root:/bin/bash\nsam:x:1001:1001:Sam:/home/sam:/bin/zsh\nnoah:x:1002:1002:Noah:/home/noah:/bin/bash\nines:x:1003:1003:Ines:/home/ines:/bin/bash\n';
const L_SCORES = 'Alice 12\nBob 9\nChloe 17\nDavid 15\nEmma 7\nFarid 18\nGina 11\nHugo 14\n';
const L_ETU =
  '56123,Dupont,Lea,21\n51877,Martin,Noah,19\n59342,Lambert,Emma,23\n50211,Dubois,Louis,20\n57765,Leroy,Alice,28\n52433,Simon,Adam,22\n58990,Peeters,Ines,24\n53108,Maes,Hugo,19\n';
const lines = s => s.split('\n').filter(Boolean);

// Chaque exercice : id, m (leçon liée), title, q (énoncé), files (fichiers de départ, relatifs au home ; un chemin finissant par / est un dossier),
// start (dossier courant de départ), checks(sh) → [[ok, texte]…] OU answer (réponse attendue, ou fonction(texte) → booléen), hints, solution.
const LABS = [
  {
    id: 'lab-intro',
    m: 'intro',
    title: 'Premiers pas',
    files: { 'Documents/': null, 'cours/': null },
    q: 'Utilise une commande pour connaître ton **nom d’utilisateur** et une autre pour savoir **dans quel dossier** tu te trouves au démarrage. Écris les deux réponses séparées par un espace (ex. : `sam /tmp`).',
    answer: t => {
      const x = String(t).trim().split(/\s+/);
      return x.includes('lea') && x.some(w => w.replace(/\/$/, '') === '/home/lea' || w === '~');
    },
    expected: () => 'lea /home/lea',
    hints: [
      'Deux commandes très courtes : « qui suis-je ? » et « où suis-je ? ».',
      '`whoami` donne le login ; `pwd` (print working directory) le dossier courant.',
      '`whoami` puis `pwd` : réponse `lea /home/lea`.',
    ],
    solution: 'whoami\npwd',
  },
  {
    id: 'lab-chemins',
    m: 'arbo',
    title: 'Absolu et relatif',
    start: 'cours/exp1',
    files: { 'cours/exp1/': null, 'cours/dev1/td1.py': 'print("TD 1")\n', 'Documents/': null },
    q: 'Tu es dans `~/cours/exp1`. Sans changer de dossier : 1. copie `~/cours/dev1/td1.py` ici avec un chemin **relatif** (utilise `..`) ; 2. crée le fichier vide `rapport.txt` dans `/home/lea/Documents` avec un chemin **absolu**.',
    checks: sh => [
      [sh.isFile('/home/lea/cours/exp1/td1.py'), 'td1.py est copié dans ~/cours/exp1'],
      [
        sh.history.some(h => /\.\.\/dev1\/td1\.py/.test(h)),
        'La copie utilise le chemin relatif ../dev1/td1.py',
      ],
      [
        sh.isFile('/home/lea/Documents/rapport.txt') &&
          sh.history.some(h => /\/home\/lea\/Documents\/rapport\.txt/.test(h)),
        'rapport.txt est créé avec le chemin absolu /home/lea/Documents/rapport.txt',
      ],
    ],
    hints: [
      'Depuis `exp1`, comment remonter dans `cours` ? Et par quoi commence un chemin absolu ?',
      '`..` désigne le parent : `../dev1` est le dossier frère. Un chemin absolu part de `/`.',
      '`cp ../dev1/td1.py .` puis `touch /home/lea/Documents/rapport.txt`.',
    ],
    solution: 'cp ../dev1/td1.py .\ntouch /home/lea/Documents/rapport.txt',
  },
  {
    id: 'lab-symbolique',
    m: 'admin',
    title: 'chmod symbolique',
    files: {
      'outil.sh': { c: '#!/bin/bash\necho outil\n', mode: 0o644 },
      'rapport.txt': { c: 'Rapport\n', mode: 0o644 },
    },
    q: 'Avec la notation **symbolique** (pas de chiffres) : rends `outil.sh` exécutable **pour toi seul**, et retire aux **autres** le droit de lecture sur `rapport.txt`.',
    checks: sh => [
      [sh.mode('/home/lea/outil.sh') === 0o744, 'outil.sh : rwxr--r-- (744)'],
      [sh.mode('/home/lea/rapport.txt') === 0o640, 'rapport.txt : rw-r----- (640)'],
      [
        !sh.history.some(h => /chmod\s+(-\S+\s+)*[0-7]{3}/.test(h)),
        'Uniquement la notation symbolique',
      ],
    ],
    hints: [
      'Qui ? (u, g, o, a) Quelle opération ? (+, −, =) Quel droit ? (r, w, x)',
      '`u` = propriétaire, `o` = autres ; `+` ajoute, `-` retire.',
      '`chmod u+x outil.sh` puis `chmod o-r rapport.txt`.',
    ],
    solution: 'chmod u+x outil.sh\nchmod o-r rapport.txt',
  },
  {
    id: 'lab-cd',
    m: 'console',
    title: 'Se repérer',
    files: { 'cours/exp1/notes.txt': 'Chapitre 1\n', 'cours/dev1/': null, 'Documents/': null },
    q: 'Va dans le dossier `cours/exp1` de ton home, reviens dans ton home avec la commande **la plus courte**, puis retourne dans `cours/exp1` avec `cd -`.',
    checks: sh => [
      [sh.cwd === '/home/lea/cours/exp1', 'Tu termines dans ~/cours/exp1'],
      [sh.history.some(h => h.trim() === 'cd'), 'Tu es revenu au home avec `cd` seul'],
      [sh.history.some(h => h.trim() === 'cd -'), 'Tu as utilisé `cd -`'],
    ],
    hints: [
      'Quelle commande t’indique où tu te trouves ?',
      '`cd` sans argument ramène au dossier personnel.',
      '`cd cours/exp1`, puis `cd`, puis `cd -`.',
    ],
    solution: 'cd cours/exp1\ncd\ncd -',
  },
  {
    id: 'lab-mkdir',
    m: 'fichiers',
    title: 'Créer une arborescence',
    files: {},
    q: 'Crée, dans ton home, le dossier `projet` contenant les sous-dossiers `src` et `tests`, ainsi que deux fichiers vides : `projet/README.md` et `projet/src/main.py`.',
    checks: sh => [
      [
        sh.isDir('projet/src') && sh.isDir('projet/tests'),
        'Les dossiers projet/src et projet/tests existent',
      ],
      [sh.isFile('projet/README.md'), 'Le fichier projet/README.md existe'],
      [sh.isFile('projet/src/main.py'), 'Le fichier projet/src/main.py existe'],
    ],
    hints: [
      'Faut-il créer `projet` avant `projet/src` ?',
      '`mkdir -p` crée aussi les dossiers parents ; `touch` crée un fichier vide.',
      '`mkdir -p projet/src projet/tests` puis `touch projet/README.md projet/src/main.py`.',
    ],
    solution: 'mkdir -p projet/src projet/tests\ntouch projet/README.md projet/src/main.py',
  },
  {
    id: 'lab-cpmv',
    m: 'fichiers',
    title: 'Copier et renommer',
    files: {
      'notes.txt': 'Mes notes EXP1\n',
      'brouillon.txt': 'Premier jet\n',
      'sauvegarde/': null,
    },
    q: 'Copie `notes.txt` dans le dossier `sauvegarde` (l’original doit rester en place), puis renomme `brouillon.txt` en `final.txt`.',
    checks: sh => [
      [
        sh.isFile('notes.txt') && sh.read('sauvegarde/notes.txt') === 'Mes notes EXP1\n',
        'notes.txt est copié dans sauvegarde et l’original est toujours là',
      ],
      [
        sh.isFile('final.txt') && !sh.isFile('brouillon.txt'),
        'brouillon.txt est renommé en final.txt',
      ],
    ],
    hints: [
      'Quelle commande copie, laquelle déplace ?',
      '`cp source destination` ; renommer = déplacer avec `mv`.',
      '`cp notes.txt sauvegarde/` puis `mv brouillon.txt final.txt`.',
    ],
    solution: 'cp notes.txt sauvegarde/\nmv brouillon.txt final.txt',
  },
  {
    id: 'lab-rm',
    m: 'fichiers',
    title: 'Faire le ménage',
    files: {
      'vieux_projet/a.txt': 'a\n',
      'vieux_projet/src/b.c': 'int main;\n',
      'vide/': null,
      'garder/important.txt': 'À garder\n',
    },
    q: 'Supprime le dossier `vieux_projet` (avec tout son contenu) et le dossier vide `vide`. Le dossier `garder` doit rester intact.',
    checks: sh => [
      [!sh.exists('vieux_projet'), 'vieux_projet est supprimé'],
      [!sh.exists('vide'), 'vide est supprimé'],
      [sh.isFile('garder/important.txt'), 'garder est intact'],
    ],
    hints: [
      'Quelle commande supprime un dossier vide ? Et un dossier plein ?',
      '`rmdir` ne supprime que les dossiers vides ; `rm -r` supprime un dossier et son contenu.',
      '`rm -r vieux_projet` puis `rmdir vide`.',
    ],
    solution: 'rm -r vieux_projet\nrmdir vide',
  },
  {
    id: 'lab-glob',
    m: 'cmd',
    title: 'Les jokers',
    files: {
      'Téléchargements/photo1.jpg': 'JPG',
      'Téléchargements/photo2.jpg': 'JPG',
      'Téléchargements/vacances.jpg': 'JPG',
      'Téléchargements/cours.pdf': 'PDF',
      'Téléchargements/notes.txt': 'txt\n',
    },
    q: 'Crée un dossier `images` dans ton home, puis déplaces-y **toutes** les images `.jpg` de `Téléchargements` en **une seule** commande `mv` utilisant un joker.',
    checks: sh => [
      [
        ['photo1.jpg', 'photo2.jpg', 'vacances.jpg'].every(f => sh.isFile('images/' + f)),
        'Les 3 images sont dans images',
      ],
      [
        !sh.ls('Téléchargements').some(f => f.endsWith('.jpg')) &&
          sh.isFile('Téléchargements/cours.pdf'),
        'Il ne reste aucun .jpg dans Téléchargements (le pdf et le txt sont restés)',
      ],
      [sh.history.some(h => /^\s*mv\b.*\*/.test(h)), 'Un seul mv avec un joker'],
    ],
    hints: [
      'Quel joker remplace « n’importe quelle suite de caractères » ?',
      '`*.jpg` désigne tous les noms qui finissent par .jpg.',
      '`mkdir images` puis `mv Téléchargements/*.jpg images/`.',
    ],
    solution: 'mkdir images\nmv Téléchargements/*.jpg images/',
  },
  {
    id: 'lab-wc',
    m: 'filtres',
    title: 'Compter des lignes',
    files: { 'journal.log': L_JOURNAL },
    q: 'Combien de lignes contient le fichier `journal.log` ? Trouve-le avec une commande, puis écris la réponse.',
    answer: String(lines(L_JOURNAL).length),
    hints: [
      'Quelle commande compte les lignes, les mots et les octets ?',
      '`wc` ; son option `-l` ne garde que les lignes.',
      '`wc -l journal.log`',
    ],
    solution: 'wc -l journal.log',
  },
  {
    id: 'lab-grep',
    m: 'filtres',
    title: 'Chercher les erreurs',
    files: { 'journal.log': L_JOURNAL },
    q: 'Quels sont les **numéros de ligne** de `journal.log` qui contiennent le mot `ERREUR` ? Écris-les séparés par des virgules.',
    answer: t => {
      const exp = lines(L_JOURNAL)
          .map((l, i) => (l.includes('ERREUR') ? i + 1 : 0))
          .filter(Boolean),
        got = (String(t).match(/\d+/g) || []).map(Number);
      return got.length === exp.length && exp.every(x => got.includes(x));
    },
    expected: () =>
      lines(L_JOURNAL)
        .map((l, i) => (l.includes('ERREUR') ? i + 1 : 0))
        .filter(Boolean)
        .join(', '),
    hints: [
      'Quelle commande cherche un mot dans un fichier ?',
      '`grep` ; une option affiche le numéro de chaque ligne trouvée.',
      '`grep -n ERREUR journal.log`',
    ],
    solution: 'grep -n ERREUR journal.log',
  },
  {
    id: 'lab-freq',
    m: 'filtres',
    title: 'Le fruit le plus fréquent',
    files: { 'fruits.txt': L_FRUITS },
    q: '`fruits.txt` contient un fruit par ligne. Quel est le fruit le plus fréquent, et combien de fois apparaît-il ? (ex. : `pomme 3`)',
    answer: t => {
      const x = xnormL(t);
      return x.includes('kiwi') && /\b5\b/.test(x);
    },
    expected: () => 'kiwi 5',
    hints: [
      'Pourquoi `uniq` seul ne suffit-il pas ?',
      'Trie d’abord, puis `uniq -c` compte chaque valeur ; trie ensuite les comptes en numérique.',
      '`sort fruits.txt | uniq -c | sort -nr | head -n 1`',
    ],
    solution: 'sort fruits.txt | uniq -c | sort -nr | head -n 1',
  },
  {
    id: 'lab-cut',
    m: 'filtres',
    title: 'Extraire une colonne',
    files: { 'users.txt': L_USERS },
    q: '`users.txt` a le format de `/etc/passwd` (champs séparés par `:`). Crée un fichier `noms.txt` qui contient **uniquement les logins** (1er champ), un par ligne.',
    checks: sh => [
      [
        sh.read('noms.txt') ===
          lines(L_USERS)
            .map(l => l.split(':')[0])
            .join('\n') +
            '\n',
        'noms.txt contient exactement les logins',
      ],
    ],
    hints: [
      'Quelle commande découpe une ligne en champs ?',
      '`cut -d ":" -f 1` ; la sortie peut être redirigée dans un fichier avec `>`.',
      '`cut -d ":" -f 1 users.txt > noms.txt`',
    ],
    solution: 'cut -d ":" -f 1 users.txt > noms.txt',
  },
  {
    id: 'lab-redir',
    m: 'redir',
    title: 'Redirections',
    files: { 'notes.txt': 'Ligne 1\nLigne 2\n' },
    q: '1. Ajoute la ligne `fin de séance` **à la fin** de `notes.txt`, sans effacer son contenu. 2. Enregistre le **message d’erreur** de la commande `ls inexistant` dans un fichier `erreurs.txt`.',
    checks: sh => [
      [
        sh.read('notes.txt') === 'Ligne 1\nLigne 2\nfin de séance\n',
        'notes.txt contient ses 2 lignes puis « fin de séance »',
      ],
      [
        /No such file/.test(sh.read('erreurs.txt') || ''),
        'erreurs.txt contient le message d’erreur de ls',
      ],
    ],
    hints: [
      'Quelle redirection ajoute à la fin, laquelle écrase ? Quel numéro a la sortie d’erreur ?',
      '`>>` ajoute ; `2>` redirige les erreurs (flux 2).',
      '`echo "fin de séance" >> notes.txt` puis `ls inexistant 2> erreurs.txt`.',
    ],
    solution: 'echo "fin de séance" >> notes.txt\nls inexistant 2> erreurs.txt',
  },
  {
    id: 'lab-find',
    m: 'fichiers',
    title: 'Chercher avec find',
    files: {
      'docs/cours.txt': 'a\n',
      'docs/td/td1.txt': 'b\n',
      'docs/td/td2.txt': 'c\n',
      'docs/td/enonce.pdf': 'PDF',
      'docs/archives/2025/vieux.txt': 'd\n',
      'docs/archives/photo.png': 'PNG',
      'docs/lisez-moi.md': '# docs\n',
      'docs/.cache.txt': '',
    },
    q: 'Combien de fichiers `.txt` se trouvent dans le dossier `docs` **et ses sous-dossiers** (fichiers cachés compris) ?',
    answer: '5',
    hints: [
      '`ls` ne descend pas dans les sous-dossiers : quelle commande le fait ?',
      '`find docs -name "*.txt"` liste les fichiers ; il reste à compter les lignes.',
      '`find docs -name "*.txt" | wc -l`',
    ],
    solution: 'find docs -name "*.txt" | wc -l',
  },
  {
    id: 'lab-chmod',
    m: 'droits',
    title: 'Régler les droits',
    files: {
      'script.sh': { c: '#!/bin/bash\necho Bonjour\n', mode: 0o644 },
      'secret.txt': { c: 'Mot de passe : ****\n', mode: 0o644 },
      'partage/': { mode: 0o700 },
    },
    q: 'Donne les droits `rwxr-x---` à `script.sh`, `rw-------` à `secret.txt`, et `rwxr-xr-x` au dossier `partage`. Vérifie avec `ls -l`.',
    checks: sh => [
      [sh.mode('script.sh') === 0o750, 'script.sh : rwxr-x--- (750)'],
      [sh.mode('secret.txt') === 0o600, 'secret.txt : rw------- (600)'],
      [sh.mode('partage') === 0o755, 'partage : rwxr-xr-x (755)'],
    ],
    hints: [
      'Comment convertir rwx en chiffre ?',
      'r = 4, w = 2, x = 1, qu’on additionne pour le propriétaire, le groupe et les autres.',
      '`chmod 750 script.sh`, `chmod 600 secret.txt`, `chmod 755 partage`.',
    ],
    solution: 'chmod 750 script.sh\nchmod 600 secret.txt\nchmod 755 partage',
  },
  {
    id: 'lab-taille',
    m: 'disque',
    title: 'Le plus gros fichier',
    files: {
      'brol/rapport.pdf': 'x'.repeat(8100),
      'brol/video.mp4': 'x'.repeat(41300),
      'brol/notes.md': 'x'.repeat(5200),
      'brol/archive.tar': 'x'.repeat(23700),
      'brol/photo.jpg': 'x'.repeat(12400),
    },
    q: 'Quel est le **nom du fichier le plus volumineux** du dossier `brol` ?',
    answer: 'video.mp4',
    hints: [
      'Quelle option de `ls` trie par taille ?',
      '`ls -S` trie du plus gros au plus petit ; `head -n 1` garde le premier.',
      '`ls -S brol | head -n 1` (ou `ls -lS brol` pour voir les tailles).',
    ],
    solution: 'ls -S brol | head -n 1',
  },
  {
    id: 'lab-top',
    m: 'filtres',
    title: 'Le podium',
    files: { 'scores.txt': L_SCORES },
    q: '`scores.txt` contient un nom et un score par ligne. Crée un fichier `top3.txt` avec les **3 lignes ayant les meilleurs scores**, du plus haut au plus bas.',
    checks: sh => [
      [
        sh.read('top3.txt') === 'Farid 18\nChloe 17\nDavid 15\n',
        'top3.txt contient Farid 18, Chloe 17, David 15 (dans cet ordre)',
      ],
    ],
    hints: [
      'Sur quelle colonne trier, et comment trier des nombres ?',
      '`sort -k 2 -n` trie numériquement sur la 2e colonne ; `-r` inverse l’ordre.',
      '`sort -k 2 -nr scores.txt | head -n 3 > top3.txt`',
    ],
    solution: 'sort -k 2 -nr scores.txt | head -n 3 > top3.txt',
  },
  {
    id: 'lab-etudiants',
    m: 'filtres',
    title: 'L’étudiant le plus âgé',
    files: { 'etudiants.csv': L_ETU },
    q: '`etudiants.csv` contient matricule, nom, prénom, âge (séparés par des virgules). Affiche **exactement** `nom,prénom,âge` de la personne la plus âgée, puis écris cette ligne ci-dessous.',
    answer: 'Leroy,Alice,28',
    hints: [
      'Il faut trier sur quelle colonne, avec quel séparateur ?',
      '`sort -t "," -k 4 -n` trie sur l’âge ; `cut -d "," -f 2-4` retire le matricule.',
      '`sort -t "," -k 4 -n etudiants.csv | tail -n 1 | cut -d "," -f 2-4`',
    ],
    solution: 'sort -t "," -k 4 -n etudiants.csv | tail -n 1 | cut -d "," -f 2-4',
  },
];
const xnormL = s =>
  String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
// liens « 🧪 Exercice » sur les leçons
LABS.forEach(l => EXOS.push({ id: l.id, m: l.m, title: l.title }));

// petites aides de vérification sur le shell
Object.assign(Shell.prototype, {
  node(p) {
    return this.get(this.norm(p));
  },
  exists(p) {
    return !!this.node(p);
  },
  isDir(p) {
    return this.node(p)?.type === 'd';
  },
  isFile(p) {
    return this.node(p)?.type === 'f';
  },
  read(p) {
    const n = this.node(p);
    return n?.type === 'f' ? n.content : null;
  },
  mode(p) {
    return (this.node(p)?.mode ?? -1) & 0o777;
  },
  ls(p) {
    const n = this.node(p);
    return n?.type === 'd' ? Object.keys(n.children) : [];
  },
});

// ---------- terminal (affichage) ----------
let TERM = null; // { id, sh, lines, hi, hint }
const SANDBOX = {
  'cours/exp1/notes.txt': 'Chapitre 1 : introduction\nChapitre 2 : arborescence\n',
  'fruits.txt': L_FRUITS,
  'users.txt': L_USERS,
  'scores.txt': L_SCORES,
  'journal.log': L_JOURNAL,
  'etudiants.csv': L_ETU,
  'Documents/': null,
  'Téléchargements/photo.jpg': 'JPG',
  'script.sh': { c: '#!/bin/bash\necho Bonjour\n', mode: 0o744 },
};
function termNew(id) {
  const ex = LABS.find(l => l.id === id),
    sh = new Shell(ex ? ex.files : SANDBOX);
  if (ex?.start) sh.cwd = sh.norm(ex.start);
  TERM = {
    id,
    sh,
    lines: [`Terminal simulé d’ExpAcadémie (bash). Tape <b>help</b> pour la liste des commandes.`],
    hi: 0,
    hint: 0,
  };
}
function termHTML() {
  return `<div class="term" onclick="if(!getSelection().toString())$('#termIn').focus()"><div class="term-bar"><i></i><i></i><i></i><span>lea@labo — bash</span></div>
    <div class="term-out" id="termOut" role="log" aria-label="Sortie du terminal" tabindex="0">${TERM.lines.join('')}</div>
    <label class="term-line"><span class="term-ps" id="termPs">${esc(TERM.sh.prompt())}</span><input id="termIn" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Commande" onkeydown="termKey(event)"></label></div>
    <details class="kbd-help"><summary>⌨️ Raccourcis du terminal</summary><ul>
      <li><kbd>Tab</kbd> compléter une commande ou un chemin (plusieurs choix : ils s’affichent)</li>
      <li><kbd>↑</kbd> / <kbd>↓</kbd> commandes précédentes</li>
      <li><kbd>Ctrl</kbd> + <kbd>A</kbd> / <kbd>E</kbd> début / fin de ligne</li>
      <li><kbd>Ctrl</kbd> + <kbd>U</kbd> effacer la ligne · <kbd>Ctrl</kbd> + <kbd>W</kbd> effacer le mot</li>
      <li><kbd>Ctrl</kbd> + <kbd>C</kbd> annuler · <kbd>Ctrl</kbd> + <kbd>L</kbd> vider l’écran</li>
      <li><kbd>Échap</kbd> sortir du terminal</li>
    </ul></details>`;
}
function termPrint(html) {
  TERM.lines.push(html);
  const o = $('#termOut');
  if (o) {
    o.insertAdjacentHTML('beforeend', html);
    o.scrollTop = o.scrollHeight;
  }
}
function termRun(cmd) {
  const sh = TERM.sh;
  termPrint(`<div><span class="term-ps">${esc(sh.prompt())}</span>${esc(cmd)}</div>`);
  const r = sh.run(cmd);
  if (r.clear) {
    TERM.lines = [];
    $('#termOut').innerHTML = '';
  } else if (r.out) termPrint(`<pre>${esc(r.out.replace(/\n$/, ''))}</pre>`);
  $('#termPs').textContent = sh.prompt();
  TERM.hi = sh.history.length;
}
function termKey(e) {
  const inp = e.target,
    sh = TERM.sh;
  if (e.key === 'Enter') {
    e.preventDefault();
    const c = inp.value;
    inp.value = '';
    termRun(c);
  } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
    e.preventDefault();
    TERM.hi = Math.max(0, Math.min(sh.history.length, TERM.hi + (e.key === 'ArrowUp' ? -1 : 1)));
    inp.value = sh.history[TERM.hi] ?? '';
    setTimeout(() => inp.setSelectionRange(inp.value.length, inp.value.length));
  } else if (e.key === 'Tab') {
    e.preventDefault();
    termComplete(inp);
  } else if (e.ctrlKey && 'aeuw'.includes(e.key.toLowerCase())) {
    // raccourcis bash : début / fin de ligne, effacer avant le curseur, effacer le mot
    e.preventDefault();
    const s = inp.selectionStart,
      k = e.key.toLowerCase();
    if (k === 'a') inp.setSelectionRange(0, 0);
    else if (k === 'e') inp.setSelectionRange(inp.value.length, inp.value.length);
    else if (k === 'u') inp.setRangeText('', 0, s, 'end');
    else inp.setRangeText('', inp.value.slice(0, s).replace(/\S+\s*$/, '').length, s, 'end');
  } else if (e.key === 'Escape') {
    inp.blur();
  } else if (e.ctrlKey && e.key.toLowerCase() === 'l') {
    e.preventDefault();
    TERM.lines = [];
    $('#termOut').innerHTML = '';
  } else if (e.ctrlKey && e.key.toLowerCase() === 'c' && !inp.selectionEnd) {
    e.preventDefault();
    termPrint(`<div><span class="term-ps">${esc(sh.prompt())}</span>${esc(inp.value)}^C</div>`);
    inp.value = '';
  }
}
function termComplete(inp) {
  const sh = TERM.sh,
    v = inp.value,
    start = v.lastIndexOf(' ') + 1,
    word = v.slice(start);
  let cands;
  if (!start) cands = SH_CMDS.filter(c => c.startsWith(word)).map(c => c + ' ');
  else {
    const slash = word.lastIndexOf('/'),
      dir = word.slice(0, slash + 1),
      base = word.slice(slash + 1);
    const n = sh.get(sh.norm(dir.replace(/^~(?=\/|$)/, sh.home) || '.'));
    cands =
      n?.type === 'd'
        ? Object.values(n.children)
            .filter(
              c => c.name.startsWith(base) && (base.startsWith('.') || !c.name.startsWith('.')),
            )
            .map(c => dir + c.name + (c.type === 'd' ? '/' : ' '))
        : [];
  }
  if (cands.length === 1) inp.value = v.slice(0, start) + cands[0];
  else if (cands.length > 1) {
    const common = cands.reduce((a, b) => {
      let i = 0;
      while (i < a.length && a[i] === b[i]) i++;
      return a.slice(0, i);
    });
    if (common.length > word.length) inp.value = v.slice(0, start) + common;
    else
      termPrint(
        `<div><span class="term-ps">${esc(sh.prompt())}</span>${esc(v)}</div><pre>${esc(cands.map(c => c.trim().split('/').filter(Boolean).pop() + (c.endsWith('/') ? '/' : '')).join('  '))}</pre>`,
      );
  }
}

// ---------- vue Labo ----------
function tlab(id) {
  const ex = LABS.find(l => l.id === id);
  if (id === 'libre' || ex) {
    if (!TERM || TERM.id !== id) termNew(id);
  }
  if (id === 'libre')
    return `<a class="back" href="#/labo">← Labo</a><h1>⌨️ Bac à sable</h1>
    <p class="muted">Un terminal libre avec quelques fichiers d’exemple (fruits.txt, users.txt, journal.log, scores.txt, etudiants.csv…). Expérimente : rien n’est vérifié, rien ne peut casser.</p>
    ${termHTML()}<div class="row"><button class="btn ghost sm" onclick="termNew('libre');render()">↺ Réinitialiser le terminal</button></div>`;
  if (!ex) {
    const done = LABS.filter(l => S.ex[l.id]).length;
    return `<h1>🧪 Labo</h1>
    <p class="muted">Des exercices dans un <b>terminal Linux simulé</b> : tape de vraies commandes, le site vérifie le résultat (fichiers créés, droits, réponse trouvée). ${done}/${LABS.length} réussis.</p>
    <div class="card warn-card small">C’est un bash simplifié : les commandes du cours sont là (navigation, fichiers, filtres, redirections, tuyaux, jokers, find, chmod…), mais pas tout Linux. Pour Git, SSH, man ou les scripts, utilise un vrai terminal (Git-Bash ou Linux).</div>
    <a class="card mod small" href="#/labo/libre"><span class="mod-ico">⌨️</span><b>Bac à sable : terminal libre</b><span>→</span></a>
    <h2>Exercices</h2>
    <div class="grid">${LABS.map(l => `<a class="card mod" href="#/labo/${l.id}"><div class="mod-top"><span class="mod-ico">${modOf(l.m).icon}</span><span class="chip">${l.answer ? 'Trouver' : 'Faire'}</span></div><h3>${l.title}</h3><p class="muted small">${md(l.q)}</p>${S.ex[l.id] ? '<small class="okc">✓ Réussi</small>' : ''}</a>`).join('')}</div>`;
  }
  return `<a class="back" href="#/cours/${ex.m}" onclick="PRAT=1">← Pratique de la leçon</a>
  <div class="u-m0 row"><a class="chip" href="#/cours/${ex.m}">${modOf(ex.m).icon} Leçon : ${modOf(ex.m).title}</a>${S.ex[ex.id] ? '<span class="chip okc">✓ Réussi</span>' : ''}</div>
  <h1>${ex.title}</h1>
  <div class="lab-grid">
    <div>
      <div class="card"><p>${md(ex.q)}</p>
        ${ex.answer ? `<label class="small" for="labAns">Ta réponse</label><input class="xb-in" id="labAns" autocomplete="off" onkeydown="if(event.key==='Enter')labCheck()">` : ''}
        <div class="row"><button class="btn" onclick="labCheck()">✔ Vérifier</button><button class="btn ghost sm" onclick="termNew('${ex.id}');render()">↺ Recommencer</button></div>
        <div id="labRes" role="status"></div></div>
      <div class="card hints"><b>Besoin d’aide ?</b> <span class="muted small">Indices progressifs : n’ouvre le suivant que si tu bloques encore.</span>
        <div id="hints">${ex.hints
          .slice(0, TERM.hint)
          .map((h, i) => `<div class="hint"><b>Indice ${i + 1}</b><p>${md(h)}</p></div>`)
          .join(
            '',
          )}${TERM.hint > 3 ? `<div class="hint sol"><b>Solution</b><pre class="console-ex">${esc(ex.solution)}</pre></div>` : ''}</div>
        ${TERM.hint <= 3 ? `<button class="btn ghost sm" onclick="termHint()">${TERM.hint < 3 ? `Afficher l’indice ${TERM.hint + 1}` : 'Voir la solution'}</button>` : ''}</div>
    </div>
    ${termHTML()}
  </div>`;
}
tlab.after = () => {
  const o = $('#termOut');
  if (o) o.scrollTop = o.scrollHeight;
  if (matchMedia('(hover: hover)').matches) $('#termIn')?.focus();
};
function termHint() {
  const v = $('#labAns')?.value;
  TERM.hint++;
  render();
  if (v) $('#labAns').value = v;
  showTitle($('#hints').lastElementChild);
}
function labCheck() {
  const ex = LABS.find(l => l.id === TERM.id);
  if (!ex) return;
  let res;
  if (ex.answer) {
    const v = $('#labAns').value,
      ok = typeof ex.answer === 'function' ? ex.answer(v) : xnormL(v) === xnormL(ex.answer);
    res = [
      [
        ok,
        ok ? 'Bonne réponse' : 'Ce n’est pas la bonne réponse : relis la sortie de ta commande.',
      ],
    ];
  } else res = ex.checks(TERM.sh);
  const all = res.every(r => r[0]);
  $('#labRes').innerHTML =
    `<ul class="checks">${res.map(([o, t]) => `<li class="${o ? 'okc' : 'bad-t'}">${o ? '✓' : '✗'} ${md(t)}</li>`).join('')}</ul>${all ? '<p class="okc"><b>Exercice réussi !</b></p>' : ''}`;
  if (all) {
    celebrate($('#labRes'), 60);
    if (!S.ex[ex.id]) {
      S.ex[ex.id] = today();
      addXP(15, 'exercice du labo réussi');
    }
    $('#labRes').insertAdjacentHTML(
      'beforeend',
      `<a class="btn sm" href="#/cours/${ex.m}" onclick="PRAT=1">↩ Retour à la leçon</a> `,
    );
    lessonCheck(ex.m);
    $('#labRes').insertAdjacentHTML('beforeend', lessonNextBtn(ex.m, ex.id));
  }
}
