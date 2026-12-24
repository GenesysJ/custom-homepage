# ORBIT — performances et isolation

ORBIT est un portail statique servi par Nginx. Aucun runtime Node, aucune base de données, aucune tâche périodique et aucun polling des applications ne sont nécessaires en production.

## Zéro accès Internet

- Les 24 paysages sont locaux ; aucun CDN, Unsplash, Google Fonts ou autre hôte externe n'est utilisé.
- La CSP limite images et connexions à `'self'`.
- Le bridge Docker désactive le NAT sortant (`enable_ip_masquerade=false`) et un DNS sinkhole `192.0.2.1` (adresse réservée non routable) empêche la résolution externe. Le port publié reste disponible en entrée depuis l'hôte.
- Le port publié reste accessible depuis l'hôte (et depuis le LAN uniquement si tu changes explicitement l'adresse de bind). L'isolation concerne les connexions sortantes du conteneur.
- La CI vérifie l'absence de ressources distantes, que le port publié fonctionne, que le bridge ne fait pas de NAT sortant et que les requêtes TCP/DNS externes échouent.

## Images et taille de l'image Docker

- Une seule image de paysage est chargée à la fois.
- Les 24 originaux JPG/PNG restent dans le dépôt et sont convertis en WebP pendant le build (qualité 80, largeur maximale de 1 920 px).
- L'image finale ne contient que les 24 WebP : la galerie mesurée lors de la CI doit rester sous 15 Mio, sans fichier supérieur à 2 Mio.
- Le runtime est construit sur Alpine minimal et ne contient que Nginx, sa configuration, les fichiers statiques et les WebP. Aucun Node, npm ou outil de conversion n'est livré.
- Le budget CI de l'image Docker compressée est de 20 MB.

Aucune conversion, compression, requête Internet ou tâche de fond n'a lieu pendant le fonctionnement.

## Limites d'exécution

Docker Compose limite ORBIT à **0,05 vCPU, 32 Mio de RAM sans swap, 8 processus et 16 connexions HTTP**. Nginx utilise un seul worker. Le conteneur tourne en UID non-root, en lecture seule, avec seulement 1 Mio de `tmpfs`, sans capacités Linux et avec `no-new-privileges`.

```bash
docker compose up -d --build
docker stats orbit-personal-cloud
```

La CI démarre le conteneur sous ces mêmes limites, vérifie le health check, sert les images WebP, effectue un petit burst de requêtes parallèles, contrôle la mémoire réelle et confirme l'absence d'accès réseau sortant.
