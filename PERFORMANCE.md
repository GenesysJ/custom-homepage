# ORBIT — performances et isolation

ORBIT est un portail statique servi par Nginx. Aucun runtime Node, aucune base de données, aucune tâche périodique et aucun polling des applications ne sont nécessaires en production.

## Zéro accès Internet

- Les 24 paysages sont locaux ; aucun CDN, Unsplash, Google Fonts ou autre hôte externe n'est utilisé.
- La CSP limite images et connexions à `'self'`.
- Le réseau Docker est `internal: true` : aucun gateway par défaut ni route vers les interfaces réseau externes. Le bridge désactive aussi le NAT (`enable_ip_masquerade=false`) et le DNS sinkhole `192.0.2.1` empêche les résolutions externes.
- Le port hôte publié reste accessible via son binding (`127.0.0.1` par défaut) ; l'isolation bloque les connexions initiées depuis ORBIT vers les autres réseaux. Le LAN n'est exposé que si tu changes explicitement l'adresse de binding et règles le pare-feu.
- La CI vérifie l'absence de ressources distantes, que le port publié fonctionne, que le bridge ne fait pas de NAT sortant et que les requêtes TCP/DNS externes échouent.

## Images et taille de l'image Docker

- Une seule image de paysage est chargée à la fois.
- Les 24 originaux JPG/PNG restent dans le dépôt et sont convertis en WebP pendant le build (qualité 80, largeur maximale de 1 920 px).
- L'image finale ne contient que les 24 WebP : la galerie mesurée lors de la CI doit rester sous 15 Mio, sans fichier supérieur à 2 Mio.
- Le runtime est construit sur Alpine minimal et ne contient que Nginx, sa configuration, les fichiers statiques et les WebP. Aucun Node, npm ou outil de conversion n'est livré.
- Le budget CI de l'image Docker compressée est de 20 MB.

Aucune conversion, compression, requête Internet ou tâche de fond serveur n'a lieu pendant le fonctionnement. L'horloge de l'interface se met à jour à la minute et son minuteur est suspendu lorsque l'onglet passe en arrière-plan.

## Limites d'exécution

Docker Compose limite ORBIT à **0,05 vCPU, 32 Mio de RAM sans swap, 8 processus et 16 connexions HTTP**. Nginx utilise un seul worker. Le conteneur tourne en UID non-root, en lecture seule, avec seulement 1 Mio de `tmpfs`, sans capacités Linux et avec `no-new-privileges`.

```bash
docker compose up -d --build
docker stats orbit-personal-cloud
```

La CI démarre le conteneur sous ces mêmes limites, vérifie le health check, sert les images WebP, effectue un petit burst de requêtes parallèles, contrôle la mémoire réelle et confirme l'absence d'accès réseau sortant.

## Mises à jour

L'image Docker Compose utilise `latest` par défaut. Le script `scripts/update-orbit.sh` peut être planifié une fois par nuit sur l'hôte Docker (par exemple à 4 h). Il ne lance aucun service supplémentaire : il s'exécute puis se termine.

Avant de récupérer `latest`, il conserve l'image courante sous le tag local `rollback`. Après redémarrage, il interroge une fois l'endpoint HTTP local ; si celui-ci ne répond pas dans le délai configuré, le script réapplique l'image précédente. Une mise à jour sans changement n'entraîne pas de recréation du conteneur.

Le téléchargement GHCR est réalisé par le démon Docker de l'hôte. Cette opération ne donne aucun accès Internet au conteneur ORBIT et ne modifie pas ses plafonds CPU/RAM. La configuration Compose de travail doit rester à jour séparément si elle évolue ; le script met à jour l'image, pas le clone Git. Les variables Compose à conserver lors des exécutions cron (par exemple `ORBIT_BIND_ADDRESS` pour une exposition LAN) doivent être enregistrées dans le fichier local `.env` : cron n'hérite pas des variables saisies dans un terminal interactif.
