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
- Galerie de 24 paysages conservés dans Git, optimisés en WebP au build. Favicon SVG, icônes Unicode et styles sont locaux : aucun CDN, police distante, logo distant ou tracking.
- Nginx statique minimal en production, sans dépendance d'exécution ni appels réseau sortants. Le conteneur utilise un réseau Docker `internal: true` et démarre directement sans privilèges sous UID 10001.
- Port Docker lié exclusivement à `127.0.0.1`, publié dans le tailnet par Tailscale Serve (HTTPS). Aucun port ORBIT n'est exposé au LAN ou à Internet.

ORBIT est un catalogue de raccourcis : il n'installe pas les applications et ne vérifie pas leur disponibilité. Chaque service conserve sa propre authentification.

## Installation avec Docker Compose

Prérequis : Docker Engine et le plugin Docker Compose.

```bash
git clone https://github.com/GenesysJ/custom-homepage.git
cd custom-homepage
```

Le nom d'hôte des liens de services est automatiquement repris de l'URL Tailscale Serve (MagicDNS). Ajuste seulement les ports dans `config.js` si nécessaire.

Construis et démarre ORBIT :

```bash
docker compose up -d --build
```

Le port hôte est volontairement lié à `127.0.0.1:8088`. Pour l'exposer uniquement dans ton tailnet, configure Tailscale Serve sur le NAS :

```bash
tailscale serve --bg 8088
tailscale serve status
```

Ouvre l'URL HTTPS `https://<machine>.<tailnet>.ts.net` affichée par Tailscale Serve. Le service reste accessible aux appareils autorisés dans ton tailnet ; les règles ACL Tailscale continuent de s'appliquer. **N'utilise pas Tailscale Funnel** et ne modifie pas le binding Docker en `0.0.0.0`.

Pour retirer le partage privé :

```bash
tailscale serve reset
```

Tailscale Serve nécessite HTTPS et MagicDNS activés dans ton tailnet.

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

### Mises à jour ponctuelles

Aucune tâche cron de mise à jour n'est installée par défaut. Pour mettre à jour ORBIT, lance volontairement la récupération depuis l'hôte Docker :

```bash
docker compose pull
docker compose up -d --no-build
```

Le téléchargement GHCR utilise alors la connexion de l'hôte, uniquement pendant cette opération. Le conteneur ORBIT lui-même n'a pas de route par défaut et ne peut pas télécharger de mise à jour. Pour garder une image figée, épingle un tag de version ou un tag `sha-<commit>`. Le script `scripts/update-orbit.sh` reste facultatif et ne doit pas être planifié si tu ne souhaites aucune activité réseau automatique sur l'hôte.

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
