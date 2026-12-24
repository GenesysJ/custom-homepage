# Configurer les applications ORBIT

Le catalogue réel est piloté par les données dans `config.js`. Chaque objet du tableau `services` génère une carte et son lien direct. Il n'y a pas de noms fictifs, de fausses destinations ou de connexion API.

## Exemple d'une entrée

```js
{
  id: "my-app",
  name: "My App",
  category: "productivity",
  icon: "✦",
  accent: "#8b7bff",
  url: "https://app.example.net",
  description: {
    fr: "Description courte en français",
    en: "Short English description"
  }
}
```

## Champs

| Champ | Règle |
| --- | --- |
| `id` | Identifiant unique, stable, en minuscules avec tirets. |
| `name` | Nom affiché, de 1 à 40 caractères. |
| `category` | `media`, `photos`, `productivity`, `home`, `security` ou `infrastructure`. |
| `icon` | Emoji ou glyphe texte court. |
| `accent` | Couleur hexadécimale sur six chiffres. |
| `url` | URL HTTP(S) absolue, sans identifiant ni mot de passe. |
| `description` | Description courte en français et en anglais, 100 caractères maximum chacune. |

La propriété `nasHost` en haut du fichier permet d'utiliser le modèle `http://{NAS_HOST}:PORT`. Par défaut, ORBIT reprend automatiquement le nom d'hôte utilisé pour ouvrir la page via Tailscale Serve (MagicDNS). Tu peux la remplacer si une application se trouve sur un autre appareil du tailnet.

## Applications déjà proposées

| Catégorie | Applications |
| --- | --- |
| Média | Jellyfin, Navidrome |
| Photos | Immich |
| Productivité | Nextcloud, Paperless-ngx, Vikunja, Mealie |
| Maison connectée | Home Assistant |
| Sécurité | Vaultwarden |
| Infrastructure | Portainer, Grafana, Uptime Kuma, Syncthing |

Les ports inclus dans `config.js` sont des exemples usuels. Vérifie les ports publiés dans ton Compose ou ton reverse proxy. Si un service utilise un domaine dédié, remplace son URL par le domaine HTTPS correspondant.

## Comment choisir les URL

- **Tailscale :** utilise le nom MagicDNS du NAS et le port publié par le service, par exemple `http://{NAS_HOST}:8096`.
- **Autre appareil du tailnet :** renseigne son nom MagicDNS complet dans l'URL de ce service.
- **Reverse proxy privé :** utilise un nom HTTPS disponible uniquement dans ton tailnet.
- **Évite les noms de service Docker** comme `http://jellyfin:8096` : ils ne sont généralement résolus qu'entre conteneurs, pas par le navigateur du visiteur.

ORBIT ouvre les URL depuis le navigateur de l'utilisateur, pas depuis Render. Un lien local ne fonctionnera donc pas pour un visiteur qui n'est pas connecté au réseau local ou au VPN.

## Sécurité

**`config.js` est public côté navigateur.** N'y ajoute jamais de mot de passe, clé API, cookie, jeton, URL signée ou secret. Le validateur refuse les identifiants intégrés et les paramètres de jeton courants.

Les cartes ORBIT ne protègent pas une application. Configure l'authentification et les autorisations dans chaque application ou sur le reverse proxy. Une URL cachée par le filtre ou absente des favoris reste une URL connue si quelqu'un peut lire le catalogue.

## Vérifications

Après chaque modification :

```bash
npm run check
npm test
```

Le validateur vérifie les identifiants uniques, catégories, couleurs, descriptions et URL HTTP(S). Le build statique génère `dist/`, le seul dossier publié sur Render.
