// 100 méthodes pour étudier : page « Méthodes » commune aux académies.
// go = raccourci vers un outil de l'académie (cartes, quiz, examen, labo).
const METHODES = [
  ['🧠', 'Mémoriser', [
    ['Fiche 3-2-1', 'En fin de sujet : 3 points clés, 2 questions, 1 exemple ou analogie.'],
    ['Faux cours', 'Debout, explique la leçon à voix haute comme un prof ou un youtubeur, schémas compris.'],
    ['Étudier à l’envers', 'Pars du dernier chapitre et remonte : tu vois mieux à quoi servent les bases.'],
    ['Trois pièces', 'Change de pièce toutes les ~45 min pour relancer ton attention.'],
    ['Attrape-moi si tu peux', 'Fixe un chrono ambitieux mais réaliste et finis avant la sonnerie, sans bâcler.'],
    ['Palais mental', 'Range chaque info dans un endroit d’un lieu connu, puis refais la visite dans ta tête.'],
    ['Flashcards', 'Question d’un côté, réponse de l’autre : réponds avant de retourner.', 'cartes'],
    ['Répétition espacée', 'Revois une notion plusieurs fois en espaçant de plus en plus les révisions.', 'cartes'],
    ['Acronymes', 'Fais un mot avec les premières lettres d’une liste à retenir.'],
    ['Associations absurdes', 'Colle une notion à une image bizarre ou drôle : elle restera.'],
    ['Première lettre', 'Transforme les initiales d’une suite en phrase facile à retenir.'],
    ['Dessin mental', 'Change une idée abstraite en une image simple que tu peux visualiser.'],
    ['Histoire', 'Relie plusieurs notions dans une petite histoire qui suit leur ordre logique.'],
    ['Mots-clés', 'Garde 2-3 mots par paragraphe et reconstruis l’idée sans relire.'],
    ['Rappel libre', 'Notes fermées, écris tout ce dont tu te souviens, puis compare.'],
    ['Quiz inversé', 'Pars de la réponse et retrouve la question qui va avec.', 'quiz'],
    ['Questions pièges', 'Invente des questions qui séparent les notions proches.', 'quiz'],
    ['Carte mentale', 'Sujet au centre, idées en branches et sous-branches.'],
    ['Carte conceptuelle', 'Relie les concepts par des flèches légendées (« provoque », « contient »…).'],
    ['Mot déclencheur', 'Un mot-repère par partie du cours pour rappeler tout le reste.'],
  ]],
  ['💡', 'Comprendre', [
    ['Feynman', 'Explique avec des mots simples, comme à un débutant ; là où tu bloques, il faut retravailler.'],
    ['Pourquoi × 5', 'Demande « pourquoi ? » plusieurs fois d’affilée pour aller jusqu’à la cause.'],
    ['Le contraire', 'Prends l’inverse d’une affirmation et cherche quand chacune serait vraie.'],
    ['Comparaisons', 'Mets deux notions côte à côte dans un tableau : points communs, différences.'],
    ['Exemples perso', 'Invente un exemple de ta vie pour chaque définition importante.'],
    ['Analogies', 'Compare un concept à une situation familière, en notant où l’analogie s’arrête.'],
    ['Débat intérieur', 'Fais discuter deux personnages d’avis opposés avec les notions du cours.'],
    ['Détective', 'Chaque info est un indice : comment t’aide-t-elle à résoudre la question centrale ?'],
    ['Erreurs volontaires', 'Écris une explication avec des fautes cachées, puis traque-les.'],
    ['Puzzle', 'Coupe le chapitre en blocs, étudie-les, puis remets-les dans l’ordre.'],
    ['Lien invisible', 'Rattache chaque nouvelle notion à quelque chose que tu sais déjà.'],
    ['Chaîne logique', 'Range les idées en cause → mécanisme → conséquence → résultat.'],
    ['Trois niveaux', 'Pour chaque concept : c’est quoi ? comment ça marche ? pourquoi c’est utile ?'],
    ['Prof contradicteur', 'Explique, puis essaie de démonter tes propres arguments.'],
    ['Simplification', 'Réécris ton explication en coupant le superflu jusqu’à la version la plus claire.'],
  ]],
  ['🎯', 'S’organiser', [
    ['Pomodoro', '25 min de concentration, 5 min de pause ; adapte le rythme à toi.'],
    ['2 minutes', 'Si une petite tâche prend moins de 2 min, fais-la tout de suite.'],
    ['Démarrage ridicule', 'Promets-toi juste 2 minutes : le plus dur, c’est de commencer.'],
    ['Bureau vide', 'Ne garde sur la table que ce qui sert à la tâche en cours.'],
    ['Téléphone prisonnier', 'Téléphone dans une autre pièce pendant la séance.'],
    ['Liste inversée', 'Note ce que tu as déjà fait pour voir tes progrès.'],
    ['Tâche unique', 'Une seule chose à la fois, sans zapper.'],
    ['Premier pas', 'Réduis une grosse tâche à une micro-action faisable maintenant.'],
    ['Planning visuel', 'Une couleur par matière pour voir ta semaine d’un coup d’œil.'],
    ['Créneau sacré', 'Un horaire fixe pour étudier, protégé des interruptions.'],
    ['Défi du jour', 'Un objectif chiffré : 20 définitions, 10 exercices…'],
    ['Compteur de distractions', 'Note chaque distraction pour repérer ce qui te fait décrocher.'],
    ['Binôme', 'Travaille à côté de quelqu’un et faites un bilan rapide ensemble.'],
    ['Contrat', 'Écris : quelle tâche, combien de temps, quel résultat.'],
    ['Récompense', 'Une petite récompense à la fin de la tâche, pas pendant.'],
  ]],
  ['🎨', 'Créatives', [
    ['Rap', 'Mets une liste ou des définitions en rimes et récite-les.'],
    ['Journal TV', 'Présente le chapitre comme un reportage : titre, faits, enjeux.'],
    ['Podcast', 'Enregistre-toi en expliquant, puis réécoute pour repérer les trous.'],
    ['Documentaire', 'Raconte le sujet avec son contexte, comme une voix off.'],
    ['Procès', 'Accuse ou défends une idée avec le cours comme pièces à conviction.'],
    ['Tableau géant', 'Refais tout le chapitre sur une grande feuille sans notes, puis complète.'],
    ['Bande dessinée', 'Un processus en quelques cases dessinées.'],
    ['Jeu vidéo', 'Découpe le programme en niveaux à débloquer un par un.'],
    ['Personnages', 'Donne une personnalité aux concepts et fais-les interagir.'],
    ['Commentaire sportif', 'Commente un mécanisme comme une action de match en direct.'],
    ['Faux entretien', 'Un journaliste t’interroge sur le chapitre : réponds sans notes.'],
    ['Musée', 'Chaque partie du cours devient une salle d’expo à visiter mentalement.'],
    ['Scénario catastrophe', 'Et si ce principe n’existait pas ? Qu’est-ce qui change ?'],
    ['Dessin sans mots', 'Résume les idées uniquement avec des dessins et symboles.'],
    ['Stand-up', 'Explique avec humour et exemples, sans déformer le contenu.'],
  ]],
  ['📝', 'S’entraîner', [
    ['Examen blanc', 'Conditions réelles : temps limité, calme, aucune note.', 'examen'],
    ['Chrono progressif', 'Refais les exercices avec de moins en moins de temps.'],
    ['Exercices inversés', 'Pars du résultat et retrouve le raisonnement.'],
    ['Cahier d’erreurs', 'Note chaque erreur, sa cause et la bonne démarche.', 'erreurs'],
    ['Questions aléatoires', 'Questions sur papiers, mélange, tire au hasard.', 'quiz'],
    ['Oral', 'Fais-toi interroger et réponds à voix haute.'],
    ['Question impossible', 'Pose-toi une question très dure et réponds avec ce que tu sais.'],
    ['10 exercices', 'Plusieurs exercices variés sur la même notion pour voir les pièges qui reviennent.', 'labo'],
    ['Sujet surprise', 'Tire une partie au hasard et explique-la sans préparation.'],
    ['Barème', 'Lis les critères de correction pour savoir ce qui est attendu.'],
    ['Brouillon mental', 'Avant de répondre, prends 10 s pour organiser tes idées.'],
    ['Copie parfaite', 'Reprends une vieille réponse et améliore-la.'],
    ['Questions probables', 'Devine les questions d’examen à partir des objectifs du cours.'],
    ['Prof sévère', 'Relis-toi comme un correcteur exigeant : définitions, justifications, oublis.'],
    ['Chrono inversé', 'Attaque d’abord les questions qui demandent le plus de réflexion.'],
  ]],
  ['🌙', 'Habitudes', [
    ['Sommeil stratégique', 'Petite révision avant de dormir, vérification au réveil. Dors assez !'],
    ['Marche', 'Récite ton cours en marchant, sans notes.'],
    ['Alternance', 'Mélange les types d’exercices pour apprendre à choisir la bonne méthode.', 'quiz'],
    ['Rappel différé', 'Attends un peu après avoir appris, puis teste-toi sans support.'],
    ['Réveil pédagogique', 'Le lendemain d’un cours, écris ce dont tu te souviens avant de relire.'],
    ['Mini-révisions', 'Profite des petits temps morts pour revoir quelques cartes.', 'cartes'],
    ['Rituel', 'Une même petite routine avant chaque séance pour lancer ton cerveau.'],
    ['Respiration', 'Quelques respirations lentes avant une séance ou un examen.'],
    ['Ambiance sonore', 'Teste silence ou fond discret et garde ce qui marche pour toi.'],
    ['Pause active', 'Entre deux séances, bouge plutôt que de rester sur un écran.'],
  ]],
  ['🧪', 'Expérimentales', [
    ['Cours miniature', 'Tout le chapitre sur une seule feuille A4.'],
    ['60 secondes', 'Explique un concept en une minute : définition juste + exemple.'],
    ['Dictionnaire perso', 'Ton propre glossaire, avec tes mots et tes exemples.'],
    ['Feuille interdite', 'Range tes notes et reconstruis le contenu de mémoire.'],
    ['Classement', 'Trie les infos par importance et justifie ton ordre.'],
    ['Cinq connexions', 'Trouve 5 liens entre une nouvelle info et ce que tu connais.'],
    ['Changement de perspective', 'Regarde le sujet sous plusieurs points de vue.'],
    ['Résumé d’une traite', 'Explique tout le cours sans recommencer tes phrases, puis note où ça coince.'],
    ['Enseignement à rebours', 'Écoute quelqu’un expliquer et repère ses imprécisions.'],
    ['Bilan 24 h', 'Le lendemain, teste-toi, repère les oublis et planifie la suite.'],
  ]],
];

// routes : { cartes:'#/cartes', quiz:'#/quiz', examen:'#/examen', erreurs:'#/quiz/erreurs', labo:'#/labo' }
function methodesView(routes) {
  let n = 0;
  return `<h1>🧭 100 méthodes pour étudier</h1>
  <p class="muted">N’essaie pas tout d’un coup : choisis-en 2 ou 3, teste-les sur un chapitre et garde celles qui marchent pour toi. Les plus efficaces prouvées : <b>se tester sans regarder</b> (rappel actif) et <b>réviser en espaçant</b>.</p>
  <div class="row"><button class="btn" onclick="methodeHasard()">🎲 Une méthode au hasard</button></div>
  <input class="search" type="search" placeholder="Rechercher : Pomodoro, carte mentale, oral…" oninput="filterMeth(this.value)" aria-label="Rechercher une méthode">
  <div id="meths">${METHODES.map(
    ([ic, cat, list]) => `<section class="meth-cat"><h2>${ic} ${cat}</h2>${list
      .map(([t, d, go]) => {
        n++;
        const link = go && routes[go] ? ` <a href="${routes[go]}">→ essayer ici</a>` : '';
        return `<details class="card meth" id="meth-${n}"><summary><b>${n}.</b> ${t}</summary><p>${d}${link}</p></details>`;
      })
      .join('')}</section>`,
  ).join('')}</div>${RIEN}`;
}
const filterMeth = q => filtrer(q, '.meth', '.meth-cat');
// Recherche commune (méthodes, pièges, formulaire) : masque les lignes et les groupes vides, puis le dit.
const RIEN = '<p class="empty" id="rien" role="status"></p>';
function filtrer(q, ligne, groupe) {
  q = q.trim().toLowerCase();
  const L = [...document.querySelectorAll(ligne)];
  L.forEach(e => (e.hidden = !e.textContent.toLowerCase().includes(q)));
  if (groupe) document.querySelectorAll(groupe).forEach(g => (g.hidden = !g.querySelector(`${ligne}:not([hidden])`)));
  document.querySelector('#rien').textContent = L.every(e => e.hidden) ? 'Aucun résultat. Essaie un mot plus court.' : '';
}
function methodeHasard() {
  const all = document.querySelectorAll('.meth');
  all.forEach(d => (d.open = false));
  const d = all[Math.floor(Math.random() * all.length)];
  d.open = true;
  d.scrollIntoView({ behavior: 'smooth', block: 'center' });
  d.querySelector('summary').focus();
}
