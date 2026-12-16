# ✅ Checklist de validation du Salon d'étude

Légende : ✅ fait et vérifié · ⚠️ partiel (raison indiquée) · — sans objet pour ce projet.
« Auto » = vérifié automatiquement par GitHub à chaque envoi (onglet **Actions**).

## Sécurité (OWASP Top 10)

| Point | État | Où / comment |
|---|---|---|
| HTTPS | ✅ | Lien public Cloudflare en HTTPS ; en local, le serveur n'écoute que `127.0.0.1` |
| HSTS | ✅ | Envoyé via le lien public (`server.py`, auto) |
| Content-Security-Policy | ⚠️ | En place, mais autorise le JS « inline » (`onclick=` partout dans le site) |
| X-Content-Type-Options, Referrer-Policy, Permissions-Policy | ✅ | `server.py` (auto) |
| Anti-clickjacking (`frame-ancestors`, `X-Frame-Options`) | ✅ | `server.py` (auto) |
| Entrées validées côté serveur | ✅ | Classement : identifiant, pseudo, XP, taille du corps (auto) |
| XSS | ✅ | Pseudos échappés à l'affichage ; CSP |
| Injections SQL/NoSQL | — | Pas de base de données |
| CSRF | ✅ | Vérification de l'origine des requêtes POST (auto) |
| Limitation de débit | ✅ | 30/min (classement), 20/min (Prof IA) par IP (auto) |
| Secrets hors du code | ✅ | Clé API dans `ANTHROPIC_API_KEY` ; Prof IA jamais accessible par le lien public (auto) |
| Mots de passe, sessions, CAPTCHA | — | Pas de comptes ni de formulaire public |
| Intégrité des scripts du CDN (SRI) | ✅ | Pyodide et marked (auto via les tests navigateur) |
| Audit et mises à jour des dépendances | ✅ | `pip-audit` (auto) + Dependabot chaque semaine |
| Erreurs journalisées sans détail pour le visiteur | ✅ | Page d'erreur générique ; détail dans la console du serveur (auto) |
| Pas de liste de fichiers, accès limité à `site/` | ✅ | (auto) |

## RGPD et légal

| Point | État | Où / comment |
|---|---|---|
| Mentions légales | ✅ | `site/confidentialite.html#mentions` |
| Politique de confidentialité | ✅ | Responsable, finalités, base légale, durées, droits |
| Bannière cookies | — | Aucun cookie ni traceur ; le stockage local sert seulement à garder ta progression |
| Minimisation | ✅ | Seulement un pseudo, l'XP et un identifiant au hasard |
| Droit d'accès, de rectification, d'effacement | ✅ | Vider son pseudo efface l'entrée (auto) ; export et effacement de la progression dans Réglages |
| Outils tiers | ✅ | Polices hébergées dans le projet ; seulement jsDelivr (sans cookie) et Cloudflare (lien public) |
| CGU/CGV | — | Rien n'est vendu |

## Accessibilité (WCAG 2.2 AA)

| Point | État | Où / comment |
|---|---|---|
| Score Lighthouse accessibilité | ✅ | 100 sur les 4 pages (auto) |
| Contrastes | ✅ | Couleur d'accent assombrie automatiquement en thème clair (auto) |
| Hiérarchie des titres | ✅ | (auto) |
| Navigation au clavier, focus visible | ✅ | Test navigateur : Tab jusqu'à PyAcadémie, puis Entrée (auto) |
| Zoom à 200 % sans défilement horizontal | ✅ | Test navigateur à 640 px sur les 4 pages (auto) |
| Libellés des champs | ✅ | (auto via Lighthouse) |
| Mouvement réduit, mode sombre | ✅ | `prefers-reduced-motion`, `prefers-color-scheme` + réglage manuel |

## Performance

| Point | État | Où / comment |
|---|---|---|
| Score Lighthouse mobile | ✅ | 79 à 100 selon la page et la mesure (auto) |
| LCP < 2,5 s, CLS < 0,1 | ✅ | Accueil : LCP ≈ 2 s, CLS = 0 |
| Polices hébergées avec `font-display: swap` | ✅ | `site/commun/polices.css` |
| Compression et cache | ✅ | gzip ; cache d'une semaine pour les fichiers versionnés `?v=N` (auto) |
| Images optimisées | — | Pas d'images, seulement des icônes SVG |
| CSS et JS minifiés | ⚠️ | Non : le projet n'a pas d'étape de construction (gzip compense en grande partie) |

## SEO

| Point | État | Où / comment |
|---|---|---|
| Titre et description par page | ✅ | |
| `robots.txt` | ✅ | Référencement interdit : site privé derrière un lien temporaire |
| Sitemap, Open Graph, Schema.org, canonique | — | Inutile pour un site non référencé |

## Qualité

| Point | État | Où / comment |
|---|---|---|
| Tests unitaires | ✅ | `tests/test_server.py` |
| Tests dans un vrai navigateur | ✅ | `tests/test_e2e.py` : accueil, classement, Python, terminal, clavier, zoom |
| Intégration continue | ✅ | `.github/workflows/tests.yml` : lint, audit, tests, Lighthouse |
| Sauvegarde et restauration | ✅ | Progression : sauvegarde automatique en fin de leçon + import dans Réglages |
| Préproduction, surveillance | — | Le serveur tourne sur le PC de chaque utilisateur |

Les textes juridiques sont une base : à faire relire par un professionnel avant un usage public plus large.
