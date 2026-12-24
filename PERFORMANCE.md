# ORBIT — performances et déploiement

ORBIT est un petit frontend statique. La page n'interroge pas les applications en arrière-plan et ne fait aucun polling.

## Utilisation courante

- Une feuille CSS, un script principal, le catalogue et le sélecteur de scènes sont chargés au démarrage.
- Les recherches, filtres, tris, favoris, préférences et traductions sont calculés dans le navigateur.
- Une seule image de paysage est utilisée à la fois dans la bannière.
- Les 20 photos locales sont servies depuis le site ; les 8 scènes Unsplash sont chargées depuis leur CDN uniquement lorsqu'elles sont sélectionnées.
- Aucun appel périodique ni requête de statut n'est envoyé aux applications.

## Render Static Site

Le site est construit par `npm run build` puis le dossier `dist/` est publié sur le CDN de Render. Il n'y a pas de serveur Node maintenu en mémoire, de conteneur, de worker, de base de données ou de disque persistant pour cette variante.

La taille du dépôt et du dossier publié dépend principalement des 20 photographies locales. Les images Unsplash sont demandées au maximum en 3 840 px de large ; le CDN ne peut pas créer des détails au-delà de la résolution source.

## Installation locale / Docker

Le serveur Node et Docker restent présents pour un hébergement personnel. Le mode Docker Compose limite volontairement les ressources du conteneur et publie le port hôte `8088` vers `10000` à l'intérieur du conteneur.

```bash
npm run check
npm test
docker compose up -d --build
```

Les plafonds Docker locaux ne s'appliquent pas au Static Site Render. Le navigateur du visiteur et l'accès réseau à son NAS déterminent la vitesse réelle d'ouverture des liens vers les applications.
