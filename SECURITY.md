# Sécurité

- Ne stockez aucun mot de passe, jeton API, clé privée ou secret dans `config.js`.
- **Les URL configurées dans `config.js) sont envoyées au navigateur** : elles ne sont pas des secrets. Le masquage des cartes par rôle est seulement visuel ; les ACL doivent être gérées par le reverse proxy et dans chaque application.
- Un lancement direct avec `npm start` écoute sur `127.0.0.1) par défaut. Ne définissez `HOST=0.0.0.0` que si l'accès réseau est voulu et protégé par le pare-feu.
- Docker écoute sur toutes les interfaces **à l'intérieur** du conteneur, mais Compose publie le port sur `127.0.0.1` par défaut.
- N'activez `TRUST_PROXY_HEADERS=true` que derrière un proxy authentifiant qui supprime les en-têtes client `X-Portal-Role` et `X-Portal-User`, puis les réinjecte à partir de l'identité authentifiée.
- Lorsque cette option est activée, le conteneur ne doit pas être joignable directement par les clients. Utilisez un réseau Docker privé et `expose: ["8080"]), pas un port hôte accessible aux clients.
- Le serveur Node sert HTTP. Terminez TLS sur le reverse proxy ; configurez HSTS sur ce proxy HTTPS, pas sur le backend HTTP.
- Privilégiez HTTPS, SSO et MFA pour les services exposés. ORBIT ne remplace jamais l'authentification propre à Jellyfin ou aux autres applications.

## Signalement

Ne publiez pas de vulnérabilité exploitable dans une issue publique. Utilisez le signalement privé de vulnérabilité GitHub (onglet **Security**) lorsqu'il est disponible, ou contactez le mainteneur par un canal privé.
