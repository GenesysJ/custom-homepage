# ORBIT — NAS Portal

[![CI](https://github.com/GenesysJ/custom-homepage/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/GenesysJ/custom-homepage/actions/workflows/ci.yml) [![CodeQL](https://github.com/GenesysJ/custom-homepage/actions/workflows/codeql.yml/badge.svg?branch=main)](https://github.com/GenesysJ/custom-homepage/actions/workflows/codeql.yml)

**ORBIT** est une homepage premium, bilingue (français / anglais) et responsive pour centraliser les applications d'un NAS. Elle fonctionne sans bibliothèque JavaScript externe.

## Fonctionnalités

- Interface claire / sombre, navigation mobile et recherche instantanée.
- Catalogue configurable, catégories, tri alphabétique et favoris.
- Navigation d'administration masquée aux sessions utilisateur standard.
- Décor dynamique : 12 véritables illustrations paysagères sous licence CC0, sélection aléatoire selon la saison et l'heure ; aperçu manuel et mode automatique.
- Choix de l'hémisphère nord ou sud, sans API météo ; les images sont hébergées par FreeSVG et nécessitent une connexion Internet.
- Serveur Node.js minimal, en-têtes HTTP défensifs et endpoint de session optionnel.
- Conteneur Docker non-root, système de fichiers en lecture seule et CI.
- Publication multi-architecture GHCR à chaque tag Git de version.

## Démarrage rapide

Prérequis : Docker avec le plugin Compose, ou Node.js 26 LTS recommandé (Node.js 22+ reste compatible pour un lancement manuel).

### Docker Compose

1. Personnalisez les URL dans `config.js` (remplacez `nas.local` et les domaines d'exemple).
2. Lancez :

```bash
docker compose up -d --build
```

3. Depuis le NAS lui-même, ouvrez `http://127.0.0.1:8088`.

Dans le conteneur, Node écoute sur `0.0.0.0`, mais Compose publie le port sur `127.0.0.1` par défaut. C'est adapté à un reverse proxy installé sur l'hôte. Pour exposer le portail sur une interface réseau, définissez explicitement `ORBIT_BIND_ADDRESS=0.0.0.0` et protégez l'accès avec le pare-feu et votre réseau de confiance.

Pour les autres appareils du LAN, exposez explicitement le port (`ORBIT_BIND_ADDRESS=0.0.0.0 docker compose up -d --build`) uniquement avec des règles de pare-feu adaptées. Pour un reverse proxy dans un autre conteneur, préférez un réseau Docker commun et `expose: ["8080"]` plutôt qu'un port hôte accessible à tout le LAN.

### Node.js

```bash
npm start
```

Puis ouvrez `http://localhost:8080`. Le serveur écoute sur `127.0.0.1` par défaut. Pour un accès LAN explicite et protégé par le pare-feu : `HOST=0.0.0.0 npm start`.

### Tests

```bash
npm run check
npm test
```

## CI et analyse de sécurité

Les badges en haut de ce README reflètent automatiquement le dernier résultat des workflows sur `main` :

- **CI** : vérifie la syntaxe, le catalogue de services, les tests unitaires et HTTP, construit l'image Docker, lance un test sous les limites CPU/RAM d'ORBIT et valide Docker Compose.
- **CodeQL** : analyse statiquement le JavaScript/TypeScript lors des pull requests, des mises à jour de `main` et chaque semaine. Le rapport SARIF est conservé comme artefact GitHub Actions pendant 14 jours. La publication des alertes dans l'onglet *Security* nécessite l'activation de *Code scanning* dans les paramètres du dépôt.

## Décor paysager automatique

Le décor est **automatique dès l'ouverture** : ORBIT sélectionne au hasard parmi 12 véritables illustrations paysagères publiées sur FreeSVG sous licence CC0. Les images couvrent des ambiances de campagne, de hameau, de montagne, de lac, de forêt et de littoral, dans un style d'illustration plat et coloré.

Le visuel sélectionné reste stable pendant le créneau courant. La lumière et une légère teinte de couleur évoluent selon la saison et le moment de la journée du navigateur. Les images originales ne sont ni dessinées ni générées par le projet : elles sont chargées depuis `freesvg.org`. Une connexion Internet est donc nécessaire pour les afficher ; en cas d'indisponibilité du site, le panneau conserve son fond de secours.

La saison est recalculée chaque minute à partir du calendrier local. Dans l'hémisphère nord, les repères calendaires sont :

| Saison | Dates de bascule |
| --- | --- |
| Printemps | 20 mars → 20 juin |
| Été | 21 juin → 22 septembre |
| Automne | 23 septembre → 20 décembre |
| Hiver | 21 décembre → 19 mars |

Ces dates fixes suivent les repères usuels des équinoxes et solstices ; elles constituent une approximation calendaire et non un calcul astronomique à la minute près. En hémisphère sud, les saisons sont automatiquement inversées.

La scène quotidienne suit également l'heure locale :

| Scène | Plage horaire |
| --- | --- |
| Aube | 05:00–09:59 |
| Journée | 10:00–16:59 |
| Coucher du soleil | 17:00–20:59 |
| Nuit | 21:00–04:59 |

Configuration dans `config.js` :

```js
seasonalBackgrounds: { enabled: true, hemisphere: "north" }
```

Utilisez `"south"` pour inverser les saisons. Le mode **AUTO** réactive la sélection date/heure après un aperçu manuel. Les boutons `‹` et `›` permettent de parcourir les 16 combinaisons saison/période ; chaque changement tire une autre image au hasard. Les œuvres originales et leurs pages de licence sont listées dans [LANDSCAPE_SOURCES.md](LANDSCAPE_SOURCES.md). Le choix manuel n'est pas mémorisé : au prochain chargement, ORBIT repart automatiquement sur la saison et la scène correspondant à la date locale.

## Ajouter un service

Le catalogue est centralisé dans `config.js` : une entrée suffit pour créer automatiquement une carte, sans modifier le HTML ni le CSS. Les règles, exemples et champs attendus sont documentés dans [SERVICES.md](SERVICES.md).

Après chaque ajout, lancez :

```bash
npm run check
npm test
```

Le contrôle `npm run check` valide aussi le schéma du catalogue, les URL, les rôles et les identifiants uniques. N'ajoutez jamais de mot de passe, clé API ou jeton dans une URL ou dans `config.js`.

## Rôles et sécurité — à lire

Le rôle ORBIT ne constitue **pas** une barrière d'accès aux applications : il masque ou affiche seulement des cartes. Les règles d'autorisation doivent être appliquées sur le reverse proxy et dans chaque application.

Par défaut, `GET /api/session` renvoie un utilisateur standard. Pour activer l'intégration reverse proxy, définissez `TRUST_PROXY_HEADERS=true` uniquement si ce proxy :
1. Authentifie chaque requête (SSO / MFA recommandé).
2. Supprime les en-têtes client `X-Portal-Role` et `X-Portal-User`.
3. Réinjecte ces en-têtes depuis l'identité authentifiée.
4. Est le seul chemin réseau possible vers le conteneur.

Dans ce mode, retirez le port publié directement et utilisez un réseau Docker privé avec `expose: ["8080"]`. Ne faites jamais confiance à ces en-têtes si les clients peuvent atteindre le conteneur directement.

Le serveur n'expose pas son code ni ses fichiers internes. Les API de session et santé ne sont jamais mises en cache ; les fichiers d'interface sont revalidés. La CSP n'autorise les images externes que depuis `https://freesvg.org`, sans ouvrir les scripts, les connexions ou les autres ressources à des domaines tiers. Aucun mot de passe, jeton API ou secret ne doit être ajouté à `config.js`. Voir [SECURITY.md](SECURITY.md).

## Publication Docker automatique sur GHCR

Le workflow de release se déclenche uniquement lorsqu'un tag Git commençant par `v` est poussé. Exemple pour publier la version `v1.0.1` :

```bash
git switch main
git pull origin main
git tag -a v1.0.1 -m "Release v1.0.1"
git push origin v1.0.1
```

Après réussite des tests, GitHub Actions construit les architectures `linux/amd64` et `linux/arm64`, puis publie **exactement deux tags Docker** :

- `ghcr.io/genesysj/custom-homepage:v1.0.1` — tag correspondant au tag Git poussé.
- `ghcr.io/genesysj/custom-homepage:latest` — alias de la dernière release publiée.

Exemple de récupération :

```bash
docker pull ghcr.io/genesysj/custom-homepage:v1.0.1
# ou
docker pull ghcr.io/genesysj/custom-homepage:latest
```

La CI de vérification est appelée comme prérequis obligatoire du workflow de release : aucune image n'est publiée si les vérifications, tests HTTP ou build Docker échouent. La publication inclut SBOM et provenance.

## Ressources et performances

ORBIT reste volontairement sans framework ni dépendance npm à l'exécution. Le serveur ne fait aucun polling des applications et le navigateur n'effectue qu'un appel de session au chargement ; l'horloge et le décor sont actualisés localement une fois par minute.

Le déploiement Compose limite ORBIT à **0,25 vCPU**, **64 Mio de RAM** et **32 processus**, avec une priorité CPU relative basse (`cpu_shares: 64`). Le tas V8 ancien est plafonné à 32 Mio et ORBIT reçoit une priorité OOM plus faible (score 500) en cas de pression mémoire globale. Jellyfin et les autres applications ne sont pas lancés ni limités par ORBIT. Ces valeurs sont des plafonds, pas une mesure de consommation réelle. Consultez [PERFORMANCE.md](PERFORMANCE.md) pour mesurer CPU/RAM sur votre NAS et interpréter les résultats.

## Personnalisation

Le fichier `config.js` contient les services et préférences. La bibliothèque de 12 images est définie dans `seasonal.js` ; les liens des œuvres et leurs pages de licence sont conservés dans `LANDSCAPE_SOURCES.md`. ORBIT utilise les PNG originaux hébergés sur FreeSVG et ne dessine ni ne recrée ses propres illustrations.
