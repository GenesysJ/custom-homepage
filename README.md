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
- Serveur Nginx statique minimal en production, bridge Docker sans NAT sortant et DNS externe bloqué. Node.js sert uniquement au développement et aux tests.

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

Pour que ce choix soit conservé lors des mises à jour planifiées, place `ORBIT_BIND_ADDRESS=0.0.0.0` dans un fichier local `.env` à côté de `docker-compose.yml`. Une variable passée ponctuellement à une commande n'est pas transmise à cron.

N'expose pas directement ce port sur Internet. Pour un accès distant, utilise un VPN ou un reverse proxy HTTPS correctement authentifié.

## Utiliser l'image publiée sur GHCR

Les images sont publiées sur [GitHub Container Registry](https://github.com/GenesysJ/custom-homepage/pkgs/container/custom-homepage). Docker Compose utilise `latest` par défaut. Ce tag mobile suit la dernière publication réussie sur `main` ou sur une version ; les tags `sha-<commit>` et les tags SemVer restent disponibles pour épingler une version précise.

Pour installer ou mettre à jour manuellement la dernière version :

```bash
docker compose pull
docker compose up -d --no-build
```

Pour épingler une version précise, par exemple un commit publié :

```bash
ORBIT_IMAGE_TAG=sha-<commit> docker compose pull
ORBIT_IMAGE_TAG=sha-<commit> docker compose up -d --no-build
```

L'image publiée contient la configuration par défaut ; pour personnaliser `config.js`, construis l'image depuis le dépôt avec `docker compose up -d --build`.

### Mise à jour automatique chaque nuit

Le script `scripts/update-orbit.sh` met à jour le conteneur depuis l'hôte Docker. Il n'ajoute aucun conteneur permanent et ne tourne pas en arrière-plan : il s'exécute uniquement lorsqu'il est lancé par le planificateur du NAS.

Teste-le une première fois depuis le dépôt :

```bash
sh scripts/update-orbit.sh
```

Pour l'exécuter chaque nuit à 4 h, ajoute cette tâche à la crontab de l'utilisateur qui a accès à Docker (remplace le chemin par celui du dépôt sur ton NAS) :

```cron
0 4 * * * /bin/sh /chemin/vers/custom-homepage/scripts/update-orbit.sh
```

Le script sauvegarde l'image réellement utilisée sous le tag local `rollback`, récupère `latest`, applique la mise à jour puis vérifie l'endpoint HTTP local. Si la nouvelle image ne répond pas correctement dans le délai prévu, il restaure automatiquement l'image précédente. Une erreur pendant le téléchargement laisse le conteneur actuel en place.

Pour revenir manuellement à la dernière image sauvegardée localement :

```bash
ORBIT_IMAGE_TAG=rollback docker compose up -d --no-build
```

Les tags SHA publiés sur GHCR restent également disponibles pour un retour arrière vers un commit précis. Le téléchargement est effectué par Docker sur l'hôte ; le conteneur ORBIT conserve son isolation réseau sans accès Internet sortant.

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
