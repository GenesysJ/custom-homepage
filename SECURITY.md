# Sécurité

- ORBIT est une interface de démonstration. Les cartes livrées sont fictives, portent le badge **DÉMO** et ne possèdent aucune URL de destination.
- Ne stockez aucun mot de passe, jeton API, clé privée ou secret dans `config.js`.
- Si des services réels sont ajoutés ultérieurement, leurs URL seront visibles dans le navigateur : n'y placez ni identifiant, ni mot de passe, ni jeton, ni URL signée.
- Le masquage des cartes par rôle est seulement visuel ; il ne remplace jamais l'authentification d'une application réelle.
- Un lancement direct avec `npm start` écoute sur `127.0.0.1` par défaut. Ne définissez `HOST=0.0.0.0` que si l'accès réseau est voulu et protégé.
- Le conteneur Docker écoute sur toutes les interfaces à l'intérieur du conteneur. Compose publie le port sur `127.0.0.1` par défaut ; Render fournit son propre port via la variable `PORT`.
- N'activez `TRUST_PROXY_HEADERS=true` que derrière un proxy authentifiant qui supprime les en-têtes client `X-Portal-Role` et `X-Portal-User`, puis les réinjecte à partir de l'identité authentifiée.
- Lorsque cette option est activée, le conteneur ne doit pas être joignable directement par les clients. Utilisez un réseau privé derrière le proxy.
- Le serveur Node sert HTTP. Sur Render, le TLS entrant est géré par la plateforme ; pour une autre plateforme, terminez TLS sur un reverse proxy.

## Contrôles automatisés

- Les tests vérifient les en-têtes HTTP, les routes privées, les chemins d'assets et le rejet des en-têtes de rôle non fiables.
- Le validateur contrôle les identifiants, catégories, rôles, couleurs, descriptions et URL. Une carte `demo: true` ne peut pas déclarer d'URL.
- GitHub Actions exécute les vérifications et les tests à chaque modification prévue par les workflows du dépôt.
- CodeQL analyse le JavaScript/TypeScript ; les résultats publiés dépendent de la configuration Code Scanning du dépôt.

## Signalement

Ne publiez pas de vulnérabilité exploitable dans une issue publique. Utilisez le signalement privé de vulnérabilité GitHub (onglet **Security**) lorsqu'il est disponible, ou contactez le mainteneur par un canal privé.
