// Examens blancs PRATIQUES, au format de l'examen DEV1 (janvier 2025) :
// partie 1 « Fonctions utiles » (12 points), partie 2 « un jeu en console » (8 points), tout dans g12345.py.
// Chaque question : n, title, pts, body (blocs : texte | {code} | {console} | {list}), test (Python, utilise ok/essai/jouer), sol.
// Le correcteur exécute le code de l'élève puis les tests ; la note d'une question = points × (vérifications réussies / total).

const EXAMS = [
  {
    id: 'yahtzee',
    icon: '🎲',
    title: 'Le jeu Yahtzee',
    tag: 'Janvier 2025 (14h30), reformulé',
    desc: 'Lancer et relancer des dés, saisie robuste d’indices, figures identiques et suites, puis un tour de Yam’s en console.',
    parts: [
      {
        title: 'Fonctions utiles',
        intro: [
          'Tu vas écrire quelques fonctions qui te seront utiles pour la deuxième partie de l’examen.',
        ],
        qs: [
          {
            n: 1,
            title: 'Lancer des dés',
            pts: 2,
            body: [
              '(g12345.py) Écris une fonction `lancer_dés(nb_dés)` qui reçoit un nombre `nb_dés` en paramètre. Elle renvoie une liste contenant ce nombre de valeurs, tirées au hasard entre 1 et 6 (inclus).',
              'Un appel à `lancer_dés(5)` pourrait par exemple renvoyer : `[6, 1, 6, 2, 3]`',
              'Pour la correction automatique, tire les valeurs avec `random.randint`.',
            ],
            test: `def t():
    r = lancer_dés(5)
    ok(isinstance(r, list) and len(r) == 5, "lancer_dés(5) doit renvoyer une liste de 5 valeurs")
    ok(lancer_dés(0) == [], "lancer_dés(0) doit renvoyer []")
    vus = set()
    for _ in range(300):
        vus |= set(lancer_dés(3))
    ok(vus == {1, 2, 3, 4, 5, 6}, "Les valeurs doivent couvrir 1 à 6 inclus, et rien d'autre")
essai("lancer_dés", t)`,
            sol: `def lancer_dés(nb_dés):
    dés = []
    for _ in range(nb_dés):
        dés.append(random.randint(1, 6))
    return dés`,
          },
          {
            n: 2,
            title: 'Relancer des dés',
            pts: 2,
            body: [
              '(g12345.py) Écris une fonction `relancer_dés(dés, indices_à_garder)` qui reçoit deux listes : `dés`, le résultat d’un lancer, et `indices_à_garder`, les indices des dés dont on garde la valeur. Elle renvoie une **nouvelle** liste qui contient d’abord les valeurs conservées, puis de nouvelles valeurs tirées au hasard pour obtenir le même nombre de dés.',
              'Il n’est pas demandé de vérifier que les indices reçus sont valides. *Conseil :* réutilise `lancer_dés`.',
              {
                code: `relancer_dés([6, 1, 6, 2, 3], [0, 2])     # renvoie (par exemple) [6, 6, 3, 3, 4]
relancer_dés([6, 6, 6, 3, 5], [0, 1, 2])  # renvoie (par exemple) [6, 6, 6, 6, 6]
relancer_dés([6, 5, 1, 5, 5], [])         # renvoie (par exemple) [5, 3, 3, 6, 3]`,
              },
            ],
            test: `def t():
    d = [6, 1, 6, 2, 3]
    r = relancer_dés(d, [0, 2])
    ok(isinstance(r, list) and len(r) == 5, "relancer_dés renvoie autant de dés qu'elle en reçoit")
    ok(r[:2] == [6, 6], "Les valeurs conservées viennent en premier : [6, 6, ...]")
    ok(all(1 <= x <= 6 for x in r), "Les nouvelles valeurs sont entre 1 et 6")
    ok(d == [6, 1, 6, 2, 3], "La liste reçue ne doit pas être modifiée : renvoie une NOUVELLE liste")
    ok(relancer_dés([6, 6, 6, 3, 5], [0, 1, 2])[:3] == [6, 6, 6], "Avec [0, 1, 2], les trois 6 sont conservés")
    ok(len(relancer_dés([6, 5, 1, 5, 5], [])) == 5, "Avec [], les 5 dés sont relancés")
essai("relancer_dés", t)`,
            sol: `def relancer_dés(dés, indices_à_garder):
    gardés = []
    for i in indices_à_garder:
        gardés.append(dés[i])
    return gardés + lancer_dés(len(dés) - len(gardés))`,
          },
          {
            n: 3,
            title: 'Entrées robustes',
            pts: 3,
            body: [
              '(g12345.py) Écris une fonction `demander_indices(nb_indices)` qui reçoit un entier `nb_indices`. Elle demande à l’utilisateur (via la console) d’entrer ce nombre de valeurs *distinctes*, et renvoie une liste contenant les valeurs entrées.',
              'Cette fonction doit être *robuste* :',
              {
                list: [
                  'Si autre chose qu’un nombre est entré, une nouvelle valeur est demandée.',
                  'Si un nombre qui n’est pas compris entre 0 et 4 est entré, une nouvelle valeur est demandée.',
                  'Si un indice déjà entré est entré de nouveau, une nouvelle valeur est demandée.',
                ],
              },
              'Exemple d’utilisation (avec un paramètre de 2) :',
              {
                console: `Entrez l'indice d'un dé à relancer : 1
Entrez l'indice d'un dé à relancer : g
Ce n'est pas un nombre entier, réessayez
Entrez l'indice d'un dé à relancer : 1
Valeur invalide
Entrez l'indice d'un dé à relancer : -1
Valeur invalide
Entrez l'indice d'un dé à relancer : 7
Valeur invalide
Entrez l'indice d'un dé à relancer : 4`,
              },
              'À la fin de ce scénario, la fonction renvoie `[1, 4]`.',
            ],
            test: `def t():
    r, out = jouer(demander_indices, ["1", "g", "1", "-1", "7", "4"], 2)
    ok(r == [1, 4], f"Scénario de l'énoncé : on attend [1, 4], obtenu {r!r}")
    ok("entier" in out.lower(), "Un texte non numérique affiche « Ce n'est pas un nombre entier, réessayez »")
    ok(out.lower().count("invalide") >= 3, "Doublon, -1 et 7 affichent chacun « Valeur invalide »")
    r, _ = jouer(demander_indices, ["0", "3", "2"], 3)
    ok(r == [0, 3, 2], "demander_indices(3) avec 0, 3, 2 renvoie [0, 3, 2]")
    r, _ = jouer(demander_indices, [], 0)
    ok(r == [], "demander_indices(0) ne demande rien et renvoie []")
essai("demander_indices", t)`,
            sol: `def demander_indices(nb_indices):
    indices = []
    while len(indices) < nb_indices:
        try:
            i = int(input("Entrez l'indice d'un dé à relancer : "))
        except ValueError:
            print("Ce n'est pas un nombre entier, réessayez")
            continue
        if 0 <= i <= 4 and i not in indices:
            indices.append(i)
        else:
            print("Valeur invalide")
    return indices`,
          },
          {
            n: 4,
            title: 'Tester les valeurs identiques',
            pts: 2,
            body: [
              '(g12345.py) Écris une fonction `n_identiques(dés, n)`. Elle reçoit une liste de 5 valeurs entières `dés` et un entier `n`. Elle regarde s’il y a au moins `n` valeurs identiques dans `dés`. Si c’est le cas, cette valeur est renvoyée. Sinon, la fonction renvoie 0.',
              {
                code: `n_identiques([6, 6, 6, 6, 6], 5)  # Renvoie 6
n_identiques([6, 6, 6, 6, 6], 3)  # Renvoie 6
n_identiques([6, 6, 4, 6, 6], 5)  # Renvoie 0
n_identiques([5, 3, 3, 6, 3], 3)  # Renvoie 3
n_identiques([5, 3, 4, 6, 3], 3)  # Renvoie 0`,
              },
            ],
            test: `def t():
    for d, n, att in [([6, 6, 6, 6, 6], 5, 6), ([6, 6, 6, 6, 6], 3, 6), ([6, 6, 4, 6, 6], 5, 0), ([5, 3, 3, 6, 3], 3, 3), ([5, 3, 4, 6, 3], 3, 0), ([1, 2, 2, 2, 2], 4, 2)]:
        r = n_identiques(d, n)
        ok(r == att, f"n_identiques({d}, {n}) doit renvoyer {att}, obtenu {r!r}")
essai("n_identiques", t)`,
            sol: `def n_identiques(dés, n):
    for valeur in dés:
        if dés.count(valeur) >= n:
            return valeur
    return 0`,
          },
          {
            n: 5,
            title: 'Trouver une suite',
            pts: 3,
            body: [
              '(g12345.py) Écris une fonction `suite(dés, longueur)`. Elle reçoit une liste de 5 valeurs entières `dés` et un entier `longueur`. Elle renvoie *vrai* si la liste contient une suite de valeurs consécutives et distinctes de la longueur demandée, et *faux* sinon.',
              '*Astuce :* utilise `sorted` pour trier la liste, et `set` pour ignorer les doublons.',
              {
                code: `suite([2, 4, 3, 5, 3], 4)  # Vrai
suite([2, 4, 3, 5, 3], 5)  # Faux
suite([2, 4, 3, 5, 1], 5)  # Vrai
suite([2, 4, 3, 2, 3], 4)  # Faux`,
              },
            ],
            test: `def t():
    for d, l, att in [([2, 4, 3, 5, 3], 4, True), ([2, 4, 3, 5, 3], 5, False), ([2, 4, 3, 5, 1], 5, True), ([2, 4, 3, 2, 3], 4, False), ([1, 2, 3, 4, 6], 4, True), ([1, 2, 3, 5, 6], 4, False), ([6, 5, 4, 3, 2], 5, True)]:
        r = suite(d, l)
        ok(r is att, f"suite({d}, {l}) doit renvoyer {att}, obtenu {r!r}")
essai("suite", t)`,
            sol: `def suite(dés, longueur):
    valeurs = sorted(set(dés))
    consécutifs = 1
    for i in range(1, len(valeurs)):
        if valeurs[i] == valeurs[i - 1] + 1:
            consécutifs += 1
            if consécutifs >= longueur:
                return True
        else:
            consécutifs = 1
    return longueur <= 1`,
          },
        ],
      },
      {
        title: 'Le jeu Yahtzee',
        intro: [
          'Le Yahtzee (ou Yam’s) est un jeu de dés où le joueur lance cinq dés pour obtenir le meilleur résultat possible, soit en obtenant plusieurs fois la même valeur, soit en formant une suite. À chaque tour, le joueur lance d’abord les cinq dés, choisit combien il en garde, et relance les autres. Quand il a utilisé ses trois essais, ou choisit de garder ses cinq dés, son tour est terminé et son score est calculé.',
          'Tu dois écrire un programme qui simule un tour du jeu, en console. Seules ces figures sont considérées, par ordre de priorité :',
          {
            list: [
              '**Yam’s** : cinq valeurs identiques. 50 points.',
              '**Grande suite** : cinq valeurs consécutives. 40 points.',
              '**Petite suite** : quatre valeurs consécutives. 30 points.',
              '**Carré** : quatre valeurs identiques. La somme des dés.',
              '**Brelan** : trois valeurs identiques. La somme des dés.',
              '**Chance** : tout autre résultat. La somme des dés.',
            ],
          },
        ],
        qs: [
          {
            n: 6,
            title: 'Le jeu Yahtzee',
            pts: 8,
            body: [
              '(g12345.py) Crée une fonction `yahtzee()` qui joue un tour de jeu. Pense à utiliser les fonctions de la première partie !',
              {
                list: [
                  'Les cinq dés sont lancés une première fois, et leur résultat est affiché.',
                  'Le joueur a trois essais pour relancer. Pour chaque essai, le programme demande combien de dés il veut garder ; s’il en garde cinq, le tour est terminé. Sinon, il demande les indices des dés à conserver (entre 0 et 4), puis relance les autres.',
                  'À la fin du tour, les valeurs finales des dés sont affichées, puis la figure obtenue (par ordre de priorité) et le score, sur la **dernière ligne**.',
                ],
              },
              'Exemple d’utilisation :',
              {
                console: `Vos dés : [6, 5, 2, 6, 6]
Vous avez 3 essais restants. Combien de dés voulez-vous garder ? 3
Entrez les indices des dés à conserver
Entrez l'indice d'un dé à relancer : 0
Entrez l'indice d'un dé à relancer : 3
Entrez l'indice d'un dé à relancer : 4
Vos dés : [6, 6, 6, 1, 3]
Vous avez 2 essais restants. Combien de dés voulez-vous garder ? 3
Entrez les indices des dés à conserver
Entrez l'indice d'un dé à relancer : 0
Entrez l'indice d'un dé à relancer : 1
Entrez l'indice d'un dé à relancer : 2
Vos dés : [6, 6, 6, 1, 6]
Vous avez 1 essais restants. Combien de dés voulez-vous garder ? 4
Entrez les indices des dés à conserver
Entrez l'indice d'un dé à relancer : 0
Entrez l'indice d'un dé à relancer : 1
Entrez l'indice d'un dé à relancer : 2
Entrez l'indice d'un dé à relancer : 4
Fini de relancer ! Vos dés : [6, 6, 6, 6, 1]
Carré de 6 ! Vous avez 25 points`,
              },
              'Correction automatique : le correcteur rejoue des tours avec des dés imposés (via `random.randint`) et vérifie la dernière ligne affichée.',
            ],
            test: `def scen(des, entrees):
    return jouer(yahtzee, entrees, des=des)[1]
def t():
    out = scen([6, 5, 2, 6, 6, 1, 3, 1, 6, 1], ["3", "0", "3", "4", "3", "0", "1", "2", "4", "0", "1", "2", "4"])
    ok("[6, 5, 2, 6, 6]" in out, "Les dés du premier lancer sont affichés")
    ok("[6, 6, 6, 1, 3]" in out, "Les dés sont réaffichés après chaque relance")
    ok("carre" in derniere(out) and "25" in derniere(out), "Scénario de l'énoncé : « Carré de 6 ! Vous avez 25 points »")
essai("Scénario de l'énoncé", t)
def t2():
    ok("50" in derniere(scen([4, 4, 4, 4, 4], ["5"])), "Yam's (on garde les cinq 4) : 50 points")
essai("Yam's", t2)
def t3():
    ok("40" in derniere(scen([2, 3, 4, 5, 6], ["5"])), "Grande suite [2, 3, 4, 5, 6] : 40 points")
essai("Grande suite", t3)
def t4():
    ok("30" in derniere(scen([1, 2, 3, 4, 6], ["5"])), "Petite suite [1, 2, 3, 4, 6] : 30 points (prioritaire sur Chance)")
essai("Petite suite", t4)
def t5():
    d = derniere(scen([3, 3, 3, 1, 6], ["5"]))
    ok("brelan" in d and "16" in d, "Brelan [3, 3, 3, 1, 6] : somme = 16 points")
essai("Brelan", t5)
def t6():
    d = derniere(scen([1, 3, 5, 6, 6], ["5"]))
    ok("chance" in d and "21" in d, "Chance [1, 3, 5, 6, 6] : somme = 21 points")
essai("Chance", t6)
def t7():
    out = scen([1, 2, 4, 6, 6, 2, 2, 3, 5, 6, 1, 1, 4, 4, 6, 5, 5, 5, 2, 1], ["0", "0", "0"])
    ok(True, "Après trois essais, le programme ne demande plus rien")
    ok("brelan" in derniere(out) and "18" in derniere(out), "Trois relances complètes puis Brelan de 5 : 18 points")
essai("Trois essais maximum", t7)`,
            sol: `def yahtzee():
    dés = lancer_dés(5)
    print("Vos dés :", dés)
    essais = 3
    while essais > 0:
        nb = int(input(f"Vous avez {essais} essais restants. Combien de dés voulez-vous garder ? "))
        if nb == 5:
            break
        print("Entrez les indices des dés à conserver")
        dés = relancer_dés(dés, demander_indices(nb))
        essais -= 1
        if essais > 0:
            print("Vos dés :", dés)
    print("Fini de relancer ! Vos dés :", dés)
    total = sum(dés)
    if n_identiques(dés, 5):
        print("Yam's ! Vous avez 50 points")
    elif suite(dés, 5):
        print("Grande suite ! Vous avez 40 points")
    elif suite(dés, 4):
        print("Petite suite ! Vous avez 30 points")
    elif n_identiques(dés, 4):
        print(f"Carré de {n_identiques(dés, 4)} ! Vous avez {total} points")
    elif n_identiques(dés, 3):
        print(f"Brelan de {n_identiques(dés, 3)} ! Vous avez {total} points")
    else:
        print(f"Chance ! Vous avez {total} points")`,
          },
        ],
      },
    ],
  },

  {
    id: 'pendu',
    icon: '🪢',
    title: 'Le jeu du pendu',
    tag: 'Examen blanc inédit',
    desc: 'Tirer un mot, masquer les lettres, saisie robuste d’une lettre, positions d’une lettre, puis une partie de pendu en console.',
    parts: [
      {
        title: 'Fonctions utiles',
        intro: [
          'Tu vas écrire quelques fonctions qui te seront utiles pour la deuxième partie de l’examen.',
        ],
        qs: [
          {
            n: 1,
            title: 'Choisir un mot',
            pts: 2,
            body: [
              '(g12345.py) Écris une fonction `choisir_mot(mots)` qui reçoit une liste de mots et renvoie l’un d’eux, tiré au hasard, **en minuscules**.',
              {
                code: `choisir_mot(["Python", "liste", "BOUCLE"])  # renvoie (par exemple) "boucle"`,
              },
            ],
            test: `def t():
    vus = set()
    for _ in range(200):
        vus.add(choisir_mot(["Python", "liste", "BOUCLE"]))
    ok(vus == {"python", "liste", "boucle"}, "Tous les mots peuvent sortir, en minuscules")
    ok(choisir_mot(["Seul"]) == "seul", "choisir_mot(['Seul']) renvoie 'seul'")
essai("choisir_mot", t)`,
            sol: `def choisir_mot(mots):
    return random.choice(mots).lower()`,
          },
          {
            n: 2,
            title: 'Masquer le mot',
            pts: 3,
            body: [
              '(g12345.py) Écris une fonction `masquer(mot, lettres)` qui reçoit un mot et la liste des lettres déjà trouvées. Elle renvoie une chaîne où chaque lettre non trouvée est remplacée par `_`, les caractères étant séparés par un espace.',
              {
                code: `masquer("python", ["p", "o"])       # Renvoie "p _ _ _ o _"
masquer("abc", [])                   # Renvoie "_ _ _"
masquer("abc", ["a", "b", "c"])      # Renvoie "a b c"`,
              },
            ],
            test: `def t():
    for m, l, att in [("python", ["p", "o"], "p _ _ _ o _"), ("abc", [], "_ _ _"), ("abc", ["a", "b", "c"], "a b c"), ("banane", ["n"], "_ _ n _ n _"), ("", [], "")]:
        r = masquer(m, l)
        ok(r == att, f"masquer({m!r}, {l}) doit renvoyer {att!r}, obtenu {r!r}")
essai("masquer", t)`,
            sol: `def masquer(mot, lettres):
    resultat = []
    for c in mot:
        if c in lettres:
            resultat.append(c)
        else:
            resultat.append("_")
    return " ".join(resultat)`,
          },
          {
            n: 3,
            title: 'Entrée robuste',
            pts: 3,
            body: [
              '(g12345.py) Écris une fonction `demander_lettre(déjà_proposées)` qui demande une lettre à l’utilisateur et la renvoie **en minuscule**. Cette fonction doit être *robuste* :',
              {
                list: [
                  'Si l’entrée n’est pas exactement une lettre, elle affiche « Entrez une seule lettre » et redemande.',
                  'Si la lettre (en minuscule) est déjà dans `déjà_proposées`, elle affiche « Lettre déjà proposée » et redemande.',
                ],
              },
              'Exemple d’utilisation (avec `déjà_proposées = ["e"]`) :',
              {
                console: `Proposez une lettre : ab
Entrez une seule lettre
Proposez une lettre : 3
Entrez une seule lettre
Proposez une lettre : E
Lettre déjà proposée
Proposez une lettre : X`,
              },
              'À la fin de ce scénario, la fonction renvoie `"x"`.',
            ],
            test: `def t():
    r, out = jouer(demander_lettre, ["ab", "3", "E", "X"], ["e"])
    ok(r == "x", f"Scénario de l'énoncé : on attend 'x', obtenu {r!r}")
    ok(norm(out).count("seule") >= 2, "« ab » et « 3 » affichent « Entrez une seule lettre »")
    ok("deja" in norm(out), "« E » (déjà proposée) affiche « Lettre déjà proposée »")
    r, _ = jouer(demander_lettre, ["k"], [])
    ok(r == "k", "Une lettre valide est renvoyée directement")
essai("demander_lettre", t)`,
            sol: `def demander_lettre(déjà_proposées):
    while True:
        lettre = input("Proposez une lettre : ").lower()
        if len(lettre) != 1 or not lettre.isalpha():
            print("Entrez une seule lettre")
        elif lettre in déjà_proposées:
            print("Lettre déjà proposée")
        else:
            return lettre`,
          },
          {
            n: 4,
            title: 'Positions d’une lettre',
            pts: 2,
            body: [
              '(g12345.py) Écris une fonction `positions(mot, lettre)` qui renvoie la liste des indices où `lettre` apparaît dans `mot`.',
              {
                code: `positions("banane", "a")  # Renvoie [1, 3]
positions("banane", "z")  # Renvoie []
positions("aaa", "a")     # Renvoie [0, 1, 2]`,
              },
            ],
            test: `def t():
    for m, l, att in [("banane", "a", [1, 3]), ("banane", "z", []), ("aaa", "a", [0, 1, 2]), ("python", "n", [5])]:
        r = positions(m, l)
        ok(r == att, f"positions({m!r}, {l!r}) doit renvoyer {att}, obtenu {r!r}")
essai("positions", t)`,
            sol: `def positions(mot, lettre):
    indices = []
    for i in range(len(mot)):
        if mot[i] == lettre:
            indices.append(i)
    return indices`,
          },
          {
            n: 5,
            title: 'Mot trouvé ?',
            pts: 2,
            body: [
              '(g12345.py) Écris une fonction `est_trouvé(mot, lettres)` qui renvoie *vrai* si toutes les lettres de `mot` sont dans la liste `lettres`, et *faux* sinon.',
              {
                code: `est_trouvé("pomme", ["p", "o", "m", "e"])  # Vrai
est_trouvé("pomme", ["p", "o", "m"])       # Faux`,
              },
            ],
            test: `def t():
    for m, l, att in [("pomme", ["p", "o", "m", "e"], True), ("pomme", ["p", "o", "m"], False), ("a", ["b", "a"], True), ("", [], True)]:
        r = est_trouvé(m, l)
        ok(r is att, f"est_trouvé({m!r}, {l}) doit renvoyer {att}, obtenu {r!r}")
essai("est_trouvé", t)`,
            sol: `def est_trouvé(mot, lettres):
    for c in mot:
        if c not in lettres:
            return False
    return True`,
          },
        ],
      },
      {
        title: 'Le jeu du pendu',
        intro: [
          'Au pendu, le joueur doit deviner un mot lettre par lettre. Le mot est affiché masqué ; à chaque tour, le joueur propose une lettre. Si elle est dans le mot, elle est révélée ; sinon, il perd un essai. Il gagne s’il trouve toutes les lettres avant d’avoir épuisé ses 6 essais.',
        ],
        qs: [
          {
            n: 6,
            title: 'Une partie de pendu',
            pts: 8,
            body: [
              '(g12345.py) Crée une fonction `pendu(mots)` qui joue une partie avec un mot choisi dans la liste `mots`. Pense à utiliser les fonctions de la première partie !',
              {
                list: [
                  'Le joueur commence avec 6 essais.',
                  'À chaque tour, le programme affiche le mot masqué et les essais restants, au format `Mot : p _ _ _ o _ (6 essais restants)`, puis demande une lettre.',
                  'Si la lettre est dans le mot, il affiche « Bien joué ! » ; sinon « Raté ! » et le joueur perd un essai.',
                  'La partie s’arrête quand le mot est trouvé ou quand il ne reste plus d’essai. La **dernière ligne** affiche « Gagné ! Le mot était … » ou « Perdu ! Le mot était … ».',
                ],
              },
              'Exemple d’utilisation (avec `pendu(["python"])`) :',
              {
                console: `Mot : _ _ _ _ _ _ (6 essais restants)
Proposez une lettre : e
Raté !
Mot : _ _ _ _ _ _ (5 essais restants)
Proposez une lettre : p
Bien joué !
Mot : p _ _ _ _ _ (5 essais restants)
Proposez une lettre : p
Lettre déjà proposée
Proposez une lettre : o
Bien joué !
...
Gagné ! Le mot était python`,
              },
            ],
            test: `def t():
    _, out = jouer(pendu, ["p", "y", "t", "h", "o", "n"], ["python"])
    ok("_ _ _ _ _ _" in out, "Le mot masqué est affiché au début : « _ _ _ _ _ _ »")
    ok("p _ _ _ _ _" in out, "Le mot masqué se met à jour après une bonne lettre")
    ok("gagn" in derniere(out) and "python" in derniere(out), "Victoire : « Gagné ! Le mot était python »")
essai("Partie gagnée sans erreur", t)
def t2():
    _, out = jouer(pendu, ["a", "b", "c", "d", "e", "f"], ["python"])
    ok("perdu" in derniere(out) and "python" in derniere(out), "Après 6 erreurs : « Perdu ! Le mot était python »")
    ok("5 essais restants" in out and "1 essais restants" in out, "Le nombre d'essais restants diminue à chaque erreur")
essai("Partie perdue", t2)
def t3():
    _, out = jouer(pendu, ["x", "p", "p", "y", "z", "t", "h", "o", "n"], ["python"])
    ok("gagn" in derniere(out), "Victoire avec 2 erreurs")
    ok("4 essais restants" in out, "Après 2 erreurs, il reste 4 essais")
    ok("deja" in norm(out), "Une lettre déjà proposée est refusée (via demander_lettre)")
    ok(norm(out).count("rate !") == 2, "« Raté ! » est affiché à chaque mauvaise lettre")
essai("Partie avec erreurs", t3)
def t4():
    _, out = jouer(pendu, ["P", "y", "t", "h", "o", "n"], ["PYTHON"])
    ok("gagn" in derniere(out), "Mot en majuscules dans la liste, lettre saisie en majuscule : tout est ramené en minuscules")
essai("Majuscules", t4)`,
            sol: `def pendu(mots):
    mot = choisir_mot(mots)
    proposées = []
    essais = 6
    while essais > 0 and not est_trouvé(mot, proposées):
        print(f"Mot : {masquer(mot, proposées)} ({essais} essais restants)")
        lettre = demander_lettre(proposées)
        proposées.append(lettre)
        if positions(mot, lettre):
            print("Bien joué !")
        else:
            print("Raté !")
            essais -= 1
    if est_trouvé(mot, proposées):
        print(f"Gagné ! Le mot était {mot}")
    else:
        print(f"Perdu ! Le mot était {mot}")`,
          },
        ],
      },
    ],
  },

  {
    id: '21',
    icon: '🃏',
    title: 'Le jeu du 21',
    tag: 'Examen blanc inédit',
    desc: 'Créer un paquet de tuples, tirer des cartes (effet de bord), compter une main, saisie robuste, puis une manche contre la banque.',
    parts: [
      {
        title: 'Fonctions utiles',
        intro: [
          'Une carte est représentée par un tuple `(valeur, couleur)` : la valeur va de 1 (As) à 13 (Roi), la couleur est `"pique"`, `"cœur"`, `"carreau"` ou `"trèfle"`.',
        ],
        qs: [
          {
            n: 1,
            title: 'Créer le paquet',
            pts: 2,
            body: [
              '(g12345.py) Écris une fonction `créer_paquet()` qui renvoie la liste des 52 cartes : une carte par valeur (1 à 13) et par couleur.',
              {
                code: `p = créer_paquet()
len(p)              # 52
(1, "pique") in p   # True`,
              },
            ],
            test: `def t():
    p = créer_paquet()
    ok(isinstance(p, list) and len(p) == 52, "Le paquet est une liste de 52 cartes")
    ok(len(set(p)) == 52, "Les 52 cartes sont toutes différentes")
    ok((1, "pique") in p and (13, "trèfle") in p and (12, "cœur") in p and (7, "carreau") in p, "Les cartes sont des tuples (valeur, couleur), par exemple (1, 'pique')")
essai("créer_paquet", t)`,
            sol: `COULEURS = ["pique", "cœur", "carreau", "trèfle"]

def créer_paquet():
    paquet = []
    for couleur in COULEURS:
        for valeur in range(1, 14):
            paquet.append((valeur, couleur))
    return paquet`,
          },
          {
            n: 2,
            title: 'Tirer des cartes',
            pts: 2,
            body: [
              '(g12345.py) Écris une fonction `tirer(paquet, n)` qui retire les `n` dernières cartes du paquet avec `pop()` et les renvoie dans une liste, dans l’ordre où elles ont été retirées. Le paquet reçu est **modifié** (effet de bord).',
              {
                code: `p = [(1, "pique"), (2, "pique"), (3, "pique")]
tirer(p, 2)  # Renvoie [(3, "pique"), (2, "pique")]
p            # vaut maintenant [(1, "pique")]`,
              },
            ],
            test: `def t():
    p = [(1, "pique"), (2, "pique"), (3, "pique")]
    r = tirer(p, 2)
    ok(r == [(3, "pique"), (2, "pique")], f"tirer renvoie les cartes retirées avec pop, dans l'ordre : obtenu {r!r}")
    ok(p == [(1, "pique")], "Le paquet reçu est modifié : les cartes tirées n'y sont plus")
    ok(tirer(p, 0) == [] and p == [(1, "pique")], "tirer(paquet, 0) renvoie [] sans rien retirer")
essai("tirer", t)`,
            sol: `def tirer(paquet, n):
    cartes = []
    for _ in range(n):
        cartes.append(paquet.pop())
    return cartes`,
          },
          {
            n: 3,
            title: 'Valeur d’une main',
            pts: 3,
            body: [
              '(g12345.py) Écris une fonction `valeur_main(main)` qui renvoie la valeur d’une liste de cartes. Les cartes de 2 à 10 valent leur valeur, Valet, Dame et Roi (11, 12, 13) valent 10. Un As vaut 11, sauf si cela fait dépasser 21 : il vaut alors 1.',
              {
                code: `valeur_main([(1, "cœur"), (13, "pique")])               # Renvoie 21
valeur_main([(1, "cœur"), (1, "pique")])                # Renvoie 12
valeur_main([(10, "cœur"), (9, "pique"), (1, "trèfle")]) # Renvoie 20`,
              },
            ],
            test: `def t():
    cas = [([(1, "cœur"), (13, "pique")], 21), ([(1, "cœur"), (1, "pique")], 12), ([(10, "cœur"), (9, "pique"), (1, "trèfle")], 20),
           ([(1, "cœur"), (1, "pique"), (9, "trèfle")], 21), ([(12, "cœur"), (13, "pique"), (5, "trèfle")], 25), ([(7, "cœur"), (8, "pique")], 15), ([], 0)]
    for m, att in cas:
        r = valeur_main(m)
        ok(r == att, f"valeur_main({m}) doit renvoyer {att}, obtenu {r!r}")
essai("valeur_main", t)`,
            sol: `def valeur_main(main):
    total = 0
    nb_as = 0
    for valeur, couleur in main:
        if valeur == 1:
            nb_as += 1
            total += 1
        elif valeur >= 11:
            total += 10
        else:
            total += valeur
    if nb_as > 0 and total + 10 <= 21:
        total += 10
    return total`,
          },
          {
            n: 4,
            title: 'Nom d’une carte',
            pts: 2,
            body: [
              '(g12345.py) Écris une fonction `texte_carte(carte)` qui renvoie le nom d’une carte : « As », « Valet », « Dame », « Roi » ou le nombre, suivi de « de » et de la couleur.',
              {
                code: `texte_carte((1, "cœur"))    # Renvoie "As de cœur"
texte_carte((11, "pique"))  # Renvoie "Valet de pique"
texte_carte((7, "trèfle"))  # Renvoie "7 de trèfle"`,
              },
            ],
            test: `def t():
    for c, att in [((1, "cœur"), "As de cœur"), ((11, "pique"), "Valet de pique"), ((12, "carreau"), "Dame de carreau"), ((13, "trèfle"), "Roi de trèfle"), ((7, "trèfle"), "7 de trèfle"), ((10, "cœur"), "10 de cœur")]:
        r = texte_carte(c)
        ok(r == att, f"texte_carte({c}) doit renvoyer {att!r}, obtenu {r!r}")
essai("texte_carte", t)`,
            sol: `def texte_carte(carte):
    valeur, couleur = carte
    noms = {1: "As", 11: "Valet", 12: "Dame", 13: "Roi"}
    return f"{noms.get(valeur, valeur)} de {couleur}"`,
          },
          {
            n: 5,
            title: 'Entrée robuste',
            pts: 3,
            body: [
              '(g12345.py) Écris une fonction `demander_choix()` qui demande « Carte ou rester ? (c/r) : » et renvoie `"c"` ou `"r"`. Les espaces autour et les majuscules sont ignorés. Toute autre réponse affiche « Réponse invalide » et une nouvelle réponse est demandée.',
              {
                console: `Carte ou rester ? (c/r) :  x
Réponse invalide
Carte ou rester ? (c/r) : oui
Réponse invalide
Carte ou rester ? (c/r) :  C `,
              },
              'À la fin de ce scénario, la fonction renvoie `"c"`.',
            ],
            test: `def t():
    r, out = jouer(demander_choix, [" x", "oui", " C "])
    ok(r == "c", f"Scénario de l'énoncé : on attend 'c', obtenu {r!r}")
    ok(norm(out).count("invalide") == 2, "Chaque réponse incorrecte affiche « Réponse invalide »")
    r, _ = jouer(demander_choix, ["r"])
    ok(r == "r", "« r » est accepté directement")
essai("demander_choix", t)`,
            sol: `def demander_choix():
    choix = input("Carte ou rester ? (c/r) : ").strip().lower()
    while choix not in ("c", "r"):
        print("Réponse invalide")
        choix = input("Carte ou rester ? (c/r) : ").strip().lower()
    return choix`,
          },
        ],
      },
      {
        title: 'Le jeu du 21',
        intro: [
          'Au 21, le joueur affronte la banque. Chacun reçoit deux cartes ; le joueur peut ensuite demander des cartes une par une pour s’approcher de 21 sans le dépasser. Puis la banque tire des cartes tant que sa main vaut moins de 17. Le plus proche de 21 sans le dépasser gagne.',
        ],
        qs: [
          {
            n: 6,
            title: 'Une manche de 21',
            pts: 8,
            body: [
              '(g12345.py) Crée une fonction `partie_21(paquet)` qui joue une manche avec le paquet reçu (déjà mélangé). Pense à utiliser les fonctions de la première partie !',
              {
                list: [
                  'Le joueur reçoit d’abord deux cartes (`tirer(paquet, 2)`), puis la banque deux cartes.',
                  'Le programme affiche la main du joueur avec sa valeur, et la **première** carte de la banque.',
                  'Tant que la main du joueur vaut moins de 21 et qu’il choisit « c », il reçoit une carte et sa main est réaffichée.',
                  'Si le joueur dépasse 21, il a sauté : la banque gagne. Sinon, la banque tire tant qu’elle a moins de 17, puis sa main est affichée.',
                  'Le programme affiche le résultat. La fonction **renvoie** 1 si le joueur gagne, 0 en cas d’égalité et -1 s’il perd.',
                ],
              },
              'Exemple d’utilisation :',
              {
                console: `Vous : 10 de pique, 6 de cœur (16)
Banque : Roi de trèfle
Carte ou rester ? (c/r) : c
Vous : 10 de pique, 6 de cœur, 3 de carreau (19)
Carte ou rester ? (c/r) : r
Banque : Roi de trèfle, 7 de cœur (17)
Vous gagnez !`,
              },
            ],
            test: `def p(*cartes):
    return list(reversed(cartes))
def t():
    r, out = jouer(partie_21, ["r"], p((10, "pique"), (9, "cœur"), (13, "trèfle"), (7, "carreau")))
    ok(r == 1, "19 contre 17 : le joueur gagne, la fonction renvoie 1")
    ok("10 de pique" in out and "9 de cœur" in out, "La main du joueur est affichée avec texte_carte")
    ok("Roi de trèfle" in out, "La première carte de la banque est affichée")
essai("Le joueur reste et gagne", t)
def t2():
    r, out = jouer(partie_21, ["c"], p((10, "pique"), (6, "cœur"), (10, "trèfle"), (8, "carreau"), (9, "pique")))
    ok(r == -1, "16 + 9 = 25 : le joueur saute, la fonction renvoie -1")
essai("Le joueur saute", t2)
def t3():
    r, out = jouer(partie_21, ["r"], p((10, "pique"), (8, "cœur"), (2, "trèfle"), (3, "carreau"), (4, "pique"), (5, "cœur"), (6, "trèfle")))
    ok(r == -1, "La banque tire jusqu'à 17 ou plus (2 + 3 + 4 + 5 + 6 = 20) et gagne contre 18")
    ok("6 de trèfle" in out, "Les cartes tirées par la banque sont affichées")
essai("La banque tire", t3)
def t4():
    r, _ = jouer(partie_21, ["r"], p((10, "pique"), (7, "cœur"), (10, "trèfle"), (6, "carreau"), (10, "cœur")))
    ok(r == 1, "La banque saute (26) : le joueur gagne")
essai("La banque saute", t4)
def t5():
    r, _ = jouer(partie_21, ["r"], p((10, "pique"), (8, "cœur"), (9, "trèfle"), (9, "carreau")))
    ok(r == 0, "18 contre 18 : égalité, la fonction renvoie 0")
essai("Égalité", t5)
def t6():
    r, out = jouer(partie_21, [], p((1, "pique"), (13, "cœur"), (10, "trèfle"), (7, "carreau")))
    ok(r == 1 and "As de pique" in out, "Avec 21 d'entrée (As + Roi), le joueur ne doit plus rien demander et gagne")
essai("21 d'entrée", t6)`,
            sol: `def afficher(nom, main):
    textes = []
    for carte in main:
        textes.append(texte_carte(carte))
    print(f"{nom} : {', '.join(textes)} ({valeur_main(main)})")

def partie_21(paquet):
    joueur = tirer(paquet, 2)
    banque = tirer(paquet, 2)
    afficher("Vous", joueur)
    print("Banque :", texte_carte(banque[0]))
    while valeur_main(joueur) < 21 and demander_choix() == "c":
        joueur += tirer(paquet, 1)
        afficher("Vous", joueur)
    if valeur_main(joueur) > 21:
        print("Vous avez sauté ! La banque gagne.")
        return -1
    while valeur_main(banque) < 17:
        banque += tirer(paquet, 1)
    afficher("Banque", banque)
    j, b = valeur_main(joueur), valeur_main(banque)
    if b > 21:
        print("La banque a sauté ! Vous gagnez.")
        return 1
    if j > b:
        print("Vous gagnez !")
        return 1
    if j == b:
        print("Égalité !")
        return 0
    print("La banque gagne.")
    return -1`,
          },
        ],
      },
    ],
  },
];

// Outils de correction, exécutés avant les tests d'une question.
const EXAM_PRELUDE = `import builtins as _b
def _pas_de_saisie(p=""):
    raise RuntimeError("input() est appelé au chargement de g12345.py : appelle tes fonctions depuis main.py, pas au niveau principal")
_b.input = _pas_de_saisie
`;
const EXAM_HARNESS = `
import builtins as _b, random as _r, io as _io, contextlib as _cl, json as _j, unicodedata as _u
_res = []
def ok(c, msg):
    _res.append([bool(c), msg])
def essai(nom, f):
    try:
        f()
    except _Fin as e:
        ok(False, f"{nom} : {e}")
    except Exception as e:
        ok(False, f"{nom} : {type(e).__name__} : {e}")
class _Fin(Exception):
    pass
def norm(s):
    return "".join(c for c in _u.normalize("NFD", s.lower()) if _u.category(c) != "Mn")
def derniere(out):
    lignes = [l for l in out.splitlines() if l.strip()]
    return norm(lignes[-1]) if lignes else ""
def jouer(f, entrees, *args, des=None):
    it = iter(entrees)
    def fausse_saisie(p=""):
        try:
            v = next(it)
        except StopIteration:
            raise _Fin("le programme demande plus de saisies que prévu (boucle qui ne s'arrête pas ?)")
        print(str(p) + v)
        return v
    _b.input = fausse_saisie
    g = globals()
    vrai = _r.randint
    if des is not None:
        itd = iter(des)
        def faux_randint(a, b):
            try:
                return next(itd)
            except StopIteration:
                return vrai(a, b)
        _r.randint = faux_randint
        if g.get("randint") is vrai:
            g["randint"] = faux_randint
    buf = _io.StringIO()
    try:
        with _cl.redirect_stdout(buf):
            r = f(*args)
    finally:
        _r.randint = vrai
        if g.get("randint") is not vrai and des is not None and "randint" in g:
            g["randint"] = vrai
        _b.input = _pas_de_saisie
    return r, buf.getvalue()
`;
