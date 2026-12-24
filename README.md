# ORBIT — Personal Cloud

<div align="center">

**Ton espace personnel, tous tes services à portée de clic.**

</div>

## Badges

**Workflows et sécurité**

[![CI](https://github.com/GenesysJ/custom-homepage/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/GenesysJ/custom-homepage/actions/workflows/ci.yml)
[![CodeQL](https://github.com/GenesysJ/custom-homepage/actions/workflows/codeql.yml/badge.svg?branch=main)](https://github.com/GenesysJ/custom-homepage/actions/workflows/codeql.yml)
[![Docker Publish](https://github.com/GenesysJ/custom-homepage/actions/workflows/docker-release.yml/badge.svg?branch=main)](https://github.com/GenesysJ/custom-homepage/actions/workflows/docker-release.yml)
[![OpenSSF Scorecard](https://api.scorecard.dev/projects/github.com/GenesysJ/custom-homepage/badge)](https://scorecard.dev/viewer/?uri=github.com/GenesysJ/custom-homepage)
[![Dependabot](https://img.shields.io/badge/Dependabot-enabled-025E8C?logo=dependabot&logoColor=white)](.github/dependabot.yml)

**Activité et statistiques GitHub**

[![Stars](https://img.shields.io/github/stars/GenesysJ/custom-homepage?style=flat-square&logo=github)](https://github.com/GenesysJ/custom-homepage/stargazers)
[![Forks](https://img.shields.io/github/forks/GenesysJ/custom-homepage?style=flat-square&logo=github)](https://github.com/GenesysJ/custom-homepage/forks)
[![Watchers](https://img.shields.io/github/watchers/GenesysJ/custom-homepage?style=flat-square&logo=github)](https://github.com/GenesysJ/custom-homepage/watchers)
[![Contributors](https://img.shields.io/github/contributors/GenesysJ/custom-homepage?style=flat-square)](https://github.com/GenesysJ/custom-homepage/graphs/contributors)
[![Last commit](https://img.shields.io/github/last-commit/GenesysJ/custom-homepage?style=flat-square&logo=git)](https://github.com/GenesysJ/custom-homepage/commits/main)
[![Commit activity](https://img.shields.io/github/commit-activity/m/GenesysJ/custom-homepage?style=flat-square)](https://github.com/GenesysJ/custom-homepage/graphs/commit-activity)
[![Top language](https://img.shields.io/github/languages/top/GenesysJ/custom-homepage?style=flat-square)](https://github.com/GenesysJ/custom-homepage)
[![Repository size](https://img.shields.io/github/repo-size/GenesysJ/custom-homepage?style=flat-square)](https://github.com/GenesysJ/custom-homepage)
[![Open issues](https://img.shields.io/github/issues/GenesysJ/custom-homepage?style=flat-square)](https://github.com/GenesysJ/custom-homepage/issues)
[![Open PRs](https://img.shields.io/github/issues-pr/GenesysJ/custom-homepage?style=flat-square)](https://github.com/GenesysJ/custom-homepage/pulls)
[![Version](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2FGenesysJ%2Fcustom-homepage%2Fmain%2Fpackage.json&query=%24.version&label=version&style=flat-square&color=5865F2)](package.json)

**Technologies et fonctionnalités**

[![Node.js 22+](https://img.shields.io/badge/Node.js-22%2B-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![JavaScript](https://img.shields.io/badge/JavaScript-Vanilla-F7DF1E?logo=javascript&logoColor=black)](https://developer.mozilla.org/docs/Web/JavaScript)
[![npm dependencies](https://img.shields.io/badge/npm_dependencies-0-2ea44f?logo=npm&logoColor=white)](package.json)
[![Services](https://img.shields.io/badge/Services-13-6f42c1)](SERVICES.md)
[![Landscapes](https://img.shields.io/badge/Landscapes-32-0d9488)](LANDSCAPE_SOURCES.md)
[![Languages](https://img.shields.io/badge/Languages-FR%20%7C%20EN-2563eb)](README.md)
[![Self hosted](https://img.shields.io/badge/Deployment-self--hosted-475569)](README.md)
[![No database](https://img.shields.io/badge/Database-none-64748b)](AUDIT.md)

**Conteneur et distribution**

[![GHCR](https://img.shields.io/badge/Container-GHCR-2496ED?logo=docker&logoColor=white)](https://github.com/GenesysJ/custom-homepage/pkgs/container/custom-homepage)
[![Platforms](https://img.shields.io/badge/Platforms-amd64%20%7C%20arm64-2496ED?logo=docker&logoColor=white)](.github/workflows/docker-release.yml)
[![SBOM](https://img.shields.io/badge/SBOM-generated-2563eb?logo=artifacthub&logoColor=white)](.github/workflows/docker-release.yml)
[![Build provenance](https://img.shields.io/badge/Build_provenance-enabled-0f766e)](.github/workflows/docker-release.yml)
[![Read only](https://img.shields.io/badge/Container-read--only-16a34a)](docker-compose.yml)
[![No egress](https://img.shields.io/badge/Container-no--egress-16a34a)](docker-compose.yml)

ORBIT est un tableau de bord personnel bilingue (français / anglais) pour ouvrir rapidement les applications auto-hébergées sur ton NAS, mini-PC ou serveur maison. Il est volontairement léger : HTML, CSS et JavaScript natifs, sans framework ni dépendances npm.

## Fonctionnalités

- 13 applications configurables : Jellyfin, Navidrome, Immich, Nextcloud, Paperless-ngx, Vikunja, Mealie, Home Assistant, Vaultwarden, Portainer, Grafana, Uptime Kuma et Syncthing.
- Catégories, recherche instantanée, tri alphabétique et favoris mémorisés dans le navigateur.
- Interface bilingue, thèmes sombre et clair, navigation mobile et raccourci clavier `Ctrl/⌘ + K`.
- **32 paysages** : 24 images locales JPG/PNG et 8 scènes Unsplash chargées à la demande, avec crédits pour les sources distantes.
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

Le conteneur tourne en utilisateur non-root, avec système de fichiers en lecture seule, capacités Linux supprimées, limites CPU/mémoire/processus, et réseau Docker sans sortie Internet depuis le conteneur. Les images Unsplash sont chargées directement par le navigateur du visiteur ; en cas d'échec, la galerie utilise une image locale.

## Image Docker publiée (GHCR)

Le workflow GitHub Actions publie automatiquement `ghcr.io/genesysj/custom-homepage:latest` après validation d'un push sur `main`. Les versions taguées `v*` publient également une image versionnée. Les images sont construites pour `linux/amd64` et `linux/arm64`, avec provenance et SBOM.

Pour utiliser l'image publiée au lieu de construire localement :

```bash
docker compose pull
docker compose up -d --no-build
```

Si le package GHCR est privé, connecte Docker à GitHub Container Registry avant le pull. Pour une installation construite directement depuis le code source, utilise `docker compose up -d --build`.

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

## Galerie et licences

Les 24 fichiers locaux présents dans `assets/landscapes/` sont utilisés directement par ORBIT ; les formats JPG et PNG sont servis en flux pour limiter la mémoire consommée par le serveur. Les 8 scènes Unsplash sont chargées via le CDN avec des tailles optimisées. Les crédits et les informations de provenance actuellement disponibles sont détaillés dans [LANDSCAPE_SOURCES.md](LANDSCAPE_SOURCES.md).

**À vérifier avant redistribution :** les 24 fichiers locaux ont été ajoutés au dépôt sans métadonnées de source ou de licence dans Git. Comme ce dépôt est public, assure-toi de disposer des droits nécessaires pour les publier et les redistribuer. Ne présume pas qu'une image trouvée sur Internet est libre de droits.

- [Licence Unsplash](https://unsplash.com/license)

## Documentation

- [Catalogue des services](SERVICES.md)
- [Sécurité et limites](SECURITY.md)
- [Audit technique](AUDIT.md)
- [Performances](PERFORMANCE.md)
- [Sources et crédits des paysages](LANDSCAPE_SOURCES.md)
