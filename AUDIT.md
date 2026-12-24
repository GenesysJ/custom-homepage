# ORBIT — audit technique

## Architecture

- Frontend HTML/CSS/JavaScript natif, sans framework ni dépendance npm.
- Serveur Node.js minimal pour servir les fichiers locaux, appliquer les en-têtes HTTP défensifs et exposer le health check.
- Catalogue de 13 applications auto-hébergées configurables dans `config.js`.
- Recherche, catégories, tri, favoris et préférences gérés côté navigateur.
- Aucun polling d'état, aucun appel API vers les applications, aucune base de données.
- Galerie de 28 paysages : 20 fichiers photo locaux et 8 images Unsplash chargées à la demande.

## Docker

- Image Node Alpine, utilisateur non-root.
- Système de fichiers en lecture seule, capacités supprimées, `no-new-privileges`.
- Limites CPU, mémoire, processus et logs.
- Port interne 10000, port hôte 8088 lié à localhost par défaut.
- Réseau bridge avec masquerading désactivé ; le serveur n'a pas besoin de sortie réseau.
- Le navigateur des visiteurs charge directement les fonds Unsplash autorisés par la CSP.

## Sécurité et limites assumées

- Les URL du catalogue sont publiques dans le JavaScript transmis au navigateur.
- Aucun secret n'est stocké dans le dépôt ; les URL doivent être sans identifiants et sans jetons.
- ORBIT ne remplace ni VPN, ni reverse proxy, ni authentification de chaque application.
- Les favoris et catégories ne sont pas des contrôles d'accès.
- Le navigateur du visiteur doit pouvoir atteindre l'hôte et le port de chaque service.

## CI / livraison

- Vérification syntaxique Node.js et validation du catalogue.
- Tests HTTP, en-têtes de sécurité, routes et fichiers statiques.
- Construction Docker et test runtime dans un réseau isolé.
- Validation Docker Compose.
- CodeQL sur JavaScript.
- Publication GHCR sur `main` après réussite des vérifications et pour les tags `v*`.
