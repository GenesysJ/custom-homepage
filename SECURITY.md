# Sécurité

- Ne stockez aucun mot de passe, jeton API, clé privée ou secret dans `config.js`.
- Le filtrage des services par rôle est seulement visuel ; les ACL doivent être gérées par le reverse proxy et les applications.
- N'activez `TRUST_PROXY_HEADERS=true` que derrière un proxy authentifiant qui supprime les en-têtes entrants puis les réinjecte.
- Lorsque cette option est activée, le conteneur ne doit pas être joignable directement par les clients.
- Privilégiez HTTPS, SSO et MFA pour les services exposés.

## Signaler une vulnérabilité

Ne publiez pas de vulnérabilité exploitable dans une issue publique. Utilisez le signalement privé de vulnérabilité GitHub (onglet **Security**) lorsqu'il est disponible, ou contactez le mainteneur par un canal privé.
