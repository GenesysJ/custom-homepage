# ORBIT — performances et isolation

ORBIT est un portail statique servi par un petit processus Node.js. Il ne consulte pas les applications en arrière-plan, n'effectue aucun polling et ne lance aucune tâche périodique côté serveur.

## Zéro accès Internet

- Les 24 paysages sont locaux ; aucun CDN, Unsplash, Google Fonts ou autre hôte externe n'est utilisé.
- La CSP limite images et connexions à `'self'`.
- Le conteneur est attaché à un réseau Docker `internal: true`, sans route de sortie.
- Le port publié reste accessible depuis l'hôte (et depuis le LAN uniquement si tu changes explicitement l'adresse de bind). L'isolation concerne les connexions sortantes du conteneur.
- La CI vérifie l'absence de requêtes externes dans les sources, l'isolation du réseau, plusieurs connexions TCP vers Internet et une requête DNS UDP externe.

## Images et taille de l'image Docker

- Une seule image de paysage est chargée à la fois.
- Les 24 originaux JPG/PNG restent dans le dépôt et sont convertis en WebP pendant le build (qualité 80, largeur maximale de 1 920 px).
- L'image finale ne contient que les 24 WebP : la galerie mesurée lors de la CI doit rester sous 15 Mio, sans fichier supérieur à 2 Mio.
- Le runtime est construit sur Alpine minimal et ne contient que le binaire Node, les bibliothèques nécessaires, le serveur, les fichiers de la page et les WebP. npm et les outils de conversion ne sont pas livrés.
- Le budget CI de l'image Docker compressée est de 50 MB.

Aucune conversion, compression, requête Internet ou tâche de fond n'a lieu pendant le fonctionnement.

## Limites d'exécution

Docker Compose limite ORBIT à **0,10 vCPU, 48 Mio de RAM sans swap, 16 processus et 16 connexions HTTP**. Le tas V8 est plafonné à 24 Mio. Le conteneur tourne en UID non-root, en lecture seule, sans capacités Linux et avec `no-new-privileges`.

```bash
docker compose up -d --build
docker stats orbit-personal-cloud
```

La CI démarre le conteneur sous ces mêmes limites, vérifie le health check, sert les images WebP, effectue un petit burst de requêtes parallèles, contrôle la mémoire réelle et confirme l'absence d'accès réseau sortant.
