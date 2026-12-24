# ORBIT — performances

ORBIT est un petit portail Node.js sans framework. Il ne consulte pas les applications en arrière-plan et ne fait aucun polling.

## Utilisation

- Les recherches, catégories, tris, favoris, préférences et traductions sont gérés côté navigateur.
- Une seule image de paysage est utilisée à la fois dans la bannière ; aucune galerie n'est préchargée.
- Les 24 originaux JPG/PNG restent dans le dépôt, mais le build Docker les convertit en WebP (qualité 80, largeur maximale de 1 920 px).
- L'image finale ne contient que les 24 WebP optimisés, avec un budget CI de 15 Mio pour la galerie et 2 Mio maximum par image.
- Le serveur diffuse les fichiers en flux avec `createReadStream`, sans charger une image complète en mémoire.
- Les 8 scènes Unsplash sont livrées en WebP, avec une largeur maximale demandée de 1 920 px et un `srcset` 960 / 1 280 / 1 920.
- En cas d'échec d'une image distante, ORBIT bascule sur une image locale optimisée.
- Aucun appel périodique ni requête de statut n'est envoyé aux applications. Le minuteur côté navigateur ne met à jour que l'heure et le libellé de bienvenue une fois par minute.

Le lancement direct avec `npm start` continue de servir les originaux depuis le dépôt pour faciliter le développement. Le profil WebP est activé dans l'image Docker, sans conversion ni consommation CPU pendant l'exécution.

## Docker

Le conteneur est limité à 0,25 vCPU, 64 Mio de mémoire sans swap, 32 processus et 32 connexions simultanées dans Docker Compose. Il tourne en utilisateur non-root et utilise un système de fichiers en lecture seule. La diffusion en flux et la conversion des images au moment du build évitent de charger ou de convertir des images lourdes pendant le fonctionnement.

```bash
docker compose up -d --build
docker stats orbit-personal-cloud
```

## Image publiée

GitHub Actions construit des images multiarchitecture `linux/amd64` et `linux/arm64` et publie le tag `latest` après validation de la branche principale, ainsi que les tags versionnés. La suite CI contrôle le type MIME, la taille et le nombre des fichiers WebP réellement présents dans le conteneur.
