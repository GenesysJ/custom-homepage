# ORBIT — Personal Cloud

ORBIT est un tableau de bord personnel bilingue (français / anglais) pour ouvrir rapidement les applications auto-hébergées sur ton NAS, mini-PC ou serveur maison. Il est volontairement léger : HTML, CSS et JavaScript natifs, sans framework ni dépendances à installer.

## Ce que contient le portail

- **13 raccourcis réels et configurables** : Jellyfin, Navidrome, Immich, Nextcloud, Paperless-ngx, Vikunja, Mealie, Home Assistant, Vaultwarden, Portainer, Grafana, Uptime Kuma et Syncthing.
- Catégories, recherche instantanée, tri alphabétique et favoris mémorisés dans le navigateur.
- Interface bilingue, thèmes sombre et clair, navigation mobile et raccourci clavier `Ctrl/⌘ + K`.
- Une galerie de 28 paysages : 20 photographies locales haute résolution et 8 images Unsplash chargées à la demande, avec crédits et pages sources.
- Aucun compte, mot de passe, secret, base de données, polling ou appel API vers les applications.

Les applications sont des raccourcis : ORBIT ne les installe pas, ne les héberge pas et ne vérifie pas leur disponibilité. Chaque application conserve son propre système d'authentification.

## Configurer les URL

Ouvre `config.js` et adapte :

```js
nasHost: "nas.local"
```

Remplace `nas.local` par le nom DNS ou l'adresse IP de ton serveur, puis ajuste les ports dans chaque entrée si ton installation utilise des valeurs différentes. Tu peux aussi mettre une URL de reverse proxy, par exemple `https://photos.mondomaine.fr`.

Les ports présents dans le catalogue sont des **valeurs de départ courantes**, pas une détection automatique. Ils ne seront joignables que depuis un appareil qui peut atteindre ton réseau local ou ton VPN. Pour un accès distant, privilégie un VPN ou un reverse proxy HTTPS correctement authentifié.

N'inscris jamais de nom d'utilisateur, mot de passe, clé API, cookie ou jeton dans `config.js`. Ce fichier est envoyé au navigateur et ses URL sont donc visibles aux visiteurs du portail.

## Déployer sur Render (site statique)

Le dépôt contient un Blueprint `render.yaml` qui publie le dossier `dist/` comme **Static Site**. Render sert alors uniquement les fichiers du portail via son CDN ; aucun serveur Node, conteneur Docker, worker ou processus d'application ne tourne pour ce site.

1. Pousse la branche que tu souhaites publier sur GitHub.
2. Dans Render, ouvre **New → Blueprint** ou **New → Static Site**.
3. Connecte ce dépôt et choisis la branche à déployer.
4. Si tu crées le site manuellement, utilise :
   - Build command : `npm run build`
   - Publish directory : `dist`
5. Vérifie les paramètres, puis lance la publication.

Le Blueprint configure également des en-têtes HTTP défensifs et les aperçus de pull request. La documentation Render décrit les Static Sites comme des frontends servis depuis un CDN global : [Static Sites](https://render.com/docs/static-sites) et [Blueprint Specification](https://render.com/docs/blueprint-spec).

**Important sur le bannissement Render :** ce changement d'architecture ne contourne pas une suspension de compte ni une décision de modération. Il ne garantit pas que Render acceptera ton compte ou ton dépôt. Si tu reçois encore une suspension, conserve le message exact et contacte [support@render.com](mailto:support@render.com) ou le support Render ; ne masque pas l'usage réel et ne crée pas de compte de remplacement pour contourner la décision.

Le tableau de bord statique est hébergé par Render, mais les liens vers tes applications pointent vers ton infrastructure. Le navigateur de l'utilisateur doit pouvoir résoudre et joindre ces adresses ; un service en `nas.local` ne devient pas accessible depuis Internet simplement parce que la page ORBIT est publiée.

## Lancer en local

Prérequis : Node.js 22 ou plus récent.

```bash
npm run build
```

Le résultat est généré dans `dist/`. Pour l'aperçu avec le petit serveur local inclus :

```bash
npm start
```

Ouvre ensuite [http://localhost:8080](http://localhost:8080).

Pour lancer tous les contrôles :

```bash
npm run check
npm test
```

Le déploiement Docker/Compose reste disponible pour héberger ORBIT toi-même sur ton serveur, indépendamment de Render.

## Personnaliser le catalogue

Le catalogue est centralisé dans `config.js`. Chaque service comporte un identifiant, un nom, une catégorie, une icône, une couleur d'accent, une URL et deux descriptions. Le schéma est validé par `npm run validate:services`.

Les catégories disponibles sont `media`, `photos`, `productivity`, `home`, `security` et `infrastructure`. Consulte [SERVICES.md](SERVICES.md) pour le modèle d'une entrée et les précautions d'URL.

## Images et crédits

Les 20 images Pexels conservées dans le dépôt sont livrées en JPEG 3 840 px de large. Les 8 nouvelles scènes Unsplash utilisent des URL d'images avec une largeur demandée de 3 840 px ; la définition finale dépend de la résolution source disponible. Les crédits et les pages sources sont répertoriés dans [LANDSCAPE_SOURCES.md](LANDSCAPE_SOURCES.md).

- [Licence Pexels](https://www.pexels.com/license/)
- [Licence Unsplash](https://unsplash.com/license)

## Sécurité et limites

- Le portail n'est pas une passerelle, un VPN, un reverse proxy ni un gestionnaire d'identité.
- Les cartes masquent seulement des URL ; elles ne protègent pas les applications.
- Les URL du catalogue sont publiques pour toute personne pouvant charger la page.
- Les applications doivent rester protégées par leur propre authentification.
- Le navigateur doit avoir accès à l'hôte et au port de chaque service.

Voir [SECURITY.md](SECURITY.md), [AUDIT.md](AUDIT.md) et [PERFORMANCE.md](PERFORMANCE.md).
