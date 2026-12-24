# ORBIT — audit technique

## Architecture

- Frontend HTML/CSS/JavaScript natif, sans framework ni dépendance npm.
- Nginx statique en production pour servir les fichiers locaux, appliquer les en-têtes HTTP défensifs et exposer le health check ; Node n'est conservé que pour le développement et les tests.
- Catalogue de 13 applications auto-hébergées configurables dans `config.js`.
- Recherche, catégories, tri, favoris et préférences gérés côté navigateur.
- Aucun polling d'état, aucun appel API vers les applications, aucune base de données.
- Galerie de **24 paysages locaux seulement** : 24 fichiers source JPG/PNG convertis en WebP à la construction ; aucune ressource distante.
- Nginx diffuse les images WebP statiques sans processus JavaScript serveur ni traitement d'image au runtime.

## Docker

- Image Alpine avec Nginx, iproute2 et su-exec ; aucun runtime Node/npm. Nginx s'exécute sous UID 10001 après l'entrypoint de démarrage.
- Système de fichiers en lecture seule, capacités supprimées, `no-new-privileges`.
- Limites CPU (0,05 vCPU), mémoire (32 Mio sans swap), processus (8), connexions Nginx (16) et logs.
- Port interne 10000, port hôte 8088 lié à localhost par défaut.
- L'entrypoint utilise temporairement `NET_ADMIN`, `SETUID` et `SETGID` pour supprimer toutes les routes par défaut IPv4/IPv6, puis abandonne ses capacités et lance Nginx sous UID 10001 ; le bridge désactive NAT et communication inter-conteneurs (`enable_ip_masquerade=false`, `enable_icc=false`). Le DNS pointe vers un sinkhole non routable.
- Port publié exclusivement sur `127.0.0.1:8088`, relayé par Tailscale Serve dans le tailnet en HTTPS ; aucun binding sur l'interface LAN.
- Les images et connexions navigateur sont limitées à `self` par la CSP ; aucun CDN ni préconnexion externe.
- Seuls les 24 WebP optimisés (largeur maximale 1 920 px) sont inclus dans l'image ; les originaux ne sont pas copiés dans la couche runtime.

## Sécurité et limites assumées

- Les URL du catalogue sont publiques dans le JavaScript transmis au navigateur.
- Aucun secret n'est stocké dans le dépôt ; les URL doivent être sans identifiants et sans jetons.
- ORBIT ne remplace ni VPN, ni reverse proxy, ni authentification de chaque application.
- Les favoris et catégories ne sont pas des contrôles d'accès.
- Le navigateur du visiteur doit pouvoir atteindre l'hôte et le port de chaque service.
- Les icônes de services sont des glyphes Unicode intégrés au code ; le favicon SVG et les 24 images de fond sont stockés dans Git. Aucun asset tiers n'est demandé au navigateur.
- Les 24 paysages ne comportent actuellement aucune provenance/licence enregistrée dans le dépôt ; leur droit de publication doit être confirmé.

## CI / livraison / badges

- Vérification syntaxique Node.js et validation du catalogue.
- Tests HTTP, en-têtes de sécurité, routes, signatures des sources JPG/PNG et budget du catalogue WebP runtime.
- Construction Docker, budget image compressée, smoke test sous limites strictes, vérification des routes IPv4/IPv6 supprimées et test TCP/DNS négatif.
- Validation Docker Compose.
- CodeQL sur JavaScript.
- OpenSSF Scorecard pour évaluer la sécurité de la chaîne d'approvisionnement.
- Publication GHCR sur `main` après réussite des vérifications et pour les tags `v*`.
- Build multi-architecture `linux/amd64` et `linux/arm64`, provenance et SBOM.
- Dependabot pour les mises à jour des workflows GitHub Actions et de l'image Docker de base.
