# ORBIT — budget et mesure des ressources

ORBIT est un portail statique. Il ne fait pas tourner Jellyfin, ne transcode pas de médias, ne vérifie pas périodiquement l'état des applications et n'ajoute aucun agent de métriques. Les services représentés par les cartes restent des liens vers les applications déjà installées.

## Travail effectué

- Aucun framework ni dépendance npm à exécuter.
- À l'ouverture, un seul appel réseau de session. Les recherches, favoris, traductions et changement de décor sont locaux.
- Une seule scène SVG est chargée à la fois ; aucune API météo ou police distante.
- L'horloge de l'interface se rafraîchit côté navigateur chaque minute : cela ne génère pas de charge CPU sur le NAS.
- Healthcheck Docker toutes les **5 minutes**, plutôt que toutes les minutes.
- Aucun `tmpfs` ni volume en écriture ; le conteneur reste en lecture seule.
- Journaux conteneur plafonnés à deux fichiers de 1 Mio.

## Plafonds de production

| Ressource | Limite ORBIT |
| --- | ---: |
| CPU maximum (`cpus`) | **0,25 vCPU** |
| Priorité CPU relative (`cpu_shares`) | **64** (Docker par défaut : 1024) |
| Mémoire totale conteneur | **64 Mio** |
| Tas V8 ancien (`--max-old-space-size`) | **32 Mio** |
| Processus / threads (`pids_limit`) | **32** |
| Priorité en cas d'OOM (`oom_score_adj`) | **500** |
| Journaux Docker | **2 × 1 Mio max** |

`cpus: 0.25` est un plafond dur : ORBIT ne peut pas consommer plus d'un quart de cœur. `cpu_shares: 64` est une priorité relative faible appliquée lorsque le CPU est disputé ; ce n'est pas une réservation ni une garantie de répartition. Cela permet à Jellyfin et aux autres conteneurs de recevoir davantage de cycles quand ils sont en concurrence. Quand le NAS est libre, ORBIT peut utiliser son plafond pour répondre rapidement.

`oom_score_adj: 500` indique au noyau que ce conteneur non essentiel peut être tué avant des processus dont la valeur est plus basse si le NAS manque globalement de mémoire. Ce réglage ne limite pas la mémoire et ne protège pas absolument Jellyfin ; la limite mémoire propre à chaque application reste importante.

La limite mémoire de 64 Mio s'applique à tout le conteneur. Le plafond V8 de 32 Mio ne porte que sur l'ancienne génération du tas JavaScript ; il ne représente pas la RAM totale du processus (mémoire native, jeune génération, buffers et code sont en plus). La marge restante est volontaire pour éviter un conteneur trop serré.

Ces valeurs sont des **plafonds**, pas la consommation au repos. La consommation réelle dépend de la version et de l'architecture du NAS.

## Vérifier sur le NAS

Après récupération de la mise à jour :

```bash
docker compose up -d --build
docker stats --no-stream --format 'CPU={{.CPUPerc}} MEM={{.MemUsage}} ({{.MemPerc}}) PIDS={{.PIDs}}' orbit-nas-portal
docker inspect --format 'Memory={{.HostConfig.Memory}} NanoCPUs={{.HostConfig.NanoCpus}} CpuShares={{.HostConfig.CpuShares}} Pids={{.HostConfig.PidsLimit}} OOM={{.HostConfig.OomScoreAdj}}' orbit-nas-portal
```

Valeurs attendues dans `docker inspect` :
- `Memory=67108864` octets (64 Mio).
- `NanoCPUs=250000000` (0,25 vCPU).
- `CpuShares=64`.
- `Pids=32`.
- `OOM=500`.

Mesure pendant la lecture Jellyfin : laissez une lecture ou un transcodage représentatif tourner, puis exécutez plusieurs fois `docker stats --no-stream`. La colonne CPU montre l'utilisation instantanée ; la RAM affichée n'est pas la somme de la limite. Pour observer le navigateur, utilisez le gestionnaire de tâches du navigateur : cette mémoire est sur l'appareil client, pas sur le NAS.

## Limites de l'étude

La CI teste le conteneur avec les mêmes plafonds et une série courte de requêtes, mais un runner GitHub n'est pas le NAS. Seul `docker stats` sur la machine cible donne la consommation réelle. ORBIT ne doit jamais être interprété comme un réglage des ressources de Jellyfin ou des autres applications Docker.