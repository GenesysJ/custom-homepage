# ORBIT — Personal Cloud

ORBIT est un tableau de bord personnel bilingue (français / anglais) pour ouvrir rapidement les applications auto-hébergées sur ton NAS, mini-PC ou serveur maison. Il est volontairement léger : HTML, CSS et JavaScript natifs, sans framework ni dépendances à installer.

## Fonctionnalités

- 13 applications configurables : Jellyfin, Navidrome, Immich, Nextcloud, Paperless-ngx, Vikunja, Mealie, Home Assistant, Vaultwarden, Portainer, Grafana, Uptime Kuma et Syncthing.
- Catégories, recherche instantanée, tri alphabétique et favoris mémorisés dans le navigateur.
- Interface bilingue, thèmes sombre et clair, navigation mobile et raccourci clavier `Ctrl/⌘ + K`.
- 28 paysages : 20 photographies locales haute résolution et 8 scènes Unsplash chargées à la demande, avec crédits et pages sources.
- Pas de base de données, pas de polling des applications, pas d'API à configurer et pas de secret nécessaire.

Les applications sont des raccourcis : ORBIT ne les installe pas, ne les héberge pas et ne vérifie pas leur disponibilité. Chaque application conserve son propre système d'authentification.

## Déployer avec Docker Compose

Prérequis : Docker Engine avec le plugin Docker Compose.

1. Clone le dépôt sur ton NAS ou ton serveur.
2. Ouvre `config.js` et remplace `nas.local` par le nom DNS ou l'adresse IP de ton serveur.
3. Vérifie les ports configurés pour tes applications.
4. Lance :

```bash
docker compose up -d --build
```

Le portail est accessible sur [http://localhost:8088](http://localhost:8088) depuis le serveur lui-même. Par défaut, Docker publie le port uniquement sur `127.0.0.1`, ce qui évite d'exposer le tableau de bord directement au réseau.

Pour autoriser l'accès depuis le LAN, configure une règle de pare-feu et démarre Compose avec une adresse de liaison adaptée :

```bash
ORBIT_BIND_ADDRESS=0.0.0.0 docker compose up -d --build
```

N'ouvre pas ce port directement sur Internet. Pour un accès distant, privilégie un VPN ou un reverse proxy HTTPS correctement authentifié.

Commandes utiles :

```bash
docker compose logs -f
docker compose ps
docker compose restart
docker compose down
docker compose up -d --build
```

Le conteneur tourne en utilisateur non-root, avec système de fichiers en lecture seule, capacités Linux supprimées, limites CPU/mémoire/processus, et réseau Docker sans sortie Internet depuis le conteneur. Les images Unsplash sont chargées directement par le navigateur du visiteur ; en cas d'échec, la galerie utilise une photo locale.

## Image Docker publiée (GHCR)

Le workflow GitHub Actions publie automatiquement `ghcr.io/genesysj/custom-homepage:latest` après validation d'un push sur `main`. Les versions taguées `v*` publient également une image versionnée. Les images sont construites pour `linux/amd64` et `linux/arm64`, avec provenance et SBOM.

Pour utiliser l'image publiée au lieu de construire localement :

```bash
docker pull ghcr.io/genesysj/custom-homepage:latest
docker run -d \
  --name orbit-personal-cloud \
  --restart unless-stopped \
  -p 127.0.0.1:8088:10000 \
  ghcr.io/genesysj/custom-homepage:latest
```

Si le package GHCR est privé, connecte Docker à GitHub Container Registry avant le pull. Pour le premier lancement ou pour une installation sans accès au registre, utilise plutôt `docker compose up -d --build` depuis le dépôt.

## Configurer les applications

Le catalogue est centralisé dans `config.js`. Remplace :

```js
nasHost: "nas.local"
```

par le nom DNS ou l'adresse IP réellement utilisé par tes appareils, puis ajuste les ports si ton installation diffère. Tu peux aussi remplacer l'URL d'une application par une adresse de reverse proxy, par exemple `https://photos.example.net`.

Les ports du catalogue sont des valeurs de départ courantes, pas une détection automatique. Ils ne seront joignables que depuis un appareil qui peut atteindre ton réseau local ou ton VPN. Les noms de services Docker comme `http://jellyfin:8096` ne sont généralement pas résolus par le navigateur du visiteur.

**Sécurité :** `config.js` est envoyé au navigateur et ses URL sont donc visibles aux visiteurs du portail. N'y inscris jamais de nom d'utilisateur, mot de passe, clé API, cookie, jeton ou URL signée. ORBIT n'est ni un VPN, ni une passerelle, ni un reverse proxy, ni un SSO. Chaque application doit conserver ses propres mécanismes d'authentification.

## Développement et tests

Prérequis : Node.js 22 ou plus récent.

```bash
npm start
```

Ouvre ensuite [http://localhost:8080](http://localhost:8080).

Pour lancer tous les contrôles :

```bash
npm run check
npm test
docker compose config --quiet
docker compose up -d --build
```

## Images et crédits

Les 20 images Pexels conservées dans le dépôt sont livrées en JPEG de 3 840 px de large. Les 8 nouvelles scènes Unsplash demandent une version optimisée allant jusqu'à 3 840 px ; la résolution finale dépend de la source originale. Chaque scène expose son crédit et un lien vers sa page source dans [LANDSCAPE_SOURCES.md](LANDSCAPE_SOURCES.md).

- [Licence Pexels](https://www.pexels.com/license/)
- [Licence Unsplash](https://unsplash.com/license)

## Documentation

- [Catalogue des services](SERVICES.md)
- [Sécurité et limites](SECURITY.md)
- [Audit technique](AUDIT.md)
- [Performances](PERFORMANCE.md)
- [Sources des paysages](LANDSCAPE_SOURCES.md)
