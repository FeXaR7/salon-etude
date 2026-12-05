# 🏛️ Salon d'étude

Un site pour réviser à son rythme, avec deux académies :

- **PyAcadémie** : le cours DEV1 (Python). Leçons, flashcards, quiz, exercices
  corrigés automatiquement et examens blancs. Le Python tourne dans le navigateur.
- **ExpAcadémie** : le cours EXP1 (systèmes d'exploitation et Linux). Leçons,
  quiz, terminal d'entraînement et examens blancs.

Ta progression (XP, niveaux, flashcards) reste dans **ton** navigateur : rien n'est
envoyé ailleurs, sauf ton pseudo et ton XP si tu rejoins le classement.

## Lancer le salon

Il faut [Python 3](https://www.python.org/downloads/) installé.

**Le plus simple** : ouvre un terminal dans ce dossier puis tape

```powershell
python -m http.server 8300 -d site
```

et ouvre http://localhost:8300 dans ton navigateur.

**Version complète** (classement en direct, lien à partager) :

```powershell
python server.py
```

Ou double-clique sur `Lancer le salon.bat`. Aucune installation en plus n'est nécessaire.

Le lien public à partager a besoin de [Node.js](https://nodejs.org) ; sans lui, le salon
marche quand même sur http://localhost:8300. Pour lancer sans lien public :
`python server.py --local`.

Le Prof IA est optionnel : il n'apparaît que si le paquet `anthropic` est installé
(`pip install anthropic`) et qu'une clé API est définie dans `ANTHROPIC_API_KEY`.

## Comment réviser efficacement avec le salon

1. Lis la **théorie** de la leçon, puis fais un **blurting** : écris de mémoire
   tout ce que tu as retenu, puis compare.
2. Fais la **pratique** de la leçon : toutes les questions et tous les exercices
   justes = leçon validée (+15 XP).
3. Révise les **flashcards** quand le site te le propose : c'est ce qui fait monter
   la maîtrise du chapitre jusqu'à 100 %.

## Organisation des fichiers

```
site/
  index.html, salon.css   l'accueil du salon
  commun/                 ce qui est partagé : leçons, blurting, classement
  pyacademie/             l'académie Python
  expacademie/            l'académie Linux
server.py                 petit serveur local (classement, lien public)
```
