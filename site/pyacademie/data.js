// Contenu pédagogique de PyAcadémie, aligné sur le cours DEV1 (HE2B – ESI) et sa fiche de révision.
// Les identifiants (index des tableaux CARDS / QUIZ) servent au suivi : ajoute à la fin, ne réordonne pas.
// Champs d'une section : h (titre), p (texte), code, out (sortie attendue), predict, input (saisies simulées pour la vérification), noRun.

const MODULES = [
  {
    id: 'intro',
    icon: '🧭',
    title: 'Algorithmes, programmes & erreurs',
    ch: 'Ch. 0',
    td: 'TD 1 · TD 14',
    level: 'Base',
    desc: 'Algorithme vs programme, mode interactif vs script, les 4 types d’erreurs.',
    intro: 'Selon toi, quelle est la différence entre un algorithme et un programme ?',
    sections: [
      {
        h: 'Algorithme et programme',
        p: 'Un **algorithme** est une suite d’étapes précises et non ambiguës qui transforme des **entrées** en **sorties**. Un **programme** est cet algorithme traduit dans un langage comme Python. On y distingue la partie **interface** (`input`, `print`) et la partie **logique** (les calculs).',
        code: `# entrées (interface)
largeur = 4
hauteur = 3
# logique
aire = largeur * hauteur
# sortie (interface)
print("Aire :", aire)`,
        out: `Aire : 12`,
      },
      {
        h: 'Mode interactif ou mode script',
        p: 'En **mode interactif** (invite `>>>`), Python évalue chaque ligne et affiche sa valeur. En **mode script** (`python fichier.py`), une expression seule est calculée mais **rien ne s’affiche** sans `print`.',
        code: `2 + 3          # dans un script : calculé, mais rien ne s'affiche
print(2 + 3)   # affiché`,
        out: `5`,
        predict: true,
      },
      {
        h: 'Les 4 types d’erreurs',
        p: '**Syntaxe** : la grammaire du langage n’est pas respectée (`if` sans `:`, mauvaise indentation, `defun` au lieu de `def`) ; le script ne démarre même pas. **Exécution** : le programme plante en cours de route, c’est une **exception** (`1 / 0`, `int("abc")`, indice hors bornes). **Sémantique** : le programme tourne, mais le résultat est faux. **Style** : ça fonctionne, mais c’est illisible ou hors conventions (noms vides de sens, tabulations, `isPrime` au lieu de `est_premier`).',
      },
      {
        h: 'Une erreur sémantique ne prévient pas',
        p: 'Aucun message d’erreur ici : seul un test (comparer avec le résultat attendu) révèle le problème.',
        code: `def est_pair(x):
    return x % 2 != 0     # erreur sémantique : teste « impair » !

print(est_pair(4))`,
        out: `False`,
        predict: true,
      },
      {
        h: 'Une erreur d’exécution',
        p: 'Exécute ce code et lis le message : le **type** d’erreur est à la fin.',
        code: `print(4 / 0)`,
        out: `ZeroDivisionError: division by zero`,
      },
    ],
    pieges: [
      'Une variable non définie (`print(zz)`) est une erreur d’**exécution** (`NameError`), pas de syntaxe. Le syllabus se trompe sur ce point (§2.2, §3.4.1).',
      '`Bonjour * 5` sans guillemets → `NameError` : Python cherche une variable nommée `Bonjour`.',
      'Une erreur de syntaxe empêche **tout** le script de démarrer, même les lignes correctes situées avant.',
      'Une erreur sémantique ne produit aucun message : il faut tester avec des valeurs dont on connaît le résultat.',
    ],
    exam: 'TD 14 ex. 1 : le code `isPrime` contient 5 erreurs de syntaxe, 1 de style, 1 d’exécution et 3 sémantiques. C’est l’exercice type pour s’entraîner à les classer. TD 1 ex. 1 : repérer quelles expressions plantent et pourquoi.',
    recall: {
      q: 'Classe ces erreurs : `if x > 3` sans `:` ; `int("abc")` ; `return x % 2 != 0` pour tester « pair » ; une fonction nommée `f2` qui calcule une moyenne.',
      a: 'Syntaxe ; exécution (`ValueError`) ; sémantique ; style.',
    },
  },

  {
    id: 'bases',
    icon: '🧱',
    title: 'Variables, types & affectation',
    ch: 'Ch. 2',
    td: 'TD 1 · TD 2',
    level: 'Base',
    desc: 'Types de base, affectation, échange, conversions, input et print.',
    intro: 'Après `a = 2`, `b = a` puis `a = 3`, que vaut `b` selon toi ? Pourquoi ?',
    sections: [
      {
        h: 'Une variable = une étiquette sur une valeur',
        p: '`age = 17` crée la valeur `17` et lui colle l’étiquette `age`. En Python, ce sont les **valeurs** qui ont un type, pas les variables : `type(x)` donne le type de la valeur que `x` désigne.',
        code: `age = 17
nom = "Léa"
taille = 1.68
majeur = age >= 18
print(nom, age, taille, majeur)
print(type(age), type(nom), type(taille), type(majeur))`,
        out: `Léa 17 1.68 False
<class 'int'> <class 'str'> <class 'float'> <class 'bool'>`,
      },
      {
        h: 'L’affectation a lieu une seule fois',
        code: `a = 2
b = a      # b vaut 2
a = 3      # a change, b reste 2
print(a, b)`,
        out: `3 2`,
        predict: true,
      },
      {
        h: 'Échanger deux variables',
        code: `x, y = 1, 2
tmp = x      # méthode classique avec une variable temporaire
x = y
y = tmp
print(x, y)
x, y = y, x  # méthode Python
print(x, y)`,
        out: `2 1
1 2`,
      },
      {
        h: 'Convertir un type',
        p: '`int()`, `float()`, `str()` convertissent une valeur. Prédis chaque ligne avant de regarder.',
        code: `texte = "42"
nombre = int(texte)
print(nombre + 8)
print(str(18) + " ans")
print(float("2.5") * 2)
print(int(3.99))`,
        out: `50
18 ans
5.0
3`,
        predict: true,
      },
      {
        h: 'input() renvoie toujours un str',
        p: 'Le schéma `x = int(input(...))` revient dans chaque examen. Exécute ce code : une fenêtre te demandera ta saisie.',
        code: `age = input("Ton âge ? ")
print(age + "1")          # colle deux textes
age = int(age)
print(age + 1)            # calcule`,
        input: ['17'],
        out: `Ton âge ? 17
171
18`,
      },
    ],
    pieges: [
      '`input()` renvoie toujours un `str` : convertis avec `int()` ou `float()` avant de calculer ; `str(18)` pour l’inverse.',
      'Nom valide : une lettre ou `_` au début, puis lettres, chiffres ou `_`, et pas de mot-clé (`for`, `if`…). `5 = longueur` → `SyntaxError`.',
      'Python distingue majuscules et minuscules : `pi` et `Pi` sont deux variables différentes.',
      'Le séparateur décimal est le **point** : `3.14`. `3,14` crée un tuple !',
    ],
    exam: 'TD 2 : premier script `x = int(input(...))`. TD 2 ex. 2-3 : deviner la valeur d’expressions et d’affectations (`5 = longueur` → `SyntaxError`).',
    recall: {
      q: 'Que vaut `b` après `a = 2`, `b = a`, `a = 3` ? Quel est le type renvoyé par `input()` ?',
      a: '`b` vaut `2` : l’affectation `b = a` a eu lieu une seule fois. `input()` renvoie toujours un `str`.',
    },
  },

  {
    id: 'operateurs',
    icon: '➗',
    title: 'Opérateurs, priorité & expressions',
    ch: 'Ch. 2',
    td: 'TD 1 · TD 2',
    level: 'Base',
    desc: 'Types des résultats, priorité, évaluation paresseuse, comparaison de float.',
    intro: 'Quel est le type de `6 / 2` ? Et celui de `7 // 2` ?',
    sections: [
      {
        h: 'Le type du résultat',
        p: '`/` donne **toujours** un `float`. `//` (quotient) et `%` (reste) entre deux `int` donnent un `int`. `int` + `float` → `float` : c’est le seul mélange de types autorisé avec `+`.',
        code: `print(7 / 2, type(7 / 2))
print(6 / 2)        # / donne TOUJOURS un float
print(7 // 2, 7 % 2, 2 ** 3)
print(2 + 3.0)      # int + float → float
print("Ha" * 3)     # répétition
print("Apple" < "Linux")`,
        out: `3.5 <class 'float'>
3.0
3 1 8
5.0
HaHaHa
True`,
        predict: true,
      },
      {
        h: 'Secondes → minutes avec // et %',
        code: `total = 217
minutes = total // 60
secondes = total % 60
print(minutes, "min", secondes, "s")`,
        out: `3 min 37 s`,
      },
      {
        h: 'Priorité des opérateurs',
        p: 'De la plus forte à la plus faible : `**` → `* / // %` → `+ -` → comparaisons → `not` → `and` → `or`. À priorité égale : de gauche à droite.',
        code: `print(2 + 3 * 2 ** 2)
print(not 1 == 2 and 3 > 2)
print(True or False and False)
print(10 - 4 - 3)`,
        out: `14
True
True
3`,
        predict: true,
      },
      {
        h: 'Évaluation paresseuse',
        p: 'Dans `True or f()`, le résultat est déjà connu : `f` n’est **jamais appelée**. Idem pour `False and f()`.',
        code: `def bavard():
    print("appelée !")
    return True

print(True or bavard())
print(False and bavard())
print(False or bavard())`,
        out: `True
False
appelée !
True`,
        predict: true,
      },
      {
        h: 'Comparer des float',
        p: 'Les `float` sont arrondis en mémoire : on ne les compare jamais avec `==`, mais avec une tolérance.',
        code: `print(2.5 - 2.4 == 1 - 0.9)
print(abs((2.5 - 2.4) - (1 - 0.9)) < 1e-10)`,
        out: `False
True`,
      },
      {
        h: 'Les affectations raccourcies',
        code: `score = 10
score += 5    # score = score + 5
score *= 2
print(score)`,
        out: `30`,
      },
    ],
    pieges: [
      '`=` affecte une valeur, `==` compare. `if x = 5:` provoque une `SyntaxError`.',
      '`"a" + 2` → `TypeError` : pas de `+` entre `str` et `int`.',
      '`x++` n’existe pas en Python (`x += 1`) et `^` n’est pas la puissance (`**`).',
      'Coquille du syllabus (§2.3.3) : `"Apple" < "Linux"` renvoie bien `True` (`ord("A")` = 65 < `ord("L")` = 76).',
    ],
    exam: 'TD 1 ex. 5 et TD 3 ex. 6 : secondes → minutes avec `//` et `%` (217 s → 3 min 37 s). TD 1 ex. 6 : trouver les diviseurs avec `%`.',
    recall: {
      q: 'Donne la valeur ET le type de `7 / 7`, `7 // 2`, `7 % 2` et `2 + 3.0`.',
      a: '`1.0` (float), `3` (int), `1` (int), `5.0` (float).',
    },
  },

  {
    id: 'fonctions',
    icon: '🧩',
    title: 'Fonctions : print, return & None',
    ch: 'Ch. 3',
    td: 'TD 5 · TD 6',
    level: 'Piégeux',
    desc: 'def, return vs print, None, code mort, paramètres par défaut, pas de surcharge.',
    intro:
      'Quelle différence fais-tu entre une fonction qui **affiche** un résultat et une fonction qui le **renvoie** ?',
    sections: [
      {
        h: 'Définir et appeler une fonction',
        p: '`def` définit une fonction ; `return` **donne** une valeur à l’appelant et **arrête** la fonction.',
        code: `def aire_rectangle(longueur, largeur):
    return longueur * largeur

a = aire_rectangle(4, 3)
print(a)
print(aire_rectangle(2, 5) + 1)`,
        out: `12
11`,
      },
      {
        h: 'Le piège d’examen : print n’est pas return',
        p: '`print` **affiche** à l’écran et la fonction continue ; sans `return`, l’appel vaut `None`. `return` **donne** une valeur à l’appelant. Ici, `print(y + 1)` provoquerait une `TypeError` (`None + int`).',
        code: `def f(x):
    print(x * 2)

y = f(3)      # affiche 6, mais y vaut None !
print(y)`,
        out: `6
None`,
        predict: true,
      },
      {
        h: 'Le code mort',
        p: 'Tout ce qui suit un `return` dans le même bloc ne s’exécute jamais.',
        code: `def signe(x):
    if x >= 0:
        return "positif"
        print("jamais affiché")   # code mort
    return "négatif"

print(signe(5), signe(-2))`,
        out: `positif négatif`,
      },
      {
        h: 'Renvoyer un booléen directement',
        code: `def est_pair(x):
    return x % 2 == 0     # pas besoin de if / else

print(est_pair(4), est_pair(7))`,
        out: `True False`,
      },
      {
        h: 'Paramètres par défaut et ordre des arguments',
        p: 'Les paramètres par défaut se placent **en dernier** (`def f(x=0, y):` → `SyntaxError`). Les arguments sont évalués de gauche à droite avant l’appel, et leur **ordre compte**.',
        code: `def ratio(a, b=1):
    return a / b

print(ratio(3, 2), ratio(2, 3), ratio(5))`,
        out: `1.5 0.6666666666666666 5.0`,
      },
      {
        h: 'Pas de surcharge',
        p: 'Deux `def` du même nom ne sont **pas** une erreur de syntaxe : la seconde **remplace** la première. Ici `f(3)` lèverait une `TypeError` (le syllabus se trompe sur ce point, §3.2.3).',
        code: `def f(x):
    return x * 2

def f():           # remplace la première définition
    return "seconde"

print(f())`,
        out: `seconde`,
      },
      {
        h: 'Retour multiple et fonctions qui s’appellent',
        p: '`return a, b` renvoie un **tuple**. Une fonction peut en appeler une autre : c’est la **pile d’exécution** (TD 6, calendrier).',
        code: `def min_max(liste):
    return min(liste), max(liste)

def nom_du_mois(n):
    mois = ["janvier", "février", "mars"]
    return mois[n - 1]

def afficher_titre(n, annee):
    print(f"--- {nom_du_mois(n)} {annee} ---")

petit, grand = min_max([4, 8, 1])
print(petit, grand)
afficher_titre(2, 2025)`,
        out: `1 8
--- février 2025 ---`,
      },
    ],
    pieges: [
      'Avec `y = f(3)` où `f` fait seulement un `print`, `y` vaut `None`.',
      'Oublier les parenthèses : `f` est la fonction, `f()` l’appelle.',
      'Le code placé après `return` dans le même bloc est du **code mort**.',
      'À l’examen, distingue les fonctions qui **affichent** (`diagramme`, `afficher_echiquier`) de celles qui **renvoient** (`coord_tuple`, `calculer_score`).',
    ],
    exam: 'TD 5 ex. 2 : `perimetre_cercle("bonjour !")` → typage dynamique, `TypeError`. TD 5 ex. 6-7 : fonctions qui renvoient un booléen. TD 5 ex. 9 : code mort. TD 6 : `afficher_titre` appelle `nom_du_mois`. À l’examen, chaque question est une fonction.',
    recall: {
      q: 'Si `f` contient seulement `print(x * 2)`, qu’affiche `print(f(3))` ? Et pourquoi `f(3) + 1` plante-t-il ?',
      a: 'Il affiche `6` (pendant l’appel) puis `None` (la valeur de l’appel). `f(3) + 1` vaut `None + 1` → `TypeError`.',
    },
  },

  {
    id: 'muable',
    icon: '🏷️',
    title: 'Muable, immuable, effets de bord & portée',
    ch: 'Ch. 3',
    td: 'TD 5 · TD 11',
    level: 'Piégeux',
    desc: 'Étiquettes et objets, ce qui modifie vs ce qui réaffecte, portée locale.',
    intro:
      'Une fonction reçoit une liste et fait `l = [1, 2, 99]`. La liste de l’appelant change-t-elle, selon toi ?',
    sections: [
      {
        h: 'Immuable ou muable',
        p: '**Immuables** : `int`, `float`, `bool`, `str`, `tuple`. **Muables** : `list`, `dict`, `set`. Une variable est une **étiquette** collée sur un objet ; `id(x)` donne l’identité de cet objet.',
        code: `l = [1, 2]
l[0] = 42          # OK : une liste est muable
print(l)
s = "chat"
# s[0] = "p"   → TypeError (str immuable)
t = (1, 2)
# t[0] = 42    → TypeError (tuple immuable)`,
        out: `[42, 2]`,
      },
      {
        h: 'Modifier l’objet ou déplacer l’étiquette',
        p: '`nom = ...` **déplace l’étiquette** vers un nouvel objet. `.append()`, `l[i] = ...`, `d[k] = ...` **modifient l’objet existant** : toutes les étiquettes collées dessus voient le changement.',
        code: `def remplace(l):
    l = [1, 2, 99]      # nouvel objet, local à la fonction

def ajoute(l):
    l.append(99)        # modifie l'objet reçu

ma_liste = [1, 2]
remplace(ma_liste)
print(ma_liste)
ajoute(ma_liste)
print(ma_liste)`,
        out: `[1, 2]
[1, 2, 99]`,
        predict: true,
      },
      {
        h: 'Les effets de bord',
        p: 'Un **effet de bord** est un effet visible hors de la fonction : afficher, écrire un fichier, modifier un paramètre muable. **Renvoyer une valeur n’en est pas un.** Il peut être voulu, comme `maj_dico(dictionnaire, mot)` à l’examen 2024.',
        code: `def maj_dico(d, mot):
    d[mot] = d.get(mot, 0) + 1   # effet de bord voulu

compte = {}
maj_dico(compte, "chat")
maj_dico(compte, "chat")
print(compte)`,
        out: `{'chat': 2}`,
      },
      {
        h: 'Le piège mots = mots.append(...)',
        code: `mots = ["a"]
mots = mots.append("b")
print(mots)`,
        out: `None`,
        predict: true,
      },
      {
        h: 'La portée des variables',
        p: 'Une variable créée dans une fonction est **locale** (`NameError` en dehors). Un `if` ne crée pas de portée : seules les fonctions en créent. `global x` existe, mais c’est une mauvaise pratique.',
        code: `x = 2            # globale
def f():
    x = 3        # NOUVELLE variable locale, détruite à la fin de f
f()
print(x)`,
        out: `2`,
        predict: true,
      },
      {
        h: 'UnboundLocalError',
        p: 'Lire une variable dans une fonction **avant** de l’y affecter provoque une `UnboundLocalError`.',
        code: `compteur = 0
def incremente():
    compteur += 1     # lue avant d'être affectée localement
incremente()`,
        out: `UnboundLocalError: cannot access local variable 'compteur' where it is not associated with a value`,
      },
    ],
    pieges: [
      'Croire que `l = [...]` dans une fonction modifie la liste d’origine : non, `=` crée un nouvel objet.',
      '`mots = mots.append(x)` remplace ta liste par `None`.',
      '`for e in l: e = e + 1` ne modifie PAS la liste ; il faut `for i in range(len(l)): l[i] += 1`.',
      '`s[0] = "t"` sur une `str` ou `t[0] = 42` sur un tuple → `TypeError`.',
    ],
    exam: 'TD 11 ex. 2 : `mots = mots.append(...)` → `None`. Examen 2024 : `maj_dico(dictionnaire, mot)` modifie le dictionnaire reçu, effet de bord voulu.',
    recall: {
      q: 'Dans une fonction qui reçoit `l`, quelle différence entre `l.append(5)` et `l = l + [5]` pour la liste de l’appelant ?',
      a: '`l.append(5)` modifie l’objet partagé : l’appelant voit le 5. `l = l + [5]` crée une nouvelle liste locale : l’appelant ne voit rien.',
    },
  },

  {
    id: 'modules',
    icon: '📦',
    title: 'Modules & bonnes pratiques',
    ch: 'Ch. 4',
    td: 'TD 3 · TD 5 · TD 6',
    level: 'Base',
    desc: 'import, from … import, as, random, module + main.py, docstrings, PEP 8.',
    intro:
      'Pourquoi découper un programme en plusieurs fichiers plutôt que tout écrire dans un seul ?',
    sections: [
      {
        h: 'Les formes d’import',
        p: '`import math` impose la notation `math.sqrt(4)`. `from math import sqrt` permet `sqrt(4)` directement, mais en cas de conflit **le dernier importé gagne** : `as` permet de renommer.',
        code: `import math
from math import sqrt
from random import randint as hasard
import math as m

print(math.sqrt(16), sqrt(9), m.pi)
print(math.gcd(12, 18))
de = hasard(1, 6)          # bornes INCLUSES
print(1 <= de <= 6)`,
        out: `4.0 3.0 3.141592653589793
6
True`,
      },
      {
        h: 'random : shuffle, sample, choice',
        code: `import random
cartes = [1, 2, 3, 4, 5]
r = random.shuffle(cartes)      # mélange SUR PLACE
print(r)
print(sorted(cartes))
main = random.sample(cartes, 3)  # NOUVELLE liste
print(len(main), len(cartes))
print(random.choice(cartes) in cartes)`,
        out: `None
[1, 2, 3, 4, 5]
3 5
True`,
        predict: true,
      },
      {
        h: 'Un module + un main.py',
        p: 'Un module **définit** (fonctions, constantes) sans rien afficher ni lancer de gros calcul ; le `main.py` **appelle**. À l’examen : les fonctions vont dans `g12345.py` (ton matricule), puis `main.py` fait `import g12345`. Pas de tiret dans un nom de module.',
        code: `# fichier g12345.py
def double(x):
    """Renvoie le double de x."""
    return 2 * x

# fichier main.py
import g12345
print(g12345.double(21))`,
        noRun: true,
      },
      {
        h: 'Les docstrings',
        p: 'La docstring entre `"""…"""` décrit la fonction : description, Parameters, Returns, Raises. `help(aire_disque)` l’affiche.',
        code: `import math

def aire_disque(rayon):
    """Calcule l'aire d'un disque.

    Parameters:
        rayon (float): le rayon, positif
    Returns:
        float: l'aire du disque
    Raises:
        ValueError: si le rayon est négatif
    """
    if rayon < 0:
        raise ValueError("Le rayon doit être positif.")
    return math.pi * rayon ** 2

print(aire_disque.__doc__.splitlines()[0])`,
        out: `Calcule l'aire d'un disque.`,
      },
      {
        h: 'Bonnes pratiques (PEP 8)',
        p: 'Indentation de **4 espaces**, lignes de 79 caractères au plus, noms en `snake_case` qui ont du sens (`est_premier`, pas `isPrime` ni `f2`). Un **package** est un dossier de modules ; son `__init__.py` s’exécute une seule fois, à l’import.',
      },
    ],
    pieges: [
      '`random.shuffle(l)` renvoie `None` : `l = random.shuffle(l)` détruit ta liste.',
      '`random.randint(a, b)` inclut **les deux** bornes, contrairement à `range`.',
      'Un module ne doit rien afficher au moment de l’import.',
      'Ne nomme pas ton fichier `random.py` ou `math.py` : il masquerait le module officiel.',
    ],
    exam: 'TD 3 : `math.sqrt`, `math.gcd`, `random.randint(a, b)`. TD 5 : `random.choice`. Examens : « fonctions dans g12345.py », puis un `main.py` qui l’importe. Examens 2025 : `random.shuffle` et `random.sample`.',
    recall: {
      q: 'Que renvoient `random.shuffle(l)` et `random.sample(l, 3)` ? Lequel modifie `l` ?',
      a: '`shuffle` renvoie `None` et mélange `l` sur place. `sample` renvoie une **nouvelle** liste de 3 éléments et ne touche pas à `l`.',
    },
  },

  {
    id: 'conditions',
    icon: '🔀',
    title: 'Alternatives : if, elif, match',
    ch: 'Ch. 5',
    td: 'TD 4',
    level: 'Base',
    desc: 'if/elif/else, ordre des conditions, if indépendants, in, match/case.',
    intro: 'Un nombre est-il « multiple de 10 » ou « pair » ? Dans quel ordre faut-il tester ?',
    sections: [
      {
        h: 'if / elif / else',
        p: 'Python teste les conditions **dans l’ordre** et n’exécute que le **premier** bloc vrai. Le bloc est délimité par l’**indentation** (4 espaces) après les `:`.',
        code: `note = 13
if note >= 16:
    print("Très bien")
elif note >= 12:
    print("Bien")
elif note >= 10:
    print("Passable")
else:
    print("Insuffisant")`,
        out: `Bien`,
        predict: true,
      },
      {
        h: 'La condition la plus contraignante d’abord',
        code: `n = 20
if n % 10 == 0:
    print("multiple de 10")
elif n % 2 == 0:
    print("pair")
else:
    print("autre")`,
        out: `multiple de 10`,
      },
      {
        h: 'if indépendants ou elif ?',
        p: 'Plusieurs `if` à la suite sont **indépendants** : chacun est testé. Un `else` ne se rattache qu’au `if` **juste avant**.',
        code: `n = 20
if n % 10 == 0:
    print("multiple de 10")
if n % 2 == 0:
    print("pair")
else:
    print("impair")`,
        out: `multiple de 10
pair`,
        predict: true,
      },
      {
        h: 'in / not in',
        code: `print("jour" in "bonjour")
print(3 not in [1, 2, 3])
lettre = "e"
if lettre in "aeiouy":
    print("c'est une voyelle")`,
        out: `True
False
c'est une voyelle`,
      },
      {
        h: 'match / case',
        p: '`match` compare une valeur à plusieurs cas ; `case _:` est le cas par défaut.',
        code: `choix = 2
match choix:
    case 1:
        print("Nouvelle partie")
    case 2:
        print("Charger")
    case _:
        print("Choix inconnu")`,
        out: `Charger`,
      },
      {
        h: 'Vrai ou faux ?',
        p: 'Dans un `if`, valent faux : `False`, `0`, `0.0`, `""`, `[]`, `{}`, `None`. Tout le reste vaut vrai.',
        code: `panier = []
if panier:
    print("Il y a des articles")
else:
    print("Panier vide")
print(bool(""), bool("a"), bool(0), bool(-3))`,
        out: `Panier vide
False True False True`,
      },
    ],
    pieges: [
      'Oublier les `:` en fin de ligne `if` → `SyntaxError`.',
      '`if x == 1 or 2:` est **toujours** vrai ! Écris `if x == 1 or x == 2:` ou `if x in (1, 2):`.',
      'Avec `elif`, l’ordre compte : la condition la plus contraignante en premier.',
      'Un `else` ne se rattache qu’au `if` juste au-dessus, pas à toute la série.',
    ],
    exam: 'TD 4 : alternatives. « Multiple de 10 avant pair » est le piège classique de l’ordre des conditions.',
    recall: {
      q: 'Pourquoi `if note >= 10: … elif note >= 16: …` est-il un bug ?',
      a: 'Une note de 17 entre dans le premier bloc (`>= 10`) : le `elif >= 16` n’est jamais atteint. Il faut tester `>= 16` en premier.',
    },
  },

  {
    id: 'boucles',
    icon: '🔁',
    title: 'Boucles while & for, range',
    ch: 'Ch. 5',
    td: 'TD 7 · TD 8',
    level: 'Base',
    desc: 'while, valeur sentinelle, saisie robuste, for, range, enumerate.',
    intro:
      'Comment redemanderais-tu un nombre à l’utilisateur tant qu’il tape une valeur invalide ?',
    sections: [
      {
        h: 'while : répéter tant que…',
        p: 'Initialise les variables **avant** la boucle ; la condition doit finir par devenir fausse (sinon : boucle infinie). Un `while` s’exécute 0 fois ou plus.',
        code: `compte = 3
while compte > 0:
    print(compte)
    compte -= 1
print("Décollage !")`,
        out: `3
2
1
Décollage !`,
      },
      {
        h: 'La valeur sentinelle',
        p: 'On lit des valeurs jusqu’à une valeur spéciale qui signale la fin (ici −1). Exécute : tape par exemple 12, 7 puis -1.',
        code: `total = 0
valeur = int(input("Nombre (-1 pour finir) : "))
while valeur != -1:          # -1 = valeur sentinelle
    total += valeur
    valeur = int(input("Nombre (-1 pour finir) : "))
print("Somme :", total)`,
        input: ['12', '7', '-1'],
        out: `Nombre (-1 pour finir) : 12
Nombre (-1 pour finir) : 7
Nombre (-1 pour finir) : -1
Somme : 19`,
      },
      {
        h: 'Redemander tant que la saisie est invalide',
        p: 'Le schéma des fonctions `demander_…()` des examens. Essaie d’abord une valeur hors limites.',
        code: `age = int(input("Âge (0 à 120) : "))
while age < 0 or age > 120:
    print("Valeur hors limites.")
    age = int(input("Âge (0 à 120) : "))
print("Âge retenu :", age)`,
        input: ['150', '17'],
        out: `Âge (0 à 120) : 150
Valeur hors limites.
Âge (0 à 120) : 17
Âge retenu : 17`,
      },
      {
        h: 'for et range',
        p: '`range(début, fin, pas)` : la fin est **exclue**, le début vaut 0 par défaut.',
        code: `print(list(range(5)))
print(list(range(2, 8, 2)))
print(list(range(5, 0, -1)))
print(list(range(3, 0, 1)))
l = ["a", "b", "c"]
print(list(range(len(l))))`,
        out: `[0, 1, 2, 3, 4]
[2, 4, 6]
[5, 4, 3, 2, 1]
[]
[0, 1, 2]`,
        predict: true,
      },
      {
        h: 'enumerate : l’indice ET la valeur',
        code: `for i, c in enumerate("for"):
    print(i, c)`,
        out: `0 f
1 o
2 r`,
      },
      {
        h: 'Accumuler dans une boucle',
        code: `notes = [12, 15, 9]
total = 0
for n in notes:
    total += n
print("Moyenne :", total / len(notes))`,
        out: `Moyenne : 12.0`,
      },
      {
        h: 'while ou for ?',
        p: '`while` quand on **ne connaît pas** le nombre de tours (saisie, sentinelle) ; `for` quand on **peut le connaître** (compteur, parcours d’une séquence).',
      },
    ],
    pieges: [
      '`range(5)` commence à **0** : 0 1 2 3 4.',
      '`range(3, 0, 1)` est vide : le pas ne va pas dans le bon sens.',
      'Oublier de relire la saisie dans un `while` → boucle infinie.',
      'Initialise l’accumulateur (`total = 0`) **avant** la boucle, pas dedans.',
    ],
    exam: 'TD 7 ex. 4 et 10 : redemander tant que la saisie est invalide → `demander_mot()` (2024), `demander_coordonnée()` et `choisir_domino()` (2025), 3 à 4 points chacune. TD 7 ex. 7-8, 12 : sentinelle −1 → examen 2024 : lire des mots jusqu’à une ligne vide.',
    recall: {
      q: 'Quelles valeurs donnent `range(5)`, `range(5, 0, -1)` et `range(3, 0, 1)` ?',
      a: '`0 1 2 3 4` ; `5 4 3 2 1` ; rien (séquence vide).',
    },
  },

  {
    id: 'imbrication',
    icon: '🪆',
    title: 'Boucles imbriquées & récursivité',
    ch: 'Ch. 5',
    td: 'TD 9',
    level: 'Intermédiaire',
    desc: 'Dessins avec des boucles imbriquées, nombres premiers, fonctions récursives.',
    intro: 'Comment afficherais-tu un carré de 4 × 4 étoiles avec seulement deux boucles ?',
    sections: [
      {
        h: 'Une boucle dans une boucle',
        p: 'La boucle interne fait **tous** ses tours à chaque tour de la boucle externe.',
        code: `for i in range(1, 3):
    for j in range(1, 4):
        print(i, j)`,
        out: `1 1
1 2
1 3
2 1
2 2
2 3`,
        predict: true,
      },
      {
        h: 'Dessiner un triangle (TD 9 ex. 5)',
        code: `n = 4
for ligne in range(1, n + 1):
    for col in range(ligne):
        print("*", end="")
    print()`,
        out: `*
**
***
****`,
      },
      {
        h: 'Un damier (vers afficher_echiquier)',
        code: `n = 4
for ligne in range(n):
    for col in range(n):
        if (ligne + col) % 2 == 0:
            print("#", end="")
        else:
            print(".", end="")
    print()`,
        out: `#.#.
.#.#
#.#.
.#.#`,
        predict: true,
      },
      {
        h: 'Les nombres premiers (TD 9 ex. 3)',
        code: `for n in range(2, 20):
    premier = True
    for d in range(2, n):
        if n % d == 0:
            premier = False
    if premier:
        print(n, end=" ")`,
        out: `2 3 5 7 11 13 17 19`,
      },
      {
        h: 'La récursivité',
        p: 'Une fonction **récursive** s’appelle elle-même. Il faut un **cas de base** (qui s’arrête) et un argument qui s’en **rapproche** à chaque appel.',
        code: `def fact(n):
    if n == 0:
        return 1             # cas de base
    return n * fact(n - 1)   # se rapproche de 0

print(fact(5))
print(fact(0))`,
        out: `120
1`,
      },
      {
        h: 'Sans cas de base',
        p: 'Cette fonction ne s’arrête jamais : Python lève une `RecursionError` après environ 1000 appels.',
        code: `def compte(n):
    print(n)
    compte(n - 1)    # aucun cas de base`,
        noRun: true,
      },
    ],
    pieges: [
      'Oublier le `print()` après la boucle interne : tout s’affiche sur une seule ligne.',
      'Réinitialiser une variable (`premier = True`) au mauvais endroit : ici, à chaque tour de la boucle **externe**.',
      'Récursivité sans cas de base, ou argument qui ne s’en rapproche pas → `RecursionError`.',
    ],
    exam: 'TD 9 ex. 4-9 : dessins avec boucles imbriquées → examen 2025 `afficher_echiquier` (5 points). TD 9 ex. 3 : nombres premiers.',
    recall: {
      q: 'Combien de fois `print` s’exécute-t-il dans `for i in range(3):` / `for j in range(4):` / `print(i, j)` ?',
      a: '12 fois : 4 tours internes pour chacun des 3 tours externes.',
    },
  },

  {
    id: 'chaines',
    icon: '💬',
    title: 'Chaînes : indices, slicing, ord/chr',
    ch: 'Ch. 2 · 6',
    td: 'TD 8 · TD 10 · TD 15',
    level: 'Base',
    desc: 'Indices positifs et négatifs, tranches, méthodes, f-strings, ord et chr.',
    intro: 'Avec `s = "python"`, que vaut `s[1:4]` selon toi : une lettre ou plusieurs ?',
    sections: [
      {
        h: 'Indices et tranches (slicing)',
        p: 'Indices de `0` à `len(s) - 1`, ou négatifs de `-len(s)` à `-1`. `s[1:4]` est une **tranche** : indices 1, 2 et 3 (4 exclu). Un slicing hors bornes ne plante jamais, contrairement à `s[10]`.',
        code: `s = "python"
print(s[0], s[-1])
print(s[1:4])
print(s[:3], s[3:])
print(s[::-1], s[::2])
print(s[4:20])        # hors bornes : pas d'erreur`,
        out: `p n
yth
pyt hon
nohtyp pto
on`,
        predict: true,
      },
      {
        h: 'Les méthodes utiles',
        code: `s = "  Bonjour le monde  "
print(s.strip())
print(s.strip().upper())
print("a,b,c".split(","))
print("-".join(["2025", "01", "15"]))
print("chat".replace("c", "p"))
print("jour" in "Bonjour")`,
        out: `Bonjour le monde
BONJOUR LE MONDE
['a', 'b', 'c']
2025-01-15
phat
True`,
      },
      {
        h: 'Les f-strings',
        code: `nom = "Sam"
note = 15.456
print(f"{nom} a eu {note:.1f}/20")`,
        out: `Sam a eu 15.5/20`,
      },
      {
        h: 'Les chaînes sont immuables',
        code: `s = "chat"
# s[0] = "p"  → TypeError !
s = "p" + s[1:]
print(s)`,
        out: `phat`,
      },
      {
        h: 'ord et chr : lettres et codes',
        p: '`ord(c)` donne le code d’un caractère, `chr(n)` le caractère d’un code. C’est la clé pour passer de `"c5"` à `(2, 4)` (examen 2025) ou pour le chiffre de César (TD 15).',
        code: `print(ord("a"), ord("c"), chr(100))
case = "c5"
colonne = ord(case[0]) - ord("a")    # "c" → 2
ligne = int(case[1]) - 1             # "5" → 4
print((colonne, ligne))`,
        out: `97 99 d
(2, 4)`,
      },
    ],
    pieges: [
      '`s[1:4]` donne **3** caractères (indices 1, 2, 3), pas un seul.',
      'Les chaînes sont **immuables** : `s.upper()` renvoie une nouvelle chaîne, `s` ne change pas.',
      'Oublier le `f` : `"{nom}"` affiche littéralement `{nom}`.',
      '`s[len(s)]` → `IndexError`, mais `s[4:20]` ne plante pas.',
    ],
    exam: 'TD 8 ex. 9 : palindrome avec `s[::-1]`. Examen 2025 : `ord`/`chr` pour passer de `"c5"` à `(2, 4)`.',
    recall: {
      q: 'Avec `s = "python"`, que valent `s[1:4]`, `s[-2]`, `s[::2]` et `s[::-1]` ?',
      a: '`"yth"`, `"o"`, `"pto"` et `"nohtyp"`.',
    },
  },

  {
    id: 'listes',
    icon: '📋',
    title: 'Listes & compréhensions',
    ch: 'Ch. 6',
    td: 'TD 10 · TD 11 · TD 13',
    level: 'Base',
    desc: 'Ce qui modifie et ce qui renvoie, copies, boucles sur indices, compréhensions.',
    intro: 'Que renvoie `l.append(4)` selon toi ? Et `sorted(l)` ?',
    sections: [
      {
        h: 'Créer et modifier une liste',
        code: `fruits = ["pomme", "kiwi"]
fruits.append("mangue")
fruits.insert(0, "fraise")
print(fruits)
fruits.remove("kiwi")
dernier = fruits.pop()
print(fruits, dernier)
print(len(fruits), "pomme" in fruits)`,
        out: `['fraise', 'pomme', 'kiwi', 'mangue']
['fraise', 'pomme'] mangue
2 True`,
      },
      {
        h: 'Ce qui modifie, ce qui renvoie',
        p: '`append`, `extend`, `insert`, `remove`, `sort`, `reverse` **modifient** la liste et renvoient `None`. `pop` modifie et renvoie l’élément retiré. `sorted(l)`, `l1 + l2`, `l * 3`, `l[:]`, `l.copy()` renvoient une **nouvelle** liste.',
        code: `l = [3, 1, 2]
print(l.append(4))      # modifie, renvoie None
print(l.pop())          # renvoie l'élément retiré
print(sorted(l), l)     # nouvelle liste ; l intacte
l.sort()
print(l)
print(l.index(2), l.count(2))
del l[0]
print(l)`,
        out: `None
4
[1, 2, 3] [3, 1, 2]
[1, 2, 3]
1 1
[2, 3]`,
        predict: true,
      },
      {
        h: 'l3 = l1 ne copie pas',
        code: `l1 = [1, 2, 3]
l3 = l1           # même objet, deux étiquettes
l2 = l1.copy()    # copie indépendante
l3.append(4)
print(l1, l2)`,
        out: `[1, 2, 3, 4] [1, 2, 3]`,
        predict: true,
      },
      {
        h: 'Modifier les éléments dans une boucle',
        code: `l = [1, 2, 3]
for e in l:
    e = e + 1          # ne change PAS la liste
print(l)
for i in range(len(l)):
    l[i] += 1
print(l)`,
        out: `[1, 2, 3]
[2, 3, 4]`,
        predict: true,
      },
      {
        h: 'Une liste répétée : le plateau',
        code: `n = 3
plateau = ["-"] * (2 * n + 1)
plateau[n] = "S"
print(plateau)
print("".join(plateau))`,
        out: `['-', '-', '-', 'S', '-', '-', '-']
---S---`,
      },
      {
        h: 'Listes de listes (matrices)',
        code: `grille = [[1, 2, 3], [4, 5, 6]]
print(grille[1][0])
for ligne in grille:
    print(sum(ligne))`,
        out: `4
6
15`,
      },
      {
        h: 'Les compréhensions',
        p: '`[expression for x in séquence if condition]` construit une liste en une ligne. Le `if` de **filtre** va à la fin ; un `if … else` de **transformation** va au début.',
        code: `carres_pairs = [x ** 2 for x in range(1, 11) if x % 2 == 0]
print(carres_pairs)
notes = [8, 14, 11]
print(["admis" if n >= 10 else "recalé" for n in notes])`,
        out: `[4, 16, 36, 64, 100]
['recalé', 'admis', 'admis']`,
      },
    ],
    pieges: [
      '`l = l.sort()` ou `l = l.append(x)` met `None` dans `l`.',
      '`l[len(l)]` → `IndexError`, mais `l[5:10]` ne plante jamais (renvoie `[]`).',
      '`l.remove(x)` → `ValueError` si `x` est absent ; `l.pop(i)` → `IndexError` hors bornes.',
      '`l3 = l1` ne copie pas : utilise `l1.copy()` ou `l1[:]`.',
    ],
    exam: 'TD 11 : `["-"] * (2*n + 1)` → plateau de l’examen 2024 (chat et souris). TD 13 : matrices = listes de listes.',
    recall: {
      q: 'Quelle est la différence entre `sorted(l)` et `l.sort()` ?',
      a: '`sorted(l)` renvoie une **nouvelle** liste triée sans toucher à `l`. `l.sort()` trie `l` **sur place** et renvoie `None`.',
    },
  },

  {
    id: 'tuples',
    icon: '🎲',
    title: 'Tuples & ensembles',
    ch: 'Ch. 6',
    td: 'TD 10',
    level: 'Base',
    desc: 'Tuples immuables, déballage, ensembles et leurs opérations.',
    intro: 'Pourquoi représenter une coordonnée `(2, 4)` par un tuple plutôt que par une liste ?',
    sections: [
      {
        h: 'Le tuple',
        p: 'Comme une liste, mais **immuable** : accès, slicing, `in`, `index`, `count` fonctionnent ; pas d’`append`. C’est la **virgule** qui fait le tuple.',
        code: `point = (2, 4)
print(point[0], point[-1], 4 in point)
un_seul = (5,)        # la virgule fait le tuple
pas_tuple = (5)
print(type(un_seul), type(pas_tuple))
a, b = (7, 13)        # déballage
print(a, b)`,
        out: `2 4 True
<class 'tuple'> <class 'int'>
7 13`,
        predict: true,
      },
      {
        h: 'Déballage : le bon nombre de variables',
        code: `a, b = (1, 2, 3)`,
        out: `ValueError: too many values to unpack (expected 2)`,
      },
      {
        h: 'Une liste de tuples : les dominos',
        code: `dominos = []
for a in range(3):
    for b in range(a, 3):
        dominos.append((a, b))
print(dominos)
print(len(dominos))`,
        out: `[(0, 0), (0, 1), (0, 2), (1, 1), (1, 2), (2, 2)]
6`,
      },
      {
        h: 'Les ensembles',
        p: 'Un ensemble n’a **ni ordre, ni indice, ni doublon**. `|` union, `&` intersection, `-` différence, `^` différence symétrique.',
        code: `a = {1, 2, 3}
b = {2, 3, 4}
print(a | b, a & b, a - b, a ^ b)
a.add(5)
a.discard(42)        # pas d'erreur si absent
print(a)
print(set(), type({}))`,
        out: `{1, 2, 3, 4} {2, 3} {1} {1, 4}
{1, 2, 3, 5}
set() <class 'dict'>`,
      },
    ],
    pieges: [
      '`(5)` est un `int` ; `(5,)` est un tuple.',
      'Coquilles du syllabus : l’union se note `|`, pas `+` (§1.3.2) ; et `a, b = (7, 13)` donne bien `a = 7`, `b = 13` (§6.2.3).',
      '`s.remove(x)` → `KeyError` si absent ; `s.discard(x)` ne dit rien.',
      '`{}` est un dictionnaire vide ; l’ensemble vide s’écrit `set()`.',
    ],
    exam: 'Examen 2025 : les coordonnées `(2, 4)` et les dominos `(a, b)` sont des tuples.',
    recall: {
      q: 'Que vaut `type((5))` ? Comment écrire un tuple d’un seul élément ?',
      a: '`int` : les parenthèses seules ne suffisent pas. Il faut une virgule : `(5,)`.',
    },
  },

  {
    id: 'dicos',
    icon: '🗂️',
    title: 'Dictionnaires & choix de structure',
    ch: 'Ch. 6',
    td: 'TD 12 · TD 13',
    level: 'Base',
    desc: 'Ajouter ou remplacer, KeyError, get, fréquences, argmax, quelle structure choisir.',
    intro:
      '`d = {"a": 1}`. Que fait `d["a"] = 5` ? Et `d["c"] = 3`, alors que `"c"` n’existe pas ?',
    sections: [
      {
        h: 'Ajouter ou remplacer',
        p: '`d[k] = v` **remplace** la valeur si la clé existe, l’**ajoute** sinon. **Lire** une clé absente plante (`KeyError`) ; `get` évite l’erreur. `in` teste les **clés**.',
        code: `d = {"a": 1, "b": 2}
d["a"] = 5          # "a" existe → REMPLACÉE
d["c"] = 3          # "c" n'existe pas → AJOUTÉE
print(d)
print(len(d), d["a"])
print(d.get("z", 0))
print("a" in d, 5 in d)   # in teste les CLÉS`,
        out: `{'a': 5, 'b': 2, 'c': 3}
3 5
0
True False`,
        predict: true,
      },
      {
        h: 'Lire une clé absente',
        code: `d = {"a": 1}
print(d["z"])`,
        out: `KeyError: 'z'`,
      },
      {
        h: 'Parcourir et supprimer',
        code: `stock = {"pomme": 3, "kiwi": 0, "poire": 5}
print(list(stock))          # for k in d parcourt les clés
for k, v in stock.items():
    print(k, "→", v)
del stock["kiwi"]
print(stock.pop("poire"), stock)`,
        out: `['pomme', 'kiwi', 'poire']
pomme → 3
kiwi → 0
poire → 5
5 {'pomme': 3}`,
      },
      {
        h: 'Compter : le dictionnaire de fréquences',
        code: `mot = "abracadabra"
compte = {}
for lettre in mot:
    compte[lettre] = compte.get(lettre, 0) + 1
print(compte)`,
        out: `{'a': 5, 'b': 2, 'r': 2, 'c': 1, 'd': 1}`,
        predict: true,
      },
      {
        h: 'Argmax : les clés de valeur maximale',
        code: `visites = {"a1": 3, "b2": 5, "c3": 5, "d4": 1}
maxi = max(visites.values())
plus_visitees = [k for k, v in visites.items() if v == maxi]
print(maxi, plus_visitees)`,
        out: `5 ['b2', 'c3']`,
      },
      {
        h: 'Choisir sa structure (TD 13)',
        p: '**list** : séquence ordonnée qui change (ajouts, suppressions). **tuple** : séquence fixe, protégée contre la modification (coordonnée, domino). **set** : savoir seulement « est-ce présent ? », sans doublons. **dict** : retrouver une valeur à partir d’une clé (matricule → étudiant).',
      },
    ],
    pieges: [
      'Lire une clé absente → `KeyError` (pas `TypeError`).',
      '`d[k] = v` **ajoute** si la clé est absente, **remplace** sinon : aucune erreur dans les deux cas.',
      'Une liste comme clé → `TypeError` : les clés doivent être immuables (`int`, `float`, `str`, `tuple`).',
      '`x in d` teste les clés, pas les valeurs.',
    ],
    exam: 'TD 12 ex. 5 : dictionnaire de fréquences → examen 2024 `dico_lettres()` + `maj_dico()`. TD 12 ex. 6 : argmax → examen 2024 : cases les plus visitées par la souris.',
    recall: {
      q: 'Avec `d = {"a": 1}`, que font `d["a"] = 2`, `d["b"] = 3` et `print(d["z"])` ?',
      a: 'Remplace la valeur de `"a"` ; ajoute la clé `"b"` ; lève une `KeyError`.',
    },
  },

  {
    id: 'exceptions',
    icon: '🛟',
    title: 'Exceptions',
    ch: 'Pratique',
    td: 'TD 14',
    level: 'Intermédiaire',
    desc: 'TypeError ou ValueError, try/except, saisie robuste, raise, propagation.',
    intro: '`int("12a")` : à ton avis, `TypeError` ou `ValueError` ? Pourquoi ?',
    sections: [
      {
        h: 'Lire une erreur',
        p: 'Une exception arrête le programme. Lis le message **de bas en haut** : la dernière ligne donne le **type** et la **raison**, juste au-dessus se trouve la **ligne** concernée.',
        code: `nombres = [1, 2, 3]
print(nombres[5])`,
        out: `IndexError: list index out of range`,
      },
      {
        h: 'TypeError ou ValueError ?',
        p: 'Demande-toi : « la fonction accepte-t-elle ce **type** ? » Non → `TypeError`. Oui, mais la **valeur** est absurde → `ValueError`.',
        code: `essais = ['"a" + 2', 'len(42)', 'None + 1', 'int("12a")',
          '[1, 2].remove(99)', '[1, 2][5]', '{"a": 1}["z"]']
for e in essais:
    try:
        eval(e)
    except Exception as err:
        print(e, "→", type(err).__name__)`,
        out: `"a" + 2 → TypeError
len(42) → TypeError
None + 1 → TypeError
int("12a") → ValueError
[1, 2].remove(99) → ValueError
[1, 2][5] → IndexError
{"a": 1}["z"] → KeyError`,
        predict: true,
      },
      {
        h: 'La saisie robuste : demander_entier (TD 14)',
        p: 'Exécute et tape d’abord un texte : la fonction redemande tant que la conversion échoue.',
        code: `def demander_entier(prompt):
    b = None
    while b is None:
        try:
            b = int(input(prompt))
        except ValueError:
            print("Ce n'était pas un entier. Essayez encore.")
    return b

n = demander_entier("Entier : ")
print("Merci :", n)`,
        input: ['douze', '12'],
        out: `Entier : douze
Ce n'était pas un entier. Essayez encore.
Entier : 12
Merci : 12`,
      },
      {
        h: 'raise : signaler une erreur toi-même',
        p: 'Le code placé après `raise` dans le même bloc est du code mort.',
        code: `def aire_disque(rayon):
    if rayon < 0:
        raise ValueError("Le rayon doit être positif.")
    return 3.14 * rayon ** 2

try:
    aire_disque(-1)
except ValueError as e:
    print("Erreur :", e)`,
        out: `Erreur : Le rayon doit être positif.`,
      },
      {
        h: 'Une exception remonte la pile d’appels',
        p: 'Elle remonte jusqu’au premier `try/except` qui l’attrape ; s’il n’y en a pas, le programme plante.',
        code: `def niveau2():
    return 1 / 0

def niveau1():
    return niveau2()

try:
    niveau1()
    print("jamais affiché")
except ZeroDivisionError:
    print("attrapée dans le programme principal")`,
        out: `attrapée dans le programme principal`,
      },
    ],
    pieges: [
      '`d["z"]` → `KeyError`, pas `TypeError`.',
      '`int("12a")` → `ValueError` : `int` accepte bien un `str`, c’est la valeur qui est absurde.',
      '`except:` tout seul attrape **tout**, même tes fautes de frappe : vise une exception précise.',
      'Une `SyntaxError` ne s’attrape pas avec `try` : il faut corriger le code.',
    ],
    exam: 'Examen 2025 `choisir_domino` : redemander si l’entrée est non numérique = exactement `demander_entier` + une vérification de bornes. Le syllabus dit seulement que « les exceptions seront abordées en laboratoires ».',
    recall: {
      q: 'Quelle exception lèvent `int("3.5")`, `len(42)` et `{}["a"]` ?',
      a: '`ValueError` (bon type, valeur absurde), `TypeError` (`len` n’accepte pas un `int`) et `KeyError` (clé absente).',
    },
  },

  {
    id: 'fichiers',
    icon: '🔐',
    title: 'Fichiers & chiffre de César',
    ch: 'Pratique',
    td: 'TD 15',
    level: 'Intermédiaire',
    desc: 'open et with, lire ligne par ligne, écrire, chiffrer avec ord/chr.',
    intro: 'Comment décalerais-tu chaque lettre d’un mot de 3 rangs dans l’alphabet ?',
    sections: [
      {
        h: 'Écrire puis lire un fichier',
        p: '`with` ferme automatiquement le fichier, même en cas d’erreur. Modes : `"r"` lire (par défaut), `"w"` écrire (écrase !), `"a"` ajouter à la fin.',
        code: `with open("notes.txt", "w", encoding="utf-8") as f:
    f.write("Maths 15\\n")
    f.write("Physique 12\\n")

with open("notes.txt", encoding="utf-8") as f:
    for ligne in f:
        matiere, note = ligne.split()
        print(matiere, int(note) + 1)`,
        out: `Maths 16
Physique 13`,
      },
      {
        h: 'Le chiffre de César',
        p: 'On décale chaque lettre de `k` rangs ; `% 26` ramène dans l’alphabet après `z`.',
        code: `def cesar(texte, k):
    resultat = ""
    for c in texte:
        if "a" <= c <= "z":
            c = chr((ord(c) - ord("a") + k) % 26 + ord("a"))
        resultat += c
    return resultat

print(cesar("bonjour", 3))
print(cesar("erqmrxu", -3))
print(cesar("zoo !", 1))`,
        out: `erqmrxu
bonjour
app !`,
        predict: true,
      },
    ],
    pieges: [
      'Le mode `"w"` **efface** le contenu existant ; pour ajouter, utilise `"a"`.',
      'Chaque ligne lue se termine par `\\n` : utilise `ligne.strip()` pour l’enlever.',
      'Précise `encoding="utf-8"` pour éviter les problèmes d’accents sous Windows.',
      'Sans `% 26`, `chr` sort de l’alphabet (`{`, `|`…).',
    ],
    exam: 'TD 15 : César et Vigenère. La formule `chr((ord(c) - ord("a") + k) % 26 + ord("a"))` suit la même logique que `"c5"` → `(2, 4)` à l’examen 2025.',
    recall: {
      q: 'Pourquoi `% 26` dans le chiffre de César ? Et pourquoi `with open(...)` ?',
      a: '`% 26` fait revenir au début de l’alphabet après `z`. `with` ferme le fichier automatiquement à la fin du bloc, même en cas d’erreur.',
    },
  },
];

const CARDS = [
  {
    m: 'intro',
    q: 'Qu’est-ce qu’un algorithme ?',
    a: 'Une suite d’étapes précises et non ambiguës qui transforme des entrées en sorties.',
  },
  {
    m: 'intro',
    q: 'Quels sont les 4 types d’erreurs ?',
    a: 'Syntaxe, exécution, sémantique, style.',
  },
  {
    m: 'intro',
    q: 'Qu’est-ce qu’une erreur sémantique ?',
    a: 'Le programme tourne sans planter, mais le résultat est faux.',
  },
  {
    m: 'intro',
    q: '`print(zz)` avec `zz` jamais définie : quel type d’erreur ?',
    a: 'Une erreur d’**exécution** (`NameError`), pas de syntaxe.',
  },
  {
    m: 'intro',
    q: 'Mode interactif ou mode script : quelle différence ?',
    a: 'En interactif (`>>>`), la valeur de chaque expression s’affiche. En script (`python fichier.py`), rien ne s’affiche sans `print`.',
  },
  {
    m: 'bases',
    q: 'Que renvoie `input()` ?',
    a: 'Toujours un `str`. On convertit avec `int()` ou `float()`.',
  },
  {
    m: 'bases',
    q: 'Après `a = 2`, `b = a`, `a = 3`, que vaut `b` ?',
    a: '`2` : l’affectation `b = a` a eu lieu une seule fois.',
  },
  {
    m: 'bases',
    q: 'Comment échanger `x` et `y` ?',
    a: '`x, y = y, x` (ou `tmp = x`, `x = y`, `y = tmp`).',
  },
  {
    m: 'bases',
    q: 'Qui a un type en Python : la variable ou la valeur ?',
    a: 'La valeur. `type(x)` donne le type de la valeur que `x` désigne.',
  },
  { m: 'bases', q: 'Que vaut `int(3.99)` ?', a: '`3` : `int()` tronque, il n’arrondit pas.' },
  { m: 'operateurs', q: 'Type de `6 / 2` ?', a: '`float` (`3.0`) : `/` donne toujours un float.' },
  {
    m: 'operateurs',
    q: 'Type de `7 // 2` et de `7 % 2` ?',
    a: '`int` (`3` et `1`) quand les deux opérandes sont des `int`.',
  },
  {
    m: 'operateurs',
    q: 'Ordre de priorité des opérateurs ?',
    a: '`**` → `* / // %` → `+ -` → comparaisons → `not` → `and` → `or`.',
  },
  {
    m: 'operateurs',
    q: 'Qu’est-ce que l’évaluation paresseuse ?',
    a: 'Dans `True or f()` (ou `False and f()`), `f` n’est jamais appelée : le résultat est déjà connu.',
  },
  {
    m: 'operateurs',
    q: 'Comment comparer deux `float` ?',
    a: '`abs(a - b) < 1e-10`, jamais avec `==`.',
  },
  {
    m: 'operateurs',
    q: '217 secondes en minutes et secondes ?',
    a: '`217 // 60` → 3 min ; `217 % 60` → 37 s.',
  },
  { m: 'operateurs', q: 'Que vaut `"Ha" * 3` ? Et `2 + 3.0` ?', a: '`"HaHaHa"` et `5.0`.' },
  {
    m: 'fonctions',
    q: 'Différence entre `print` et `return` ?',
    a: '`print` affiche et la fonction continue ; `return` donne une valeur à l’appelant et arrête la fonction.',
  },
  { m: 'fonctions', q: 'Que renvoie une fonction sans `return` ?', a: '`None`.' },
  {
    m: 'fonctions',
    q: 'Qu’est-ce que du code mort ?',
    a: 'Du code qui ne s’exécute jamais, par exemple placé après un `return` (ou un `raise`) dans le même bloc.',
  },
  {
    m: 'fonctions',
    q: 'Où placer les paramètres par défaut ?',
    a: 'En dernier : `def f(x, y=0)`. `def f(x=0, y)` → `SyntaxError`.',
  },
  {
    m: 'fonctions',
    q: 'Deux `def f` dans le même fichier ?',
    a: 'Pas d’erreur : la seconde remplace la première (pas de surcharge en Python).',
  },
  { m: 'fonctions', q: 'Écrire `est_pair(x)` sans `if` ?', a: '`return x % 2 == 0`' },
  {
    m: 'fonctions',
    q: 'Que renvoie `return a, b` ?',
    a: 'Un tuple ; on le déballe avec `x, y = f()`.',
  },
  { m: 'muable', q: 'Quels types sont immuables ?', a: '`int`, `float`, `bool`, `str`, `tuple`.' },
  { m: 'muable', q: 'Quels types sont muables ?', a: '`list`, `dict`, `set`.' },
  {
    m: 'muable',
    q: 'Dans une fonction, `l = [1, 2, 99]` modifie-t-il la liste de l’appelant ?',
    a: 'Non : `=` crée un nouvel objet local. Seuls `append`, `l[i] = …` modifient l’objet partagé.',
  },
  {
    m: 'muable',
    q: 'Qu’est-ce qu’un effet de bord ?',
    a: 'Un effet visible hors de la fonction : afficher, écrire un fichier, modifier un paramètre. Renvoyer une valeur n’en est pas un.',
  },
  { m: 'muable', q: 'Que vaut `mots` après `mots = mots.append("x")` ?', a: '`None` !' },
  {
    m: 'muable',
    q: 'Quand se produit une `UnboundLocalError` ?',
    a: 'Quand on lit une variable dans une fonction avant de l’y affecter (ex. `compteur += 1` sur une globale).',
  },
  {
    m: 'muable',
    q: 'Un `if` crée-t-il une portée ?',
    a: 'Non : seules les fonctions créent une portée.',
  },
  {
    m: 'modules',
    q: '`import math` ou `from math import sqrt` ?',
    a: 'Le premier impose `math.sqrt(4)` ; le second permet `sqrt(4)` directement, avec un risque de conflit de noms.',
  },
  {
    m: 'modules',
    q: '`random.randint(1, 6)` peut-il renvoyer 6 ?',
    a: 'Oui : les deux bornes sont incluses.',
  },
  {
    m: 'modules',
    q: 'Que renvoie `random.shuffle(l)` ?',
    a: '`None` : la liste est mélangée sur place.',
  },
  {
    m: 'modules',
    q: 'Que fait `random.sample(l, 3)` ?',
    a: 'Renvoie une nouvelle liste de 3 éléments tirés de `l`, sans modifier `l`.',
  },
  {
    m: 'modules',
    q: 'Rôle d’un module et du `main.py` ?',
    a: 'Le module définit (sans rien afficher) ; le `main.py` l’importe et appelle ses fonctions.',
  },
  {
    m: 'modules',
    q: 'Que contient une docstring ?',
    a: 'Description, Parameters, Returns, Raises ; `help()` l’affiche.',
  },
  {
    m: 'modules',
    q: 'Principales règles PEP 8 ?',
    a: '4 espaces d’indentation, lignes ≤ 79 caractères, noms explicites en snake_case.',
  },
  {
    m: 'conditions',
    q: 'Plusieurs `if` à la suite ou `elif` ?',
    a: 'Des `if` successifs sont tous testés (indépendants) ; avec `elif`, seul le premier vrai s’exécute.',
  },
  { m: 'conditions', q: 'Cas par défaut d’un `match` ?', a: '`case _:`' },
  {
    m: 'conditions',
    q: 'Multiple de 10 ou pair : quel test d’abord ?',
    a: 'Multiple de 10 (le plus contraignant), sinon 20 serait classé « pair ».',
  },
  {
    m: 'conditions',
    q: 'Quelles valeurs sont « fausses » dans un `if` ?',
    a: '`False`, `0`, `0.0`, `""`, `[]`, `{}`, `set()`, `None`.',
  },
  { m: 'boucles', q: 'Valeurs de `range(5)` ?', a: '`0 1 2 3 4` (commence à 0, 5 exclu).' },
  { m: 'boucles', q: 'Valeurs de `range(5, 0, -1)` ?', a: '`5 4 3 2 1`' },
  {
    m: 'boucles',
    q: 'Valeurs de `range(3, 0, 1)` ?',
    a: 'Aucune : le pas ne va pas dans le bon sens.',
  },
  {
    m: 'boucles',
    q: 'Qu’est-ce qu’une valeur sentinelle ?',
    a: 'Une valeur spéciale (ex. −1 ou une ligne vide) qui signale la fin de la saisie.',
  },
  {
    m: 'boucles',
    q: '`while` ou `for` ?',
    a: '`while` si on ne connaît pas le nombre de tours (saisie) ; `for` si on peut le connaître (compteur, parcours).',
  },
  { m: 'boucles', q: 'Indice ET valeur dans un `for` ?', a: '`for i, x in enumerate(sequence):`' },
  {
    m: 'imbrication',
    q: '3 tours externes × 4 tours internes : combien de passages dans la boucle interne ?',
    a: '12.',
  },
  {
    m: 'imbrication',
    q: 'Les deux ingrédients d’une fonction récursive ?',
    a: 'Un cas de base, et un argument qui s’en rapproche à chaque appel.',
  },
  {
    m: 'imbrication',
    q: 'Récursivité sans cas de base ?',
    a: '`RecursionError` (trop d’appels imbriqués).',
  },
  {
    m: 'imbrication',
    q: 'Afficher sans retour à la ligne ?',
    a: '`print(x, end="")`, puis `print()` pour passer à la ligne.',
  },
  { m: 'chaines', q: 'Que vaut `"python"[1:4]` ?', a: '`"yth"` : indices 1, 2, 3 (4 exclu).' },
  { m: 'chaines', q: 'Que vaut `"python"[::2]` ?', a: '`"pto"` (un caractère sur deux).' },
  { m: 'chaines', q: 'Inverser une chaîne `s` ?', a: '`s[::-1]`' },
  { m: 'chaines', q: '`"python"[4:20]` ?', a: '`"on"` : un slicing hors bornes ne plante jamais.' },
  { m: 'chaines', q: '`ord("a")` et `chr(98)` ?', a: '`97` et `"b"`.' },
  {
    m: 'chaines',
    q: 'Que signifie « les chaînes sont immuables » ?',
    a: 'On ne peut pas modifier un caractère (`s[0] = "x"` → `TypeError`) ; les méthodes renvoient une nouvelle chaîne.',
  },
  { m: 'listes', q: 'Que renvoie `l.append(x)` ?', a: '`None` (la liste est modifiée sur place).' },
  {
    m: 'listes',
    q: 'Que renvoie `l.pop()` ?',
    a: 'L’élément retiré (le dernier). `IndexError` si la liste est vide.',
  },
  { m: 'listes', q: '`l.remove(x)` si `x` est absent ?', a: '`ValueError`.' },
  {
    m: 'listes',
    q: '`for e in l: e = e + 1` modifie-t-il `l` ?',
    a: 'Non. Il faut `for i in range(len(l)): l[i] += 1`.',
  },
  {
    m: 'listes',
    q: '`l3 = l1` ou `l2 = l1.copy()` ?',
    a: '`l3 = l1` : même objet (deux étiquettes). `l1.copy()` : copie indépendante.',
  },
  { m: 'listes', q: 'Une liste de 7 tirets ?', a: '`["-"] * 7`' },
  {
    m: 'listes',
    q: 'Carrés des pairs de 1 à 10 en une ligne ?',
    a: '`[x ** 2 for x in range(1, 11) if x % 2 == 0]`',
  },
  { m: 'tuples', q: 'Tuple d’un seul élément ?', a: '`(5,)` — sans virgule, `(5)` est un `int`.' },
  {
    m: 'tuples',
    q: '`a, b = (7, 13)` ?',
    a: '`a = 7`, `b = 13` (le syllabus se trompe sur ce point).',
  },
  { m: 'tuples', q: '`a, b = (1, 2, 3)` ?', a: '`ValueError` : nombre de valeurs différent.' },
  {
    m: 'tuples',
    q: 'Union, intersection, différence, différence symétrique ?',
    a: '`|`, `&`, `-`, `^`.',
  },
  {
    m: 'tuples',
    q: '`s.remove(x)` ou `s.discard(x)` ?',
    a: '`remove` lève `KeyError` si `x` est absent ; `discard` ne dit rien.',
  },
  {
    m: 'dicos',
    q: '`d[k] = v` quand `k` existe ? Quand il n’existe pas ?',
    a: 'La valeur est remplacée / la clé est ajoutée.',
  },
  { m: 'dicos', q: 'Lire `d["z"]` alors que `"z"` est absente ?', a: '`KeyError`.' },
  { m: 'dicos', q: 'Lire une clé sans risque d’erreur ?', a: '`d.get(cle, valeur_par_defaut)`' },
  { m: 'dicos', q: 'Que teste `"a" in d` ?', a: 'La présence de la **clé** `"a"`.' },
  { m: 'dicos', q: 'Supprimer une clé ?', a: '`del d[k]` ou `d.pop(k)`.' },
  {
    m: 'dicos',
    q: 'Une liste comme clé de dictionnaire ?',
    a: '`TypeError` : les clés doivent être immuables.',
  },
  {
    m: 'dicos',
    q: 'Retrouver un étudiant par son matricule : quelle structure ?',
    a: 'Un `dict` (matricule → étudiant).',
  },
  {
    m: 'dicos',
    q: 'Une coordonnée ou un domino : quelle structure ?',
    a: 'Un `tuple` (séquence fixe, protégée).',
  },
  {
    m: 'exceptions',
    q: 'TypeError ou ValueError : la règle ?',
    a: 'La fonction accepte-t-elle ce type ? Non → `TypeError`. Oui, mais la valeur est absurde → `ValueError`.',
  },
  { m: 'exceptions', q: '`int("12a")` lève… ?', a: '`ValueError`.' },
  { m: 'exceptions', q: '`len(42)` lève… ?', a: '`TypeError`.' },
  {
    m: 'exceptions',
    q: 'Où va une exception non attrapée ?',
    a: 'Elle remonte la pile d’appels jusqu’au premier `try/except` qui l’attrape ; sinon le programme plante.',
  },
  {
    m: 'exceptions',
    q: 'Comment déclencher une erreur volontairement ?',
    a: '`raise ValueError("message")`',
  },
  {
    m: 'fichiers',
    q: 'Pourquoi `with open(...) as f` ?',
    a: 'Le fichier est fermé automatiquement à la fin du bloc.',
  },
  {
    m: 'fichiers',
    q: 'Modes `"w"` et `"a"` ?',
    a: '`"w"` écrase le fichier ; `"a"` ajoute à la fin.',
  },
  {
    m: 'fichiers',
    q: 'Formule du chiffre de César pour une minuscule `c` ?',
    a: '`chr((ord(c) - ord("a") + k) % 26 + ord("a"))`',
  },
];

// t : 'qcm' = une seule bonne réponse, 'qrm' = plusieurs. a = indices des bonnes réponses. f = point fragile (diagnostic du 27/11).
const QUIZ = [
  {
    m: 'intro',
    t: 'qcm',
    q: '`print(zz)` alors que `zz` n’a jamais été définie : quel type d’erreur ?',
    c: ['Syntaxe', 'Exécution (`NameError`)', 'Sémantique', 'Style'],
    a: [1],
    e: 'Le code est grammaticalement correct ; il plante pendant l’exécution. Le syllabus le classe à tort en erreur de syntaxe.',
  },
  {
    m: 'intro',
    t: 'qrm',
    q: 'Lesquelles sont des erreurs **sémantiques** ?',
    c: [
      '`return x % 2 != 0` dans `est_pair`',
      '`if x > 3` sans `:`',
      '`moyenne = somme / 2` alors qu’il y a 3 notes',
      '`int("abc")`',
      'une fonction nommée `isPrime`',
    ],
    a: [0, 2],
    e: 'Sémantique = ça tourne mais c’est faux. `if` sans `:` : syntaxe ; `int("abc")` : exécution ; `isPrime` : style.',
  },
  {
    m: 'intro',
    t: 'qcm',
    q: 'Dans un **script**, que produit la ligne `2 + 3` seule ?',
    c: ['Elle affiche `5`', 'Rien', 'Une erreur de syntaxe', 'Elle affiche `2 + 3`'],
    a: [1],
    e: 'Seul le mode interactif (`>>>`) affiche la valeur d’une expression. Dans un script, il faut `print`.',
  },
  {
    m: 'bases',
    t: 'qcm',
    q: 'Qu’affiche ce code ?',
    code: `a = 2
b = a
a = 3
print(b)`,
    c: ['`2`', '`3`', '`None`', 'Une erreur'],
    a: [0],
    e: 'L’affectation `b = a` a eu lieu une seule fois, quand `a` valait 2. Changer `a` ensuite ne touche pas `b`.',
  },
  {
    m: 'bases',
    t: 'qcm',
    q: 'L’utilisateur tape `4`. Qu’affiche ce code ?',
    code: `x = input("Nombre ? ")
print(x * 2)`,
    c: ['`8`', '`44`', 'Une erreur', '`4 4`'],
    a: [1],
    e: '`input` renvoie la chaîne `"4"` ; multiplier une chaîne par 2 la répète : `"44"`.',
  },
  {
    m: 'bases',
    t: 'qrm',
    q: 'Quels noms de variables sont **valides** ?',
    c: ['`mon_score`', '`2joueurs`', '`_temp`', '`note-finale`', '`Pi`', '`for`'],
    a: [0, 2, 4],
    e: 'Une lettre ou `_` au début, sans espace ni tiret, et pas de mot-clé. `for` est un mot-clé ; `note-finale` serait lu comme une soustraction.',
  },
  {
    m: 'operateurs',
    t: 'qcm',
    f: 1,
    q: 'Quel est le type de `6 / 2` ?',
    c: ['`int`', '`float`', '`str`', '`bool`'],
    a: [1],
    e: '`/` donne **toujours** un float : `6 / 2` vaut `3.0`.',
  },
  {
    m: 'operateurs',
    t: 'qrm',
    f: 1,
    q: 'Quelles expressions donnent un `int` ?',
    c: ['`7 // 2`', '`7 / 7`', '`7 % 2`', '`2 ** 3`', '`2 + 3.0`'],
    a: [0, 2, 3],
    e: '`/` donne un float (`1.0`) ; `int + float` donne un float (`5.0`). `//`, `%` et `**` entre deux int donnent un int.',
  },
  {
    m: 'operateurs',
    t: 'qcm',
    q: 'Que vaut `2 + 3 * 2 ** 2` ?',
    c: ['`14`', '`20`', '`100`', '`22`'],
    a: [0],
    e: '`**` d’abord (`4`), puis `3 * 4 = 12`, puis `2 + 12 = 14`.',
  },
  {
    m: 'operateurs',
    t: 'qcm',
    q: 'Qu’affiche ce code ?',
    code: `def f():
    print("f appelée")
    return True

print(True or f())`,
    c: ['`True`', '`f appelée` puis `True`', '`f appelée`', 'Une erreur'],
    a: [0],
    e: 'Évaluation paresseuse : avec `True or …`, le résultat est déjà `True`, donc `f` n’est jamais appelée.',
  },
  {
    m: 'operateurs',
    t: 'qcm',
    q: 'Que vaut `2.5 - 2.4 == 1 - 0.9` ?',
    c: ['`True`', '`False`', 'Une erreur'],
    a: [1],
    e: 'Les float sont arrondis en mémoire. On compare avec `abs(a - b) < 1e-10`.',
  },
  {
    m: 'operateurs',
    t: 'qrm',
    q: 'Quelles expressions valent `True` ?',
    c: ['`5 == 5.0`', '`7 // 2 == 3.5`', '`not (3 > 5)`', '`"Apple" < "Linux"`', '`1 < 3 < 2`'],
    a: [0, 2, 3],
    e: '`7 // 2` vaut 3. `"Apple" < "Linux"` compare les codes : 65 < 76 (le syllabus se trompe, §2.3.3). `1 < 3 < 2` équivaut à `1 < 3 and 3 < 2`.',
  },
  {
    m: 'operateurs',
    t: 'qcm',
    q: '217 secondes : quelle expression donne les secondes restantes (37) ?',
    c: ['`217 / 60`', '`217 // 60`', '`217 % 60`', '`217 - 60`'],
    a: [2],
    e: '`217 // 60` donne les minutes (3), `217 % 60` le reste en secondes (37).',
  },
  {
    m: 'fonctions',
    t: 'qcm',
    f: 1,
    q: 'Qu’affiche ce code ?',
    code: `def f(x):
    print(x * 2)

y = f(3)
print(y)`,
    c: ['`6` puis `6`', '`6` puis `None`', '`None`', '`6`'],
    a: [1],
    e: '`f` affiche 6 pendant l’appel mais ne renvoie rien : `y` vaut `None`.',
  },
  {
    m: 'fonctions',
    t: 'qcm',
    f: 1,
    q: 'Que se passe-t-il à la dernière ligne ?',
    code: `def f(x):
    print(x * 2)

y = f(3)
print(y + 1)`,
    c: ['Affiche `7`', 'Affiche `None`', '`TypeError`', '`NameError`'],
    a: [2],
    e: '`y` vaut `None` ; `None + 1` → `TypeError`.',
  },
  {
    m: 'fonctions',
    t: 'qcm',
    q: 'Qu’affiche ce code ?',
    code: `def f(a, b=10):
    return a * b

print(f(3), f(3, 2))`,
    c: ['`30 6`', '`3 6`', '`30 30`', 'Une erreur'],
    a: [0],
    e: '`f(3)` utilise `b = 10` → 30 ; `f(3, 2)` → 6.',
  },
  {
    m: 'fonctions',
    t: 'qcm',
    q: 'Que provoque `def f(x=0, y):` ?',
    c: ['Rien de spécial', '`SyntaxError`', '`TypeError` à l’appel', '`y` vaut `None`'],
    a: [1],
    e: 'Les paramètres par défaut doivent venir en dernier.',
  },
  {
    m: 'fonctions',
    t: 'qcm',
    q: 'Qu’affiche ce code ?',
    code: `def f(x):
    return x * 2

def f():
    return 1

print(f(3))`,
    c: ['`6`', '`1`', '`SyntaxError`', '`TypeError`'],
    a: [3],
    e: 'La 2e définition remplace la 1re ; `f` n’accepte plus d’argument → `TypeError`. Ce n’est pas une erreur de syntaxe (coquille du syllabus §3.2.3).',
  },
  {
    m: 'fonctions',
    t: 'qrm',
    q: 'Quelles affirmations sont vraies ?',
    c: [
      '`return` arrête l’exécution de la fonction',
      '`return a, b` renvoie un tuple',
      'Une variable créée dans une fonction est accessible partout',
      'Le code après `return` dans le même bloc est du code mort',
    ],
    a: [0, 1, 3],
    e: 'Les variables créées dans une fonction sont **locales**.',
  },
  {
    m: 'muable',
    t: 'qcm',
    f: 1,
    q: 'Qu’affiche ce code ?',
    code: `def remplace(l):
    l = [1, 2, 99]

ma_liste = [1, 2]
remplace(ma_liste)
print(ma_liste)`,
    c: ['`[1, 2]`', '`[1, 2, 99]`', '`None`', 'Une erreur'],
    a: [0],
    e: '`l = …` déplace l’étiquette locale vers un nouvel objet ; `ma_liste` n’a pas bougé.',
  },
  {
    m: 'muable',
    t: 'qcm',
    f: 1,
    q: 'Qu’affiche ce code ?',
    code: `def ajoute(l):
    l.append(99)

ma_liste = [1, 2]
ajoute(ma_liste)
print(ma_liste)`,
    c: ['`[1, 2]`', '`[1, 2, 99]`', '`None`', 'Une erreur'],
    a: [1],
    e: '`append` modifie l’objet partagé : `ma_liste` voit le changement (effet de bord).',
  },
  {
    m: 'muable',
    t: 'qcm',
    q: 'Qu’affiche ce code ?',
    code: `mots = ["a"]
mots = mots.append("b")
print(mots)`,
    c: ["`['a', 'b']`", "`['a']`", '`None`', 'Une erreur'],
    a: [2],
    e: '`append` modifie la liste et renvoie `None`, qui est ensuite rangé dans `mots`.',
  },
  {
    m: 'muable',
    t: 'qrm',
    q: 'Quels types sont **muables** ?',
    c: ['`list`', '`str`', '`dict`', '`tuple`', '`set`', '`int`'],
    a: [0, 2, 4],
    e: 'Immuables : `int`, `float`, `bool`, `str`, `tuple`.',
  },
  {
    m: 'muable',
    t: 'qcm',
    q: 'Qu’affiche ce code ?',
    code: `x = 2
def f():
    x = 3
f()
print(x)`,
    c: ['`2`', '`3`', '`None`', 'Une erreur'],
    a: [0],
    e: 'Le `x = 3` de `f` crée une variable **locale** ; le `x` global vaut toujours 2.',
  },
  {
    m: 'muable',
    t: 'qrm',
    q: 'Lesquels sont des **effets de bord** ?',
    c: [
      'Afficher avec `print`',
      'Renvoyer une valeur avec `return`',
      'Modifier une liste reçue en paramètre',
      'Écrire dans un fichier',
      'Calculer une variable locale',
    ],
    a: [0, 2, 3],
    e: 'Un effet de bord est visible hors de la fonction. Renvoyer une valeur n’en est pas un.',
  },
  {
    m: 'modules',
    t: 'qcm',
    q: 'Que vaut `r` après `r = random.shuffle(l)` ?',
    c: ['La liste mélangée', '`None`', 'Une copie de `l`', 'Une erreur'],
    a: [1],
    e: '`shuffle` mélange `l` sur place et renvoie `None`.',
  },
  {
    m: 'modules',
    t: 'qcm',
    q: '`random.randint(1, 6)` peut renvoyer…',
    c: ['de 1 à 5', 'de 1 à 6', 'de 0 à 6', 'de 0 à 5'],
    a: [1],
    e: 'Les deux bornes sont incluses, contrairement à `range`.',
  },
  {
    m: 'modules',
    t: 'qrm',
    q: 'Quelles lignes importent correctement `randint` ?',
    c: [
      '`from random import randint`',
      '`import random` puis `random.randint(1, 6)`',
      '`import randint from random`',
      '`from random import randint as hasard`',
    ],
    a: [0, 1, 3],
    e: 'La syntaxe `import x from y` n’existe pas en Python.',
  },
  {
    m: 'modules',
    t: 'qcm',
    q: 'Que doit faire un module importé par `main.py` ?',
    c: [
      'Afficher un menu dès l’import',
      'Définir des fonctions sans rien afficher',
      'Lancer le programme principal',
      'Importer `main.py`',
    ],
    a: [1],
    e: 'Le module définit ; c’est le `main.py` qui appelle.',
  },
  {
    m: 'modules',
    t: 'qcm',
    q: 'Qu’affiche ce code ?',
    code: `import math
print(math.floor(3.7), round(3.7))`,
    c: ['`3 4`', '`4 4`', '`3 3`', '`3.0 4.0`'],
    a: [0],
    e: '`floor` arrondit à l’entier inférieur, `round` à l’entier le plus proche.',
  },
  {
    m: 'conditions',
    t: 'qcm',
    q: 'Qu’affiche ce code ?',
    code: `x = 7
if x > 5:
    print("A")
elif x > 3:
    print("B")
else:
    print("C")`,
    c: ['`A`', '`A` puis `B`', '`B`', '`C`'],
    a: [0],
    e: 'Seul le **premier** bloc dont la condition est vraie s’exécute.',
  },
  {
    m: 'conditions',
    t: 'qcm',
    q: 'Qu’affiche ce code ?',
    code: `x = 3
if x == 1 or 2:
    print("oui")
else:
    print("non")`,
    c: ['`oui`', '`non`', 'Une erreur', 'Rien'],
    a: [0],
    e: '`x == 1 or 2` se lit `(x == 1) or 2` ; `2` est « vrai ». Écris `x in (1, 2)`.',
  },
  {
    m: 'conditions',
    t: 'qcm',
    q: 'Qu’affiche ce code ?',
    code: `n = 20
if n % 10 == 0:
    print("multiple de 10")
if n % 2 == 0:
    print("pair")
else:
    print("impair")`,
    c: [
      '`multiple de 10`',
      '`multiple de 10` puis `pair`',
      '`pair`',
      '`multiple de 10` puis `impair`',
    ],
    a: [1],
    e: 'Deux `if` successifs sont indépendants : les deux sont testés. Le `else` ne concerne que le second `if`.',
  },
  {
    m: 'conditions',
    t: 'qcm',
    q: 'Qu’affiche ce code ?',
    code: `choix = 5
match choix:
    case 1:
        print("Jouer")
    case 2:
        print("Quitter")
    case _:
        print("Inconnu")`,
    c: ['`Jouer`', '`Quitter`', '`Inconnu`', 'Rien'],
    a: [2],
    e: '`case _:` est le cas par défaut.',
  },
  {
    m: 'conditions',
    t: 'qrm',
    q: 'Quelles valeurs sont **fausses** dans un `if` ?',
    c: ['`0`', '`"0"`', '`[]`', '`None`', '`" "`'],
    a: [0, 2, 3],
    e: '`"0"` et `" "` sont des chaînes non vides, donc vraies.',
  },
  {
    m: 'boucles',
    t: 'qcm',
    f: 1,
    q: 'Que donne `list(range(5))` ?',
    c: ['`[1, 2, 3, 4]`', '`[0, 1, 2, 3, 4]`', '`[1, 2, 3, 4, 5]`', '`[0, 1, 2, 3, 4, 5]`'],
    a: [1],
    e: '`range` commence à **0** par défaut et exclut la fin.',
  },
  {
    m: 'boucles',
    t: 'qcm',
    q: 'Qu’affiche ce code ?',
    code: `for i in range(1, 10, 3):
    print(i, end=" ")`,
    c: ['`1 4 7`', '`1 4 7 10`', '`1 3 6 9`', '`0 3 6 9`'],
    a: [0],
    e: 'De 1, avec un pas de 3, en s’arrêtant **avant** 10.',
  },
  {
    m: 'boucles',
    t: 'qrm',
    q: 'Quels `range` sont **vides** ?',
    c: ['`range(3, 0, 1)`', '`range(5, 0, -1)`', '`range(0)`', '`range(2, 2)`', '`range(0, 3)`'],
    a: [0, 2, 3],
    e: '`range(3, 0, 1)` : le pas ne va pas dans le bon sens. `range(5, 0, -1)` donne 5 4 3 2 1.',
  },
  {
    m: 'boucles',
    t: 'qcm',
    q: 'Lire des nombres jusqu’à ce que l’utilisateur tape −1 : quelle boucle ?',
    c: [
      '`for` avec `range`',
      '`while` avec une valeur sentinelle',
      'Aucune boucle',
      '`for` avec `enumerate`',
    ],
    a: [1],
    e: 'On ne connaît pas le nombre de tours à l’avance : `while`, avec −1 comme sentinelle.',
  },
  {
    m: 'boucles',
    t: 'qcm',
    q: 'Qu’affiche ce code ?',
    code: `for i, c in enumerate("for"):
    print(i, c, end=" ")`,
    c: ['`0 f 1 o 2 r`', '`1 f 2 o 3 r`', '`f o r`', '`0 1 2`'],
    a: [0],
    e: '`enumerate` donne l’indice (à partir de 0) ET la valeur.',
  },
  {
    m: 'imbrication',
    t: 'qcm',
    q: 'Combien de lignes affiche ce code ?',
    code: `for i in range(3):
    for j in range(4):
        print(i, j)`,
    c: ['`7`', '`12`', '`4`', '`3`'],
    a: [1],
    e: 'La boucle interne fait ses 4 tours à chacun des 3 tours externes : 3 × 4 = 12.',
  },
  {
    m: 'imbrication',
    t: 'qcm',
    q: 'Qu’affiche ce code ?',
    code: `def fact(n):
    if n == 0:
        return 1
    return n * fact(n - 1)

print(fact(4))`,
    c: ['`24`', '`10`', '`4`', '`RecursionError`'],
    a: [0],
    e: '4 × 3 × 2 × 1 × 1 = 24.',
  },
  {
    m: 'imbrication',
    t: 'qcm',
    q: 'Que manque-t-il à cette fonction récursive ?',
    code: `def compte(n):
    print(n)
    compte(n - 1)`,
    c: ['Un cas de base', 'Un `return`', 'Un `print`', 'Rien'],
    a: [0],
    e: 'Sans cas de base, les appels ne s’arrêtent jamais → `RecursionError`.',
  },
  {
    m: 'chaines',
    t: 'qcm',
    f: 1,
    q: 'Que vaut `"python"[1:4]` ?',
    c: ['`"y"`', '`"yth"`', '`"ytho"`', '`"pyt"`'],
    a: [1],
    e: 'Une tranche : indices 1, 2 et 3 (4 exclu) → `"yth"`.',
  },
  {
    m: 'chaines',
    t: 'qcm',
    q: 'Qu’affiche ce code ?',
    code: `s = "programme"
print(s[3:6])`,
    c: ['`gra`', '`ogr`', '`gram`', '`ram`'],
    a: [0],
    e: 'p0 r1 o2 **g3 r4 a5** m6 → `"gra"`.',
  },
  {
    m: 'chaines',
    t: 'qcm',
    q: 'Qu’affiche ce code ?',
    code: `s = "bonjour"
s.upper()
print(s)`,
    c: ['`BONJOUR`', '`bonjour`', '`Bonjour`', '`None`'],
    a: [1],
    e: '`upper()` renvoie une nouvelle chaîne ; `s` est immuable et n’a pas changé.',
  },
  {
    m: 'chaines',
    t: 'qcm',
    q: 'Que vaut `"python"[4:20]` ?',
    c: ['`"on"`', '`IndexError`', '`""`', '`"n"`'],
    a: [0],
    e: 'Un slicing hors bornes ne plante jamais : on obtient ce qui existe.',
  },
  {
    m: 'chaines',
    t: 'qrm',
    q: 'Avec `score = 10`, quelles instructions affichent `Score : 10` ?',
    c: [
      '`print("Score : " + score)`',
      '`print(f"Score : {score}")`',
      '`print("Score :", score)`',
      '`print("Score : " + str(score))`',
    ],
    a: [1, 2, 3],
    e: '`str + int` lève une `TypeError`.',
  },
  {
    m: 'chaines',
    t: 'qcm',
    q: 'Que vaut `ord("c") - ord("a")` ?',
    c: ['`2`', '`3`', '`99`', '`"c"`'],
    a: [0],
    e: 'Les lettres ont des codes consécutifs : c’est l’astuce de `"c5"` → colonne 2.',
  },
  {
    m: 'listes',
    t: 'qcm',
    q: 'Qu’affiche ce code ?',
    code: `a = [1, 2]
b = a
b.append(3)
print(a)`,
    c: ['`[1, 2]`', '`[1, 2, 3]`', '`[3]`', 'Une erreur'],
    a: [1],
    e: '`b = a` ne copie pas : deux étiquettes sur le même objet.',
  },
  {
    m: 'listes',
    t: 'qcm',
    q: 'Qu’affiche ce code ?',
    code: `l = [3, 1, 2]
l = l.sort()
print(l)`,
    c: ['`[1, 2, 3]`', '`[3, 1, 2]`', '`None`', 'Une erreur'],
    a: [2],
    e: '`sort()` trie sur place et renvoie `None`.',
  },
  {
    m: 'listes',
    t: 'qrm',
    q: 'Avec `l = [10, 20, 30, 40]`, quelles expressions valent `40` ?',
    c: ['`l[4]`', '`l[-1]`', '`l[len(l) - 1]`', '`max(l)`', '`l[3:]`'],
    a: [1, 2, 3],
    e: '`l[4]` → `IndexError`. `l[3:]` est la **liste** `[40]`.',
  },
  {
    m: 'listes',
    t: 'qcm',
    q: 'Qu’affiche ce code ?',
    code: `l = [1, 2, 3]
for e in l:
    e = e + 1
print(l)`,
    c: ['`[1, 2, 3]`', '`[2, 3, 4]`', '`None`', 'Une erreur'],
    a: [0],
    e: '`e` est une étiquette locale qu’on déplace ; la liste ne change pas. Il faut `l[i] += 1`.',
  },
  {
    m: 'listes',
    t: 'qcm',
    f: 1,
    q: '`[1, 2].remove(99)` lève…',
    c: ['`IndexError`', '`KeyError`', '`ValueError`', '`TypeError`'],
    a: [2],
    e: '`remove` accepte bien un nombre (bon type), mais 99 n’est pas dans la liste : valeur impossible → `ValueError`.',
  },
  {
    m: 'listes',
    t: 'qcm',
    q: 'Qu’affiche ce code ?',
    code: `print([x * 2 for x in range(4) if x != 2])`,
    c: ['`[0, 2, 6]`', '`[0, 2, 4, 6]`', '`[2, 6]`', '`[0, 2, 6, 8]`'],
    a: [0],
    e: '`x` prend 0, 1, 3 → 0, 2, 6.',
  },
  {
    m: 'tuples',
    t: 'qcm',
    q: '`a, b = (7, 13)` : que valent `a` et `b` ?',
    c: ['`a = 7`, `b = 13`', '`a = 13`, `b = 7`', '`a = (7, 13)`, `b = None`', '`ValueError`'],
    a: [0],
    e: 'Le déballage respecte l’ordre. Le syllabus se trompe sur ce point (§6.2.3).',
  },
  {
    m: 'tuples',
    t: 'qcm',
    q: 'Que vaut `type((5))` ?',
    c: ['`tuple`', '`int`', '`list`', 'Une erreur'],
    a: [1],
    e: 'C’est la virgule qui fait le tuple : `(5,)`.',
  },
  {
    m: 'tuples',
    t: 'qcm',
    q: 'Comment noter l’union des ensembles `a` et `b` ?',
    c: ['`a + b`', '`a | b`', '`a & b`', '`a ^ b`'],
    a: [1],
    e: '`+` ne fonctionne pas sur les ensembles (coquille du syllabus §1.3.2). `&` est l’intersection, `^` la différence symétrique.',
  },
  {
    m: 'tuples',
    t: 'qcm',
    q: 'Que crée `x = {}` ?',
    c: ['Un ensemble vide', 'Un dictionnaire vide', 'Une liste vide', 'Un tuple vide'],
    a: [1],
    e: 'L’ensemble vide s’écrit `set()`.',
  },
  {
    m: 'dicos',
    t: 'qcm',
    f: 1,
    q: '`d = {"a": 1}` puis `print(d["z"])` lève…',
    c: ['`TypeError`', '`KeyError`', '`ValueError`', '`IndexError`'],
    a: [1],
    e: 'Lire une clé absente → `KeyError`. Pour éviter l’erreur : `d.get("z", 0)`.',
  },
  {
    m: 'dicos',
    t: 'qcm',
    f: 1,
    q: 'Qu’affiche ce code ?',
    code: `d = {"a": 1, "b": 2}
d["a"] = 5
d["c"] = 3
print(len(d), d["a"])`,
    c: ['`2 5`', '`3 5`', '`3 1`', '`KeyError`'],
    a: [1],
    e: '`d["a"] = 5` remplace (la clé existe) ; `d["c"] = 3` ajoute (elle n’existe pas). Écrire ne plante jamais : seule la lecture d’une clé absente plante.',
  },
  {
    m: 'dicos',
    t: 'qcm',
    q: 'Qu’affiche ce code ?',
    code: `d = {"a": 1, "b": 2}
print(d.get("c", 0) + d["b"])`,
    c: ['`2`', '`3`', '`None`', '`KeyError`'],
    a: [0],
    e: '`get("c", 0)` renvoie 0 ; `0 + 2 = 2`.',
  },
  {
    m: 'dicos',
    t: 'qcm',
    q: 'Que vaut `5 in {"a": 5}` ?',
    c: ['`True`', '`False`', 'Une erreur'],
    a: [1],
    e: '`in` teste les **clés**, pas les valeurs.',
  },
  {
    m: 'dicos',
    t: 'qrm',
    q: 'Quelles associations besoin → structure sont correctes ?',
    c: [
      'Coordonnée `(2, 4)` → tuple',
      'Matricule → étudiant : dict',
      'Savoir si un mot a déjà été vu : set',
      'Plateau de jeu qui change : tuple',
    ],
    a: [0, 1, 2],
    e: 'Un plateau qui change doit être modifiable : une liste.',
  },
  {
    m: 'dicos',
    t: 'qrm',
    q: 'Lesquels peuvent servir de **clé** de dictionnaire ?',
    c: ['`"nom"`', '`42`', '`[1, 2]`', '`(1, 2)`'],
    a: [0, 1, 3],
    e: 'Les clés doivent être immuables ; une liste → `TypeError`.',
  },
  {
    m: 'exceptions',
    t: 'qcm',
    f: 1,
    q: '`int("12a")` lève…',
    c: ['`TypeError`', '`ValueError`', '`NameError`', '`SyntaxError`'],
    a: [1],
    e: '`int` accepte bien un `str` (bon type) ; c’est la **valeur** qui est absurde.',
  },
  {
    m: 'exceptions',
    t: 'qrm',
    f: 1,
    q: 'Lesquelles lèvent une `TypeError` ?',
    c: ['`"a" + 2`', '`len(42)`', '`None + 1`', '`int("12a")`', '`[1, 2][5]`'],
    a: [0, 1, 2],
    e: '`int("12a")` → `ValueError` ; `[1, 2][5]` → `IndexError`.',
  },
  {
    m: 'exceptions',
    t: 'qrm',
    q: 'Quelles associations erreur / cause sont correctes ?',
    c: [
      '`NameError` : variable non définie',
      '`IndexError` : indice hors de la séquence',
      '`KeyError` : opération entre types incompatibles',
      '`ZeroDivisionError` : division par zéro',
    ],
    a: [0, 1, 3],
    e: '`KeyError` signifie qu’une **clé** est absente d’un dictionnaire.',
  },
  {
    m: 'exceptions',
    t: 'qcm',
    q: 'Qu’affiche ce code ?',
    code: `def f():
    return 1 / 0

try:
    f()
    print("A")
except ZeroDivisionError:
    print("B")`,
    c: ['`A`', '`B`', '`A` puis `B`', 'Le programme plante'],
    a: [1],
    e: 'L’exception remonte de `f` jusqu’au `try` ; la ligne `print("A")` n’est jamais atteinte.',
  },
  {
    m: 'exceptions',
    t: 'qcm',
    q: '`import mathh` lève…',
    c: ['`NameError`', '`ModuleNotFoundError`', '`SyntaxError`', 'Rien'],
    a: [1],
    e: 'Le module est introuvable à l’import.',
  },
  {
    m: 'fichiers',
    t: 'qcm',
    q: 'Quel mode ouvre un fichier pour **ajouter** du texte à la fin ?',
    c: ['`"r"`', '`"w"`', '`"a"`', '`"x"`'],
    a: [2],
    e: '`"w"` efface le contenu existant.',
  },
  {
    m: 'fichiers',
    t: 'qcm',
    q: 'Que vaut `chr((ord("z") - ord("a") + 1) % 26 + ord("a"))` ?',
    c: ['`"a"`', '`"{"`', '`"z"`', 'Une erreur'],
    a: [0],
    e: '`(25 + 1) % 26 = 0` → on revient à `"a"`.',
  },
];

const ERRORS = [
  {
    id: 'IndentationError',
    name: 'IndentationError',
    msg: 'expected an indented block',
    why: 'Erreur de **syntaxe** : après les `:` (`if`, `for`, `def`…), Python attend un bloc indenté. Mélanger tabulations et espaces la provoque aussi.',
    bad: `age = 18
if age >= 18:
print("Majeur")`,
    fix: `age = 18
if age >= 18:
    print("Majeur")`,
    tip: 'Règle ton éditeur pour que la touche Tab insère 4 espaces.',
  },
  {
    id: 'SyntaxError',
    name: 'SyntaxError',
    msg: "invalid syntax / expected ':'",
    why: 'La grammaire de Python n’est pas respectée : `=` au lieu de `==`, `:` oubliés, parenthèse non fermée, `defun` au lieu de `def`. Le script ne démarre pas du tout.',
    bad: `x = 5
if x = 5
    print("cinq")`,
    fix: `x = 5
if x == 5:
    print("cinq")`,
    tip: 'Si la ligne indiquée semble correcte, regarde la ligne **précédente** : une parenthèse non fermée y est souvent.',
  },
  {
    id: 'NameError',
    name: 'NameError',
    msg: "name 'resultat' is not defined",
    why: 'Erreur d’**exécution** (pas de syntaxe, contrairement à ce que dit le syllabus) : le nom est utilisé avant d’être créé, mal orthographié, ou n’existe que dans une fonction.',
    bad: `print(resultat)
resultat = 42`,
    fix: `resultat = 42
print(resultat)`,
    tip: 'Vérifie l’orthographe, les majuscules et l’ordre des lignes.',
  },
  {
    id: 'TypeError',
    name: 'TypeError',
    msg: 'can only concatenate str (not "int") to str',
    why: 'Le **type** ne convient pas à l’opération : `"a" + 2`, `len(42)`, `None + 1`.',
    bad: `age = 17
print("J'ai " + age + " ans")`,
    fix: `age = 17
print(f"J'ai {age} ans")`,
    tip: 'Souvent, une variable vaut `None` parce qu’une fonction a fait `print` au lieu de `return`.',
  },
  {
    id: 'ValueError',
    name: 'ValueError',
    msg: 'invalid literal for int() with base 10',
    why: 'Bon type, mais **valeur** impossible : `int("12a")`, `l.remove(99)` sur une liste qui ne contient pas 99.',
    bad: `n = int("12a")
print(n)`,
    fix: `texte = "12a"
if texte.isdigit():
    print(int(texte))
else:
    print("Pas un entier")`,
    tip: 'Pour une saisie utilisateur, protège la conversion avec `try` / `except ValueError` (voir `demander_entier`).',
  },
  {
    id: 'IndexError',
    name: 'IndexError',
    msg: 'list index out of range',
    why: 'L’indice demandé n’existe pas. Pour une séquence de longueur `n`, les indices vont de `0` à `n - 1`.',
    bad: `notes = [12, 15, 9]
print(notes[3])`,
    fix: `notes = [12, 15, 9]
print(notes[-1])`,
    tip: 'Un slicing hors bornes (`notes[3:10]`) ne plante jamais, lui.',
  },
  {
    id: 'KeyError',
    name: 'KeyError',
    msg: "'poire'",
    why: 'On **lit** une clé absente du dictionnaire. (Écrire `d[k] = v` ne plante jamais : ça ajoute la clé.)',
    bad: `stock = {"pomme": 3}
print(stock["poire"])`,
    fix: `stock = {"pomme": 3}
print(stock.get("poire", 0))`,
    tip: 'Teste `if cle in d:` ou utilise `d.get(cle, defaut)`.',
  },
  {
    id: 'AttributeError',
    name: 'AttributeError',
    msg: "'NoneType' object has no attribute 'append'",
    why: 'La variable vaut `None` parce qu’on a rangé le résultat d’une méthode qui modifie sur place (`sort`, `append`, `reverse`, `random.shuffle`).',
    bad: `l = [3, 1, 2].sort()
l.append(4)`,
    fix: `l = [3, 1, 2]
l.sort()
l.append(4)
print(l)`,
    tip: 'Affiche `type(variable)` pour vérifier ce qu’elle contient vraiment.',
  },
  {
    id: 'ZeroDivisionError',
    name: 'ZeroDivisionError',
    msg: 'division by zero',
    why: 'Division par zéro, souvent la longueur d’une liste vide.',
    bad: `notes = []
print(sum(notes) / len(notes))`,
    fix: `notes = []
moyenne = sum(notes) / len(notes) if notes else 0
print(moyenne)`,
    tip: 'Traite toujours le cas « liste vide » avant de calculer une moyenne.',
  },
  {
    id: 'UnboundLocalError',
    name: 'UnboundLocalError',
    msg: "cannot access local variable 'score'",
    why: 'Dans la fonction, `score` est modifiée : Python la considère comme **locale**… mais elle n’a pas encore de valeur locale.',
    bad: `score = 0
def gagner():
    score += 1
gagner()`,
    fix: `def gagner(score):
    return score + 1

score = 0
score = gagner(score)
print(score)`,
    tip: 'Passe la valeur en paramètre et renvoie le résultat plutôt que d’utiliser `global`.',
  },
  {
    id: 'ModuleNotFoundError',
    name: 'ModuleNotFoundError',
    msg: "No module named 'mathh'",
    why: 'Le module est mal orthographié ou n’est pas installé.',
    bad: `import mathh`,
    fix: `import math
print(math.sqrt(16))`,
    tip: 'Vérifie aussi que tu n’as pas un fichier du même nom que le module dans ton dossier.',
  },
  {
    id: 'reaffectation',
    name: 'Réaffectation dans une fonction',
    msg: 'pas d’erreur, mais la liste ne change pas',
    why: 'Erreur **sémantique** : `l = ...` dans une fonction crée un nouvel objet local ; la liste de l’appelant n’est pas modifiée.',
    bad: `def vider(l):
    l = []

ma_liste = [1, 2]
vider(ma_liste)
print(ma_liste)`,
    fix: `def vider(l):
    l.clear()      # modifie l'objet reçu

ma_liste = [1, 2]
vider(ma_liste)
print(ma_liste)`,
    tip: 'Pour modifier l’objet reçu : `append`, `l[i] = …`, `clear()`. Sinon, renvoie une nouvelle liste avec `return`.',
  },
  {
    id: 'boucle-infinie',
    name: 'Boucle infinie',
    msg: 'le programme ne s’arrête jamais',
    noRun: true,
    why: 'La condition du `while` ne devient jamais fausse, souvent parce qu’on a oublié de modifier (ou de relire) la variable testée.',
    bad: `i = 0
while i < 5:
    print(i)`,
    fix: `i = 0
while i < 5:
    print(i)
    i += 1`,
    tip: 'Pour arrêter un programme bloqué dans un terminal : Ctrl + C.',
  },
  {
    id: 'modif-parcours',
    name: 'Modifier une liste en la parcourant',
    msg: 'pas d’erreur, mais des éléments sautés',
    why: 'Supprimer un élément décale les suivants : la boucle en saute certains.',
    bad: `nombres = [2, 4, 5, 6]
for n in nombres:
    if n % 2 == 0:
        nombres.remove(n)
print(nombres)`,
    fix: `nombres = [2, 4, 5, 6]
nombres = [n for n in nombres if n % 2 != 0]
print(nombres)`,
    tip: 'Construis une nouvelle liste au lieu de modifier celle que tu parcours.',
  },
];

// kind : 'td' = exercices de TD ; 'exam' = entraînement inspiré des examens pratiques.
const EXOS = [
  {
    id: 'aire_bug',
    kind: 'td',
    m: 'intro',
    title: 'Chasse au bug : aire',
    ref: 'Ch. 1 · erreurs',
    q: 'La fonction `aire_rectangle(longueur, largeur)` doit **renvoyer** l’aire d’un rectangle, mais elle contient une erreur de syntaxe **et** une erreur sémantique. Corrige-les.',
    starter: `def aire_rectangle(longueur, largeur)
    return longueur + largeur

print(aire_rectangle(4, 3))   # doit afficher 12`,
    test: `assert aire_rectangle(4, 3) == 12, "aire_rectangle(4, 3) doit renvoyer 12"
assert aire_rectangle(5, 5) == 25, "aire_rectangle(5, 5) doit renvoyer 25"
assert aire_rectangle(0, 7) == 0, "Une largeur nulle donne une aire nulle"`,
    hints: [
      'Lis le message d’erreur : à quelle ligne Python bloque-t-il ?',
      'Une ligne `def` se termine toujours par un caractère précis. Et quelle opération donne une aire ?',
      'Ajoute `:` après la parenthèse et remplace `+` par `*`.',
    ],
    solution: `def aire_rectangle(longueur, largeur):
    return longueur * largeur`,
  },
  {
    id: 'age_en',
    kind: 'td',
    m: 'bases',
    title: 'Âge dans x années',
    ref: 'TD 1 · types et input',
    q: 'Écris `age_dans(age_txt, annees)` : `age_txt` est un **texte** comme celui renvoyé par `input()` (ex. `"19"`), `annees` un entier. Renvoie la phrase `"Dans 5 ans, tu auras 24 ans."`.',
    starter: `def age_dans(age_txt, annees):
    # ton code ici
    pass

print(age_dans("19", 5))`,
    test: `assert age_dans("19", 5) == "Dans 5 ans, tu auras 24 ans.", f"Obtenu : {age_dans('19', 5)!r}"
assert age_dans("0", 10) == "Dans 10 ans, tu auras 10 ans.", "Teste avec 0 et 10"`,
    hints: [
      'Que donne `"19" + 5` ? Pourquoi ?',
      'Convertis le texte en entier avec `int(...)`, et les nombres en texte avec une f-string.',
      '`return f"Dans {annees} ans, tu auras {int(age_txt) + annees} ans."`',
    ],
    solution: `def age_dans(age_txt, annees):
    age = int(age_txt)
    return f"Dans {annees} ans, tu auras {age + annees} ans."`,
  },
  {
    id: 'mention',
    kind: 'td',
    m: 'conditions',
    title: 'La mention',
    ref: 'TD 4 · if / elif',
    q: 'Écris `mention(note)` qui renvoie `"Très bien"` si note ≥ 16, `"Bien"` si ≥ 14, `"Assez bien"` si ≥ 12, `"Passable"` si ≥ 10, sinon `"Échec"`.',
    starter: `def mention(note):
    # ton code ici
    pass

print(mention(15), mention(9))`,
    test: `for n, m in [(20, "Très bien"), (16, "Très bien"), (15, "Bien"), (14, "Bien"), (12.5, "Assez bien"), (10, "Passable"), (9.9, "Échec"), (0, "Échec")]:
    assert mention(n) == m, f"mention({n}) doit renvoyer {m!r}, pas {mention(n)!r}"`,
    hints: [
      'Dans quel ordre tester les seuils pour qu’un 17 ne tombe pas dans « Passable » ?',
      'Une chaîne `if` / `elif` / `else` : la condition la plus contraignante d’abord.',
      '`if note >= 16: return "Très bien"` puis `elif note >= 14: ...` et ainsi de suite.',
    ],
    solution: `def mention(note):
    if note >= 16:
        return "Très bien"
    elif note >= 14:
        return "Bien"
    elif note >= 12:
        return "Assez bien"
    elif note >= 10:
        return "Passable"
    else:
        return "Échec"`,
  },
  {
    id: 'hypotenuse',
    kind: 'td',
    m: 'modules',
    title: 'Hypoténuse avec math',
    ref: 'TD 6 · modules',
    q: 'Importe le module `math` et écris `hypotenuse(a, b)` qui renvoie √(a² + b²), **arrondi à 2 décimales** avec `round`.',
    starter: `# importe le module ici

def hypotenuse(a, b):
    # ton code ici
    pass

print(hypotenuse(3, 4))`,
    test: `import sys
assert 'math' in dir(), "Importe le module avec import math"
assert hypotenuse(3, 4) == 5.0, "hypotenuse(3, 4) doit renvoyer 5.0"
assert hypotenuse(1, 1) == 1.41, "hypotenuse(1, 1) doit renvoyer 1.41"
assert hypotenuse(5, 12) == 13.0, "hypotenuse(5, 12) doit renvoyer 13.0"`,
    hints: [
      'Quelle fonction du module `math` donne une racine carrée ?',
      '`import math` puis `math.sqrt(...)`. Le carré : `a ** 2`.',
      '`return round(math.sqrt(a ** 2 + b ** 2), 2)`',
    ],
    solution: `import math

def hypotenuse(a, b):
    return round(math.sqrt(a ** 2 + b ** 2), 2)`,
  },
  {
    id: 'est_pair',
    kind: 'td',
    m: 'fonctions',
    title: 'est_pair',
    ref: 'TD 5 ex. 6-7',
    q: 'Écris `est_pair(n)` qui **renvoie** `True` si `n` est pair, `False` sinon, en une seule ligne et **sans `if`**.',
    starter: `def est_pair(n):
    # ton code ici
    pass

print(est_pair(4), est_pair(7))`,
    test: `assert est_pair(4) is True, "est_pair(4) doit renvoyer True (un booléen, pas un texte)"
assert est_pair(7) is False, "est_pair(7) doit renvoyer False"
assert est_pair(0) is True, "0 est pair"
assert est_pair(-3) is False, "Pense aux négatifs"`,
    hints: [
      'Quelle opération donne le reste d’une division ?',
      'Une comparaison comme `a == b` est déjà un booléen.',
      '`return n % 2 == 0`',
    ],
    solution: `def est_pair(n):
    return n % 2 == 0`,
  },
  {
    id: 'convertir',
    kind: 'td',
    m: 'operateurs',
    title: 'Secondes en minutes',
    ref: 'TD 1 ex. 5 · TD 3 ex. 6',
    q: 'Écris `convertir(secondes)` qui renvoie le tuple `(minutes, secondes_restantes)`. Exemple : `convertir(217)` → `(3, 37)`.',
    starter: `def convertir(secondes):
    # ton code ici
    pass

print(convertir(217))`,
    test: `assert convertir(217) == (3, 37), "convertir(217) doit renvoyer (3, 37)"
assert convertir(60) == (1, 0), "convertir(60) doit renvoyer (1, 0)"
assert convertir(59) == (0, 59), "convertir(59) doit renvoyer (0, 59)"`,
    hints: [
      'Quels deux opérateurs donnent le quotient et le reste d’une division entière ?',
      '`//` donne les minutes complètes, `%` ce qui reste.',
      '`return secondes // 60, secondes % 60`',
    ],
    solution: `def convertir(secondes):
    return secondes // 60, secondes % 60`,
  },
  {
    id: 'diviseurs',
    kind: 'td',
    m: 'boucles',
    title: 'Les diviseurs',
    ref: 'TD 1 ex. 6',
    q: 'Écris `diviseurs(n)` qui renvoie la liste des diviseurs de `n` (n ≥ 1), dans l’ordre croissant.',
    starter: `def diviseurs(n):
    # ton code ici
    pass

print(diviseurs(12))`,
    test: `assert diviseurs(12) == [1, 2, 3, 4, 6, 12], "diviseurs(12) doit valoir [1, 2, 3, 4, 6, 12] : n est-il inclus ?"
assert diviseurs(7) == [1, 7], "diviseurs(7) doit valoir [1, 7]"
assert diviseurs(1) == [1], "diviseurs(1) doit valoir [1]"`,
    hints: [
      'Quels nombres faut-il essayer comme diviseurs possibles ?',
      'Essaie chaque `d` de 1 à `n` **inclus** : `d` divise `n` si `n % d == 0`.',
      '`for d in range(1, n + 1):` puis `if n % d == 0: resultat.append(d)`.',
    ],
    solution: `def diviseurs(n):
    resultat = []
    for d in range(1, n + 1):
        if n % d == 0:
            resultat.append(d)
    return resultat`,
  },
  {
    id: 'maximum',
    kind: 'td',
    m: 'boucles',
    title: 'Maximum sans max()',
    ref: 'TD 7 ex. 7-8',
    q: 'Écris `maximum(liste)` qui renvoie le plus grand élément d’une liste non vide, **sans** utiliser `max()`.',
    starter: `def maximum(liste):
    # ton code ici
    pass

print(maximum([3, 9, 2]))`,
    test: `assert maximum([3, 9, 2]) == 9, "maximum([3, 9, 2]) doit valoir 9"
assert maximum([-5, -2, -9]) == -2, "Avec des négatifs le maximum est -2 : as-tu commencé à 0 ?"
assert maximum([7]) == 7, "Une liste d'un seul élément"`,
    hints: [
      'Que dois-tu retenir à chaque étape du parcours ?',
      'Le plus grand vu jusqu’ici. Commencer à 0 est faux si tous les nombres sont négatifs.',
      '`plus_grand = liste[0]`, puis pour chaque `x` plus grand, mets à jour.',
    ],
    solution: `def maximum(liste):
    plus_grand = liste[0]
    for x in liste:
        if x > plus_grand:
            plus_grand = x
    return plus_grand`,
  },
  {
    id: 'palindrome',
    kind: 'td',
    m: 'chaines',
    title: 'Palindrome',
    ref: 'TD 8 ex. 9',
    q: '`est_palindrome(mot)` renvoie `True` si le mot se lit pareil dans les deux sens, sans tenir compte des majuscules.',
    starter: `def est_palindrome(mot):
    # ton code ici
    pass

print(est_palindrome("Radar"))`,
    test: `assert est_palindrome("Radar") is True, "Radar est un palindrome (pense aux majuscules)"
assert est_palindrome("python") is False, "python n'est pas un palindrome"
assert est_palindrome("Kayak") is True, "Kayak est un palindrome"`,
    hints: [
      'Comment obtenir une chaîne à l’envers ?',
      'Compare le mot à son inverse, après l’avoir mis en minuscules.',
      '`m = mot.lower()` puis `return m == m[::-1]`.',
    ],
    solution: `def est_palindrome(mot):
    m = mot.lower()
    return m == m[::-1]`,
  },
  {
    id: 'premier',
    kind: 'td',
    m: 'imbrication',
    title: 'Nombre premier',
    ref: 'TD 9 ex. 3',
    q: '`est_premier(n)` renvoie `True` si `n` est premier (exactement deux diviseurs : 1 et lui-même).',
    starter: `def est_premier(n):
    # ton code ici
    pass

print(est_premier(13))`,
    test: `assert est_premier(2) is True, "2 est premier"
assert est_premier(13) is True, "13 est premier"
assert est_premier(9) is False, "9 = 3 × 3 n'est pas premier"
assert est_premier(1) is False, "1 n'est pas premier (un seul diviseur)"`,
    hints: [
      'Quels nombres faut-il tester comme diviseurs ? Et que faire du cas `n = 1` ?',
      'Si un `d` entre 2 et `n - 1` divise `n`, il n’est pas premier. Traite `n < 2` à part.',
      '`if n < 2: return False`, puis `for d in range(2, n): if n % d == 0: return False`, puis `return True`.',
    ],
    solution: `def est_premier(n):
    if n < 2:
        return False
    for d in range(2, n):
        if n % d == 0:
            return False
    return True`,
  },
  {
    id: 'triangle',
    kind: 'td',
    m: 'imbrication',
    title: 'Triangle d’étoiles',
    ref: 'TD 9 ex. 5',
    q: 'Écris `triangle(n)` qui **affiche** `n` lignes : 1 étoile, puis 2, … jusqu’à `n`. Elle ne renvoie rien.',
    starter: `def triangle(n):
    # ton code ici
    pass

triangle(4)`,
    test: `import io, contextlib
_buf = io.StringIO()
with contextlib.redirect_stdout(_buf):
    _r = triangle(3)
assert _buf.getvalue() == "*\\n**\\n***\\n", "triangle(3) doit afficher exactement 3 lignes : *, ** et ***"
assert _r is None, "triangle affiche : elle ne doit rien renvoyer"`,
    hints: [
      'Combien de boucles faut-il : une pour les lignes, une pour… ?',
      'La boucle interne affiche `ligne` étoiles avec `print("*", end="")` ; un `print()` termine la ligne.',
      '`for ligne in range(1, n + 1):` puis `for col in range(ligne):`.',
    ],
    solution: `def triangle(n):
    for ligne in range(1, n + 1):
        for col in range(ligne):
            print("*", end="")
        print()`,
  },
  {
    id: 'fact',
    kind: 'td',
    m: 'imbrication',
    title: 'Factorielle récursive',
    ref: 'TD 9',
    q: 'Écris `fact(n)` **récursive** : `fact(0)` vaut 1 et `fact(n)` vaut `n × fact(n - 1)`.',
    starter: `def fact(n):
    # ton code ici
    pass

print(fact(5))`,
    test: `assert fact(0) == 1, "fact(0) doit valoir 1 : c'est le cas de base"
assert fact(1) == 1, "fact(1) doit valoir 1"
assert fact(5) == 120, "fact(5) doit valoir 120"`,
    hints: [
      'Quel est le cas le plus simple, celui où on connaît la réponse directement ?',
      'Le cas de base est `n == 0`. Sinon, la fonction s’appelle avec `n - 1`.',
      '`if n == 0: return 1` puis `return n * fact(n - 1)`.',
    ],
    solution: `def fact(n):
    if n == 0:
        return 1
    return n * fact(n - 1)`,
  },
  {
    id: 'moyenne',
    kind: 'td',
    m: 'fonctions',
    title: 'Moyenne sécurisée',
    ref: 'TD 7 ex. 7-8',
    q: '`moyenne(notes)` renvoie la moyenne arrondie à 2 décimales, ou `None` si la liste est vide.',
    starter: `def moyenne(notes):
    # ton code ici
    pass

print(moyenne([10, 15]))`,
    test: `assert moyenne([10, 15]) == 12.5, "moyenne([10, 15]) doit valoir 12.5"
assert moyenne([]) is None, "Une liste vide doit renvoyer None"
assert moyenne([10, 11, 11]) == 10.67, "Arrondis à 2 décimales avec round()"`,
    hints: [
      'Que se passe-t-il si tu divises par `len([])` ?',
      'Traite le cas de la liste vide en premier.',
      '`if not notes: return None`, puis `return round(sum(notes) / len(notes), 2)`.',
    ],
    solution: `def moyenne(notes):
    if not notes:
        return None
    return round(sum(notes) / len(notes), 2)`,
  },
  {
    id: 'carres',
    kind: 'td',
    m: 'listes',
    title: 'Compréhension',
    ref: 'TD 11',
    q: '`carres_pairs(n)` renvoie, **avec une compréhension**, les carrés des nombres pairs de 1 à `n` inclus.',
    starter: `def carres_pairs(n):
    # ton code ici
    pass

print(carres_pairs(10))`,
    test: `assert carres_pairs(10) == [4, 16, 36, 64, 100], "carres_pairs(10) doit valoir [4, 16, 36, 64, 100]"
assert carres_pairs(1) == [], "carres_pairs(1) doit valoir []"
assert carres_pairs(4) == [4, 16], "carres_pairs(4) doit valoir [4, 16] : n est-il inclus ?"`,
    hints: [
      'Quel `range` donne les nombres de 1 à `n` **inclus** ?',
      '`range(1, n + 1)` ; le filtre `if x % 2 == 0` se place à la fin.',
      '`[x ** 2 for x in range(1, n + 1) if x % 2 == 0]`',
    ],
    solution: `def carres_pairs(n):
    return [x ** 2 for x in range(1, n + 1) if x % 2 == 0]`,
  },
  {
    id: 'cesar',
    kind: 'td',
    m: 'fichiers',
    title: 'Chiffre de César',
    ref: 'TD 15',
    q: '`cesar(texte, k)` décale chaque lettre minuscule de `k` rangs (après `z`, on revient à `a`). Les autres caractères ne changent pas.',
    starter: `def cesar(texte, k):
    # ton code ici
    pass

print(cesar("bonjour", 3))`,
    test: `assert cesar("abc", 1) == "bcd", "cesar('abc', 1) doit valoir 'bcd'"
assert cesar("xyz", 3) == "abc", "Après z, on revient à a : as-tu utilisé % 26 ?"
assert cesar("bon jour !", 3) == "erq mrxu !", "Les espaces et la ponctuation ne changent pas"
assert cesar("erqmrxu", -3) == "bonjour", "Un décalage négatif déchiffre"`,
    hints: [
      'Comment transformer une lettre en nombre, et un nombre en lettre ?',
      '`ord(c) - ord("a")` donne la position 0-25 ; on ajoute `k`, puis `% 26`, puis on revient avec `chr`.',
      '`chr((ord(c) - ord("a") + k) % 26 + ord("a"))`, seulement si `"a" <= c <= "z"`.',
    ],
    solution: `def cesar(texte, k):
    resultat = ""
    for c in texte:
        if "a" <= c <= "z":
            c = chr((ord(c) - ord("a") + k) % 26 + ord("a"))
        resultat += c
    return resultat`,
  },
  {
    id: 'dico_lettres',
    kind: 'exam',
    m: 'dicos',
    title: 'dico_lettres',
    ref: 'Examen 2024 · Statistiques de mots',
    q: '`dico_lettres(mot)` renvoie un dictionnaire `{lettre: nombre d’apparitions}`.',
    starter: `def dico_lettres(mot):
    # ton code ici
    pass

print(dico_lettres("banane"))`,
    test: `assert dico_lettres("banane") == {"b": 1, "a": 2, "n": 2, "e": 1}, "dico_lettres('banane') doit valoir {'b': 1, 'a': 2, 'n': 2, 'e': 1}"
assert dico_lettres("") == {}, "Un mot vide donne un dictionnaire vide"`,
    hints: [
      'Quelle structure associe une lettre à un compteur ?',
      'Pour chaque lettre : si elle est déjà une clé, +1 ; sinon, elle part de 0.',
      '`d[c] = d.get(c, 0) + 1` dans une boucle `for c in mot`.',
    ],
    solution: `def dico_lettres(mot):
    d = {}
    for c in mot:
        d[c] = d.get(c, 0) + 1
    return d`,
  },
  {
    id: 'maj_dico',
    kind: 'exam',
    m: 'muable',
    title: 'maj_dico (effet de bord)',
    ref: 'Examen 2024 · Statistiques de mots',
    q: '`maj_dico(dictionnaire, mot)` ajoute 1 au compteur de `mot` **dans le dictionnaire reçu** (effet de bord) et ne renvoie rien.',
    starter: `def maj_dico(dictionnaire, mot):
    # ton code ici
    pass

compte = {}
maj_dico(compte, "chat")
maj_dico(compte, "chat")
print(compte)`,
    test: `_d = {}
_r = maj_dico(_d, "chat")
maj_dico(_d, "chat")
maj_dico(_d, "chien")
assert _d == {"chat": 2, "chien": 1}, "Le dictionnaire reçu doit être modifié : {'chat': 2, 'chien': 1}"
assert _r is None, "maj_dico modifie le dictionnaire : elle ne doit rien renvoyer"`,
    hints: [
      'Faut-il créer un nouveau dictionnaire, ou modifier celui qu’on reçoit ?',
      'On modifie l’objet reçu avec `dictionnaire[mot] = …` : l’appelant verra le changement.',
      '`dictionnaire[mot] = dictionnaire.get(mot, 0) + 1`, sans `return`.',
    ],
    solution: `def maj_dico(dictionnaire, mot):
    dictionnaire[mot] = dictionnaire.get(mot, 0) + 1`,
  },
  {
    id: 'demander_mot',
    kind: 'exam',
    m: 'boucles',
    title: 'demander_mot (saisie robuste)',
    ref: 'Examen 2024 · TD 7 ex. 4',
    q: '`demander_mot()` redemande avec `input("Mot : ")` tant que la saisie n’est pas un mot fait uniquement de lettres (indice : `str.isalpha()`), puis renvoie ce mot en minuscules.',
    starter: `def demander_mot():
    # ton code ici
    pass

# print(demander_mot())   # décommente pour tester au clavier`,
    test: `import builtins
_rep = iter(["", "123", "c4t", "Chat"])
builtins.input = lambda msg="": next(_rep)
assert demander_mot() == "chat", "Avec les saisies '', '123', 'c4t' puis 'Chat', il faut renvoyer 'chat'"`,
    hints: [
      'Quelle boucle utiliser quand on ne sait pas combien d’essais il faudra ?',
      'Lis une première fois avant le `while`, puis relis **dans** la boucle tant que `not mot.isalpha()`.',
      '`mot = input("Mot : ")`, `while not mot.isalpha(): mot = input("Mot : ")`, `return mot.lower()`.',
    ],
    solution: `def demander_mot():
    mot = input("Mot : ")
    while not mot.isalpha():
        mot = input("Mot : ")
    return mot.lower()`,
  },
  {
    id: 'choisir_nombre',
    kind: 'exam',
    m: 'exceptions',
    title: 'demander_entier_borne',
    ref: 'Examen 2025 · choisir_domino · TD 14',
    q: '`demander_entier_borne(mini, maxi)` redemande tant que la saisie n’est pas un entier **ou** n’est pas entre `mini` et `maxi` inclus, puis renvoie l’entier.',
    starter: `def demander_entier_borne(mini, maxi):
    # ton code ici
    pass

# print(demander_entier_borne(1, 5))   # décommente pour tester au clavier`,
    test: `import builtins
_rep = iter(["abc", "9", "0", "3"])
builtins.input = lambda msg="": next(_rep)
assert demander_entier_borne(1, 5) == 3, "Avec 'abc', '9', '0' puis '3' (bornes 1 à 5), il faut renvoyer 3"`,
    hints: [
      'Deux causes de refus : laquelle lève une exception, laquelle demande un test ?',
      'Un texte non numérique → `ValueError` à attraper ; hors bornes → simple `if`. Boucle tant qu’on n’a pas de valeur valide.',
      'Pars de `demander_entier` (TD 14) : `valeur = None`, `while valeur is None:`, `try: n = int(input(...))`, `except ValueError: continue`, puis accepte `n` seulement si `mini <= n <= maxi`.',
    ],
    solution: `def demander_entier_borne(mini, maxi):
    valeur = None
    while valeur is None:
        try:
            n = int(input(f"Nombre entre {mini} et {maxi} : "))
            if mini <= n <= maxi:
                valeur = n
            else:
                print("Hors limites.")
        except ValueError:
            print("Ce n'est pas un entier.")
    return valeur`,
  },
  {
    id: 'coord_tuple',
    kind: 'exam',
    m: 'chaines',
    title: 'coord_tuple',
    ref: 'Examen 2025 · 8 dames',
    q: '`coord_tuple(case)` transforme une case d’échiquier comme `"c5"` en tuple `(colonne, ligne)` numéroté à partir de 0 : `"c5"` → `(2, 4)`, `"a1"` → `(0, 0)`.',
    starter: `def coord_tuple(case):
    # ton code ici
    pass

print(coord_tuple("c5"))`,
    test: `assert coord_tuple("c5") == (2, 4), "coord_tuple('c5') doit valoir (2, 4)"
assert coord_tuple("a1") == (0, 0), "coord_tuple('a1') doit valoir (0, 0)"
assert coord_tuple("h8") == (7, 7), "coord_tuple('h8') doit valoir (7, 7)"`,
    hints: [
      'Comment passer de la lettre `"c"` au nombre 2 ?',
      '`ord(lettre) - ord("a")` pour la colonne ; `int(chiffre) - 1` pour la ligne.',
      '`return (ord(case[0]) - ord("a"), int(case[1]) - 1)`',
    ],
    solution: `def coord_tuple(case):
    return (ord(case[0]) - ord("a"), int(case[1]) - 1)`,
  },
  {
    id: 'afficher_damier',
    kind: 'exam',
    m: 'imbrication',
    title: 'afficher_damier',
    ref: 'Examen 2025 · afficher_echiquier',
    q: '`afficher_damier(n)` **affiche** `n` lignes de `n` caractères qui alternent `#` et `.`, la case en haut à gauche étant `#`. Elle ne renvoie rien.',
    starter: `def afficher_damier(n):
    # ton code ici
    pass

afficher_damier(4)`,
    test: `import io, contextlib
_buf = io.StringIO()
with contextlib.redirect_stdout(_buf):
    _r = afficher_damier(3)
assert _buf.getvalue() == "#.#\\n.#.\\n#.#\\n", "afficher_damier(3) doit afficher #.# / .#. / #.#"
assert _r is None, "afficher_damier affiche : elle ne doit rien renvoyer"`,
    hints: [
      'Comment savoir si la case (ligne, colonne) est `#` ou `.` ?',
      'Si `(ligne + colonne) % 2 == 0`, c’est `#`. Deux boucles imbriquées, `end=""`, puis `print()`.',
      'Inspire-toi du damier du chapitre « Boucles imbriquées ».',
    ],
    solution: `def afficher_damier(n):
    for ligne in range(n):
        for col in range(n):
            if (ligne + col) % 2 == 0:
                print("#", end="")
            else:
                print(".", end="")
        print()`,
  },
  {
    id: 'creer_dominos',
    kind: 'exam',
    m: 'tuples',
    title: 'creer_dominos',
    ref: 'Examen 2025 · Dominos',
    q: '`creer_dominos()` renvoie la liste des 28 dominos `(a, b)` avec `0 ≤ a ≤ b ≤ 6`, sans doublon : `(2, 5)` oui, `(5, 2)` non.',
    starter: `def creer_dominos():
    # ton code ici
    pass

print(len(creer_dominos()))`,
    test: `_d = creer_dominos()
assert len(_d) == 28, "Il doit y avoir exactement 28 dominos"
assert (0, 0) in _d and (6, 6) in _d and (2, 5) in _d, "(0, 0), (6, 6) et (2, 5) doivent être présents"
assert (5, 2) not in _d, "(5, 2) est un doublon de (2, 5) : impose a <= b"
assert all(type(x) is tuple for x in _d), "Chaque domino doit être un tuple"`,
    hints: [
      'Combien de boucles faut-il pour former toutes les paires `(a, b)` ?',
      'Deux boucles imbriquées ; pour éviter les doublons, `b` commence à `a`.',
      '`for a in range(7): for b in range(a, 7): dominos.append((a, b))`',
    ],
    solution: `def creer_dominos():
    dominos = []
    for a in range(7):
        for b in range(a, 7):
            dominos.append((a, b))
    return dominos`,
  },
  {
    id: 'creer_plateau',
    kind: 'exam',
    m: 'listes',
    title: 'creer_plateau',
    ref: 'Examen 2024 · Maître chat et souris',
    q: '`creer_plateau(n)` renvoie une liste de `2n + 1` cases `"-"`, avec la souris `"S"` sur la case du milieu.',
    starter: `def creer_plateau(n):
    # ton code ici
    pass

print(creer_plateau(2))`,
    test: `assert creer_plateau(2) == ["-", "-", "S", "-", "-"], "creer_plateau(2) doit valoir ['-', '-', 'S', '-', '-']"
assert creer_plateau(0) == ["S"], "creer_plateau(0) doit valoir ['S']"
assert len(creer_plateau(5)) == 11, "creer_plateau(5) doit avoir 11 cases"`,
    hints: [
      'Comment créer une liste de `k` éléments identiques en une seule expression ?',
      '`["-"] * (2 * n + 1)` ; le milieu est à l’indice `n`.',
      'Crée la liste, puis `plateau[n] = "S"`, puis `return plateau`.',
    ],
    solution: `def creer_plateau(n):
    plateau = ["-"] * (2 * n + 1)
    plateau[n] = "S"
    return plateau`,
  },
  {
    id: 'cases_max',
    kind: 'exam',
    m: 'dicos',
    title: 'cases_max (argmax)',
    ref: 'Examen 2024 · TD 12 ex. 6',
    q: '`cases_max(visites)` reçoit un dictionnaire `{case: nombre de visites}` et renvoie la **liste** des cases les plus visitées.',
    starter: `def cases_max(visites):
    # ton code ici
    pass

print(cases_max({"a1": 3, "b2": 5, "c3": 5}))`,
    test: `assert sorted(cases_max({"a1": 3, "b2": 5, "c3": 5})) == ["b2", "c3"], "Avec deux cases à 5 visites, il faut renvoyer les deux"
assert cases_max({"a1": 1}) == ["a1"], "Une seule case : ['a1']"`,
    hints: [
      'Quelles sont les deux étapes : trouver quoi, puis garder quoi ?',
      'D’abord la valeur maximale (`max(visites.values())`), puis les clés qui ont cette valeur.',
      '`maxi = max(visites.values())` puis `[k for k, v in visites.items() if v == maxi]`.',
    ],
    solution: `def cases_max(visites):
    maxi = max(visites.values())
    return [k for k, v in visites.items() if v == maxi]`,
  },
];

// Programme DEV1 tiré de la fiche de révision fournie par l'élève (support à vérifier, pas une source officielle).
const DEV1 = {
  map: [
    {
      ch: '0 · Introduction',
      td: 'TD 1 · TD 14 (§1)',
      what: 'Algorithme vs programme, interactif vs script, les 4 types d’erreurs',
      mods: ['intro'],
    },
    {
      ch: '1 · Vue d’ensemble',
      td: 'TD 1 – 2',
      what: 'Aperçu de tout le cours, détaillé dans les chapitres suivants',
      mods: [],
    },
    {
      ch: '2 · Concepts de base',
      td: 'TD 1 · TD 2',
      what: 'Types, variables, opérateurs, priorité, conversions, input/print',
      mods: ['bases', 'operateurs', 'chaines'],
    },
    {
      ch: '3 · Fonctions',
      td: 'TD 5 · TD 6',
      what: 'def, return vs print, None, muable/immuable, effets de bord, portée',
      mods: ['fonctions', 'muable'],
    },
    {
      ch: '4 · Modules & bonnes pratiques',
      td: 'TD 3 · TD 5 (§2) · TD 6',
      what: 'import, from … import, module + main.py, docstrings, PEP 8',
      mods: ['modules'],
    },
    {
      ch: '5 · Structures de contrôle',
      td: 'TD 4 · TD 7 · TD 8 · TD 9',
      what: 'if/elif/else, match, while, for, range, enumerate, imbrication, récursivité',
      mods: ['conditions', 'boucles', 'imbrication'],
    },
    {
      ch: '6 · Structures de données',
      td: 'TD 10 · 11 · 12 · 13',
      what: 'Listes, tuples, ensembles, dictionnaires, compréhension, choix de structure',
      mods: ['chaines', 'listes', 'tuples', 'dicos'],
    },
    {
      ch: 'Pratique seule',
      td: 'TD 14 · TD 15',
      what: 'try/except, raise, fichiers open/with',
      mods: ['exceptions', 'fichiers'],
    },
  ],
  exams: [
    {
      t: 'Janv. 2024 · Statistiques de mots',
      d: 'demander_mot, dico_lettres, diagramme',
      ch: 'Ch. 3 · 4 · 5 (while robuste) · 6 (dict)',
      ex: ['demander_mot', 'dico_lettres', 'maj_dico'],
    },
    {
      t: 'Janv. 2024 · Maître chat et souris',
      d: 'plateau, mises, déplacement',
      ch: 'Ch. 3 · 4 (random) · 5 · 6 (listes, dict)',
      ex: ['creer_plateau', 'cases_max'],
    },
    {
      t: 'Janv. 2025 · 8 dames',
      d: 'coordonnées, échiquier, conflits',
      ch: 'Ch. 3 · 5 (boucles imbriquées) · 6 (tuples, listes)',
      ex: ['coord_tuple', 'afficher_damier'],
    },
    {
      t: 'Janv. 2025 · Dominos',
      d: 'créer, mélanger, distribuer, score',
      ch: 'Ch. 3 · 4 (random) · 5 · 6 (tuples, dict) · TD 14',
      ex: ['creer_dominos', 'choisir_nombre'],
    },
  ],
  fragiles: [
    {
      n: 'print vs return',
      m: 'fonctions',
      err: '`y = f(3)` → on croit que `y` vaut 6',
      rule: 'Sans `return`, la fonction renvoie `None`.',
    },
    {
      n: 'Réaffectation dans une fonction',
      m: 'muable',
      err: '`l = [...]` modifierait la liste d’origine',
      rule: '`=` crée un nouvel objet ; seuls `append` / `l[i] =` modifient.',
    },
    { n: 'range', m: 'boucles', err: '`range(5)` → 1 2 3 4', rule: 'Commence à 0 : `0 1 2 3 4`.' },
    {
      n: 'Slicing',
      m: 'chaines',
      err: '`s[1:4]` → une seule lettre',
      rule: 'Une tranche : indices 1, 2, 3 → `"yth"`.',
    },
    {
      n: 'Exceptions : KeyError',
      m: 'exceptions',
      err: '`d["z"]` → `TypeError`',
      rule: '`KeyError`.',
    },
    {
      n: 'Exceptions : ValueError',
      m: 'exceptions',
      err: '`int("12a")` → `TypeError`',
      rule: '`ValueError` (bon type, valeur absurde).',
    },
    {
      n: 'Dictionnaires',
      m: 'dicos',
      err: 'Bonne réponse, sans savoir pourquoi',
      rule: '`d[k] = v` ajoute ou remplace ; lire une clé absente plante.',
    },
    {
      n: 'Types des résultats',
      m: 'operateurs',
      err: 'Types oubliés',
      rule: '`/` → float ; `//` et `%` sur des int → int.',
    },
  ],
  maitrise:
    'Affectation (`b` garde l’ancienne valeur), `append` modifie la liste, portée locale/globale, `range` avec pas, `s[-1]` et `s[::-1]`, `IndexError`.',
  coquilles: [
    [
      '§1.3.2 Ensembles',
      'union notée `+`',
      'l’union se note `|` (le `+` ne marche pas sur les ensembles)',
    ],
    ['§2.3.3 Code 33', '`"Apple" < "Linux"` retourne `False`', 'retourne `True` (65 < 76)'],
    ['Table 2.4', '`&=` « Addition », `|=` « Soustraction »', '`&=` est un ET, `|=` un OU'],
    [
      '§2.2 Code 20 et §3.4.1',
      'variable non définie = erreur de syntaxe',
      'erreur d’exécution (`NameError`)',
    ],
    [
      '§3.2.3 Code 52',
      'deux `def f` = erreur de syntaxe',
      'la 2e définition remplace la 1re ; `f()` lève ensuite une `TypeError` (argument manquant)',
    ],
    [
      '§5.3.1 Code 118',
      '« boucle infinie »',
      'plante dès le 1er tour : `"Encore " + i` → `TypeError`',
    ],
    ['§6.2.3 Code 154', '`a, b = (7, 13)` → `a = 13`, `b = 7`', '`a = 7`, `b = 13`'],
    [
      '§6.2.3 Code 157',
      'commentaires (7, 8, …, 12) et `max = 13`',
      '`min_max(range(7, 13))` renvoie `(7, 12)` ; max vaut 12',
    ],
  ],
};

const TIPS = [
  [
    'Rappel actif',
    'Ferme la leçon et écris tout ce dont tu te souviens. Se tester renforce bien plus la mémoire que relire.',
  ],
  [
    'Répétition espacée',
    'Revois une notion à J1, J3, J7, J14 puis J30. Les flashcards de ce site planifient ces rappels pour toi.',
  ],
  [
    'Interleaving',
    'Mélange les chapitres dans un même quiz : tu apprends à reconnaître quelle notion utiliser, pas seulement à la réciter.',
  ],
  [
    'Méthode Feynman',
    'Explique une notion avec tes mots, comme à quelqu’un qui n’y connaît rien. Là où tu bloques, c’est là qu’il faut revenir.',
  ],
  ['Pratique délibérée', 'Travaille d’abord tes points fragiles, pas ce que tu maîtrises déjà.'],
  [
    'Pomodoro',
    '25 minutes de concentration, 5 minutes de pause. Pendant le bloc, pratique (cartes, quiz, labo) plutôt que relire.',
  ],
  [
    'Cahier d’erreurs',
    'Une erreur bien analysée vaut mieux que dix exercices réussis sans effort. Refais régulièrement tes questions ratées.',
  ],
  [
    'Sommeil',
    'La mémoire se consolide pendant le sommeil : ne sacrifie pas tes nuits pour réviser.',
  ],
  [
    'Prédire avant d’exécuter',
    'Avant de lancer un code, prédis sa sortie. L’écart entre ta prédiction et le résultat montre ce qu’il te reste à comprendre.',
  ],
  [
    'Conditions d’examen',
    'Avant l’examen pratique, entraîne-toi sur les exercices « style examen » sans ouvrir les indices, minuteur lancé.',
  ],
];
