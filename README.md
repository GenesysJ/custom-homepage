# ORBIT — Personal Cloud

**Un tableau de bord personnel pour accéder rapidement à tes applications auto-hébergées.**

[![CI](https://github.com/GenesysJ/custom-homepage/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/GenesysJ/custom-homepage/actions/workflows/ci.yml)
[![CodeQL](https://github.com/GenesysJ/custom-homepage/actions/workflows/codeql.yml/badge.svg?branch=main)](https://github.com/GenesysJ/custom-homepage/actions/workflows/codeql.yml)
[![Docker Publish](https://github.com/GenesysJ/custom-homepage/actions/workflows/docker-release.yml/badge.svg?branch=main)](https://github.com/GenesysJ/custom-homepage/actions/workflows/docker-release.yml)
[![GHCR](https://img.shields.io/badge/Container-GHCR-2496ED?logo=docker&logoColor=white)](https://github.com/GenesysJ/custom-homepage/pkgs/container/custom-homepage)

ORBIT est une page d'accueil bilingue (français / anglais), conçue pour un NAS, un mini-PC ou un serveur personnel. Elle regroupe les liens vers tes services dans une interface légère, sans framework, dépendance npm ni base de données.

## Fonctionnalités

- 13 services préconfigurés : Jellyfin, Immich, Nextcloud, Home Assistant, Grafana et autres.
- Recherche, catégories, tri alphabétique et favoris enregistrés dans le navigateur.
- Thèmes clair et sombre, interface mobile et raccourci clavier `Ctrl/⌘ + K`.
- Galerie de 24 paysages locaux, optimisés en WebP au build. Aucun CDN, image distante ou accès Internet.
- Serveur Nginx statique minimal en production, conteneur Docker isolé sur un réseau interne sans sortie Internet. Node.js sert uniquement au développement et aux tests.

ORBIT est un catalogue de raccourcis : il n'installe pas les applications et ne vérifie pas leur disponibilité. Chaque service conserve sa propre authentification.

## Installation avec Docker Compose

Prérequis : Docker Engine et le plugin Docker Compose.

```bash
git clone https://github.com/GenesysJ/custom-homepage.git
cd custom-homepage
```

Dans `config.js`, remplace `nas.local` par le nom DNS ou l'adresse IP de ton serveur, puis ajuste les ports si nécessaire.

Construis et démarre ORBIT :

```bash
docker compose up -d --build
```

Ouvre [http://localhost:8088](http://localhost:8088). Par défaut, le port est accessible uniquement depuis le serveur (`127.0.0.1`).

Pour autoriser l'accès depuis ton réseau local, configure d'abord ton pare-feu, puis lance :

```bash
ORBIT_BIND_ADDRESS=0.0.0.0 docker compose up -d --build
```

N'expose pas directement ce port sur Internet. Pour un accès distant, utilise un VPN ou un reverse proxy HTTPS correctement authentifié.

## Utiliser l'image publiée sur GHCR

Les images sont publiées sur [GitHub Container Registry](https://github.com/GenesysJ/custom-homepage/pkgs/container/custom-homepage).

Pour installer ou mettre à jour la version courante :

```bash
docker compose pull
docker compose up -d --no-build
```

Pour épingler une version précise :

```bash
ORBIT_IMAGE_TAG=1.0.0 docker compose pull
ORBIT_IMAGE_TAG=1.0.0 docker compose up -d --no-build
```

Les tags de version sont conservés dans GHCR. Le tag `latest` suit la dernière publication réussie sur `main` ou d'une version. L'image publiée contient la configuration par défaut ; pour personnaliser `config.js`, construis l'image depuis le dépôt avec `docker compose up -d --build`.

## Configuration

Le catalogue des applications se trouve dans `config.js`. Modifie `nasHost` et, si besoin, les URL de chaque service.

**Ne place aucun secret dans `config.js`.** Ce fichier est envoyé au navigateur et ses URL sont visibles par les visiteurs. N'y ajoute ni mot de passe, ni clé API, ni cookie, ni jeton.

Les URL doivent être accessibles depuis le navigateur de chaque utilisateur. Les noms de services Docker comme `http://jellyfin:8096` ne sont généralement pas résolus depuis le navigateur.

## Développement et tests

Prérequis : Node.js 22 ou plus récent.

```bash
npm start
npm run check
npm test
docker compose config --quiet
```

Le serveur local écoute sur [http://localhost:8080](http://localhost:8080).

## Documentation complémentaire

- [Configurer les services](SERVICES.md)
- [Sécurité et limites](SECURITY.md)
- [Sources et crédits des paysages](LANDSCAPE_SOURCES.md)
- [Audit technique](AUDIT.md)
- [Performances](PERFORMANCE.md)
- [Publier une version](RELEASING.md)
