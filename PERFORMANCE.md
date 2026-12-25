# ORBIT — performances et isolation

ORBIT est un portail statique servi par Nginx. Aucun runtime Node, aucune base de données, aucune tâche périodique et aucun polling des applications ne sont nécessaires en production.

## Zéro accès Internet

- Les 24 paysages sont locaux ; aucun CDN, Unsplash, Google Fonts ou autre hôte externe n'est utilisé.
- La CSP limite scripts, styles, images et connexions à la même origine (`'self'`), sans `unsafe-inline` ni `unsafe-eval`.
- Le conteneur utilise un réseau Docker `internal: true`, sans passerelle externe ; le NAT (`enable_ip_masquerade=false`) et la communication inter-conteneurs (`enable_icc=false`) sont également désactivés.
- Nginx démarre directement sous UID/GID 10001 avec toutes les capacités Linux supprimées : aucun entrypoint privilégié, `NET_ADMIN`, `SETUID`, `SETGID`, `iproute2` ou `su-exec` n'est nécessaire.
- Le DNS pointe vers un sinkhole non routable. La CI teste l'accès au port publié sur loopback et l'échec des connexions TCP/DNS externes.
- Le port hôte est fixé à `127.0.0.1:8088`. Tailscale Serve, exécuté sur l'hôte, publie ce port uniquement dans le tailnet en HTTPS ; le conteneur ne rejoint jamais le réseau Tailscale.
- La CI vérifie l'absence de capacité effective dans le processus Nginx, le réseau Docker interne, le fonctionnement du port loopback et l'échec des connexions TCP/DNS externes.

## Images et taille de l'image Docker

- Une seule image de paysage est chargée à la fois.
- Les 24 originaux JPG/PNG restent dans le dépôt et sont convertis en WebP pendant le build (qualité 80, largeur maximale de 1 920 px).
- L'image finale ne contient que les 24 WebP : la galerie mesurée lors de la CI doit rester sous 15 Mio, sans fichier supérieur à 2 Mio.
- Le runtime est construit sur Alpine minimal et contient Nginx, la configuration et les fichiers statiques. Aucun Node, npm, outil réseau ou outil de conversion d'image n'est livré.
- Le favicon SVG et les icônes Unicode sont locaux au dépôt / au code ; aucun pack d'icônes, webfont ou logo n'est récupéré depuis un CDN.
- Le budget CI de l'image Docker compressée est de 20 MB.

Aucune conversion, compression, requête Internet ou tâche de fond serveur n'a lieu pendant le fonctionnement. L'horloge de l'interface se met à jour à la minute et son minuteur est suspendu lorsque l'onglet passe en arrière-plan.

## Limites d'exécution

Docker Compose limite ORBIT à **0,05 vCPU, 32 Mio de RAM sans swap, 8 processus et 16 connexions HTTP**. Nginx utilise un seul worker sous UID 10001, en lecture seule, avec seulement 1 Mio de `tmpfs`, sans capacité effective et avec `no-new-privileges`.

```bash
docker compose up -d --build
docker stats orbit-personal-cloud
```

La CI démarre le conteneur sous ces mêmes limites, vérifie le health check, sert les images WebP, effectue un petit burst de requêtes parallèles, contrôle la mémoire réelle et confirme l'absence d'accès réseau sortant.

## Mises à jour

Aucun cron ni mise à jour automatique n'est installé par défaut. Le script `scripts/update-orbit.sh` est facultatif et son lancement manuel déclenche un téléchargement GHCR depuis l'hôte Docker.

Un pull GHCR ou une reconstruction d'image exige un accès Internet temporaire depuis l'hôte ou la machine de build, jamais depuis le conteneur en cours d'exécution. En mode strictement hors ligne, prépare l'image en amont et importe-la avec `docker load`. La reconstruction télécharge seulement les paquets Alpine et l'outil WebP dans les étapes de build ; les assets finaux sont embarqués dans l'image runtime. Le `pull_policy: never` du Compose empêche tout pull implicite pendant `docker compose up`.
