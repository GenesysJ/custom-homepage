# ORBIT — audit technique

## Architecture

- Frontend HTML/CSS/JavaScript natif, sans framework ni dépendance npm à l'exécution.
- Catalogue de 13 applications auto-hébergées configurables dans `config.js`.
- Recherche, catégories, tri, favoris et préférences gérés côté navigateur.
- Aucun polling d'état, appel API vers les applications, compte utilisateur ou base de données.
- Galerie de 28 paysages : 20 fichiers photo locaux et 8 rendus Unsplash chargés à la demande.

## Render

- Déploiement cible : **Static Site**, pas Web Service Docker.
- Build command : `npm run build`.
- Répertoire publié : `dist/`.
- En-têtes de sécurité configurés dans `render.yaml`.
- Aucun processus Node, worker, cron, conteneur ou endpoint applicatif n'est requis pour le site publié.
- Les applications auto-hébergées restent sur le NAS ou le serveur de l'utilisateur. ORBIT ouvre leurs URL dans le navigateur.

## Sécurité et limites assumées

- Les URL du catalogue sont publiques dans le JavaScript transmis au navigateur.
- Aucun secret n'est stocké dans le dépôt ; les URL doivent être sans identifiants et sans jetons.
- ORBIT ne constitue ni un VPN, ni une passerelle, ni un reverse proxy, ni un système SSO.
- Les rôles, favoris et catégories ne sont pas des contrôles d'accès.
- Chaque application doit appliquer ses propres règles d'authentification et d'autorisation.
- Les images Unsplash nécessitent une connexion réseau du navigateur au CDN ; les 20 photos Pexels restent disponibles depuis les fichiers locaux.
- L'utilisation de Static Sites ne garantit pas la levée d'une suspension Render. Le support de la plateforme reste la seule source pouvant confirmer la raison d'une restriction de compte.

## Contrôles

- Syntaxe Node.js vérifiée.
- Catalogue validé par schéma.
- Build statique limité aux ressources nécessaires au frontend.
- Tests automatisés du serveur local, du catalogue, des images et de la configuration de déploiement.
