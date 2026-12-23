# ORBIT — audit et limites

## Sécurité intégrée

- Rôle par défaut `user` ; aucun mécanisme navigateur ne permet de s'auto-promouvoir administrateur.
- Session admin uniquement via des en-têtes de reverse proxy explicitement activés côté serveur.
- CSP renforcée : images autorisées uniquement depuis `self` et `https://freesvg.org` ; pas de frame, worker, média ou objet embarqué ; `nosniff`, DENY, Referrer-Policy sans référent, Permissions-Policy et COOP/CORP.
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
- Les 12 images paysagères externes sont sélectionnées côté navigateur selon le calendrier et l’heure locale ; les bascules saisonnières (20 mars, 21 juin, 23 septembre, 21 décembre) sont documentées, inversées pour l’hémisphère sud et testées aux frontières. L'image reste stable pendant le créneau courant, puis un autre visuel est tiré au hasard au changement de saison/période. Les teintes s'adaptent à la saison et à l'heure. Aucun appel météo ni tâche serveur n'est nécessaire.
- Les métriques CPU/RAM réelles dépendent du NAS ; ne pas les inventer à partir des plafonds.

## Contrôles en CI

- Vérification syntaxique Node.js, validation du catalogue et tests HTTP.
- Vérification des en-têtes CSP, du bind loopback par défaut et des chemins privés.
- Tests des limites HTTP, de cache ETag et de sobriété des effets graphiques.
- Construction Docker et exécution sous 0,25 vCPU, 64 Mio, 32 PIDs, FS lecture seule, non-root, sans capabilities.
- Test de charge court par 40 requêtes HTTP, réparties sur 4 clients.
- Validation Docker Compose.

## Images paysagères et provenance

- Les illustrations SVG de paysage dessinées dans le dépôt ont été retirées de la homepage.
- ORBIT affiche désormais 12 PNG originaux sélectionnés sur FreeSVG ; les pages sources et leurs licences CC0 sont listées dans `LANDSCAPE_SOURCES.md`.
- Les fichiers images sont servis par `https://freesvg.org`. Une connexion Internet et la disponibilité de cet hôte sont requises pour les afficher ; un fond CSS reste visible si une image ne se charge pas.
- La CSP limite les images externes à cet hôte précis. Les scripts, feuilles de style, appels réseau, polices, médias et autres ressources restent limités à l'origine locale ou bloqués.
- Un voile de couleur distinct adapte l'ambiance aux quatre saisons et aux quatre moments de la journée sans modifier ni redessiner les œuvres originales.
- Les tests vérifient les 12 URL distinctes, leur hôte, les pages sources, les combinaisons saison/période, les couleurs de scène et le tirage aléatoire sans répétition immédiate.
