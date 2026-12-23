# ORBIT — audit et limites

## Sécurité intégrée

- Rôle par défaut `user` ; aucun mécanisme navigateur ne permet de s'auto-promouvoir administrateur.
- Session admin uniquement via des en-têtes de reverse proxy explicitement activés côté serveur.
- CSP renforcée : images limitées à la même origine (`img-src 'self'`) ; pas de frame, worker, média ou objet embarqué ; `nosniff`, DENY, Referrer-Policy sans référent, Permissions-Policy et COOP/CORP.
- Bind direct Node limité à `127.0.0.1` par défaut ; exposition Docker de l'hôte limitée à loopback par défaut.
- Liste blanche de fichiers statiques ; le code serveur n'est pas publié.
- Conteneur non-root, système de fichiers en lecture seule, toutes les capacités Linux supprimées et limites CPU/RAM/PID.
- Aucun socket Docker, volume NAS, secret ou service annexe n'est monté.

## Ressources et limites assumées

- ORBIT ne lance pas Jellyfin, ne transcode rien, ne sonde pas les applications et n'héberge aucun exporter/agent de métriques.
- Les cartes sont uniquement des liens ; aucune charge des services listés n'est exécutée par ORBIT.
- Les limites Docker fixent un maximum ; `cpu_shares` baisse la priorité relative lorsque les conteneurs se disputent réellement le CPU.
- `oom_score_adj: 500` rend ORBIT plus sacrifiable que les processus restés à leur valeur par défaut si le noyau doit tuer un processus pour récupérer de la mémoire.
- Les rôles ne sont pas un contrôle d'accès réseau.
- Les URL de `config.js` sont publiques pour les utilisateurs capables de charger la homepage et ne doivent contenir aucun secret.
- Le catalogue possède un schéma versionné et un validateur sans dépendance ; les identifiants, catégories, rôles, descriptions et URL sont vérifiés en CI.
- Les cartes utilisent `textContent`, les liens n'acceptent que HTTP(S) et refusent les identifiants et paramètres de jeton connus.
- CodeQL analyse le JavaScript/TypeScript lors des PR, des changements sur `main` et chaque semaine ; le SARIF est archivé 14 jours. La publication dans l'onglet Security nécessite que Code scanning soit activé dans les paramètres du dépôt.
- Les 19 images paysagères locales sont sélectionnées côté navigateur selon le calendrier et l’heure locale ; les bascules saisonnières (20 mars, 21 juin, 23 septembre, 21 décembre) sont documentées, inversées pour l’hémisphère sud et testées aux frontières. Les fichiers sont inclus dans le dépôt et servis par le serveur local ; aucun appel externe ni tâche serveur n'est nécessaire.
- Les métriques CPU/RAM réelles dépendent du NAS ; ne pas les inventer à partir des plafonds.

## Contrôles en CI

- Vérification syntaxique Node.js, validation du catalogue et tests HTTP.
- Vérification des en-têtes CSP, du bind loopback par défaut et des chemins privés.
- Tests des limites HTTP, de cache ETag et de sobriété des effets graphiques.
- Construction Docker et exécution sous 0,25 vCPU, 64 Mio, 32 PIDs, FS lecture seule, non-root, sans capabilities.
- Test de charge court par 40 requêtes HTTP, réparties sur 4 clients.
- Validation Docker Compose.

## Images paysagères hors ligne et provenance

- Les 19 illustrations PNG CC0 sont versionnées dans `assets/landscapes/` et distribuées dans l'image Docker.
- Toutes les images sont locales ; `seasonal.js` ne contient que des chemins `/assets/landscapes/...` de même origine.
- La CSP n'autorise pas de domaine externe pour les images (`img-src 'self'`).
- Le service rejoint le réseau Docker `orbit-offline`, un pont dédié avec `com.docker.network.bridge.enable_ip_masquerade=false`. Le port HTTP publié sur l'hôte est conservé, tandis que les connexions sortantes ne sont pas traduites vers l'adresse de l'hôte.
- Les pages sources CC0 et les informations de provenance sont enregistrées dans `LANDSCAPE_SOURCES.md`.
- Les tests contrôlent la présence et la signature PNG des 19 fichiers, le service HTTP local, l'absence de référence image externe et la configuration réseau isolée.
