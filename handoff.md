# Handoff — Salon d'étude

## 1. Objectif
Le Salon d'étude est un site statique qui regroupe un hub, PyAcadémie, ExpAcadémie et MathAcadémie. Il est servi par `server.py` et doit respecter « le plus possible » le prompt qualité (sécurité, RGPD, accessibilité, performance, SEO, CI). « Terminé » veut dire : CI verte sur `7273a8b`, cases applicables cochées dans `CHECKLIST.md`, et aucun serveur local laissé ouvert.

## 2. État actuel (dernière action : 2026-12-16 16:40 +01:00, commit `7273a8b`)
- **Fonctionne :**
  - CI GitHub Actions verte sur `d6a3739` ; Lighthouse mesure aussi `mathacademie/` (lint ruff, `node --check`, pip-audit, 30 tests unittest + Playwright, Lighthouse avec accessibilité à 100) ;
  - `main` est synchronisé avec `origin/main` ;
  - aucun processus n'écoute sur les ports 8300 ni 8301.
- **Partiel, assumé :**
  - la CSP garde `'unsafe-inline'`, car le JS et les gestionnaires `onclick` sont inline ;
  - le CSS et le JS ne sont pas minifiés.
- **Non applicable :** CGV, bannière cookies (il n'y a aucun cookie), comptes, sitemap / Open Graph (`robots.txt` = Disallow), préproduction.
- **Cassé :** rien de connu.

## 3. Fichiers concernés
Racine : le dossier cloné `salon-etude\` (chemins ci-dessous relatifs).

| Chemin | Rôle |
|---|---|
| `server.py` | Serveur HTTP (127.0.0.1:8300). Il pose les en-têtes de sécurité, la compression gzip et le cache, et gère le classement (`POST`), avec limitation de débit et contrôle d'Origin. Il ouvre un tunnel Cloudflare facultatif et charge le Prof IA seulement si `ANTHROPIC_API_KEY` est définie. |
| `Lancer le salon.bat` | Lance le serveur et ouvre le navigateur. |
| `site\index.html`, `site\salon.css` | Hub (horloge, classement, « Copier le lien », pied de page). |
| `site\pyacademie\app.js`, `site\expacademie\app.js` (+ `index.html`) | Les deux académies (SPA avec routage par hash). |
| `site\expacademie\labo.js` | Terminal simulé et ses raccourcis. |
| `site\commun\lecon.js`, `lecon.css` | Moteur partagé (`codeKeys`, `lessonNextBtn`, `KBD_HELP`). |
| `site\commun\rang.js` | Classement partagé + bandeau « C'est à MC de gérer, mon bro. » si `/api/status` ne répond plus (vérif toutes les 5 s). Chargé par les 3 pages (`?v=3`). |
| `site\commun\methodes.js` | Page « Méthodes d’étude » (`#/methodes`) des deux académies : 100 méthodes en 7 catégories, recherche, tirage au hasard, liens vers cartes/quiz/examens. Textes reformulés à partir d’un guide PDF de l’utilisateur. Chargée aussi par MathAcadémie. |
| `site\commun\academie.js` | Code commun aux trois académies (≈ 1 500 lignes : état, vues, quiz, cartes, minuteur, planning, sauvegarde). Chargé avant chaque `app.js`, ne contient que des déclarations. Les différences entre académies passent par l’objet `ACAD` en tête de chaque `app.js` (clé de stockage, nom, textes). Corriger ici une fois, pas trois. |
| `site\commun\icones.js` | Icônes SVG bicolores ; remplace les emojis à l’affichage. |
| `site\commun\design.css` | Design System : tokens et composants communs. Chargé avant la feuille propre à chaque page : accueil, confidentialité et les trois académies. Exemples dans `design.html` (même dossier). |
| `tests\contraste.js` | Contrôle évalué dans une page : contraste AA et cibles de 44 px. Utilisé par `test_design_system`. |
| `site\mathacademie\` | MathAcadémie (MAT1, mathématiques discrètes) : copie adaptée d’ExpAcadémie. `data.js` (5 chapitres, cartes, quiz, pièges, programme), `lecons.js` (schémas : table de vérité, Venn, coloration, Pascal, dominos), `examens.js` (générateurs aléatoires + examen blanc 7 questions /30, 3 h ; calcul exact BigInt, parseur logique, intervalles), `labo.js` (exercices générés + outils), `app.js` (textes MAT1, réponses à taper comparées par valeur). Stockage local : `mathacad-mat1`. |
| `site\commun\polices.css`, `polices\*.woff2` | Polices hébergées localement (aucune requête vers Google). |
| `site\confidentialite.html` | Mentions légales et politique de confidentialité. |
| `site\robots.txt` | Interdit l'indexation. |
| `tests\test_server.py` | 14 tests du serveur. |
| `tests\test_e2e.py` | 6 tests Playwright, ignorés si Playwright est absent. |
| `tests\lighthouse_resume.py` | Résumé Lighthouse pour la CI. |
| `.github\workflows\tests.yml` | CI : lint, audit, tests et Lighthouse. Dependabot est configuré à côté, dans `.github\dependabot.yml`. |
| `ruff.toml`, `requirements-prof.txt` | Règles de lint ; dépendance facultative `anthropic`. |
| `docs\CHECKLIST.md` | Checklist de validation, point par point. |
| `README.md`, `docs\METTRE-EN-LIGNE.md` | Doc de lancement, structure du dépôt et partage. |
| `docs\prompt-salle-etude.txt` | Modèle de consigne pour créer une nouvelle académie. |
| `.editorconfig`, `.gitattributes` | Mise en forme commune (UTF-8, LF, 2 espaces ; CRLF pour le `.bat`). |
| `classement.json` | Données locales des pseudos. **Ignoré par git**, ne jamais le versionner. |

## 4. Changements effectués
L'historique complet se lit avec `git log --oneline`. Référence : `4f839a3`. Pour voir tout le travail qualité :
```powershell
git diff 1d3c9a7~1 4f839a3 --stat
```
- `1d3c9a7` : en-têtes de sécurité, limitation de débit, contrôle CSRF par Origin, page d'erreur générique, pas de listing de dossiers, page Confidentialité.
- `abd810e` : CI GitHub Actions.
- `1a99758` : polices locales, SRI sur marked et Pyodide, contrôles complétés.
- `a7769e5`, `bf75306` : contrastes (`accentInk`, `--muted:#5e5e63`), ordre des titres (`h2.h3`), accessibilité à 100.
- `dc1804b` : `CHECKLIST.md`, Dependabot, tests clavier et zoom à 200 %.
- `0012180` : actions passées en v7, Lighthouse relancé jusqu'à 3 fois.
- `6ef9ba9` : l'horloge du hub se recale à chaque minute (et sur `visibilitychange` / `focus`) ; pied de page « Confidentialité · … » sur chaque page.
- `48daa06` : ajout de ce `handoff.md` (anonymisé).
- `f8d26a5` : bandeau serveur coupé dans `rang.js` ; version du script passée à `v=3` dans les 3 `index.html`. Limite : invisible pour qui ouvre le lien quand le serveur est déjà éteint (page Cloudflare).
- `48daa06`…`55f46fc` : mises à jour de ce fichier.
- `e4e3bf6` : `methodes.js` + route `methodes` dans `VIEWS` des deux `app.js`, lien dans le dock et le menu Plus, `app.js?v=` incrémenté. Les routes de l’examen diffèrent : `#/examen` (Py) / `#/examens` (Exp, Math).
- `4f839a3` : MathAcadémie ajoutée (dossier `site\mathacademie\`) ; carte et onglet « mat » du classement sur l’accueil ; `rang.js` envoie `mat`, `server.py` l’enregistre ; tests serveur et e2e mis à jour ; licence CC BY-NC-SA du syllabus MAT1 citée dans `confidentialite.html`, le programme et le README ; Lighthouse mesure `mathacademie/`. Vérifié : 25 routes sans erreur, 2 100 tirages des générateurs corrigés à 100 % avec la bonne réponse.
- `40638e4` : cours de récurrence (`data.js`, module `recurrence`) : 3 sections « Étape 1 · Initialisation », « Étape 2 · Hérédité », « Étape 3 · Démonstration et conclusion » + modèle de rédaction, et un piège sur l’HR (un k ≥ n₀, pas « k ≤ n »). Le schéma dominos reste après « Le principe de récurrence ».
- `3f22314` : justification des réponses. Nouveau module `justifier` (premier de `MODULES`, avec 4 cartes et 5 questions ajoutées **à la fin** de `CARDS`/`QUIZ`) ; section « Comment justifier à l’examen » à la fin de chaque chapitre ; erreur `sans-justif` (ajoutée par `ERRORS.push`) ; ligne 0 du programme ; carte sur l’accueil ; rappels dans les consignes et la correction des examens blancs (`examens.js`) et du labo (`labo.js`).
- `22e7302` : notions clés. `FORMULES` (fin de `data.js`, 63 formules en 6 groupes ; les lignes de logique portent une paire vérifiable par table de vérité) affiché par la vue `formulaire` (`#/formulaire`, dans `app.js`, dock + menu Plus) ; nouveau module `algebre` (rappels du secondaire) avant `logique`, avec cartes et quiz ajoutés en fin de liste.
- `3a8e09b` : correction des réponses tapées. `calcAns` (`examens.js`) découpe sur « = » et exige que tous les morceaux calculables soient égaux ; `afterEq` garde la fin pour ensembles/intervalles ; `calc` accepte ², **, x, ÷, :, mod, séparateurs de milliers. Utilisé par `mqGrade` (labo, examens) et `sameAns` (quiz, `app.js`). Vérifié : 22 cas à la main + 1 400 tirages.
- `77d5b52` : diagnostics et aide. `examens.js` : `CONCL`/`conclOf` (« donc », « → »… ; jamais la virgule, qui casse C(n,k) et les ensembles), `euclidRest` (a = n·q + r, utilisé par `sameAns` si la question contient « mod »), `diagNum`/`diagSet`/`diagInt`/`diagCheck` affichés dans `mqResult` (champ `raw` des résultats). `app.js` : `qWhy` (quiz) et `theoryBox(m, texte)` (sections du cours + formules de `FORMULES` choisies par mots-clés communs), affichée dans les quiz (sauf mode examen) et le labo (`LAB_HINT` dans `labo.js`) ; pas dans les examens blancs.
- `b5eeb00` : champ facultatif `w` des QCM (`data.js`) : une raison par mauvais choix, même ordre que `c` (vide pour la bonne réponse), affichée par `qWhy`. Rempli pour 1/2 + 1/3, (a + b)² et 2ᵏ + 2ᵏ ; les autres QCM gardent le message générique.
- `10288a5` : `w` rempli pour les 34 QCM (tout nouveau QCM doit en avoir un). Les QRM utilisent encore le diagnostic générique « oublié / coché à tort ».
- `ba2da72` : `w` rempli aussi pour les 6 QRM : une raison par proposition (« Oui : … » si elle est vraie, « Non : … » sinon) ; `qWhy` liste les propositions oubliées ou cochées à tort avec leur raison.
- `efb77e1` : explication de « −7 mod 5 » terminée par le résultat ; si la réponse acceptée est seulement « a = n·q + r », `qCheck` ajoute un rappel de conclure par « … mod n = r ».
- `0ee13fe` : refonte du design, phase 2 sur 4. `design.css` borne la clarté de l’accent (`--accent-fill` sous un texte blanc, `--accent-text` pour le texte) : à utiliser à la place de `--accent` pour ces deux usages.
- `a24e13a` : accueil migré. `salon.css` ne contient plus ni tokens ni boutons ; l’accueil n’a plus `accentInk`, remplacé par `design.css`. Composant `.seg` (choix actif : `aria-pressed`). Corrigés : bloc « Lien public » visible sans lien, onglets du classement qui débordaient à 375 px, liste redessinée toutes les 3 s.
- `9fd1325` : Quiz et éléments communs des académies migrés. `accentInk` supprimé des trois `app.js` (contraste borné par `design.css`). `--accent-text` pour un texte, `--accent-fill` pour un fond sous texte blanc. `showTitle()` place le focus sur le titre après une navigation ou une question. Corrigé : réponse « Calcul » / « Commande » noire sur noir en thème clair. Restent sous 44 px : `.pm` (accueil), `.sw` (réglages), suggestions de Prof IA.
- `1f539a2` : Cours migrés. Toutes les leçons passent le test de contraste et de cibles à 375 px. Les schémas défilent dans leur cadre (`.viz-b`). `vzSeg` marque le choix par `aria-pressed`. Le blurting est un `<dialog>`.
- `c58f030` : boutons des schémas et libellés de la barre du bas corrigés sur mobile.
- `efda87a` : Flashcards migrées. Entrée retourne la carte, Espace n’est plus volé aux boutons, la face cachée est en `aria-hidden`, `#fcSay` annonce la face visible. Classe `.sr-only` ajoutée à `design.css`.
- `cc8afa8` : Labo et examens migrés. Champs nommés (`t_*`, `l_*` en `aria-labelledby`), `aria-pressed` sur les onglets et l’auto-évaluation (`selfSeg`), focus sur le titre après départ, remise et indice, terminal lisible en thème clair, plus de débordement à 375 px, barre d’examen compacte sur mobile, `scroll-padding` sous les barres fixes.
- `1dd943f` : autres pages migrées. Réglages (`aria-pressed`, pastilles de 44 px, import au clavier), recherche commune `filtrer()` et message `#rien` dans `commun/methodes.js` (méthodes, pièges, formulaire), pièges sans débordement, minuteur mobile à la place des flammes, export Math nommé `mathacademie-progression-…`, page Confidentialité (trois académies, liens visibles, tableau lisible sur mobile).
- `4a230f2`, `a13a37a`, `cf24c8d` : phase 4. Classement : « Chargement », « injoignable » ou vide. Python : un chargement coupé peut être relancé. Prof IA : 429 expliqué, question remise dans le champ, formulaire visible au-dessus du dock. `save()` prévient si le stockage est bloqué, `copier()` si la copie est refusée, `<noscript>` sur les pages JS. Puces et titres longs passent à la ligne. Tests : trois largeurs, pannes, sans JavaScript.
- `e880089` : retouches tactiles. Les `:hover` sont dans `@media (hover: hover) and (pointer: fine)` (écrire les nouveaux au même endroit), `vh` devient `dvh`, réponse à l’appui, pas d’éclair gris, champs à 16 px au moins au doigt. Non essayé sur un vrai téléphone.
- `a5e2ed3` : icônes maison bicolores. `commun/icones.js` (99 symboles SVG, 111 emojis) remplace les emojis à l’affichage, données inchangées ; rien dans code, pre, champs, listes. Ajouter un emoji : lui donner un symbole dans `P` et une entrée dans `E`, sinon il reste affiché tel quel. Styles `.ic` en fin de `design.css`. ✓ ✗ ☐ ➜ ☰ restent du texte (choix de l’utilisateur).
- `7a00c75` : code commun, étape 1. Les ≈ 1 180 lignes identiques des trois `app.js` passent dans `commun/academie.js` (déclarations seulement, chargé avant `app.js`).
- `121c7db` : code commun, étape 2. `save`, `render`, `cours`, `nextStep`, `planCard`, `drawTimer`, `exportData`, `resetData`, `methodes` deviennent communs, réglés par l’objet `ACAD` en tête de chaque `app.js`. Clés localStorage inchangées. Restent propres à chaque académie : quiz, examens, labo, badges, accueil, programme (différences réelles).
- `6f454ed` : rangement. `docs/` (checklist, mise en ligne, modèle de nouvelle académie), `.editorconfig`, `.gitattributes`, README avec la structure du code.
- `d6a3739` : test mobile (375 px, tactile émulé) des 3 académies et de l’accueil : aucun débordement, aucune erreur. Seul défaut : le champ de réponse à taper (`#cmdIn`) en 15 px faisait zoomer iOS ; la règle 16 px de `design.css` passe en `!important`.
- `76f412d` : MathAcadémie, les 22 questions « tape ta réponse » (`data.js`) reformulées pour un élève (ce qu’il faut taper) et corrections pas à pas (méthode, calcul, sens). Message `diagNum` (`examens.js`) : « un nombre est attendu, pas une expression ». Réponses acceptées (`ok`) inchangées.
- `2012348` : MathAcadémie, 23 explications de QCM réécrites (règle, raisonnement, exemple) et 4 questions reformulées ; réponses inchangées. Examens blancs (`examens.js`) : corrections « ensembles » calculées pas à pas, « suite récursive » avec le point de départ, « équivalences » avec les valeurs du contre-exemple.
- `9cc24b3` : MathAcadémie, en QRM la correction liste chaque proposition avec son explication (`q.w`), juste ou fausse, oubliée ou cochée à tort (`qCheck`, classe `.opt-why`). Explications de 3 QRM et de la tautologie p ∨ ¬p précisées.
- `7273a8b` : quiz des 3 académies, après une erreur `addSimilar` (`commun/academie.js`) insère 3 questions plus loin une autre question du même chapitre (`m`) et du même type (`t`, sinon n’importe quel type du chapitre), jamais déjà posée ; toast d’annonce ; rien en mode `exam`. « Mes erreurs » garde la question exacte.

## 5. Tentatives échouées (ne pas refaire)
- **`import anthropic` au démarrage du serveur :** il prenait plus de 15 s et faisait planter le lancement chez un ami (« anthropic » manquant). L'import n'a lieu que si une clé est définie.
- **Push du workflow sans le scope `workflow` :** GitHub l'a refusé. Le scope a été ajouté par une nouvelle connexion `gh` sous FeXaR7 (l'ancien compte avait été renommé).
- **ruff avec ses règles par défaut récentes :** la CI échouait. Les règles sont figées dans `ruff.toml` (E4, E7, E9, F, B).
- **Lighthouse en un seul essai :** il échouait par intermittence avec l'erreur `NO_NAVSTART`. Une boucle de 3 essais est en place.
- **Lecture des en-têtes sensible à la casse dans les tests :** elle échouait. Les tests lisent l'objet des en-têtes brut.
- **Remplacements Python sur des fichiers en CRLF :** sans correspondance. Il faut normaliser les fins de ligne avant de remplacer.
- **`to_have_url` avec une chaîne sur une route à hash :** échec. Il faut utiliser une regex.

## 6. Décisions et contraintes
- **Ne jamais exposer `ANTHROPIC_API_KEY`.** Le Prof IA doit rester indisponible via le lien public.
- **Commits anonymes uniquement :** l'adresse noreply GitHub de FeXaR7. Aucune donnée personnelle (e-mail, matricule, nom réel). Messages de commit en français, écrits pour des élèves.
- **Dépôt public :** https://github.com/FeXaR7/salon-etude. `prompt.md` et `docs/prompt-salle-etude.txt` y sont versionnés, l'utilisateur en a été informé.
- **Ne pas toucher aux processus `cloudflared` du port 3200 :** ils appartiennent à un autre projet (salle-de-jeux).
- **Style attendu par l'utilisateur :** réponses courtes, code minimal.
- **Questions ouvertes :** aucune. Supprimer `'unsafe-inline'` ou minifier serait une décision de l'utilisateur (FeXaR7), qui avait jugé le gain trop faible.

## 7. Comment vérifier
Depuis la racine du dépôt :
```powershell
git status -sb
```
Attendu : `## main...origin/main`, sans fichier modifié (hormis ce `handoff.md` s'il n'est pas commité).
```powershell
python -m unittest discover tests -v
```
Attendu : `OK`. Les tests e2e sont ignorés si Playwright n'est pas installé.
```powershell
ruff check server.py tests
```
Attendu : `All checks passed!`
```powershell
& "C:\Program Files\GitHub CLI\gh.exe" run list --limit 1
```
Attendu : `completed success` sur le dernier commit.
```powershell
python server.py --local
```
Attendu : le site répond sur http://localhost:8300 avec l'en-tête `Content-Security-Policy`. Fermer le serveur avec Ctrl+C.
```powershell
netstat -ano | findstr ":8300 :8301"
```
Attendu : aucune ligne `LISTENING`.

## 8. Prochaines étapes
1. **Décider du sort de `handoff.md` :** le commiter ou le laisser local. Terminé quand `git status -sb` ne montre plus de fichier en attente non voulu.
2. **Traiter chaque nouvelle PR Dependabot** (`gh pr list`) : appliquer la montée de version sur `main`, puis fermer la PR. Terminé quand `gh pr list` est vide et la CI verte.
3. **Facultatif, seulement si l'utilisateur le demande, retirer `'unsafe-inline'`** de `CSP` dans `server.py`. Il faut d'abord sortir les scripts et les `onclick` inline de `site\index.html` et des `app.js`. Terminé quand la CI est verte et qu'aucune violation CSP n'apparaît dans la console.
4. **Refonte du design : terminée** (phases 1 à 4, dernier commit `cf24c8d`). Style actuel gardé. Reste à faire à la main : un essai avec un vrai lecteur d’écran et une vraie conversation avec le Prof IA. Les confirmations utilisent toujours `confirm()` du navigateur.
