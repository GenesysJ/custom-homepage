# Sécurité ORBIT

ORBIT est un **tableau de bord de raccourcis**. Il n'est ni une passerelle, ni un VPN, ni un reverse proxy, ni un gestionnaire d'identité.

## Règles essentielles

- Le catalogue `config.js` est envoyé au navigateur : les URL sont visibles par les visiteurs.
- Ne stocke jamais de mot de passe, clé API, jeton, cookie, secret ou URL signée dans `config.js`.
- Le validateur refuse les identifiants intégrés et les noms de paramètres de jetons courants dans les URL, y compris les fragments.
- Les favoris, la langue et le thème sont enregistrés dans le navigateur. Ils ne sont ni chiffrés ni synchronisés.
- Les catégories et l'absence de carte ne constituent pas une mesure de contrôle d'accès.
- Chaque application doit conserver son authentification propre. Active MFA lorsque c'est disponible et maintiens les applications à jour.
- N'expose pas directement les interfaces d'administration sur Internet sans VPN ou reverse proxy HTTPS correctement authentifié.
- Un lien `http://nas.local:PORT` dépend du réseau depuis lequel le navigateur l'ouvre.

## Docker

Le conteneur est configuré pour :
- fonctionner en utilisateur non-root ;
- utiliser un système de fichiers en lecture seule ;
- supprimer toutes les capacités Linux et interdire l'élévation de privilèges ;
- limiter CPU, mémoire et nombre de processus ;
- utiliser un réseau bridge sans masquerading sortant ;
- publier le port hôte sur `127.0.0.1` par défaut.

Le port est publié en loopback par défaut. Ne définis `ORBIT_BIND_ADDRESS=0.0.0.0` qu'avec un pare-feu LAN adapté ou un reverse proxy de confiance. N'expose pas directement ORBIT à Internet : il n'ajoute pas de connexion utilisateur au portail.

## Politique navigateur

La Content Security Policy limite les scripts, styles, connexions et images à la même origine (`'self'`). Elle n'autorise ni `unsafe-inline`, ni `unsafe-eval`, ni CDN, ni image distante. Les styles dynamiques de la page utilisent des attributs de données et une palette CSS locale. Les cadres, objets et workers sont désactivés.

## Signalement

Ne publie pas une vulnérabilité exploitable dans une issue publique. Utilise le signalement privé de vulnérabilité GitHub (onglet **Security**) lorsqu'il est disponible.
