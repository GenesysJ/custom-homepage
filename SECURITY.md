# Sécurité ORBIT

ORBIT est un **tableau de bord statique de liens**. Il ne se connecte pas aux API des applications, ne stocke pas de compte utilisateur et n'effectue aucun contrôle d'accès sur les services ciblés.

## Points importants

- Le catalogue `config.js` est envoyé au navigateur et ses URL sont visibles par les visiteurs du site.
- Ne stocke jamais de mot de passe, clé API, jeton, cookie, secret ou URL signée dans `config.js`.
- Les favoris, la langue et le thème sont stockés localement dans le navigateur ; ce ne sont pas des données privées ou synchronisées.
- Masquer une catégorie ou ne pas afficher une carte n'est pas une mesure de sécurité.
- Chaque application doit conserver son authentification propre. Utilise des mots de passe forts, MFA si disponible et des mises à jour régulières.
- N'expose pas directement les interfaces d'administration sur Internet sans VPN ou reverse proxy authentifié.
- Un lien `http://nas.local:PORT` ne devient pas privé ou sécurisé parce qu'il est affiché dans ORBIT ; il dépend du réseau depuis lequel le navigateur l'ouvre.

## Politique de contenu

La Content Security Policy des déploiements Render autorise uniquement les ressources de même origine, ainsi que les images chargées depuis `images.unsplash.com`. Les scripts et feuilles de style viennent du dépôt. Les autres origines d'images, objets embarqués, frames et workers ne sont pas autorisés.

## Publication Render

Render publie le dossier `dist/` en tant que Static Site. Le service ne possède pas de serveur Node actif, de conteneur Docker, de base de données, de disque persistant ou de secret d'environnement. Le fichier `render.yaml` définit aussi les en-têtes de sécurité.

Cette architecture réduit la partie exécutée par l'hébergeur, mais **ne contourne pas une suspension ou une restriction de compte**. Consulte les règles Render et contacte leur support si le service ou le compte est suspendu.

## Contrôles automatisés

- Validation du schéma des URL et rejet des identifiants intégrés ou paramètres sensibles courants.
- Tests HTTP du serveur local et de ses en-têtes.
- Build statique vérifiant que le code serveur, les fichiers de configuration de build et les secrets ne sont pas copiés dans `dist/`.
- Tests de navigation, de catalogue et de ressources d'images.
