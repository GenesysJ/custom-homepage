# ORBIT — Demo Portal

ORBIT est un portail web bilingue (français / anglais), responsive et personnalisable. Cette variante est volontairement une **démo visuelle** : son catalogue contient uniquement des services fictifs, marqués **DÉMO**, sans URL et sans intégration applicative.

## Fonctionnalités

- Interface claire/sombre, navigation mobile et recherche instantanée.
- Catalogue de démonstration configurable, catégories, tri alphabétique et favoris.
- Cartes fictives non cliquables : aucune destination réseau n'est associée aux tuiles.
- Décor saisonnier avec images stockées dans le dépôt et servies localement.
- Serveur Node.js minimal, endpoint de santé et en-têtes HTTP défensifs.
- Image Docker non-root, système de fichiers en lecture seule et vérifications CI.

## Déployer sur Render

Le dépôt inclut un fichier `render.yaml` qui décrit un Web Service Docker avec le contrôle de santé `/api/health`.

1. Poussez la branche sur GitHub.
2. Dans Render, choisissez **New → Blueprint**.
3. Sélectionnez ce dépôt et laissez Render lire `render.yaml`.
4. Vérifiez la configuration et lancez la création du service.

Vous pouvez également créer un **Web Service** manuel : choisissez le dépôt et la branche à déployer, sélectionnez **Docker** comme environnement, gardez `Dockerfile` comme fichier de construction, et indiquez `/api/health` comme chemin de health check.

Le conteneur écoute sur `0.0.0.0` et utilise la variable `PORT` fournie par Render. Le service ne nécessite ni base de données, ni disque persistant, ni secret d'environnement. Les favoris et préférences sont stockés localement dans le navigateur de chaque visiteur.

> Les cartes DÉMO sont uniquement décoratives et ne remplacent pas un service réel. La présence de noms fictifs ne garantit pas l'acceptation d'un déploiement par un hébergeur : le respect des règles de la plateforme dépend aussi de l'usage réel du service. En cas de suspension ou de restriction, consultez la notification Render et contactez leur support plutôt que de tenter de contourner la décision.

Documentation Render : [Web Services](https://render.com/docs/web-services), [Docker](https://render.com/docs/docker), [Blueprint Specification](https://render.com/docs/blueprint-spec).

## Lancer en local

Prérequis : Node.js 22 ou plus récent.

```bash
npm start
```

Ouvrez ensuite [http://localhost:8080](http://localhost:8080).

Pour vérifier le code et le catalogue :

```bash
npm run check
npm test
```

## Personnaliser les cartes

Le catalogue se trouve dans `config.js`. Les cartes fournies utilisent `demo: true` et ne déclarent aucun champ `url`. Le validateur refuse toute URL sur une carte DÉMO, afin que le badge corresponde à un comportement réel : elle ne peut pas ouvrir de destination.

Pour documenter le schéma et ajouter une carte de démonstration, consultez [SERVICES.md](SERVICES.md). N'ajoutez aucun mot de passe, jeton, clé API ou autre secret dans le code ou dans une URL.

## Sécurité et limites

- Le rôle ORBIT masque certaines cartes dans l'interface, mais ne constitue pas un contrôle d'accès pour une application externe.
- Les cartes DÉMO ne réalisent aucune connexion, aucun téléchargement et aucun appel API vers un service tiers.
- Le serveur ne stocke pas de données de compte. Les préférences sont conservées dans le stockage local du navigateur.
- La configuration Docker Compose locale et la configuration Render sont deux modes de déploiement distincts.

Voir [SECURITY.md](SECURITY.md) et [AUDIT.md](AUDIT.md) pour les détails.
