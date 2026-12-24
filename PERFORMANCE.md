# ORBIT — ressources et performances

ORBIT est un petit portail web de démonstration. Il sert les fichiers de l'interface, une session de démonstration et un endpoint de santé. Les cartes fictives ne déclenchent aucun appel réseau vers des applications externes.

## Travail effectué

- Aucun framework ni dépendance npm à exécuter.
- À l'ouverture, un appel de session ; recherche, favoris, traductions et changement de décor sont gérés côté navigateur.
- Les illustrations sont embarquées dans l'image Docker et servies localement.
- Aucun polling d'application, aucune tâche de fond et aucun accès à une base de données.
- Le serveur expose un endpoint de santé pour le contrôle de la plateforme.

## Déploiement local avec Docker Compose

Le fichier `docker-compose.yml` applique des limites locales prudentes : 0,25 vCPU, 64 Mio de mémoire et 32 processus. Ces valeurs concernent uniquement le conteneur ORBIT dans Docker Compose ; elles ne s'appliquent pas à un déploiement Render.

Pour mesurer le conteneur local :

```bash
docker compose up -d --build
docker stats --no-stream orbit-nas-portal
```

## Déploiement Render

Render gère les ressources selon le plan sélectionné dans le tableau de bord. Le portail ne demande pas de disque persistant, de base de données ou de processus de fond. Il écoute sur le port défini par la variable `PORT`, avec `0.0.0.0` comme interface réseau du conteneur.

Le test de performance d'un runner CI ne constitue pas une mesure de la consommation réelle sur Render ; consultez les métriques du service après déploiement.
