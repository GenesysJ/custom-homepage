# Sécurité ORBIT

ORBIT est un **tableau de bord de raccourcis**. Il n'est ni une passerelle, ni un VPN, ni un reverse proxy, ni un gestionnaire d'identité.

## Règles essentielles

- Le catalogue `config.js` est envoyé au navigateur : les URL sont visibles par les visiteurs.
- Ne stocke jamais de mot de passe, clé API, jeton, cookie, secret ou URL signée dans `config.js`.
- Le validateur refuse les destinations dont l'hôte diffère de `nasHost`, les identifiants intégrés et les noms de paramètres de jetons courants dans les URL, y compris les fragments. Le navigateur applique la même liste blanche avant de créer un lien.
- Les favoris, la langue et le thème sont enregistrés dans le navigateur. Ils ne sont ni chiffrés ni synchronisés.
- Les catégories et l'absence de carte ne constituent pas une mesure de contrôle d'accès.
- Chaque application doit conserver son authentification propre. Active MFA lorsque c'est disponible et maintiens les applications à jour.
- N'expose pas directement les interfaces d'administration sur Internet sans VPN ou reverse proxy HTTPS correctement authentifié.
- Les liens de services utilisent par défaut le nom MagicDNS de l'hôte Tailscale Serve ; ils restent des liens directs ouverts uniquement après une action de l'utilisateur.

## Docker

Le conteneur est configuré pour :
- démarrer Nginx directement sous UID/GID non privilégié 10001 ;
- utiliser un système de fichiers en lecture seule ;
- supprimer toutes les capacités Linux (`cap_drop: ALL`) sans ajouter de capacité (`cap_add`) ;
- limiter CPU, mémoire et nombre de processus ;
- utiliser un réseau Docker `internal: true`, sans passerelle externe, avec NAT et communication inter-conteneurs désactivés ;
- publier le port hôte exclusivement sur `127.0.0.1:8088`.

Le port n'est pas configurable vers une interface LAN : il est fixé à `127.0.0.1:8088`. Utilise Tailscale Serve (`tailscale serve --bg 8088`) pour l'accès privé HTTPS dans le tailnet. N'utilise pas Tailscale Funnel et n'expose pas directement le port Docker.

## Politique navigateur

La Content Security Policy limite les scripts, styles, connexions et images à la même origine (`'self'`). Elle n'autorise ni `unsafe-inline`, ni `unsafe-eval`, ni CDN, ni image distante. Les styles dynamiques de la page utilisent des attributs de données et une palette CSS locale. Les cadres, objets et workers sont désactivés.

## Signalement

Ne publie pas une vulnérabilité exploitable dans une issue publique. Utilise le signalement privé de vulnérabilité GitHub (onglet **Security**) lorsqu'il est disponible.
