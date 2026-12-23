# ORBIT — audit et limites

## Sécurité intégrée

- Rôle par défaut `user` ; aucun mécanisme navigateur ne permet de s'auto-promouvoir administrateur.
- Session admin uniquement via des en-têtes de reverse proxy explicitement activés côté serveur.
- En-têtes HTTP : CSP, nosniff, DENY, Referrer-Policy, Permissions-Policy et COOP.
- Liste blanche de fichiers statiques ; le code serveur n'est pas publié.
- Conteneur non-root, système de fichiers en lecture seule, capacités Linux supprimées et plafonds CPU/RAM/PID.
- Aucun socket Docker, volume NAS ou secret n'est monté.

## Limites assumées

- Les rôles ne sont pas un contrôle d'accès réseau.
- Les cartes ne vérifient pas la disponibilité réelle des applications ; aucun statut de service n'est simulé.
- Le décor change selon des plages horaires fixes, et non selon les heures astronomiques de lever / coucher du soleil.
- Les dates de saisons sont approximatives.
- Les métriques CPU, RAM, stockage et activité nécessitent une intégration réelle (Prometheus, Glances ou API NAS) ; elles ne sont donc pas inventées.

## Contrôles en CI

- Vérification syntaxique Node.js.
- Tests de limites HTTP, de cache ETag et de sobriété des effets graphiques.
- Plafonds de ressources Compose vérifiés par test.
- Tests HTTP (homepage, assets, en-têtes, session, méthodes non autorisées et fichiers privés).
- Construction Docker.
