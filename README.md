# Menus du ski de Noël

Petite app web : dîners de la semaine, liste de courses à cocher, comptes partagés entre les 7, midis et petits-déjeuners.

- `index.html` : l'app
- `api/depenses.js` : enregistre les dépenses dans une base partagée
- `manifest.webmanifest` + `icons/` : icône et ouverture plein écran depuis l'écran d'accueil
- `sw.js` : garde l'app disponible sans réseau

## Mise en ligne (Vercel, une seule fois)
1. Importer le dépôt GitHub dans Vercel, sans rien changer aux réglages, puis Deploy.
2. Pour que les comptes soient partagés : onglet Storage du projet › Create Database › Upstash (Redis), offre gratuite › Connect au projet. Puis Deployments › Redeploy.
Sans base, l'onglet Comptes marche quand même, mais chaque téléphone garde ses propres dépenses.

Données des menus : Google Sheet « Menus ski Noël 2026 », état du 16 décembre 2026.
