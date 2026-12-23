# ORBIT — NAS Portal

**ORBIT** est une homepage premium, bilingue (français / anglais) et responsive pour centraliser les applications d'un NAS. Elle fonctionne sans bibliothèque JavaScript externe.

## Fonctionnalités

- Interface claire / sombre, navigation mobile et recherche instantanée.
- Catalogue configurable, catégories, tri alphabétique et favoris.
- Filtrage d'affichage par rôle utilisateur / administrateur.
- Décor dynamique : 4 saisons × 4 moments du jour, scènes SVG locales, aperçu manuel et mode automatique.
- Choix de l'hémisphère nord ou sud, sans API météo ni ressource tierce.
- Serveur Node.js minimal, en-têtes HTTP défensifs et endpoint de session optionnel.
- Conteneur Docker non-root, système de fichiers en lecture seule et CI.
- Publication multi-architecture sur GHCR à chaque tag de version.

## Démarrage rapide

Prérequis : Docker avec le plugin Compose, ou Node.js 22+.

### Docker Compose

1. Personnalisez les URL dans `config.js` (remplacez `nas.local` et les domaines d'exemple).
2. Lancez :

```bash
docker compose up -d --build
```

3. Ouvrez `http://IP-DU-NAS:8088`.

### Node.js

```bash
npm start
```

Puis ouvrez `http://localhost:8080`.

### Tests

```bash
npm run check
npm test
```

## Décor saisonnier

Le portail propose 16 illustrations locales (printemps, été, automne, hiver × aube, journée/pique-nique, coucher du soleil, nuit étoilée). Le mode automatique utilise l'heure locale du navigateur :

| Scène | Plage horaire |
| --- | --- |
| Aube | 05:00–09:59 |
| Journée / pique-nique | 10:00–16:59 |
| Coucher du soleil | 17:00–20:59 |
| Nuit étoilée | 21:00–04:59 |

Les saisons sont déterminées par dates calendaires approximatives. Dans `config.js` :

```js
seasonalBackgrounds: { enabled: true, hemisphere: "north" }
```

Utilisez `"south"` pour inverser les saisons ou `enabled: false` pour désactiver le changement automatique. Les boutons AUTO et ‹ / › parcourent les 16 scènes. Le décor ne dépend pas d'un service météo.

## Configurer les services

Modifiez la liste `services` dans `config.js`. Chaque service accepte `id`, `name`, `category`, `icon`, `accent`, `url`, `roles`, `description.fr` et `description.en`. Le marqueur `{NAS_HOST}` est remplacé par `nasHost`.

Les URL `*.example.local` et `nas.local` sont des exemples à remplacer par les adresses de votre réseau.

## Rôles et sécurité — à lire

Le rôle ORBIT ne constitue **pas** une barrière d'accès aux applications : il masque ou affiche seulement des cartes. Les règles d'autorisation doivent être appliquées sur le reverse proxy et dans chaque application.

Par défaut, `GET /api/session` renvoie un utilisateur standard. Pour activer l'intégration reverse proxy, définissez `TRUST_PROXY_HEADERS=true` uniquement si ce proxy :
1. Authentifie chaque requête (SSO / MFA recommandé).
2. Supprime les en-têtes client `X-Portal-Role` et `X-Portal-User`.
3. Réinjecte ces en-têtes depuis l'identité authentifiée.
4. Est le seul chemin réseau possible vers le conteneur.

Dans ce mode, retirez le port publié directement et utilisez un réseau Docker privé avec `expose: ["8080"]`. Ne faites jamais confiance à ces en-têtes si les clients peuvent atteindre le conteneur directement.

Le serveur n'expose pas son code ni ses fichiers internes. Aucun mot de passe, jeton API ou secret ne doit être ajouté à `config.js`. Voir [SECURITY.md](SECURITY.md).

## GitHub Actions et image Docker

- CI : vérification syntaxique, tests Node et build Docker sur push et pull request.
- Publication : taguez une version, par exemple `v1.0.0`, pour publier `ghcr.io/genesysj/custom-homepage`.
- Tags : `latest`, version complète, version majeure/mineure et tag Git.
- Architectures : `linux/amd64` et `linux/arm64`, avec SBOM et provenance.

## Personnalisation

Le fichier `config.js` contient les services et préférences. Les paysages SVG sont dans `assets/seasonal/` et peuvent être remplacés en conservant leurs noms.
