# Salon d'étude : l'ouvrir en local et le mettre en ligne

Le salon contient **PyAcadémie** (`site/pyacademie`), **ExpAcadémie** (`site/expacademie`)
et **MathAcadémie** (`site/mathacademie`).
Tout le site est **statique** : seul le dossier `site` est à publier. Python s'exécute dans le navigateur (Pyodide)
et la progression de chaque personne reste dans son propre navigateur. Seul le Prof IA a besoin de `server.py`.

## En local (sur ton PC)

Double-clique sur **`Lancer le salon.bat`** : le serveur démarre et le salon s'ouvre sur http://localhost:8300.
Le Prof IA de PyAcadémie n'apparaît que si la variable `ANTHROPIC_API_KEY` est définie.

## En ligne depuis ton PC (comme la salle de jeux)

`Lancer le salon.bat` ouvre aussi un **lien public Cloudflare** (`https://….trycloudflare.com`), affiché dans la fenêtre du serveur
et sur la page du salon (seulement quand tu l'ouvres depuis ton PC). Partage-le : il fonctionne sur mobile et sur PC,
tant que la fenêtre du serveur reste ouverte et que ton PC est allumé. **Il change à chaque lancement.**
Le Prof IA n'est jamais accessible par ce lien. Pour lancer sans lien public : `python server.py --local`.

## En ligne en permanence : Netlify (optionnel)

1. Crée un compte gratuit sur https://app.netlify.com.
2. **Add new site → Deploy manually**, puis glisse le dossier **`salon-etude/site`** dans la zone de dépôt.
3. Netlify donne une adresse du type `https://nom-au-hasard.netlify.app` (renommable dans **Site configuration → Change site name**).
   Le salon est à cette adresse ; PyAcadémie est sur `/pyacademie/`, ExpAcadémie sur `/expacademie/`.
4. **Mettre à jour :** onglet **Deploys** du site, glisse à nouveau le dossier `site`.

## Alternative : GitHub Pages

Envoie le **contenu** du dossier `site` dans un dépôt public, puis **Settings → Pages → Deploy from a branch** (`main`, `/ (root)`).

## À savoir

- En ligne, le **Prof IA est masqué** : il utiliserait ta clé API (payante) pour tous les visiteurs.
- Ne publie **jamais** `server.py`, `prompt.md` ni une clé API : seulement le dossier `site`.
- Progression par appareil : PyAcadémie → **Réglages → Exporter / Importer** pour la transférer.
