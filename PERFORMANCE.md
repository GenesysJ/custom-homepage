# ORBIT — performances

ORBIT est un petit portail Node.js sans framework. Il ne consulte pas les applications en arrière-plan et ne fait aucun polling.

## Utilisation

- Les recherches, catégories, tris, favoris, préférences et traductions sont gérés côté navigateur.
- Une seule image de paysage est utilisée à la fois dans la bannière.
- Les **24 fichiers JPG/PNG locaux** sont servis depuis le conteneur ; les 8 scènes Unsplash sont chargées directement par le navigateur.
- Les images locales sont transmises en flux avec `createReadStream`, sans lecture intégrale préalable en mémoire.
- Les images Unsplash utilisent un `srcset` 1280 / 1920 / 3840 pour adapter la définition à l'écran.
- En cas d'échec d'une image distante, ORBIT bascule sur une image locale existante.
- Aucun appel périodique ni requête de statut n'est envoyé aux applications.

## Docker

Le conteneur est volontairement limité à 0,25 vCPU, 64 Mio de mémoire et 32 processus dans Docker Compose. Il tourne en utilisateur non-root et utilise un système de fichiers en lecture seule. La diffusion en flux évite de mettre en mémoire les gros PNG/JPEG complets, même lorsque plusieurs visiteurs chargent la galerie.

```bash
docker compose up -d --build
docker stats orbit-personal-cloud
```

## Image publiée

GitHub Actions construit des images multiarchitecture `linux/amd64` et `linux/arm64` et publie le tag `latest` après la validation de la branche principale, ainsi que les tags versionnés `v*`. La construction embarque les 24 images locales et n'a pas besoin d'un volume persistant.
