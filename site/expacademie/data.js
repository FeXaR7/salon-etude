// Contenu pédagogique d'ExpAcadémie, aligné sur le cours EXP1 – Système d'exploitation I (HE2B – ESI) et son résumé.
// Les identifiants (index des tableaux CARDS / QUIZ) servent au suivi : ajoute à la fin, ne réordonne pas.
// Section : h (titre), p (texte), code (commandes), out (sortie), predict.

const MODULES = [
  {
    id: 'intro',
    icon: '🖥️',
    title: 'OS, noyau et terminal',
    ch: 'Ch. 1',
    td: 'Théorie · 1re partie',
    level: 'Théorie',
    desc: 'Ce qu’est un système d’exploitation, le rôle du noyau, le shell et la syntaxe d’une commande.',
    intro: 'Avec tes mots : à quoi sert un système d’exploitation ? Que se passerait-il sans lui ?',
    sections: [
      {
        h: 'Système d’exploitation, noyau, distribution',
        p: 'Un **système d’exploitation** (OS) fait le lien entre le matériel et les programmes. Son cœur est le **noyau** (kernel) : il gère les ressources (CPU, RAM, disques). Une **distribution** (Debian, Ubuntu, Mint…) est un ensemble de logiciels autour du noyau Linux, créé en 1991 par Linus Torvalds et open source. Les notions du cours valent aussi pour Windows, macOS, Unix et Android.',
      },
      {
        h: 'Le système informatique',
        p: 'Il comprend le **CPU**, la **RAM** (mémoire de travail, **volatile** : elle s’efface à l’extinction), les **périphériques** et la partie logicielle. La **ROM** est une mémoire **non volatile**.',
      },
      {
        h: 'Les rôles du noyau',
        p: '**Ordonnanceur** (qui utilise le CPU), **chargeur du système**, **chargeur de programmes**, **pilotes** (dialogue avec les périphériques) et **systèmes de fichiers**.',
      },
      {
        h: 'Pourquoi la console ?',
        p: 'Plutôt qu’une interface graphique, la console est **plus rapide** à l’usage, **reproductible** et **automatisable** par des scripts. Le **shell** est l’interpréteur de commandes : `bash` en est un, comme `sh`, `zsh` ou `csh`. Sous Windows, Git-Bash donne un environnement similaire.',
      },
      {
        h: 'La syntaxe d’une commande',
        p: 'Une commande = le **nom** d’un exécutable, suivi de **paramètres** et d’**options** (souvent précédées de `-`). Ici, `ls` est le nom, `-l` une option, `/home` un argument.',
        code: `ls -l /home
ps -ax
echo Bonjour`,
        out: `drwxr-xr-x 5 lea lea 4096 nov 30 10:12 lea
...
Bonjour`,
      },
      {
        h: 'Obtenir de l’aide',
        p: '`man ps` affiche le manuel (section **1** = commandes utilisateur, **8** = commandes administrateur), `info ps` une documentation détaillée, `ps --help` un résumé. Dans `man` ou `less`, on quitte avec **q**.',
        code: `man ps
man 8 mount
ps --help`,
      },
    ],
    pieges: [
      'Le noyau n’est pas « tout l’OS » : c’est la partie qui gère les ressources. Linux est le nom du noyau.',
      'La RAM est volatile, la ROM ne l’est pas.',
      'Pour quitter `man` ou `less`, c’est **q**, pas Ctrl+C.',
    ],
    exam: 'Savoir définir OS, noyau, distribution, shell, et décomposer une commande en nom / options / arguments.',
    recall: {
      q: 'Cite trois rôles du noyau et décompose la commande `ls -l /home`.',
      a: 'Ordonnanceur, chargeur de programmes, pilotes (aussi : chargeur du système, systèmes de fichiers). `ls` = nom, `-l` = option, `/home` = argument.',
    },
  },

  {
    id: 'arbo',
    icon: '🌳',
    title: 'Arborescence et partitions',
    ch: 'Ch. 2',
    td: 'Théorie · 1re partie',
    level: 'Théorie',
    desc: 'Racine, chemins absolus et relatifs, liens symboliques, partitions et montage.',
    intro: 'Comment indiquerais-tu à quelqu’un où se trouve un fichier précis sur ton ordinateur ?',
    sections: [
      {
        h: 'L’arborescence',
        p: 'Tout part de la **racine** `/`. Un **dossier** est un type de fichier. Les **métadonnées** (nom, date, taille, propriétaire) se voient avec `ls -l`. `/home` contient les dossiers personnels : `/home/mba` est celui de l’utilisateur mba.',
      },
      {
        h: 'Chemins absolus et relatifs',
        p: 'Un chemin **absolu** commence par `/` (ou `~`) : il part de la racine. Un chemin **relatif** part du **dossier courant**. `.` = dossier courant, `..` = parent, `~` = ton home, `~mcd` = le home de mcd.',
        code: `pwd
cd ../sam
pwd
cd ~
pwd`,
        out: `/home/lea
/home/sam
/home/lea`,
        predict: true,
      },
      {
        h: 'Le lien symbolique',
        p: '`ln -s /etc/passwd pass` crée un fichier `pass` qui **contient un chemin** vers `/etc/passwd`, sans copier le fichier.',
      },
      {
        h: 'Systèmes de fichiers et partitions',
        p: 'Un **système de fichiers** (FAT, NTFS, ext…) décrit comment fichiers et dossiers sont stockés. Ils diffèrent par la taille maximale, les fonctionnalités (droits, journalisation, liens) et l’allocation de l’espace. Les partitions s’appellent `sda1`, `sdb2`… (**lettre** = disque, **chiffre** = partition). Une partition contient au plus un système de fichiers, qu’il faut **monter** sur un dossier avec `mount`. `lsblk` montre les points de montage.',
      },
      {
        h: 'Partitionner puis formater',
        p: 'On **partitionne** (`fdisk`) puis on **formate** (`mkfs.ntfs`, `mkfs.ext4`…) : formater = inscrire les métadonnées du système de fichiers.',
        code: `lsblk
sudo fdisk /dev/sdb
sudo mkfs.ext4 /dev/sdb1
sudo mount /dev/sdb1 /media/cle`,
      },
      {
        h: 'Les unités de taille',
        p: '`find / -size +1M` cherche les fichiers de plus de 1 MiB. **1 KiB = 2^10 octets**, **1 MiB = 2^20**, **1 GiB = 2^30**.',
      },
    ],
    pieges: [
      '`/mba/brol` est faux si `mba` n’est pas à la racine : le bon chemin absolu est `/home/mba/brol`.',
      'Absolu = depuis `/` ; relatif = depuis le dossier courant. (Ta synthèse de théorie titre les deux « Chemin absolu ».)',
      'Enchaîner deux commandes : `cd /home/mba ; ls`.',
      'Un lien symbolique ne copie pas le fichier : il contient seulement un chemin.',
    ],
    exam: 'Construire un chemin absolu et un chemin relatif vers un même fichier ; expliquer partition, formatage et montage.',
    recall: {
      q: 'Depuis `/home/lea/cours`, donne le chemin relatif puis absolu vers `/home/sam/notes.txt`.',
      a: 'Relatif : `../../sam/notes.txt`. Absolu : `/home/sam/notes.txt`.',
    },
  },

  {
    id: 'cmd',
    icon: '⌨️',
    title: 'Les commandes Linux',
    ch: 'Ch. 3',
    td: 'Théorie · 1re partie',
    level: 'Théorie',
    desc: 'Nom, arguments, options, PATH et jokers (globs) développés par le shell.',
    intro: 'Quand tu tapes `ls`, comment le shell sait-il quel programme lancer ?',
    sections: [
      {
        h: 'Le nom de la commande',
        p: 'Ce peut être une **commande interne** du shell (ex : `cd`), le **chemin** d’un exécutable ou un **nom de fichier** cherché dans le PATH. `which cmd` donne le chemin absolu de l’exécutable.',
        code: `which ls
type cd`,
        out: `/usr/bin/ls
cd is a shell builtin`,
      },
      {
        h: 'La variable PATH',
        p: 'Liste de **dossiers** séparés par `:` où le shell cherche les commandes. Plus rapide et plus sûr que de chercher partout. Si `/usr/bin/brol` est un programme, il faut que le **dossier** `/usr/bin` soit dans le PATH pour taper juste `brol`.',
        code: `echo $PATH`,
        out: `/usr/local/bin:/usr/bin:/bin`,
      },
      {
        h: 'Arguments, options et paramètres d’option',
        p: 'Les **arguments** sont ce sur quoi la commande travaille (`mv ancien nouveau`). Les **options** modifient son comportement (`mv -i`). Certaines options ont un **paramètre** : dans `tar -c -f "backup.tar" ~/Documents`, `"backup.tar"` est le paramètre de `-f`. Forme longue moderne : `--option=valeur`.',
      },
      {
        h: 'Les jokers (globs)',
        p: '`?` = **exactement un** caractère, `*` = une suite **quelconque, même vide**. C’est le **shell** qui les remplace par les noms correspondants, avant de lancer la commande (de façon transparente pour elle).',
        code: `ls
ls temp?
ls *.txt`,
        out: `a.txt  note-txt  temp  temp1  temp10
temp1
a.txt`,
        predict: true,
      },
      {
        h: 'Les commandes courantes',
        p: '`mkdir`, `rmdir`, `touch`, `ls`, `cat`, `less`, `cd`, `pwd`, `mv`, `cp`, `rm`, `du`, `date`, `file`, `diff`, `whoami`, `groups`, `ps`, `top`, `kill`, `chmod`, `chgrp`, `find`, `grep`, `head`, `tail`, `cut`, `sort`, `uniq`.',
      },
    ],
    pieges: [
      '`temp?` correspond à `temp1` mais pas à `temp10` ni à `temp`.',
      '`*.txt` correspond à `a.txt` mais pas à `note-txt` (il faut le point).',
      '`rm "*"` vise un fichier nommé littéralement `*` : les guillemets empêchent le shell de développer le joker.',
      '`find -name *` et `find -name "*"` diffèrent : sans guillemets, le shell développe `*` avant `find` ; avec, `find` reçoit le `*` et l’interprète lui-même (tous les noms).',
    ],
    exam: 'Repérer nom, options, paramètres d’option et arguments ; prédire ce que désigne un glob.',
    recall: {
      q: 'Dans `tar -c -f "backup.tar" ~/Documents`, qui est le paramètre de `-f` ? Qui développe `*.txt` ?',
      a: '`"backup.tar"` est le paramètre de `-f` (`~/Documents` est un argument). C’est le shell qui développe `*.txt`.',
    },
  },

  {
    id: 'droits',
    icon: '🔐',
    title: 'Utilisateurs et droits',
    ch: 'Ch. 4',
    td: 'Théorie · 1re partie',
    level: 'Théorie',
    desc: 'Utilisateurs, groupes, permissions rwx, notation octale, root, su et sudo.',
    intro:
      'Sur une machine partagée par plusieurs personnes, comment empêcher l’une de lire les fichiers de l’autre ?',
    sections: [
      {
        h: 'Utilisateurs et groupes',
        p: 'Un utilisateur a un **login**, un **UID**, un mot de passe et un **home**. Il est défini dans `/etc/passwd` (lisible par tous) ; le mot de passe chiffré est dans `/etc/shadow` (non lisible par tous). Chaque utilisateur a un **groupe principal** (le premier affiché par `groups`) et des groupes secondaires, définis dans `/etc/group`.',
      },
      {
        h: 'Propriétaire, groupe, droits',
        p: 'Le **propriétaire** est l’utilisateur qui a créé le fichier. Un fichier appartient à **un seul** groupe (`chgrp` pour le changer). Les droits `r` (lire), `w` (modifier), `x` (exécuter) existent pour **propriétaire | groupe | autres**.',
        code: `ls -l notes.txt`,
        out: `-rw-r----- 1 lea etudiants 34 nov 30 10:12 notes.txt`,
      },
      {
        h: 'Changer les droits : symbolique ou octal',
        p: 'Symbolique : `chmod g+w test`. Octal : `r = 4`, `w = 2`, `x = 1`, on additionne par catégorie. `640` = `rw-` (6) `r--` (4) `---` (0).',
        code: `chmod g+w test
chmod 640 test
chmod 755 script.sh
ls -l test script.sh`,
        out: `-rw-r----- 1 lea etudiants 0 nov 30 10:15 test
-rwxr-xr-x 1 lea etudiants 0 nov 30 10:15 script.sh`,
        predict: true,
      },
      {
        h: 'Les droits sur un répertoire',
        p: 'Sur un **dossier** : `r` = **lister** (`ls`), `w` = **ajouter / supprimer** des fichiers, `x` = **ouvrir / traverser** (`cd dir`, `cat dir/fichier`).',
      },
      {
        h: 'root, su et sudo',
        p: '**root** est l’administrateur : accès complet, indépendamment des droits. `su root` = **devenir** root (mot de passe **de root**). `sudo cmd` = exécuter **une seule** commande en root (mot de passe **de l’utilisateur**).',
      },
    ],
    pieges: [
      'Modifier le **contenu** d’un fichier : `w` sur le **fichier**. **Supprimer** un fichier : `w` sur le **dossier** qui le contient.',
      '`su` demande le mot de passe de root ; `sudo` demande le tien.',
      'Un fichier n’a qu’un seul groupe, même si son propriétaire en a plusieurs.',
    ],
    exam: 'Lire une ligne `ls -l`, convertir symbolique ↔ octal, dire qui peut lire, modifier, supprimer ou traverser.',
    recall: {
      q: 'Que signifie `chmod 750 projet` sur un dossier ? Qui peut y entrer avec `cd` ?',
      a: 'Propriétaire `rwx`, groupe `r-x`, autres `---`. Le propriétaire et les membres du groupe peuvent y entrer (`x`) ; les autres non.',
    },
  },

  {
    id: 'redir',
    icon: '🔀',
    title: 'Redirections et tuyaux',
    ch: 'Ch. 5',
    td: 'Théorie · 1re partie',
    level: 'Piégeux',
    desc: 'stdin, stdout, stderr, >, >>, <, 2>, &> et le tuyau |.',
    intro: 'Comment enregistrerais-tu dans un fichier ce qu’une commande affiche à l’écran ?',
    sections: [
      {
        h: 'Les trois flux standard',
        p: '**0 = stdin** (entrée, le clavier), **1 = stdout** (sortie, l’écran), **2 = stderr** (erreurs, l’écran aussi).',
      },
      {
        h: 'Les redirections',
        p: '`>f` crée ou **vide** f puis y écrit ; `>>f` **ajoute** à la fin ; `<f` lit depuis f ; `2>f` redirige les **erreurs** ; `&>f` la sortie **et** les erreurs. C’est **bash** qui met en place les redirections : le processus ne le sait pas.',
        code: `echo un > f.txt
echo deux >> f.txt
cat f.txt
echo trois > f.txt
cat f.txt`,
        out: `un
deux
trois`,
        predict: true,
      },
      {
        h: 'Séparer résultats et erreurs',
        code: `find / -name test >res 2>err
ls inexistant 2> erreurs.txt
cat erreurs.txt`,
        out: `ls: cannot access 'inexistant': No such file or directory`,
      },
      {
        h: 'cat et l’entrée standard',
        p: '`cat f` affiche f ; `cat` seul lit le clavier ; `cat <f` a le même effet que `cat f`, mais c’est bash qui ouvre f. Pour terminer une saisie au clavier : **Ctrl+D** (pas Ctrl+C ni Ctrl+Z). `cat <file1 >file2` copie file1 dans file2.',
      },
      {
        h: 'Le tuyau |',
        p: 'La **sortie** de la commande de gauche devient l’**entrée** de celle de droite. Principe **KISS** : chaque commande (filtre) fait peu mais bien, et on les enchaîne. Astuce : lance la 1re commande seule, puis ajoute un élément à la fois.',
        code: `sort fruits.txt | uniq -c
who | cut -d " " -f 1 | sort | uniq | wc -l
du -h ~/* | sort -hr | head -3`,
        out: `      1 banane
      3 kiwi
      2 pomme`,
      },
    ],
    pieges: [
      '`>` **écrase** le fichier ; `>>` ajoute à la fin.',
      'Fin de saisie au clavier : **Ctrl+D**. Ctrl+C interrompt, Ctrl+Z suspend.',
      '`echo` écrit sur la **sortie standard**, pas sur l’entrée standard.',
      'Dans `cat < coco`, `coco` est un **fichier** lu sur stdin, pas un dossier.',
    ],
    exam: 'Prédire le contenu d’un fichier après une suite de `>` et `>>` ; construire un tuyau pas à pas.',
    recall: {
      q: 'Que contient `f.txt` après `echo A > f.txt`, `echo B >> f.txt`, `echo C > f.txt` ?',
      a: 'Seulement `C` : le dernier `>` vide le fichier avant d’écrire.',
    },
  },

  {
    id: 'noyau',
    icon: '🧠',
    title: 'Le noyau',
    ch: 'Ch. 6',
    td: 'Théorie · 2e partie',
    level: 'Théorie',
    desc: 'Machine étendue, appels système, interruptions, ressources, démarrage, rings et démons.',
    intro: 'Quand un programme lit un fichier, qui parle réellement au disque ?',
    sections: [
      {
        h: 'Trois services',
        p: 'Le noyau offre une **machine étendue**, sert de **gestionnaire de ressources** et assure le **démarrage**.',
      },
      {
        h: 'La machine étendue',
        p: 'Un **pilote** (driver) facilite le dialogue avec un périphérique, vérifie la légitimité de l’accès et masque ses spécificités. Un bout de code de l’OS s’exécute soit sur **appel système** (demande d’un programme), soit sur **interruption** (événement matériel).',
      },
      {
        h: 'Les appels système',
        p: 'Identifiés par un **numéro** et un **nom** : 0 `read`, 2 `open`, 57 `fork`, 60 `exit`, 83 `mkdir`, 90 `chmod`, documentés par `man 2`. Lire un fichier : `open` → `read` → `close`. Pendant la lecture, le processus est **bloqué** ; une **interruption** du disque le débloque. Les commandes sont des programmes qui font des appels système (ex : `chdir`).',
        code: `man 2 write
man 2 open`,
      },
      {
        h: 'Gestionnaire de ressources',
        p: 'Pour une ressource **non partageable** (CPU, RAM, imprimante), du code gère l’accès : l’**ordonnanceur** (CPU), le **chargeur** (RAM), le **spooler** d’impression (imprimante).',
      },
      {
        h: 'Le démarrage en deux étapes',
        p: 'Le **firmware** (BIOS ou UEFI, en ROM) charge le **bootloader** (Grub, Lilo ; NTLDR pour Windows), qui **charge l’OS en RAM**.',
      },
      {
        h: 'Rings et démons',
        p: 'Le code de l’OS tourne en mode privilégié (**ring 0**, tous les droits) ; le code utilisateur en **ring 3** (accès limité, il doit passer par le système). Les **démons** sont de petits programmes de l’OS qui tournent en permanence (ex : spooler d’impression).',
        code: `uname -sr
cat /proc/meminfo
cat /proc/cpuinfo
ps -eo "euser,pid,comm"`,
      },
    ],
    pieges: [
      'Le firmware ne charge pas l’OS directement : il charge le **bootloader**, qui charge l’OS.',
      'Linux = le nom du noyau ; GNU/Linux = une distribution complète.',
      'Appel système = demande d’un **programme** ; interruption = événement **matériel**.',
    ],
    exam: 'Citer les 3 services, expliquer appel système vs interruption, décrire le démarrage et les rings.',
    recall: {
      q: 'Décris le démarrage d’un ordinateur selon le cours, et ce qui se passe quand un programme lit un fichier.',
      a: 'Firmware (BIOS/UEFI) → bootloader (Grub…) → OS en RAM. Lecture : `open` → `read` (processus bloqué jusqu’à l’interruption du disque) → `close`.',
    },
  },

  {
    id: 'disque',
    icon: '💽',
    title: 'Espace disque et allocation',
    ch: 'Ch. 7',
    td: 'Théorie · 2e partie',
    level: 'Piégeux',
    desc: 'HDD et SSD, secteurs, allocation contiguë ou par blocs, FAT, inodes, espace libre.',
    intro: 'Un fichier de 1 octet occupe-t-il vraiment 1 octet sur le disque ?',
    sections: [
      {
        h: 'HDD et SSD',
        p: '**HDD** : plateaux magnétiques et têtes de lecture ; **cylindre**, **piste**, **secteur** (≈ 512 octets, plus petite unité d’échange, validé par CRC). Garder des données liées sur un même cylindre évite des déplacements mécaniques lents. **SSD** : mémoire à semi-conducteurs, sans temps de latence, mais les réécritures l’usent à terme. **LBA** : les secteurs sont numérotés à partir de 0, quelle que soit la technologie.',
      },
      {
        h: 'Les trois fonctions d’un système de fichiers',
        p: '**Allouer** l’espace, **localiser** un fichier, **gérer l’espace libre**.',
      },
      {
        h: 'Allocation contiguë ou par blocs',
        p: '**Contiguë** : octets consécutifs, lectures rapides, mais **fragmentation externe** ; idéale pour les supports en lecture seule (CD/DVD). **Par blocs** (bloc ou cluster = nombre fixe de secteurs, unité d’allocation) : plus souple, mais **fragmentation des fichiers** (lecture plus lente) et **fragmentation interne** (place perdue dans le dernier bloc). Grands blocs → perte de place ; petits blocs → perte de temps. Le choix se fait au **formatage**.',
      },
      {
        h: 'Taille réelle et espace occupé',
        p: 'Avec des blocs de 4 KiB (ext2), un fichier d’**1 octet occupe 1 bloc** ; **4097 octets → 2 blocs**. `ls -l` donne la **taille**, `du -h` l’**espace occupé**.',
        code: `ls -l petit.txt
du -h petit.txt`,
        out: `-rw-r--r-- 1 lea lea 1 nov 30 10:20 petit.txt
4,0K	petit.txt`,
        predict: true,
      },
      {
        h: 'Localiser : FAT ou inodes',
        p: '**FAT** (Windows) : table d’index où chaque entrée donne le **bloc suivant**, -1 pour le dernier. La table est volumineuse : FAT32 de 500 GiB, blocs de 4 KiB, entrées de 4 octets → 500 MiB. **Inodes** (Unix, ext) : l’inode contient le propriétaire, les permissions et la **table des blocs** (128 à 256 octets) ; le **répertoire associe un nom à un numéro d’inode** (`ls -i`).',
      },
      {
        h: 'Gérer l’espace libre',
        p: '**Liste des blocs libres** (devient désordonnée) ou **table de bits** (ext2, exFAT) : plus facile de trouver des blocs consécutifs. `mount` rattache plusieurs systèmes de fichiers en une **arborescence unique**.',
      },
    ],
    pieges: [
      'Un répertoire contient des **métadonnées de localisation** (nom → inode), pas les données des fichiers.',
      'Fragmentation **interne** = place perdue dans le dernier bloc ; **externe** = trous entre zones contiguës.',
      '`ls -l` = taille du fichier ; `du` = espace réellement occupé sur le disque.',
    ],
    exam: 'Calculer le nombre de blocs occupés, la taille d’une table FAT ; comparer contiguë / blocs et FAT / inodes.',
    recall: {
      q: 'Blocs de 4 KiB : combien de blocs pour 1 octet ? Pour 4097 octets ? Taille de la FAT pour 500 GiB avec des entrées de 4 octets ?',
      a: '1 bloc ; 2 blocs. 500 GiB / 4 KiB = 125 × 2^20 blocs × 4 octets = 500 MiB.',
    },
  },

  {
    id: 'proc',
    icon: '🌱',
    title: 'Processus',
    ch: 'Ch. 8',
    td: 'Théorie · 2e partie',
    level: 'Théorie',
    desc: 'Programme vs processus, pid et ppid, init/systemd et l’arbre des processus.',
    intro: 'Quelle différence fais-tu entre un programme et un processus ?',
    sections: [
      {
        h: 'Programme et processus',
        p: 'Un **programme** est une suite d’instructions dans un exécutable ; **chargé en RAM**, il devient un **processus**.',
      },
      {
        h: 'pid et parent',
        p: 'Un processus est identifié par son **pid**. Il est **toujours créé par un autre processus**, son **parent** (`ppid`) : `ps` lancé dans un terminal est un fils de `bash`.',
        code: `ps -o ppid,pid,comm`,
        out: `   PPID     PID COMMAND
   1823    1830 bash
   1830    2214 ps`,
        predict: true,
      },
      {
        h: 'init ou systemd',
        p: 'Le premier processus (**init** ou **systemd**) n’a pas de parent et a généralement le **pid 1**. Il génère un processus fils par terminal, qui attend les connexions et lance le shell de l’utilisateur (indiqué dans `/etc/passwd`).',
      },
      {
        h: 'La hiérarchie',
        p: '`ps -axfo ppid,pid,comm` : `a` = tous les utilisateurs, `x` = même hors terminal, `f` = forêt (arbre), `o` = colonnes choisies.',
        code: `ps -o pid,comm
ps -axfo ppid,pid,comm`,
      },
    ],
    pieges: [
      'Seul le premier processus (pid 1) n’a pas de parent.',
      'Le pid de `ps` change à chaque lancement : c’est un nouveau processus à chaque fois.',
    ],
    exam: 'Lire un arbre de processus, retrouver le parent d’un processus.',
    recall: {
      q: 'Qui est le parent de `ps` lancé dans un terminal ? Quel processus n’a pas de parent ?',
      a: 'Le shell (`bash`). Le premier processus, init ou systemd (pid 1).',
    },
  },

  {
    id: 'ordo',
    icon: '⏱️',
    title: 'L’ordonnanceur',
    ch: 'Ch. 9',
    td: 'Théorie · 2e partie',
    level: 'Piégeux',
    desc: 'États d’un processus, contexte, tourniquet, quantum, priorités et files multiples.',
    intro:
      'Ton ordinateur a peu de cœurs mais des centaines de processus. Comment avancent-ils tous ?',
    sections: [
      {
        h: 'L’ordonnanceur',
        p: 'Partie du noyau qui attribue le **CPU**. **Un seul processus par cœur** à la fois. En **multiprogrammation**, il est appelé quand un processus se bloque ou sur interruption (un processus de calcul peut alors accaparer le CPU). En **time slicing**, il est aussi appelé à intervalles réguliers (interruption horloge) → **préemption** ; la tranche de temps s’appelle le **quantum**.',
      },
      {
        h: 'Les états et les transitions',
        p: '**Élu** (running), **prêt** (ready), **bloqué** (blocked), et aussi zombie. Élu → prêt : quantum épuisé. Prêt → élu : élection. Élu → bloqué : ressource indisponible. Bloqué → prêt : ressource disponible. **Impossibles** : prêt → bloqué (un processus prêt ne tourne pas) et bloqué → élu directement (il passe par prêt).',
      },
      {
        h: 'Le contexte d’exécution',
        p: 'L’état du CPU (registres, RIP…) est **sauvegardé** quand le processus perd le CPU et **restauré** quand il le récupère, dans la **table des processus**. **Efficacité du CPU** = % du temps passé hors changements de contexte.',
      },
      {
        h: 'Tourniquet et priorités',
        p: '**Tourniquet** : file des prêts, un quantum chacun. Quantum **long** → temps de réponse dégradés ; **court** → efficacité dégradée. **Priorité statique** : risque de **famine**. **Dynamique** : priorité = quantum / portion utilisée (quantum 100 ms, E/S après 5 ms → priorité 20 ; calcul pur → 1).',
      },
      {
        h: 'Files multiples (classes)',
        p: 'Processus d’E/S : priorité **forte**, quantum **petit** ; calcul : priorité **faible**, quantum **grand** (classes de 40 ms à 640 ms). On **descend** de classe si on consomme tout son quantum, on **remonte** à chaque E/S.',
        code: `ps -o pid,stat,comm
top`,
        out: `    PID STAT COMMAND
   1830 Ss   bash
   2214 R+   ps`,
      },
    ],
    pieges: [
      'Prêt → bloqué est impossible : un processus prêt ne s’exécute pas, il ne peut pas demander de ressource.',
      'Bloqué → élu est impossible directement : il repasse par prêt.',
      'Aucun algorithme n’est parfait : favoriser un critère se fait au détriment d’un autre.',
      'Évolution : mono-programmation → multiprogrammation → time slicing → temps partagé ; temps réel pour l’embarqué.',
    ],
    exam: 'Tracer le diagramme d’états, justifier les transitions impossibles, calculer une priorité dynamique.',
    recall: {
      q: 'Quantum 100 ms, un processus fait une E/S après 5 ms : quelle priorité dynamique ? Pourquoi prêt → bloqué est-il impossible ?',
      a: '100 / 5 = 20. Un processus prêt n’est pas en train de s’exécuter : il ne peut pas demander une ressource, donc pas se bloquer.',
    },
  },

  {
    id: 'gui',
    icon: '🪟',
    title: 'Interface graphique Windows',
    ch: 'Labo A',
    td: 'Labo 2',
    level: 'Labo',
    desc: 'Le vocabulaire de l’interface et la navigation dans les fichiers à la souris.',
    intro: 'Nomme les éléments que tu vois sur ton écran Windows en ce moment.',
    sections: [
      {
        h: 'Le bureau',
        p: '**Bureau** (desktop), **barre des tâches** (taskbar), **arrière-plan** (le fond d’écran), **icônes** (les raccourcis du bureau), **menu démarrer**, **paramètres** et **panneau de configuration**.',
      },
      {
        h: 'Une fenêtre d’application',
        p: '**Barre de titre** (boutons réduire, agrandir, fermer), **barre de menus**, zone principale, **barre d’état** ; **barre de défilement** (scroll bar) et **barre coulissante** (scroll box). **Menu contextuel** (clic droit, il varie selon l’objet), **curseur**, boîtes de dialogue **Enregistrer** et **Ouvrir**.',
      },
      {
        h: 'Fichiers et chemins sous Windows',
        p: 'Dossier = **répertoire**, document = **fichier** ; sous-répertoire, répertoire parent, répertoire racine, système de fichiers **hiérarchique**. **Fil d’Ariane** (breadcrumb) et **chemin d’accès** (path) avec le séparateur `\\`. Dossier personnel : `C:\\Users\\<user>`. La **corbeille** contient les fichiers **déplacés**, pas effacés ; les **raccourcis** sont des liens.',
      },
      {
        h: 'Raccourcis clavier et souris',
        p: '`F2` renommer, `Ctrl+L` barre d’adresse, `Ctrl+A` / `Ctrl+C` / `Ctrl+V`. Glisser **+ Ctrl** = copier, **+ Shift** = déplacer, **+ Alt** = créer un raccourci.',
      },
    ],
    pieges: [
      'Sous Windows le séparateur est `\\` ; sous Linux c’est `/`.',
      'La corbeille ne supprime pas : elle déplace. En console Linux, `rm` n’a pas de corbeille.',
      'Arrière-plan = fond d’écran ; icônes = raccourcis du bureau (ta synthèse « mots en jaune » a copié le texte de la barre des tâches).',
    ],
    exam: 'Nommer les éléments d’une fenêtre et du bureau ; connaître les raccourcis de copie, déplacement et raccourci.',
    recall: {
      q: 'Que fait un glisser-déposer avec Ctrl ? avec Shift ? avec Alt ?',
      a: 'Ctrl = copier ; Shift = déplacer ; Alt = créer un raccourci.',
    },
  },

  {
    id: 'console',
    icon: '🧭',
    title: 'Console : se repérer',
    ch: 'Labo B',
    td: 'Labo · Labo 10',
    level: 'Labo',
    desc: 'pwd, cd, ls et ses options, echo, which, type, et les répertoires standards.',
    intro: 'Dans un terminal, comment sais-tu où tu te trouves et ce que contient le dossier ?',
    sections: [
      {
        h: 'Où suis-je ? Se déplacer',
        p: '`pwd` affiche le répertoire courant. `cd` (ou `cd ~`) ramène au **home** ; `cd ..` au parent ; `cd -` au dossier **précédent** ; `cd /` à la **racine**.',
        code: `cd /etc
cd
pwd
cd -
pwd`,
        out: `/home/lea
/etc
/etc`,
        predict: true,
      },
      {
        h: 'Lister avec ls',
        p: '`-a` fichiers cachés, `-l` détails, `-r` ordre **inverse** du tri, `-R` récursif, `-d` le répertoire lui-même, `-i` n° d’inode, `-1` un nom par ligne, `-s` taille en blocs, `--sort=size|time|extension`. `ls ..` affiche le contenu du parent **sans s’y déplacer**.',
        code: `ls -la
ls -lr
ls -d /etc
ls --sort=size`,
      },
      {
        h: 'echo, which, type, help',
        p: '`echo $VAR` affiche la valeur d’une variable ; `-n` sans retour à la ligne ; `-e` interprète les `\\n`. `which cmd` : chemin de l’exécutable. `type`, `help` (commandes internes) et `man`.',
        code: `echo $HOME
echo -e "a\\nb"
echo -n "x"; echo "y"`,
        out: `/home/lea
a
b
xy`,
        predict: true,
      },
      {
        h: 'Les répertoires standards',
        p: '`/dev` (fichiers de périphériques, `tty`), `/etc` (configuration, `/etc/passwd`), `/media` (médias amovibles), `/home` (répertoires personnels), `/proc` (fichiers virtuels sur les processus et le matériel), `/tmp` (fichiers temporaires), `/usr` (applications, bibliothèques).',
      },
    ],
    pieges: [
      '`cd` seul ramène au **dossier personnel**, pas à la racine (c’est `cd /`).',
      '`ls -r` affiche dans l’**ordre inverse** du tri, pas « dans le désordre ».',
      '`ls ..` affiche le parent sans s’y déplacer ; pour y aller : `cd ..`.',
    ],
    exam: 'Naviguer sans se perdre : chemins relatifs, `cd -`, options de `ls`, rôle des répertoires standards.',
    recall: {
      q: 'Différence entre `cd`, `cd /`, `cd ..` et `cd -` ?',
      a: 'Home ; racine ; dossier parent ; dossier précédent.',
    },
  },

  {
    id: 'fichiers',
    icon: '📁',
    title: 'Créer, copier, supprimer, chercher',
    ch: 'Labo C',
    td: 'Labo',
    level: 'Labo',
    desc: 'mkdir, touch, nano, cp, mv, rm, rmdir, curl et find avec ses critères.',
    intro: 'Comment copierais-tu un dossier entier, avec tout son contenu, en une commande ?',
    sections: [
      {
        h: 'Créer',
        p: '`mkdir` crée un **dossier** (`-p` crée aussi les parents). `touch` crée un **fichier vide** (ou met à jour sa date). `nano` est un éditeur : `-l` numéros de ligne, `-v` lecture seule.',
        code: `mkdir -p d1/d2/d3
touch d1/notes.txt
ls -R d1`,
        out: `d1:
d2  notes.txt

d1/d2:
d3

d1/d2/d3:`,
      },
      {
        h: 'Copier et déplacer',
        p: '`cp src dest` (`-r` dossier, `-i` confirmation, `-v` détaille, `-n` n’écrase pas, `-u` si plus récent, `-b` sauvegarde). `mv` **déplace ou renomme**, avec les mêmes options (`-i -n -u -v -f -b`).',
        code: `cp -r cours sauvegarde
mv brouillon.txt final.txt
mv final.txt ~/Documents/`,
      },
      {
        h: 'Supprimer',
        p: '`rm` (`-r` dossier plein, `-i` confirmation, `-f` force, `-v`) ; `rmdir` supprime un dossier **vide** (`-p`, `-v`). Il n’y a **pas de corbeille** en console. `curl url --output fichier` télécharge une ressource.',
        code: `rmdir vide
rm -ri vieux_projet`,
      },
      {
        h: 'Chercher avec find',
        p: '`find dossier` avec `-name`, `-iname` (sans casse), `-type f|d|l`, `-empty`, `-size +50c` (`c` octets, `k`, `M`, `G`), `-maxdepth n`, `-mtime n`, `-mmin n`, `-user`, `-group`, `-perm`, `-exec cmd {} \\;`, `-delete` (prudence).',
        code: `find . -name "*.txt"
find ~ -type d -empty
find / -size +1M 2>/dev/null
find . -name "*.log" -exec rm {} \\;`,
      },
    ],
    pieges: [
      '`mkdir` crée un **dossier** ; le fichier vide, c’est `touch`.',
      '`rmdir` n’accepte qu’un dossier **vide**, et n’a pas d’option `-i` (c’est une option de `rm`).',
      'Les options de `find` ont **un seul tiret** : `-size`, pas `--size`.',
      'Pour `nano`, retiens `-l` (numéros de ligne) et `-v` (lecture seule).',
    ],
    exam: 'Écrire la bonne commande pour créer, copier, déplacer ou supprimer, et un `find` avec plusieurs critères.',
    recall: {
      q: 'Comment créer `a/b/c` d’un coup ? Supprimer un dossier non vide ? Chercher les dossiers vides de ton home ?',
      a: '`mkdir -p a/b/c` ; `rm -r dossier` ; `find ~ -type d -empty`.',
    },
  },

  {
    id: 'filtres',
    icon: '🧹',
    title: 'Lire, filtrer, enchaîner',
    ch: 'Labo D',
    td: 'Labo',
    level: 'Labo',
    desc: 'cat, less, head, tail, wc, sort, uniq, cut, tr et les enchaînements.',
    intro: 'Comment compterais-tu les lignes d’un fichier sans les compter à la main ?',
    sections: [
      {
        h: 'Lire',
        p: '`cat` (`-n` numérote tout, `-b` seulement les lignes non vides, `-s` fusionne les lignes vides), `less` (`-N` numéros, `-I` recherche sans casse, `-S`, quitter avec `q`), `more`, `nl`. `head -n 3` = 3 premières lignes ; `tail -n 3` = 3 dernières.',
        code: `head -n 2 cinq.txt
tail -n 2 cinq.txt
tail -n +3 cinq.txt
head -n -3 cinq.txt`,
        out: `ligne 1
ligne 2
ligne 4
ligne 5
ligne 3
ligne 4
ligne 5
ligne 1
ligne 2`,
        predict: true,
      },
      {
        h: 'Compter avec wc',
        p: '`wc` donne **lignes, mots et octets**. `-l` lignes, `-w` mots, `-c` octets, `-m` caractères, `-L` ligne la plus longue.',
        code: `wc fruits.txt
wc -l fruits.txt
wc -l < fruits.txt`,
        out: ` 6  6 34 fruits.txt
6 fruits.txt
6`,
      },
      {
        h: 'Trier et dédoublonner',
        p: '`sort` (`-r` inverse, `-n` numérique, `-k` colonne, `-t` séparateur, `-o` fichier de sortie). `uniq` (`-c` compte) ne retire que les doublons **consécutifs** : il faut **trier avant**.',
        code: `uniq fruits.txt
sort fruits.txt | uniq -c
sort fruits.txt | uniq -c | sort -nr | head -n 1`,
        out: `pomme
kiwi
pomme
banane
kiwi
      1 banane
      3 kiwi
      2 pomme
      3 kiwi`,
        predict: true,
      },
      {
        h: 'Découper et remplacer',
        p: '`cut -d ":" -f 1` garde le 1er champ (séparateur `:`). `tr` remplace des caractères (`-d` supprime, `-s` fusionne les répétitions) et ne lit **que** l’entrée standard.',
        code: `cut -d ':' -f 1 users.txt
echo "Bonjour Linux" | tr '[:lower:]' '[:upper:]'
echo "a-b-c" | tr -d '-'`,
        out: `lea
root
sam
BONJOUR LINUX
abc`,
      },
      {
        h: 'Ajouter du texte et trier dans un fichier',
        code: `cat >> notes.txt
(tape ton texte, puis Ctrl+D)
sort -o ordered.txt unordered.txt
sort values.seq | head -n 3`,
      },
    ],
    pieges: [
      '`wc -l` compte les **lignes** (pas les mots, ni les fichiers).',
      '`uniq` supprime les doublons **consécutifs** : sans `sort` avant, des doublons restent.',
      '`tail -n -3` = les 3 dernières lignes ; tout sauf les 2 premières = `tail -n +3`. `head -n -3` = tout sauf les 3 dernières.',
      'Ne lance pas `sort f > f` : le fichier est vidé avant d’être lu. Utilise `sort -o f f`.',
    ],
    exam: 'Construire un enchaînement (tuyau) qui extrait, trie, compte ; prédire la sortie de head, tail, uniq.',
    recall: {
      q: 'Quelle commande donne le mot le plus fréquent de `fruits.txt` (un mot par ligne) ?',
      a: '`sort fruits.txt | uniq -c | sort -nr | head -n 1`',
    },
  },

  {
    id: 'admin',
    icon: '👥',
    title: 'Utilisateurs, droits et paquets',
    ch: 'Labo E',
    td: 'Labos 10 à 12',
    level: 'Labo',
    desc: 'apt, adduser, groupes, id, chmod, chgrp, chown et umask.',
    intro: 'Comment installerais-tu un logiciel sur Ubuntu en ligne de commande ?',
    sections: [
      {
        h: 'Les paquets avec apt',
        p: '`sudo apt update` met à jour la **liste** des paquets ; `sudo apt install paquet` installe ; `sudo apt upgrade` met à jour les paquets installés (toujours `update` d’abord) ; `apt list --upgradable`.',
        code: `sudo apt update
sudo apt install tree
sudo apt upgrade`,
      },
      {
        h: 'Les comptes',
        p: '`adduser` (`--home`, `--shell`, `--ingroup`, `--disabled-password`…), `deluser` (`--remove-home`, `--backup`), `passwd [user]` (`-l` verrouille, `-u` déverrouille, `-e` expire), `chfn` (nom complet), `chsh -s` (shell).',
        code: `sudo adduser sam
sudo passwd -l sam
sudo deluser --remove-home sam`,
      },
      {
        h: 'Les groupes',
        p: '`groups`, `addgroup`, `delgroup`, `id` (`-u` UID, `-g` GID, `-G` tous les groupes, `-n` noms ; `id -nu` = login).',
        code: `id -nu
groups
sudo addgroup projet`,
      },
      {
        h: 'Les permissions (Labo 12)',
        p: '`chmod u-wx+r f`, `chmod g=rwx d`, `chmod 640 f` (octal), `-R` récursif, `--reference` ; `chgrp groupe f` ; `chown user:groupe f`. `umask` est le masque par défaut : **022** donne **644** pour les fichiers et **755** pour les dossiers.',
        code: `chmod -R g+w projet
sudo chown sam:projet rapport.txt
umask`,
        out: `0022`,
      },
    ],
    pieges: [
      'Toujours `sudo apt update` avant `install` ou `upgrade`.',
      '`chown` change le propriétaire (et le groupe avec `user:groupe`) ; `chgrp` seulement le groupe.',
      'umask **retire** des droits : 666 − 022 = 644 pour un fichier, 777 − 022 = 755 pour un dossier.',
    ],
    exam: 'Créer un utilisateur, l’ajouter à un groupe, régler des permissions en symbolique et en octal.',
    recall: {
      q: 'Avec umask 027, quels droits auront un nouveau fichier et un nouveau dossier ?',
      a: 'Fichier : 640 (`rw-r-----`). Dossier : 750 (`rwxr-x---`).',
    },
  },

  {
    id: 'ssh',
    icon: '🔑',
    title: 'SSH',
    ch: 'Labo F',
    td: 'Labo 11',
    level: 'Labo',
    desc: 'Installer le serveur, générer une clé, se connecter à une machine virtuelle.',
    intro: 'Comment utiliserais-tu à distance le terminal d’une autre machine ?',
    sections: [
      {
        h: 'Installer et gérer le serveur',
        p: '`sudo apt update` puis `sudo apt install openssh-server`. La configuration est dans `/etc/ssh/sshd_config`. Gestion du service : `sudo service ssh restart`, `status`, `start`.',
        code: `sudo apt update
sudo apt install openssh-server
sudo service ssh status`,
      },
      {
        h: 'Clés et connexion',
        p: '`ssh-keygen -t …` génère une paire de clés. Avec **VirtualBox**, une **redirection de port** (ex : port hôte 2222 → port invité 22) permet de se connecter depuis l’ordinateur physique.',
        code: `ssh-keygen -t ed25519
ssh -p 2222 lea@localhost`,
      },
    ],
    pieges: [
      'Le port SSH par défaut côté machine invitée est 22 ; 2222 est le port choisi sur l’hôte dans la redirection.',
      'Cette partie vient d’une capture partielle de tes notes : l’énoncé complet du labo n’est pas disponible.',
    ],
    exam: 'Installer et démarrer le serveur SSH, expliquer la redirection de port VirtualBox.',
    recall: {
      q: 'Dans une redirection VirtualBox hôte 2222 → invité 22, quelle commande lances-tu depuis le PC ?',
      a: '`ssh -p 2222 utilisateur@localhost`',
    },
  },

  {
    id: 'git',
    icon: '🌿',
    title: 'Git',
    ch: 'Labo G',
    td: 'Labos 7 et 8',
    level: 'Labo',
    desc: 'Le parcours de base, les trois zones, les branches et .gitignore.',
    intro:
      'Pourquoi garder un historique de ses versions plutôt que des fichiers « final_v3_vraiment_final » ?',
    sections: [
      {
        h: 'Le parcours de base',
        p: '`git config` → `git init` ou `git clone` → `git status` → `git add` → `git commit -m "msg"` → `git log` → `git push` (et `git pull`).',
        code: `git config --global user.name "Léa"
git clone https://exemple/projet.git
git status
git add .
git commit -m "Ajout de l'exercice 1"
git push`,
      },
      {
        h: 'Les trois zones',
        p: '**Répertoire de travail** → **zone de transit** (staging area, `git add`) → **dépôt** (`git commit`). `git diff` compare le travail à la zone de transit ; `git diff --staged` compare la zone de transit au dernier commit.',
      },
      {
        h: 'Branches et annulation',
        p: '`git branch`, `git checkout -b nouvelle`, `git merge`. Annuler : `git merge --abort`, `git checkout -- fichier`.',
      },
      {
        h: '.gitignore et fork',
        p: '`.gitignore` liste les fichiers à **ne pas versionner** (ex : `*.log`). Labo 7 : pour déposer un exercice, il faut **forker** le dépôt.',
      },
    ],
    pieges: [
      '`git add` met dans la zone de transit ; seul `git commit` enregistre dans le dépôt.',
      'Git figure dans tes notes de labo : vérifie avec ton enseignant s’il est dans la matière de l’examen.',
    ],
    exam: 'Ordonner les commandes du parcours de base, expliquer les trois zones.',
    recall: {
      q: 'Dans quel ordre : commit, add, push, status ? Que compare `git diff --staged` ?',
      a: '`status` → `add` → `commit` → `push`. La zone de transit avec le dernier commit.',
    },
  },

  {
    id: 'raccourcis',
    icon: '⚡',
    title: 'Raccourcis et tâches',
    ch: 'Labo H',
    td: 'Labo',
    level: 'Labo',
    desc: 'Les raccourcis du terminal, l’historique et la gestion des tâches.',
    intro: 'Quels raccourcis du terminal utilises-tu déjà sans y penser ?',
    sections: [
      {
        h: 'Les raccourcis du terminal',
        p: '`Ctrl+C` interrompt, `Ctrl+D` fin de saisie / ferme le shell, `Ctrl+L` efface l’écran, `Ctrl+R` cherche dans l’historique, `Ctrl+Z` suspend, `Ctrl+U` / `Ctrl+K` / `Ctrl+W` effacent, `Alt+.` insère le dernier argument, **Tab** complète.',
      },
      {
        h: 'Gérer les tâches',
        p: '`jobs` liste les tâches du terminal, `fg` remet une tâche au premier plan, `bg` la relance en arrière-plan, `kill` envoie un signal. Divers : `exit`, `clear`, `tty`, `stty -a`, `locale`, `unset`.',
        code: `sleep 100
(Ctrl+Z)
jobs
bg
fg %1`,
      },
    ],
    pieges: [
      'Ctrl+C **interrompt**, Ctrl+Z **suspend** (le processus existe toujours), Ctrl+D signale la **fin de saisie**.',
      'Une tâche suspendue avec Ctrl+Z ne tourne plus : `bg` la relance en arrière-plan, `fg` au premier plan.',
    ],
    exam: 'Associer chaque raccourci à son effet ; reprendre une tâche suspendue.',
    recall: {
      q: 'Différence entre Ctrl+C, Ctrl+Z et Ctrl+D ?',
      a: 'Ctrl+C interrompt le processus ; Ctrl+Z le suspend ; Ctrl+D signale la fin de saisie (ou ferme le shell).',
    },
  },
];

const CARDS = [
  {
    m: 'intro',
    q: 'Qu’est-ce que le noyau (kernel) ?',
    a: 'La partie de l’OS qui gère les ressources (CPU, RAM, périphériques).',
  },
  {
    m: 'intro',
    q: 'Qu’est-ce qu’une distribution ?',
    a: 'Un ensemble de logiciels autour du noyau Linux (Debian, Ubuntu, Mint…).',
  },
  {
    m: 'intro',
    q: 'RAM ou ROM : laquelle est volatile ?',
    a: 'La RAM (elle s’efface à l’extinction). La ROM est non volatile.',
  },
  {
    m: 'intro',
    q: 'Cite les rôles du noyau.',
    a: 'Ordonnanceur, chargeur du système, chargeur de programmes, pilotes, systèmes de fichiers.',
  },
  {
    m: 'intro',
    q: 'Qu’est-ce que le shell ?',
    a: 'L’interpréteur de commandes (bash, sh, zsh, csh…).',
  },
  {
    m: 'intro',
    q: 'Sections 1 et 8 de `man` ?',
    a: '1 = commandes utilisateur ; 8 = commandes administrateur.',
  },
  {
    m: 'arbo',
    q: 'Chemin absolu ou relatif ?',
    a: 'Absolu : commence par `/` (ou `~`), depuis la racine. Relatif : depuis le dossier courant.',
  },
  {
    m: 'arbo',
    q: 'Que désignent `.`, `..`, `~` et `~mcd` ?',
    a: 'Dossier courant, parent, ton home, le home de mcd.',
  },
  {
    m: 'arbo',
    q: 'Que fait `ln -s /etc/passwd pass` ?',
    a: 'Crée un lien symbolique `pass` qui contient le chemin `/etc/passwd`, sans copier le fichier.',
  },
  { m: 'arbo', q: 'Que désigne `sdb2` ?', a: 'Le disque b, partition 2.' },
  {
    m: 'arbo',
    q: 'Partitionner puis… ?',
    a: 'Formater (`mkfs`) : inscrire les métadonnées du système de fichiers, puis monter (`mount`).',
  },
  { m: 'arbo', q: '1 KiB, 1 MiB, 1 GiB en octets ?', a: '2^10, 2^20, 2^30 octets.' },
  {
    m: 'cmd',
    q: 'À quoi sert la variable PATH ?',
    a: 'Liste de dossiers séparés par `:` où le shell cherche les commandes.',
  },
  {
    m: 'cmd',
    q: 'Que montre `which cmd` ?',
    a: 'Le chemin absolu de l’exécutable de la commande.',
  },
  {
    m: 'cmd',
    q: 'Glob `?` et glob `*` ?',
    a: '`?` = exactement un caractère ; `*` = une suite quelconque, même vide.',
  },
  { m: 'cmd', q: 'Qui développe les globs ?', a: 'Le shell, avant de lancer la commande.' },
  {
    m: 'cmd',
    q: 'Dans `tar -c -f "backup.tar" ~/Documents`, quel est le paramètre de `-f` ?',
    a: '`"backup.tar"`.',
  },
  {
    m: 'droits',
    q: 'Où sont définis les utilisateurs et les mots de passe chiffrés ?',
    a: '`/etc/passwd` (lisible par tous) ; `/etc/shadow` (non lisible par tous).',
  },
  { m: 'droits', q: 'Valeurs octales de r, w, x ?', a: 'r = 4, w = 2, x = 1.' },
  {
    m: 'droits',
    q: 'Que signifie `chmod 640 f` ?',
    a: '`rw-r-----` : propriétaire lit/écrit, groupe lit, autres rien.',
  },
  {
    m: 'droits',
    q: 'Droits r, w, x sur un dossier ?',
    a: 'r = lister ; w = ajouter / supprimer des fichiers ; x = ouvrir / traverser.',
  },
  {
    m: 'droits',
    q: 'Quel droit pour supprimer un fichier ?',
    a: '`w` sur le **dossier** qui le contient.',
  },
  {
    m: 'droits',
    q: '`su` ou `sudo` ?',
    a: '`su root` = devenir root (mot de passe de root) ; `sudo cmd` = une commande en root (ton mot de passe).',
  },
  { m: 'redir', q: 'Numéros de stdin, stdout, stderr ?', a: '0, 1, 2.' },
  { m: 'redir', q: '`>` ou `>>` ?', a: '`>` crée ou vide le fichier ; `>>` ajoute à la fin.' },
  { m: 'redir', q: 'Rediriger les erreurs dans `err` ?', a: '`2>err`' },
  { m: 'redir', q: 'Comment terminer une saisie au clavier ?', a: 'Ctrl+D.' },
  {
    m: 'redir',
    q: 'Que fait le tuyau `|` ?',
    a: 'La sortie de la commande de gauche devient l’entrée de celle de droite.',
  },
  { m: 'redir', q: 'Où écrit `echo` ?', a: 'Sur la sortie standard (stdout).' },
  {
    m: 'noyau',
    q: 'Les trois services du noyau ?',
    a: 'Machine étendue, gestionnaire de ressources, démarrage.',
  },
  {
    m: 'noyau',
    q: 'Appel système ou interruption ?',
    a: 'Appel système = demande d’un programme ; interruption = événement matériel.',
  },
  { m: 'noyau', q: 'Ordre des appels pour lire un fichier ?', a: '`open` → `read` → `close`.' },
  {
    m: 'noyau',
    q: 'Les deux étapes du démarrage ?',
    a: 'Firmware (BIOS/UEFI, en ROM) → bootloader (Grub, Lilo, NTLDR) → OS chargé en RAM.',
  },
  {
    m: 'noyau',
    q: 'Ring 0 et ring 3 ?',
    a: 'Ring 0 = code de l’OS, tous les droits ; ring 3 = code utilisateur, accès limité.',
  },
  {
    m: 'noyau',
    q: 'Qu’est-ce qu’un démon ?',
    a: 'Un petit programme de l’OS qui tourne en permanence (ex : spooler d’impression).',
  },
  {
    m: 'disque',
    q: 'Plus petite unité d’échange d’un disque ?',
    a: 'Le secteur (≈ 512 octets), validé par CRC.',
  },
  {
    m: 'disque',
    q: 'Les trois fonctions d’un système de fichiers ?',
    a: 'Allouer l’espace, localiser un fichier, gérer l’espace libre.',
  },
  {
    m: 'disque',
    q: 'Fragmentation interne ?',
    a: 'La place perdue dans le dernier bloc d’un fichier (allocation par blocs).',
  },
  {
    m: 'disque',
    q: 'Fragmentation externe ?',
    a: 'Des trous inutilisables entre zones (allocation contiguë).',
  },
  { m: 'disque', q: 'Blocs de 4 KiB : combien de blocs pour 4097 octets ?', a: '2 blocs.' },
  {
    m: 'disque',
    q: 'Que contient une entrée de la FAT ?',
    a: 'Le numéro du bloc suivant du fichier (-1 pour le dernier).',
  },
  {
    m: 'disque',
    q: 'Que contient un inode ?',
    a: 'Propriétaire, permissions et table des blocs (pas le nom : c’est le répertoire qui associe nom → inode).',
  },
  {
    m: 'disque',
    q: '`ls -l` ou `du` ?',
    a: '`ls -l` = taille du fichier ; `du` = espace occupé sur le disque.',
  },
  {
    m: 'proc',
    q: 'Programme ou processus ?',
    a: 'Un programme chargé en RAM et en cours d’exécution devient un processus.',
  },
  {
    m: 'proc',
    q: 'Que sont pid et ppid ?',
    a: 'L’identifiant du processus et celui de son parent.',
  },
  { m: 'proc', q: 'Quel processus n’a pas de parent ?', a: 'Le premier, init ou systemd (pid 1).' },
  {
    m: 'proc',
    q: 'Que signifient a, x, f dans `ps -axf` ?',
    a: 'a = tous, x = même hors terminal, f = forêt (arbre).',
  },
  {
    m: 'ordo',
    q: 'Les trois états principaux d’un processus ?',
    a: 'Élu (running), prêt (ready), bloqué (blocked).',
  },
  {
    m: 'ordo',
    q: 'Les deux transitions impossibles ?',
    a: 'Prêt → bloqué et bloqué → élu (directement).',
  },
  {
    m: 'ordo',
    q: 'Qu’est-ce que le quantum ?',
    a: 'La tranche de temps CPU accordée à un processus avant préemption.',
  },
  {
    m: 'ordo',
    q: 'Quantum trop long / trop court ?',
    a: 'Trop long : temps de réponse dégradés. Trop court : efficacité dégradée (trop de changements de contexte).',
  },
  { m: 'ordo', q: 'Priorité dynamique, quantum 100 ms, E/S après 5 ms ?', a: '100 / 5 = 20.' },
  {
    m: 'ordo',
    q: 'Risque d’une priorité statique ?',
    a: 'La famine : un processus peu prioritaire n’obtient jamais le CPU.',
  },
  {
    m: 'ordo',
    q: 'Files multiples : quand descend-on de classe ?',
    a: 'Quand on consomme tout son quantum ; on remonte à chaque E/S.',
  },
  {
    m: 'gui',
    q: 'Glisser-déposer + Ctrl / Shift / Alt ?',
    a: 'Copier / déplacer / créer un raccourci.',
  },
  { m: 'gui', q: 'Raccourci pour renommer ? pour la barre d’adresse ?', a: '`F2` ; `Ctrl+L`.' },
  {
    m: 'gui',
    q: 'Que fait la corbeille ?',
    a: 'Elle contient les fichiers déplacés, pas effacés.',
  },
  {
    m: 'gui',
    q: 'Qu’est-ce que le fil d’Ariane ?',
    a: 'Le chemin cliquable du dossier affiché (breadcrumb).',
  },
  {
    m: 'console',
    q: '`cd` seul ?',
    a: 'Retour au dossier personnel (home). La racine, c’est `cd /`.',
  },
  { m: 'console', q: '`cd -` ?', a: 'Retour au dossier précédent.' },
  {
    m: 'console',
    q: '`ls -a`, `ls -l`, `ls -r`, `ls -R` ?',
    a: 'Cachés ; détails ; ordre inverse du tri ; récursif.',
  },
  { m: 'console', q: '`ls ..` ?', a: 'Affiche le contenu du parent sans s’y déplacer.' },
  {
    m: 'console',
    q: 'Rôle de `/etc`, `/proc`, `/dev`, `/tmp` ?',
    a: 'Configuration ; fichiers virtuels sur processus et matériel ; fichiers de périphériques ; fichiers temporaires.',
  },
  {
    m: 'fichiers',
    q: '`mkdir` ou `touch` ?',
    a: '`mkdir` crée un dossier ; `touch` un fichier vide.',
  },
  { m: 'fichiers', q: 'Créer `d1/d2/d3` d’un coup ?', a: '`mkdir -p d1/d2/d3`' },
  { m: 'fichiers', q: 'Copier un dossier entier ?', a: '`cp -r source destination`' },
  {
    m: 'fichiers',
    q: '`rmdir` ou `rm -r` ?',
    a: '`rmdir` = dossier vide ; `rm -r` = dossier avec son contenu.',
  },
  { m: 'fichiers', q: 'Chercher les fichiers de plus de 50 octets ?', a: '`find . -size +50c`' },
  { m: 'fichiers', q: 'Chercher sans tenir compte de la casse ?', a: '`find . -iname "nom"`' },
  {
    m: 'filtres',
    q: 'Que donne `wc` ? et `wc -l` ?',
    a: 'Lignes, mots, octets. `-l` = lignes seulement.',
  },
  {
    m: 'filtres',
    q: 'Pourquoi `sort` avant `uniq` ?',
    a: '`uniq` ne supprime que les doublons consécutifs.',
  },
  { m: 'filtres', q: '`tail -n +3` ?', a: 'Tout sauf les 2 premières lignes (à partir de la 3e).' },
  { m: 'filtres', q: '`head -n -3` ?', a: 'Tout sauf les 3 dernières lignes.' },
  { m: 'filtres', q: 'Garder le 1er champ séparé par `:` ?', a: '`cut -d ":" -f 1`' },
  {
    m: 'filtres',
    q: 'Mettre un texte en majuscules ?',
    a: '`tr "[:lower:]" "[:upper:]"` (lit l’entrée standard).',
  },
  {
    m: 'admin',
    q: 'Ordre pour installer un paquet ?',
    a: '`sudo apt update` puis `sudo apt install paquet`.',
  },
  {
    m: 'admin',
    q: 'umask 022 : droits par défaut ?',
    a: '644 pour les fichiers, 755 pour les dossiers.',
  },
  {
    m: 'admin',
    q: 'Changer propriétaire et groupe d’un fichier ?',
    a: '`chown user:groupe fichier`',
  },
  { m: 'admin', q: 'Afficher son login avec `id` ?', a: '`id -nu`' },
  { m: 'admin', q: 'Verrouiller le compte de sam ?', a: '`sudo passwd -l sam`' },
  {
    m: 'ssh',
    q: 'Installer le serveur SSH ?',
    a: '`sudo apt update` puis `sudo apt install openssh-server`.',
  },
  { m: 'ssh', q: 'Fichier de configuration du serveur SSH ?', a: '`/etc/ssh/sshd_config`' },
  { m: 'ssh', q: 'Générer une clé SSH ?', a: '`ssh-keygen -t …` (par ex. `-t ed25519`).' },
  {
    m: 'git',
    q: 'Les trois zones de Git ?',
    a: 'Répertoire de travail → zone de transit (git add) → dépôt (git commit).',
  },
  {
    m: 'git',
    q: '`git diff` ou `git diff --staged` ?',
    a: 'Travail vs zone de transit ; zone de transit vs dernier commit.',
  },
  { m: 'git', q: 'Créer une branche et s’y placer ?', a: '`git checkout -b nom`' },
  {
    m: 'git',
    q: 'À quoi sert `.gitignore` ?',
    a: 'Lister les fichiers à ne pas versionner (ex : `*.log`).',
  },
  {
    m: 'raccourcis',
    q: 'Ctrl+C, Ctrl+Z, Ctrl+D ?',
    a: 'Interrompre ; suspendre ; fin de saisie / fermer.',
  },
  { m: 'raccourcis', q: 'Chercher dans l’historique ?', a: 'Ctrl+R.' },
  {
    m: 'raccourcis',
    q: 'Reprendre une tâche suspendue au premier plan ?',
    a: '`fg` (`bg` pour l’arrière-plan).',
  },
];

// t : 'qcm' (une réponse), 'qrm' (plusieurs), 'cmd' (taper la commande : ok = réponses acceptées, après normalisation des espaces).
// f = piège fréquent (d'après « À corriger dans tes synthèses »).
const QUIZ = [
  {
    m: 'intro',
    t: 'qcm',
    q: 'Quelle partie de l’OS gère les ressources (CPU, RAM) ?',
    c: ['Le shell', 'Le noyau', 'La distribution', 'Le terminal'],
    a: [1],
    e: 'Le noyau (kernel) gère les ressources ; le shell interprète les commandes.',
  },
  {
    m: 'intro',
    t: 'qrm',
    q: 'Lesquels sont des rôles du noyau ?',
    c: [
      'Ordonnanceur',
      'Pilotes',
      'Interpréter les commandes tapées',
      'Systèmes de fichiers',
      'Chargeur de programmes',
    ],
    a: [0, 1, 3, 4],
    e: 'Interpréter les commandes, c’est le rôle du shell.',
  },
  {
    m: 'intro',
    t: 'qcm',
    q: 'Dans `ls -l /home`, que représente `-l` ?',
    c: ['Le nom', 'Une option', 'Un argument', 'Un glob'],
    a: [1],
    e: '`ls` est le nom, `-l` une option, `/home` un argument.',
  },
  {
    m: 'intro',
    t: 'cmd',
    q: 'Tape la commande qui affiche le manuel de `ps`.',
    ok: ['man ps'],
    e: '`man ps` (on quitte avec q). `ps --help` donne un résumé.',
  },
  {
    m: 'arbo',
    t: 'qcm',
    f: 1,
    q: 'Depuis `/home/lea/cours`, quel chemin **relatif** mène à `/home/sam/notes.txt` ?',
    c: ['`../sam/notes.txt`', '`../../sam/notes.txt`', '`/sam/notes.txt`', '`~/sam/notes.txt`'],
    a: [1],
    e: '`..` → `/home/lea`, `../..` → `/home`, puis `sam/notes.txt`.',
  },
  {
    m: 'arbo',
    t: 'qrm',
    q: 'Lesquels sont des chemins **absolus** ?',
    c: ['`/etc/passwd`', '`../notes.txt`', '`~/Documents`', '`cours/tp1`', '`/home/lea`'],
    a: [0, 2, 4],
    e: 'Un chemin absolu commence par `/` (ou `~`).',
  },
  {
    m: 'arbo',
    t: 'qcm',
    q: 'Que fait `ln -s /etc/passwd pass` ?',
    c: [
      'Copie `/etc/passwd` dans `pass`',
      'Crée un fichier `pass` qui contient le chemin `/etc/passwd`',
      'Déplace `/etc/passwd`',
      'Renomme `pass`',
    ],
    a: [1],
    e: 'Un lien symbolique contient un chemin ; rien n’est copié.',
  },
  {
    m: 'arbo',
    t: 'qcm',
    q: 'Que désigne `sdb2` ?',
    c: [
      'Disque 2, partition b',
      'Disque b, partition 2',
      'Le 2e système de fichiers',
      'Un dossier de /dev',
    ],
    a: [1],
    e: 'Lettre = disque, chiffre = partition.',
  },
  {
    m: 'arbo',
    t: 'cmd',
    q: 'Tape la commande qui affiche les disques, partitions et points de montage.',
    ok: ['lsblk'],
    e: '`lsblk`',
  },
  {
    m: 'cmd',
    t: 'qcm',
    q: 'Parmi `temp`, `temp1`, `temp10`, que désigne `temp?` ?',
    c: ['`temp1`', '`temp1` et `temp10`', 'Les trois', '`temp` et `temp1`'],
    a: [0],
    e: '`?` = exactement un caractère.',
  },
  {
    m: 'cmd',
    t: 'qcm',
    q: 'Qui remplace `*.txt` par la liste des fichiers ?',
    c: ['La commande `ls`', 'Le shell', 'Le noyau', 'Personne'],
    a: [1],
    e: 'Le shell développe les globs avant de lancer la commande.',
  },
  {
    m: 'cmd',
    t: 'qcm',
    f: 1,
    q: '`find . -name "*"` : que fait `find` du `*` entre guillemets ?',
    c: [
      'Il cherche un fichier nommé exactement `*`',
      'Il l’interprète comme glob : tous les noms',
      'Erreur de syntaxe',
      'Le shell le développe avant',
    ],
    a: [1],
    e: 'Les guillemets empêchent le shell de développer : `find` reçoit `*` et l’interprète lui-même.',
  },
  {
    m: 'cmd',
    t: 'qcm',
    q: 'Pour taper `brol` au lieu de `/usr/bin/brol`, que doit contenir PATH ?',
    c: ['`/usr/bin/brol`', '`/usr/bin`', '`brol`', '`/usr`'],
    a: [1],
    e: 'PATH contient des **dossiers**.',
  },
  {
    m: 'cmd',
    t: 'cmd',
    q: 'Tape la commande qui affiche le chemin de l’exécutable `ls`.',
    ok: ['which ls'],
    e: '`which ls` → `/usr/bin/ls`.',
  },
  {
    m: 'cmd',
    t: 'cmd',
    q: 'Tape la commande qui affiche le contenu de la variable PATH.',
    ok: ['echo $PATH', 'echo "$PATH"', 'echo ${PATH}'],
    e: '`echo $PATH`',
  },
  {
    m: 'droits',
    t: 'qcm',
    q: 'Que vaut `rwxr-x---` en octal ?',
    c: ['`750`', '`755`', '`640`', '`570`'],
    a: [0],
    e: 'rwx = 7, r-x = 5, --- = 0.',
  },
  {
    m: 'droits',
    t: 'qcm',
    q: 'Quel droit faut-il pour **supprimer** un fichier ?',
    c: [
      '`w` sur le fichier',
      '`w` sur le dossier qui le contient',
      '`x` sur le fichier',
      '`r` sur le dossier',
    ],
    a: [1],
    e: 'Supprimer = modifier le contenu du dossier.',
  },
  {
    m: 'droits',
    t: 'qrm',
    q: 'Sur un **dossier**, quelles associations sont correctes ?',
    c: [
      'r = lister',
      'w = ajouter / supprimer des fichiers',
      'x = traverser (cd)',
      'x = exécuter tous ses fichiers',
    ],
    a: [0, 1, 2],
    e: 'Sur un dossier, x permet d’y entrer ou de le traverser.',
  },
  {
    m: 'droits',
    t: 'qcm',
    q: '`sudo cmd` demande quel mot de passe ?',
    c: ['Celui de root', 'Celui de l’utilisateur', 'Aucun', 'Celui du groupe'],
    a: [1],
    e: '`sudo` = ton mot de passe ; `su root` = celui de root.',
  },
  {
    m: 'droits',
    t: 'cmd',
    q: 'Tape la commande qui donne les droits `rw-r-----` au fichier `test` (en octal).',
    ok: ['chmod 640 test'],
    e: '`chmod 640 test`',
  },
  {
    m: 'droits',
    t: 'cmd',
    q: 'Tape la commande qui ajoute le droit d’écriture au groupe sur `test` (notation symbolique).',
    ok: ['chmod g+w test'],
    e: '`chmod g+w test`',
  },
  {
    m: 'redir',
    t: 'qcm',
    q: 'Que contient `f.txt` après `echo A > f.txt`, `echo B >> f.txt`, `echo C > f.txt` ?',
    c: ['`A B C`', '`C`', '`A C`', '`B C`'],
    a: [1],
    e: 'Le dernier `>` vide le fichier avant d’écrire.',
  },
  {
    m: 'redir',
    t: 'qcm',
    f: 1,
    q: 'Où `echo` écrit-il ?',
    c: [
      'Sur l’entrée standard',
      'Sur la sortie standard',
      'Sur la sortie d’erreur',
      'Dans un fichier',
    ],
    a: [1],
    e: '`echo` écrit sur stdout (1).',
  },
  {
    m: 'redir',
    t: 'qcm',
    f: 1,
    q: 'Dans `cat < coco`, qu’est-ce que `coco` ?',
    c: ['Un dossier', 'Un fichier lu sur l’entrée standard', 'Une commande', 'Une variable'],
    a: [1],
    e: 'Bash ouvre le fichier `coco` et le branche sur l’entrée de `cat`.',
  },
  {
    m: 'redir',
    t: 'qcm',
    q: 'Comment terminer une saisie au clavier pour `cat` ?',
    c: ['Ctrl+C', 'Ctrl+Z', 'Ctrl+D', 'Échap'],
    a: [2],
    e: 'Ctrl+D = fin de saisie. Ctrl+C interrompt, Ctrl+Z suspend.',
  },
  {
    m: 'redir',
    t: 'qrm',
    q: 'Lesquelles envoient les **erreurs** dans un fichier ?',
    c: ['`cmd 2> err`', '`cmd > err`', '`cmd &> tout`', '`cmd < err`'],
    a: [0, 2],
    e: '`2>` = erreurs ; `&>` = sortie et erreurs.',
  },
  {
    m: 'redir',
    t: 'cmd',
    q: 'Tape la commande qui cherche `test` depuis `/` : résultats dans `res`, erreurs dans `err`.',
    ok: [
      'find / -name test >res 2>err',
      'find / -name test > res 2> err',
      'find / -name "test" >res 2>err',
      'find / -name "test" > res 2> err',
    ],
    e: '`find / -name test >res 2>err`',
  },
  {
    m: 'redir',
    t: 'cmd',
    q: 'Tape la commande qui compte les lignes de `fruits.txt` en le lisant sur l’entrée standard.',
    ok: ['wc -l < fruits.txt', 'wc -l <fruits.txt'],
    e: '`wc -l < fruits.txt` (affiche juste le nombre).',
  },
  {
    m: 'noyau',
    t: 'qrm',
    q: 'Quels sont les trois services du noyau ?',
    c: ['Machine étendue', 'Gestionnaire de ressources', 'Démarrage', 'Interpréteur de commandes'],
    a: [0, 1, 2],
    e: 'L’interpréteur de commandes, c’est le shell.',
  },
  {
    m: 'noyau',
    t: 'qcm',
    f: 1,
    q: 'Selon le cours, que charge le firmware (BIOS/UEFI) ?',
    c: ['Directement l’OS', 'Le bootloader (Grub…)', 'Le shell', 'Les démons'],
    a: [1],
    e: 'Firmware → bootloader → OS en RAM.',
  },
  {
    m: 'noyau',
    t: 'qcm',
    q: 'Un événement matériel (le disque a fini de lire) déclenche…',
    c: ['Un appel système', 'Une interruption', 'Un démon', 'Un fork'],
    a: [1],
    e: 'Appel système = demande d’un programme ; interruption = événement matériel.',
  },
  {
    m: 'noyau',
    t: 'qcm',
    q: 'Dans quel ring tourne le code utilisateur ?',
    c: ['Ring 0', 'Ring 1', 'Ring 3', 'Ring 5'],
    a: [2],
    e: 'Ring 0 = OS (tous les droits) ; ring 3 = utilisateur.',
  },
  {
    m: 'noyau',
    t: 'qcm',
    q: 'Ordre des appels système pour lire un fichier ?',
    c: ['read → open → close', 'open → read → close', 'open → close → read', 'fork → read → exit'],
    a: [1],
    e: 'open → read → close.',
  },
  {
    m: 'disque',
    t: 'qcm',
    q: 'Blocs de 4 KiB : combien de blocs occupe un fichier de 4097 octets ?',
    c: ['1', '2', '4097', '4'],
    a: [1],
    e: '4096 octets dans le 1er bloc, 1 octet dans le 2e.',
  },
  {
    m: 'disque',
    t: 'qcm',
    q: 'La place perdue dans le dernier bloc d’un fichier s’appelle…',
    c: [
      'Fragmentation externe',
      'Fragmentation interne',
      'Fragmentation des fichiers',
      'Défragmentation',
    ],
    a: [1],
    e: 'Interne = dans le dernier bloc.',
  },
  {
    m: 'disque',
    t: 'qcm',
    q: 'Quelle allocation convient le mieux à un DVD (lecture seule) ?',
    c: ['Contiguë', 'Par blocs', 'FAT', 'Table de bits'],
    a: [0],
    e: 'Contiguë : lectures rapides, et la fragmentation externe n’est pas un problème en lecture seule.',
  },
  {
    m: 'disque',
    t: 'qrm',
    q: 'Que contient un inode ?',
    c: ['Le propriétaire', 'Les permissions', 'La table des blocs', 'Le nom du fichier'],
    a: [0, 1, 2],
    e: 'Le nom est dans le répertoire, qui associe nom → numéro d’inode.',
  },
  {
    m: 'disque',
    t: 'qcm',
    q: 'Pour connaître l’espace **occupé** sur le disque par un fichier…',
    c: ['`ls -l`', '`du -h`', '`ls -i`', '`wc -c`'],
    a: [1],
    e: '`ls -l` donne la taille ; `du` l’espace occupé.',
  },
  {
    m: 'disque',
    t: 'qcm',
    q: 'FAT32 de 500 GiB, blocs de 4 KiB, entrées de 4 octets : taille de la table ?',
    c: ['500 KiB', '125 MiB', '500 MiB', '4 GiB'],
    a: [2],
    e: '500 GiB / 4 KiB = 125 × 2^20 entrées × 4 octets = 500 MiB.',
  },
  {
    m: 'proc',
    t: 'qcm',
    q: 'Qui est le parent de `ps` lancé dans un terminal ?',
    c: ['init', 'Le shell (bash)', 'Le noyau', 'Aucun'],
    a: [1],
    e: '`ps` est un fils de `bash`.',
  },
  {
    m: 'proc',
    t: 'qcm',
    q: 'Quel processus n’a pas de parent ?',
    c: ['bash', 'init / systemd (pid 1)', 'ps', 'Le dernier lancé'],
    a: [1],
    e: 'Le premier processus.',
  },
  {
    m: 'proc',
    t: 'cmd',
    q: 'Tape la commande qui affiche l’arbre de tous les processus avec ppid, pid et nom.',
    ok: ['ps -axfo ppid,pid,comm', 'ps axfo ppid,pid,comm'],
    e: '`ps -axfo ppid,pid,comm`',
  },
  {
    m: 'ordo',
    t: 'qrm',
    q: 'Quelles transitions sont **impossibles** ?',
    c: ['Prêt → bloqué', 'Bloqué → élu', 'Élu → prêt', 'Bloqué → prêt'],
    a: [0, 1],
    e: 'Un processus prêt ne tourne pas ; un processus bloqué repasse par prêt.',
  },
  {
    m: 'ordo',
    t: 'qcm',
    q: 'Quantum épuisé : le processus passe…',
    c: ['D’élu à bloqué', 'D’élu à prêt', 'De prêt à bloqué', 'De bloqué à élu'],
    a: [1],
    e: 'Préemption : il retourne dans la file des prêts.',
  },
  {
    m: 'ordo',
    t: 'qcm',
    q: 'Un quantum très court…',
    c: [
      'dégrade le temps de réponse',
      'dégrade l’efficacité du CPU',
      'supprime la famine',
      'n’a aucun effet',
    ],
    a: [1],
    e: 'Trop de changements de contexte.',
  },
  {
    m: 'ordo',
    t: 'qcm',
    q: 'Quantum 100 ms, E/S après 5 ms : priorité dynamique ?',
    c: ['5', '20', '95', '0,05'],
    a: [1],
    e: 'quantum / portion utilisée = 100 / 5 = 20.',
  },
  {
    m: 'ordo',
    t: 'qcm',
    q: 'Quel est le risque d’une priorité **statique** ?',
    c: ['La famine', 'Le deadlock disque', 'La fragmentation', 'Le zombie'],
    a: [0],
    e: 'Un processus peu prioritaire peut ne jamais être élu.',
  },
  {
    m: 'gui',
    t: 'qcm',
    q: 'Glisser-déposer en maintenant **Alt** :',
    c: ['Copie', 'Déplace', 'Crée un raccourci', 'Supprime'],
    a: [2],
    e: 'Ctrl = copier, Shift = déplacer, Alt = raccourci.',
  },
  {
    m: 'gui',
    t: 'qcm',
    q: 'Raccourci pour renommer un fichier sous Windows ?',
    c: ['F2', 'F5', 'Ctrl+R', 'Ctrl+L'],
    a: [0],
    e: 'F2. Ctrl+L sélectionne la barre d’adresse.',
  },
  {
    m: 'console',
    t: 'qcm',
    f: 1,
    q: 'Que fait `cd` sans argument ?',
    c: ['Va à la racine', 'Va au dossier personnel', 'Reste sur place', 'Va au parent'],
    a: [1],
    e: 'La racine, c’est `cd /`.',
  },
  {
    m: 'console',
    t: 'qcm',
    f: 1,
    q: 'Que fait `ls -r` ?',
    c: [
      'Affiche dans le désordre',
      'Affiche dans l’ordre inverse du tri',
      'Liste récursivement',
      'Supprime',
    ],
    a: [1],
    e: 'Récursif, c’est `-R` (majuscule).',
  },
  {
    m: 'console',
    t: 'qcm',
    f: 1,
    q: 'Que fait `ls ..` ?',
    c: [
      'Affiche le parent et s’y déplace',
      'Affiche le contenu du parent sans s’y déplacer',
      'Erreur',
      'Affiche les fichiers cachés',
    ],
    a: [1],
    e: 'Pour se déplacer : `cd ..`.',
  },
  {
    m: 'console',
    t: 'cmd',
    q: 'Tape la commande qui ramène au dossier précédent.',
    ok: ['cd -'],
    e: '`cd -`',
  },
  {
    m: 'console',
    t: 'cmd',
    q: 'Tape la commande qui liste **tous** les fichiers (cachés compris) avec les détails.',
    ok: ['ls -la', 'ls -al', 'ls -l -a', 'ls -a -l'],
    e: '`ls -la`',
  },
  {
    m: 'fichiers',
    t: 'qcm',
    f: 1,
    q: 'Que crée `mkdir notes` ?',
    c: ['Un fichier vide', 'Un dossier', 'Un lien', 'Rien sans option'],
    a: [1],
    e: 'Le fichier vide, c’est `touch`.',
  },
  {
    m: 'fichiers',
    t: 'qcm',
    f: 1,
    q: '`rmdir -i dossier` :',
    c: [
      'Demande confirmation',
      'N’existe pas : -i est une option de rm',
      'Supprime récursivement',
      'Ignore les erreurs',
    ],
    a: [1],
    e: 'Options de rmdir : `-p`, `-v`, `--ignore-fail-on-non-empty`.',
  },
  {
    m: 'fichiers',
    t: 'qcm',
    f: 1,
    q: 'Comment écrire l’option de taille de `find` ?',
    c: ['`--size`', '`-size`', '`-s`', '`size=`'],
    a: [1],
    e: 'Les options de `find` ont un seul tiret.',
  },
  {
    m: 'fichiers',
    t: 'cmd',
    q: 'Tape la commande qui crée `d1/d2/d3` en une fois.',
    ok: ['mkdir -p d1/d2/d3'],
    e: '`mkdir -p d1/d2/d3`',
  },
  {
    m: 'fichiers',
    t: 'cmd',
    q: 'Tape la commande qui copie le dossier `cours` (avec son contenu) en `sauvegarde`.',
    ok: ['cp -r cours sauvegarde', 'cp -R cours sauvegarde'],
    e: '`cp -r cours sauvegarde`',
  },
  {
    m: 'fichiers',
    t: 'cmd',
    q: 'Tape la commande qui cherche, depuis le dossier courant, les fichiers dont le nom finit par `.txt`.',
    ok: [
      'find . -name "*.txt"',
      "find . -name '*.txt'",
      'find -name "*.txt"',
      "find -name '*.txt'",
    ],
    e: '`find . -name "*.txt"` (guillemets pour que le shell ne développe pas `*`).',
  },
  {
    m: 'fichiers',
    t: 'cmd',
    q: 'Tape la commande qui cherche les dossiers vides de ton home.',
    ok: ['find ~ -type d -empty', 'find ~ -empty -type d'],
    e: '`find ~ -type d -empty`',
  },
  {
    m: 'filtres',
    t: 'qcm',
    f: 1,
    q: 'Que donne `wc -l fichier` ?',
    c: ['Le nombre de mots', 'Le nombre de lignes', 'Le nombre de fichiers', 'Le nombre d’octets'],
    a: [1],
    e: '`-l` lignes, `-w` mots, `-c` octets.',
  },
  {
    m: 'filtres',
    t: 'qcm',
    f: 1,
    q: 'Que fait `uniq` ?',
    c: ['Liste les doublons', 'Supprime les doublons consécutifs', 'Trie', 'Compte les mots'],
    a: [1],
    e: 'D’où le `sort` avant.',
  },
  {
    m: 'filtres',
    t: 'qcm',
    f: 1,
    q: 'Fichier de 5 lignes : que donne `tail -n -3` ?',
    c: ['Les lignes 1 à 2', 'Les lignes 3 à 5', 'Les lignes 4 et 5', 'Rien'],
    a: [1],
    e: 'Les 3 dernières. Tout sauf les 2 premières : `tail -n +3` (même résultat ici, pas en général).',
  },
  {
    m: 'filtres',
    t: 'qcm',
    f: 1,
    q: 'Fichier de 5 lignes : que donne `head -n -3` ?',
    c: ['Les lignes 1 à 3', 'Les lignes 1 et 2', 'Les lignes 3 à 5', 'Les lignes 1 à 2 et 4 à 5'],
    a: [1],
    e: 'Tout sauf les 3 dernières.',
  },
  {
    m: 'filtres',
    t: 'qcm',
    q: 'Avec `pomme kiwi pomme banane kiwi kiwi` (une par ligne), que donne `uniq` **sans** sort ?',
    c: ['pomme kiwi banane', 'pomme kiwi pomme banane kiwi', 'banane kiwi pomme', 'kiwi'],
    a: [1],
    e: 'Seuls les deux `kiwi` consécutifs de la fin sont fusionnés.',
  },
  {
    m: 'filtres',
    t: 'cmd',
    q: 'Tape la commande qui garde le 1er champ (séparé par `:`) de chaque ligne de `users.txt`.',
    ok: [
      'cut -d ":" -f 1 users.txt',
      "cut -d ':' -f 1 users.txt",
      'cut -d: -f1 users.txt',
      'cut -d : -f 1 users.txt',
      'cut -f 1 -d ":" users.txt',
      "cut -f 1 -d ':' users.txt",
    ],
    e: '`cut -d ":" -f 1 users.txt`',
  },
  {
    m: 'filtres',
    t: 'cmd',
    q: 'Tape l’enchaînement qui compte chaque mot de `fruits.txt` (un mot par ligne).',
    ok: ['sort fruits.txt | uniq -c', 'cat fruits.txt | sort | uniq -c'],
    e: '`sort fruits.txt | uniq -c`',
  },
  {
    m: 'filtres',
    t: 'cmd',
    q: 'Tape la commande qui affiche les 3 premières lignes de `notes.txt`.',
    ok: ['head -n 3 notes.txt', 'head -3 notes.txt', 'head -n3 notes.txt'],
    e: '`head -n 3 notes.txt`',
  },
  {
    m: 'admin',
    t: 'qcm',
    q: 'Avec un umask de 022, un nouveau **fichier** a les droits…',
    c: ['`755`', '`644`', '`666`', '`022`'],
    a: [1],
    e: '666 − 022 = 644 (les dossiers : 777 − 022 = 755).',
  },
  {
    m: 'admin',
    t: 'qcm',
    q: 'Avant `sudo apt install`, il faut…',
    c: ['`sudo apt upgrade`', '`sudo apt update`', '`apt list`', 'Rien'],
    a: [1],
    e: '`update` met à jour la liste des paquets.',
  },
  {
    m: 'admin',
    t: 'cmd',
    q: 'Tape la commande qui donne `rapport.txt` à l’utilisateur `sam` et au groupe `projet`.',
    ok: ['chown sam:projet rapport.txt', 'sudo chown sam:projet rapport.txt'],
    e: '`chown sam:projet rapport.txt` (souvent avec `sudo`).',
  },
  {
    m: 'admin',
    t: 'cmd',
    q: 'Tape la commande qui installe le paquet `tree` (après la mise à jour de la liste).',
    ok: ['sudo apt install tree', 'sudo apt-get install tree'],
    e: '`sudo apt install tree`',
  },
  {
    m: 'ssh',
    t: 'qcm',
    q: 'Redirection VirtualBox hôte 2222 → invité 22 : depuis le PC, on se connecte avec…',
    c: [
      '`ssh -p 22 lea@localhost`',
      '`ssh -p 2222 lea@localhost`',
      '`ssh lea@2222`',
      '`sshd 2222`',
    ],
    a: [1],
    e: 'On vise le port de l’hôte, 2222.',
  },
  {
    m: 'ssh',
    t: 'cmd',
    q: 'Tape la commande qui installe le serveur SSH (après la mise à jour de la liste).',
    ok: ['sudo apt install openssh-server', 'sudo apt-get install openssh-server'],
    e: '`sudo apt install openssh-server`',
  },
  {
    m: 'git',
    t: 'qcm',
    q: 'Quelle commande place un fichier dans la zone de transit ?',
    c: ['`git commit`', '`git add`', '`git push`', '`git status`'],
    a: [1],
    e: 'add → zone de transit ; commit → dépôt.',
  },
  {
    m: 'git',
    t: 'qcm',
    q: 'Ordre du parcours de base ?',
    c: [
      'add → status → push → commit',
      'status → add → commit → push',
      'commit → add → push',
      'push → commit → add',
    ],
    a: [1],
    e: 'On vérifie, on ajoute, on enregistre, on envoie.',
  },
  {
    m: 'git',
    t: 'cmd',
    q: 'Tape la commande qui crée la branche `exo2` et s’y place.',
    ok: ['git checkout -b exo2', 'git switch -c exo2'],
    e: '`git checkout -b exo2`',
  },
  {
    m: 'raccourcis',
    t: 'qcm',
    q: 'Ctrl+Z dans le terminal :',
    c: ['Annule', 'Suspend le processus', 'Interrompt le processus', 'Fin de saisie'],
    a: [1],
    e: 'Ctrl+C interrompt ; Ctrl+D fin de saisie.',
  },
  {
    m: 'raccourcis',
    t: 'cmd',
    q: 'Tape la commande qui remet au premier plan la tâche suspendue.',
    ok: ['fg', 'fg %1'],
    e: '`fg` (ou `fg %1`).',
  },
];

const ERRORS = [
  {
    id: 'cd-seul',
    name: 'cd seul',
    msg: 'ne ramène pas à la racine',
    why: '`cd` sans argument ramène au **dossier personnel** (home). La racine, c’est `cd /`.',
    bad: `cd      # croit aller à la racine
pwd`,
    fix: `cd /    # va à la racine
pwd`,
    tip: 'Retiens : `cd` = home, `cd /` = racine, `cd ..` = parent, `cd -` = précédent.',
  },
  {
    id: 'ls-r',
    name: 'ls -r',
    msg: 'ordre inverse, pas désordre',
    why: '`-r` inverse l’ordre du tri. La liste récursive, c’est `-R` (majuscule).',
    bad: `ls -r    # pense lister les sous-dossiers`,
    fix: `ls -R    # récursif
ls -r    # ordre inverse du tri`,
    tip: 'Les options sont sensibles à la casse : `-r` ≠ `-R`.',
  },
  {
    id: 'ls-parent',
    name: 'ls ..',
    msg: 'n’effectue aucun déplacement',
    why: '`ls ..` affiche le contenu du parent **sans s’y déplacer**.',
    bad: `ls ..
pwd     # toujours au même endroit`,
    fix: `cd ..
pwd`,
    tip: '`ls` regarde, `cd` se déplace.',
  },
  {
    id: 'mkdir-touch',
    name: 'mkdir vs touch',
    msg: 'mkdir ne crée pas de fichier',
    why: '`mkdir` crée un **dossier** ; le fichier vide, c’est `touch`.',
    bad: `mkdir notes.txt     # crée un dossier nommé notes.txt !`,
    fix: `touch notes.txt     # fichier vide`,
    tip: 'Une extension dans le nom ne change rien : c’est la commande qui décide.',
  },
  {
    id: 'wc-l',
    name: 'wc -l',
    msg: 'compte des lignes, pas des mots',
    why: '`wc` donne lignes, mots et octets ; `-l` = lignes, `-w` = mots, `-c` = octets.',
    bad: `wc -l texte.txt    # pense compter les mots`,
    fix: `wc -w texte.txt    # mots
wc -l texte.txt    # lignes`,
    tip: 'l = lines, w = words, c = bytes (chars).',
  },
  {
    id: 'head-tail',
    name: 'head -n -3 / tail -n -3',
    msg: 'tout sauf les 3 dernières / les 3 dernières',
    why: '`head -n -3` = tout sauf les **3** dernières lignes. `tail -n -3` = les **3** dernières. Tout sauf les 2 premières : `tail -n +3`.',
    bad: `tail -n -3 f.txt   # pense « tout sauf les 2 premières »`,
    fix: `tail -n +3 f.txt   # à partir de la 3e ligne`,
    tip: 'Le `+` de `tail` donne un numéro de ligne de départ.',
  },
  {
    id: 'find-size',
    name: 'find --size',
    msg: 'un seul tiret',
    why: 'Les critères de `find` s’écrivent avec **un seul tiret** : `-size`, `-name`, `-type`…',
    bad: `find . --size +1M`,
    fix: `find . -size +1M`,
    tip: 'find est une exception : options longues à un tiret.',
  },
  {
    id: 'find-star',
    name: 'find -name "*"',
    msg: 'les guillemets changent qui interprète *',
    why: 'Entre guillemets, `find` reçoit `*` et l’interprète comme glob : tous les noms. Sans guillemets, c’est le **shell** qui développe `*` avant `find`.',
    bad: `find . -name *.txt     # le shell développe *.txt d'abord`,
    fix: `find . -name "*.txt"   # find reçoit le motif`,
    tip: 'Mets toujours le motif de `-name` entre guillemets.',
  },
  {
    id: 'cat-redir',
    name: 'cat < coco',
    msg: 'coco est un fichier',
    why: '`<` branche un **fichier** sur l’entrée standard ; ce n’est pas un dossier.',
    bad: `cat < mon_dossier   # erreur : Is a directory`,
    fix: `cat < notes.txt`,
    tip: '`cat < f` et `cat f` affichent la même chose ; dans le 1er cas, c’est bash qui ouvre f.',
  },
  {
    id: 'echo-out',
    name: 'echo',
    msg: 'écrit sur la sortie standard',
    why: '`echo` écrit sur **stdout** (1), pas sur l’entrée standard.',
    bad: `echo coucou    # « sur l'entrée standard » ?`,
    fix: `echo coucou > f.txt    # stdout redirigée vers f.txt`,
    tip: 'Seule la sortie (1) est redirigée par `>`.',
  },
  {
    id: 'uniq',
    name: 'uniq sans sort',
    msg: 'des doublons restent',
    why: '`uniq` ne supprime que les doublons **consécutifs**.',
    bad: `uniq fruits.txt`,
    fix: `sort fruits.txt | uniq`,
    tip: '`sort -u` fait les deux d’un coup.',
  },
  {
    id: 'rmdir',
    name: 'rmdir',
    msg: 'dossier vide seulement, pas d’option -i',
    why: '`rmdir` ne supprime qu’un dossier **vide** ; ses options sont `-p`, `-v`, `--ignore-fail-on-non-empty`. `-i` est une option de `rm`.',
    bad: `rmdir -i projet`,
    fix: `rm -ri projet     # dossier plein, avec confirmation`,
    tip: 'Pas de corbeille en console : `-i` est une bonne habitude avec `rm`.',
  },
  {
    id: 'redir-ecrase',
    name: 'sort f > f',
    msg: 'le fichier est vidé',
    why: 'Bash ouvre (et vide) `f` pour la redirection **avant** que `sort` le lise : le résultat est vide.',
    bad: `sort notes.txt > notes.txt`,
    fix: `sort -o notes.txt notes.txt`,
    tip: '`-o` de `sort` gère ce cas proprement.',
  },
  {
    id: 'permission',
    name: 'Permission denied',
    msg: 'droits insuffisants',
    why: 'Il manque un droit : `w` sur le dossier pour supprimer, `x` pour traverser, `r` pour lister ou lire.',
    bad: `rm /etc/hosts`,
    fix: `ls -l /etc/hosts      # vérifier les droits
sudo rm /etc/hosts    # seulement si c'est vraiment voulu`,
    tip: 'Lis `ls -l` avant de dégainer `sudo`.',
  },
  {
    id: 'not-found',
    name: 'command not found',
    msg: 'commande introuvable',
    why: 'La commande est mal orthographiée, pas installée, ou son dossier n’est pas dans le PATH.',
    bad: `brol`,
    fix: `which brol          # où est-elle ?
echo $PATH          # son dossier y est-il ?
./brol              # lancer un exécutable du dossier courant`,
    tip: 'Le dossier courant n’est pas dans le PATH : il faut `./`.',
  },
];

const EXOS = [];

// Programme EXP1 tiré du résumé de matière fourni par l'élève (support à vérifier, pas une source officielle).
const DEV1 = {
  map: [
    {
      ch: '1 · Introduction',
      td: 'Théorie',
      what: 'OS, noyau, terminal, syntaxe d’une commande',
      mods: ['intro'],
    },
    {
      ch: '2 · Arborescence et partitions',
      td: 'Théorie',
      what: 'Chemins, liens, partitions, montage',
      mods: ['arbo'],
    },
    {
      ch: '3 · Les commandes Linux',
      td: 'Théorie',
      what: 'Nom, options, arguments, PATH, globs',
      mods: ['cmd'],
    },
    {
      ch: '4 · Utilisateurs et droits',
      td: 'Théorie',
      what: 'Propriétaire, groupe, rwx, root, su, sudo',
      mods: ['droits'],
    },
    {
      ch: '5 · Redirections et tuyaux',
      td: 'Théorie',
      what: 'stdin, stdout, stderr, >, >>, <, 2>, |',
      mods: ['redir'],
    },
    {
      ch: '6 · Noyau',
      td: 'Théorie',
      what: 'Machine étendue, appels système, démarrage, rings, démons',
      mods: ['noyau'],
    },
    {
      ch: '7 · Espace disque et allocation',
      td: 'Théorie',
      what: 'HDD/SSD, contiguë ou blocs, FAT, inodes, espace libre',
      mods: ['disque'],
    },
    {
      ch: '8 · Processus',
      td: 'Théorie',
      what: 'pid, parent/fils, init/systemd, hiérarchie',
      mods: ['proc'],
    },
    {
      ch: '9 · Ordonnanceur',
      td: 'Théorie',
      what: 'États, contexte, tourniquet, priorités, files multiples',
      mods: ['ordo'],
    },
    {
      ch: 'Labos A à H',
      td: 'Laboratoire (36 h)',
      what: 'Windows, console, fichiers, filtres, administration, SSH, Git, raccourcis',
      mods: ['gui', 'console', 'fichiers', 'filtres', 'admin', 'ssh', 'git', 'raccourcis'],
    },
  ],
  fragiles: [
    {
      n: 'cd seul',
      m: 'console',
      err: 'retourne à la racine',
      rule: 'retourne au **home** ; la racine, c’est `cd /`.',
    },
    {
      n: 'ls -r',
      m: 'console',
      err: 'affiche « dans le désordre »',
      rule: 'affiche dans l’**ordre inverse** du tri.',
    },
    {
      n: 'ls ..',
      m: 'console',
      err: 'affiche et « revient au niveau précédent »',
      rule: 'affiche le parent **sans s’y déplacer**.',
    },
    {
      n: 'mkdir',
      m: 'fichiers',
      err: 'crée « un fichier vide »',
      rule: 'crée un **dossier** ; le fichier vide, c’est `touch`.',
    },
    {
      n: 'wc / wc -l',
      m: 'filtres',
      err: '« nombre de fichiers » / `-l` = mots',
      rule: 'lignes, mots, octets ; `-l` = **lignes**.',
    },
    {
      n: 'head -n -3 / tail -n -3',
      m: 'filtres',
      err: '« deux » dernières / premières lignes',
      rule: 'tout sauf les **3** dernières / les **3** dernières ; `tail -n +3` = tout sauf les 2 premières.',
    },
    { n: 'find --size', m: 'fichiers', err: 'deux tirets', rule: 'un seul tiret : `-size`.' },
    {
      n: 'find -name "*"',
      m: 'cmd',
      err: 'cherche un fichier nommé `*`',
      rule: '`find` interprète `*` : tous les noms.',
    },
    {
      n: 'cat < coco',
      m: 'redir',
      err: '`coco` est un dossier',
      rule: '`coco` est un **fichier** lu sur stdin.',
    },
    {
      n: 'echo',
      m: 'redir',
      err: 'écrit sur l’entrée standard',
      rule: 'écrit sur la **sortie** standard.',
    },
    {
      n: 'uniq',
      m: 'filtres',
      err: '« liste les doublons »',
      rule: 'supprime les doublons **consécutifs**.',
    },
    {
      n: 'rmdir -i',
      m: 'fichiers',
      err: 'option de confirmation',
      rule: 'n’existe pas ; `-i` est une option de `rm`.',
    },
    {
      n: 'Démarrage',
      m: 'noyau',
      err: 'BIOS/UEFI charge l’OS',
      rule: 'le firmware charge le **bootloader**, qui charge l’OS.',
    },
  ],
  coquilles: [
    [
      'nano -i, -r, -p (notes)',
      'confirmation, récursif, parents',
      'descriptions copiées de `rm` / `mkdir` ; retiens `-l` (numéros de ligne) et `-v` (lecture seule)',
    ],
    [
      'Chemin relatif (synthèse de théorie)',
      'définition intitulée « Chemin absolu » deux fois',
      'absolu : depuis la racine `/` ; relatif : depuis le dossier courant',
    ],
    [
      '« Mots en jaune »',
      'arrière-plan et icônes : même texte que la barre des tâches',
      'arrière-plan = fond d’écran ; icônes = raccourcis du bureau',
    ],
  ],
  eval: [
    [
      'Cours théorique',
      '24 h',
      '1re partie : interagir avec un OS (ch. 1 à 5) ; 2e partie : entrer dans le noyau (ch. 6 à 9)',
      '40 % : Bilan + Examen',
    ],
    [
      'Laboratoire',
      '36 h',
      'Deux environnements : interface graphique Windows et console Linux (commandes, droits, Git, SSH…)',
      '60 % : Bilan + Examen',
    ],
  ],
};

const TIPS = [
  [
    'Rappel actif',
    'Cache la leçon et récite chaque chapitre en une phrase. Puis compare avec le résumé.',
  ],
  [
    'Pratique sur un vrai terminal',
    'Ouvre Git-Bash ou une machine Linux et tape les commandes des leçons : c’est en les lançant qu’on les retient.',
  ],
  [
    'Construire un tuyau pas à pas',
    'Lance la première commande seule, puis ajoute un élément à la fois et regarde ce qui change.',
  ],
  [
    'Répétition espacée',
    'Revois une notion à J1, J3, J7, J14 puis J30. Les flashcards s’en chargent pour toi.',
  ],
  [
    'Interleaving',
    'Mélange théorie et labo dans un même quiz : tu apprends à reconnaître quelle notion s’applique.',
  ],
  [
    'Méthode Feynman',
    'Explique le diagramme d’états d’un processus à quelqu’un : là où tu bloques, c’est là qu’il faut revenir.',
  ],
  [
    'Les pages de manuel',
    'Dans `man`, cherche une option en tapant `/` puis le mot, et `n` pour l’occurrence suivante.',
  ],
  [
    'Sommeil',
    'La mémoire se consolide pendant le sommeil : ne sacrifie pas tes nuits pour réviser.',
  ],
];
