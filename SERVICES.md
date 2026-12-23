# Ajouter un service dans ORBIT

Le catalogue est volontairement **piloté par les données**. Pour ajouter une application déjà installée, une seule entrée dans `config.js` suffit : ORBIT crée la carte, le bouton d'ouverture, le favori, le filtre et la recherche. Il n'est normalement pas nécessaire de toucher à `app.js`, `index.html` ou `styles.css`.

## La procédure la plus simple

Tu peux simplement transmettre à ChatGPT l'URL du service et demander :

> Ajoute ce service à mon portail ORBIT et mets à jour le Git : [URL]

Je peux généralement déduire le nom et l'application à partir du domaine ou du port. Une précision sur le nom est utile si l'URL est seulement une adresse IP ou un port local ambigu. Par défaut, je choisis la catégorie et le rôle avec le principe du moindre privilège, je rédige les descriptions FR/EN, puis je vérifie le catalogue et les tests avant de proposer la modification Git.

Une URL privée du NAS peut ne pas être accessible depuis l'environnement de revue. Dans ce cas, je peux tout de même intégrer l'adresse fournie, mais je ne prétendrai pas avoir testé que le service répond réellement depuis ton réseau.

## Modèle d'une entrée

Ajoute un objet dans le tableau `services` de `config.js` :

```js
{
  id: "example-app",
  name: "Example App",
  category: "media",
  icon: "✦",
  accent: "#8b7bff",
  url: "http://{NAS_HOST}:1234",
  roles: ["user", "admin"],
  description: {
    fr: "Description courte en français",
    en: "Short English description"
  }
}
```

L'ordre des entrées est l'ordre d'affichage par défaut. Regroupe les services par catégorie pour garder une homepage ordonnée.

## Règles des champs

| Champ | Règle |
| --- | --- |
| `id` | Identifiant unique, stable, en minuscules avec tirets : `my-service`. Ne le renomme pas après usage : les favoris locaux s'appuient dessus. |
| `name` | Nom officiel affiché, 1 à 40 caractères. |
| `category` | Une catégorie existante ci-dessous. |
| `icon` | Emoji ou glyphe texte court ; aucun fichier distant ni bibliothèque d'icônes à charger. |
| `accent` | Couleur hexadécimale sur six chiffres, par exemple `#8b7bff`. |
| `url` | URL absolue HTTP ou HTTPS, sans identifiant, mot de passe ni jeton. |
| `roles` | Liste non vide contenant `user`, `admin`, ou les deux. |
| `description` | Description courte en français et en anglais, 100 caractères maximum chacune. |

## Catégories disponibles

- `media` : applications destinées à l'usage quotidien (Jellyfin, Immich, Jellyseerr).
- `downloads` : gestion des téléchargements et indexeurs (Radarr, Sonarr, Prowlarr, qBittorrent).
- `automation` : automatisation et entretien (Tdarr, Maintainerr).
- `security` : gestionnaires de mots de passe et outils sensibles (Vaultwarden).
- `infrastructure` : administration, supervision et gestion du NAS (Portainer, Grafana, Syncthing).

Une nouvelle catégorie nécessite aussi d'ajouter ses libellés français/anglais et ses entrées de navigation dans l'interface. Pour un service courant, utilise une des cinq catégories existantes : cela évite de modifier le front-end inutilement.

## Choisir une URL qui fonctionne depuis le navigateur

Les liens ORBIT sont ouverts par le navigateur de l'utilisateur, pas par le conteneur ORBIT.

- Sur le même NAS, utilise le modèle `http://{NAS_HOST}:PORT`. `nasHost` en haut de `config.js` doit être un nom DNS ou une IP **seulement** : pas de protocole, port ou chemin.
- Avec un reverse proxy, préfère une URL HTTPS stable, par exemple `https://jellyfin.mondomaine.tld`.
- N'utilise pas les noms DNS internes de Docker comme `http://jellyfin:8096` : ils ne sont généralement résolus que depuis les conteneurs, pas depuis le navigateur de ton PC ou téléphone.
- Vérifie que le nom DNS est résolu depuis les appareils qui utiliseront la homepage. Pour un accès distant, passe par le VPN ou un reverse proxy correctement authentifié.
- Un service local qui n'offre que HTTP doit rester sur le réseau de confiance ; HTTPS doit être terminé sur le reverse proxy lorsque c'est possible.

## Sécurité et rôles

**Les rôles ORBIT ne protègent pas l'application.** Ils masquent seulement les cartes dans l'interface. L'authentification et les autorisations doivent être appliquées dans le service lui-même et/ou sur le reverse proxy.

- `["user", "admin"]` : service destiné aux membres du foyer.
- `["admin"]` : console de gestion, indexeur, client de téléchargement, outil d'infrastructure ou service sensible.
- Si l'usage n'est pas clair, commence par `["admin"]), puis élargis uniquement après décision explicite.
- N'ajoute jamais de mot de passe, clé API, cookie, jeton ou URL signée dans `config.js).
- N'ajoute pas de paramètre sensible du type `?token=`, `?api_key=` ou `?password=` à l'URL. Le validateur le refusera.
- Les URL de `config.js` sont visibles par toute personne qui charge le portail. Considère-les comme publiques.

Les noms, icônes et descriptions sont rendus comme du texte, pas comme du HTML. Les liens externes s'ouvrent avec `noopener noreferrer`.

## Vérifications automatiques

Après chaque modification :

```bash
npm run validate:services
npm run check
npm test
```

Le validateur vérifie notamment les champs obligatoires, les identifiants dupliqués, les catégories, les rôles, les couleurs, les descriptions, les URL non HTTP(S), les identifiants intégrés et les paramètres de jetons.

Le workflow GitHub Actions reconstruit ensuite le conteneur et le teste avec l'enveloppe CPU/RAM réduite d'ORBIT. L'ajout d'une carte n'ajoute aucun agent, polling, conteneur ou appel réseau périodique sur le NAS.
