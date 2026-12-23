# ORBIT — NAS Portal

[![CI](https://github.com/GenesysJ/custom-homepage/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/GenesysJ/custom-homepage/actions/workflows/ci.yml) [![CodeQL](https://github.com/GenesysJ/custom-homepage/actions/workflows/codeql.yml/badge.svg?branch=main)](https://github.com/GenesysJ/custom-homepage/actions/workflows/codeql.yml)

**ORBIT** est une homepage premium, bilingue (français / anglais) et responsive pour centraliser les applications d'un NAS. Elle fonctionne sans bibliothèque JavaScript externe.

## Fonctionnalités

- Interface claire / sombre, navigation mobile et recherche instantanée.
- Catalogue configurable, catégories, tri alphabétique et favoris.
- Navigation d'administration masquée aux sessions utilisateur standard.
- Décor dynamique : 20 photographies paysagères Pexels en définition 4K, stockées dans GitHub et servies localement, stockées dans GitHub et servies localement ; aperçu manuel et mode automatique.
- Choix de l'hémisphère nord ou sud, sans API météo ni CDN ; les 20 photos haute définition sont embarquées dans le dépôt et servies par ORBIT.
- Galerie TV : 20 photographies Pexels originales vérifiées en amont, livrées en JPEG de 3 840 px de large et au moins 2 160 px de haut, sans agrandissement artificiel ni recadrage ; environ 65 Mo sont embarqués dans l'image Docker.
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

Pour les autres appareils du LAN, exposez explicitement le port (`ORBIT_BIND_ADDRESS=0.0.0.0 docker compose up -d --build`) uniquement avec des règles de pare-feu adaptées. Le conteneur utilise un pont Docker dédié avec le masquerading IP désactivé : ses connexions sortantes ne sont pas traduites vers l'adresse publique de l'hôte et ne peuvent pas établir de session Internet. Le port publié sur l'hôte reste disponible. Un reverse proxy dans un autre conteneur doit rejoindre aussi le réseau `orbit-offline`.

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

## Décor paysager automatique — fonctionnement hors ligne

Le décor est **automatique dès l'ouverture** : ORBIT sélectionne au hasard parmi 20 photographies originales publiées sous la licence Pexels. Les fichiers JPEG 4K sont stockés dans `assets/landscapes/` et font partie du dépôt Git : aucune image n'est chargée depuis Pexels, un CDN ou un autre site.

Le visuel sélectionné reste stable pendant le créneau courant. Une teinte discrète fait évoluer l'ambiance selon le printemps, l'été, l'automne ou l'hiver et selon l'aube, la journée, le coucher du soleil ou la nuit. L'image d'origine n'est jamais redessinée par ORBIT.

Le calendrier et l'heure sont calculés localement dans le navigateur. Les repères saisonniers restent les mêmes : 20 mars, 21 juin, 23 septembre et 21 décembre ; ils s'inversent dans l'hémisphère sud. Les plages horaires sont : aube 05:00–09:59, journée 10:00–16:59, coucher 17:00–20:59 et nuit 21:00–04:59.

Configuration dans `config.js` :

```js
seasonalBackgrounds: { enabled: true, hemisphere: "north" }
```

Les boutons `‹` et `›` permettent de parcourir les combinaisons saison/période ; chaque étape choisit un autre visuel. Le mode **AUTO** réactive la sélection selon la date et l'heure locales. La liste des photographies, auteurs, définitions d'origine et pages Pexels est conservée dans [LANDSCAPE_SOURCES.md](LANDSCAPE_SOURCES.md).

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

Le serveur n'expose pas son code ni ses fichiers internes. Les API de session et santé ne sont jamais mises en cache ; les fichiers d'interface sont revalidés. La CSP ne permet que des images de même origine (`img-src 'self'`). Le réseau Docker `orbit-offline` désactive le masquerading IP sortant afin que les connexions du conteneur ne puissent pas atteindre Internet. Aucun mot de passe, jeton API ou secret ne doit être ajouté à `config.js`. Voir [SECURITY.md](SECURITY.md).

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

Le fichier `config.js` contient les services et préférences. Les 20 photos JPEG sont conservées dans `assets/landscapes/` ; chaque fichier est livré en largeur 3 840 px, sans recadrage ni agrandissement artificiel. La bibliothèque et les crédits photographiques sont définis dans `seasonal.js` et `LANDSCAPE_SOURCES.md`. La homepage et le conteneur ne font aucun téléchargement d'image à l'exécution.
