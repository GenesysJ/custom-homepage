# ORBIT — audit et limites

## Comportement de cette variante

- Le catalogue livré contient uniquement des cartes fictives avec `demo: true`.
- Les cartes DÉMO n'ont aucun champ `url`, sont non cliquables et affichent explicitement leur statut de démonstration.
- Aucun client de téléchargement, outil d'automatisation de bibliothèque, intégration média ou service tiers n'est configuré dans le catalogue.
- ORBIT ne lance pas de conteneur annexe, ne sonde pas de services externes et n'effectue aucun polling réseau.
- Les préférences et favoris sont conservés dans le navigateur ; aucune base de données n'est requise.

## Sécurité intégrée

- Rôle par défaut `user` ; aucun mécanisme navigateur ne permet de s'auto-promouvoir administrateur.
- Session admin uniquement via des en-têtes de reverse proxy explicitement activés côté serveur.
- CSP renforcée et ressources de l'interface servies depuis la même origine.
- Bind direct Node limité à `127.0.0.1` par défaut ; le conteneur Docker écoute sur `0.0.0.0`.
- Liste blanche de fichiers statiques ; le code serveur n'est pas publié.
- Conteneur non-root, système de fichiers en lecture seule, capacités Linux supprimées et limites de ressources locales.
- Aucun socket Docker, volume NAS, secret ou service annexe n'est monté.
- Le validateur impose un schéma versionné et refuse toute URL sur une carte `demo: true`.

## Déploiement Render

- Render construit l'image depuis le `Dockerfile` du dépôt.
- `render.yaml` fixe le port applicatif à `10000`, l'écoute à `0.0.0.0` et le health check à `/api/health`.
- L'application est sans état côté serveur et ne requiert ni disque persistant, ni base de données, ni secret.
- Les ressources et limites d'exécution de Render dépendent du plan sélectionné dans la plateforme.

## Contrôles automatisés

- Vérification syntaxique Node.js et validation du catalogue.
- Tests HTTP, en-têtes de sécurité, routes privées et chemins de fichiers.
- Test de la construction et de l'exécution Docker.
- Validation du fichier Docker Compose local.

## Illustrations

Les photographies paysagères sont stockées dans `assets/landscapes/` et servies localement. Le navigateur ne télécharge pas d'images depuis un CDN à l'exécution.
