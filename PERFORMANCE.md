# ORBIT — budget et mesure des ressources

Le conteneur et la CI utilisent Node.js 26 LTS. Le démarrage manuel reste compatible avec Node.js 22 et versions ultérieures.

## Ce que fait réellement le portail

- Serveur Node.js statique : aucune base de données, aucun worker, aucune tâche planifiée et aucune dépendance npm à exécuter.
- À l'ouverture, le navigateur télécharge HTML, CSS, JavaScript, configuration et une seule scène SVG. Les 16 scènes ne sont pas toutes chargées dans la page.
- Un seul appel réseau de session est effectué au démarrage. L'horloge, le message d'accueil et le choix de scène sont rafraîchis localement chaque minute.
- La recherche et les favoris travaillent sur le petit catalogue configuré dans `config.js`.
- Les fichiers du dépôt représentent environ 135 Ko au total ; les 16 illustrations saisonnières pèsent environ 69 Ko. Ce sont des tailles de fichiers source, pas une mesure de transfert compressé ni de RAM.

## Plafonds du conteneur

Le Compose fournit ces plafonds :

| Ressource | Plafond |
| --- | ---: |
| CPU | 0,50 vCPU |
| Mémoire du conteneur | 128 Mio |
| Tas V8 (old space) | 64 Mio |
| Processus | 64 |

Ces chiffres sont des **limites maximales configurées**, pas la consommation au repos et pas un benchmark. La mémoire RSS du processus Node inclut aussi le code natif, les buffers et les allocations hors tas V8. La limite du conteneur doit donc rester supérieure au plafond V8.

Les animations d'arrière-plan évitent désormais les grandes surfaces floutées et les effets `backdrop-filter`, souvent coûteux sur les petites machines. Le léger fondu d'une scène reste ponctuel et respecte `prefers-reduced-motion`.

## Mesurer sur le NAS

Après déploiement :

```bash
docker compose up -d --build
docker stats --no-stream --format 'CPU={{.CPUPerc}} MEM={{.MemUsage}} ({{.MemPerc}}) PIDS={{.PIDs}}' orbit-nas-portal
docker inspect --format 'MemoryLimit={{.HostConfig.Memory}} bytes NanoCPUs={{.HostConfig.NanoCpus}} PidsLimit={{.HostConfig.PidsLimit}}' orbit-nas-portal
```

Prenez plusieurs échantillons au repos puis pendant l'ouverture et la navigation dans le portail. Une mesure CPU instantanée peut être à 0 % entre deux requêtes ; ce n'est pas un défaut. Pour observer le navigateur, utilisez le gestionnaire de tâches intégré à Chrome/Edge ou Firefox : sa mémoire n'est pas incluse dans `docker stats`.

Pour vérifier que les plafonds Compose ont été appliqués, `docker inspect` doit indiquer environ 134217728 octets de mémoire et 500000000 nano-CPU. Si votre version de Compose ou votre NAS ne prend pas en charge les limites CPU, mettez à jour le moteur/Compose plutôt que de supposer que la limite est active.

## Lecture des résultats

- **CPU proche de 0 % au repos** : attendu pour une homepage statique sans polling.
- **RAM** : regardez la colonne `MEM` de `docker stats`; ne la confondez pas avec le plafond mémoire ni avec le seul heap V8.
- **PIDS** : le serveur n'a normalement besoin que du processus Node, plus les processus transitoires de healthcheck.
- **Pics courts** : un chargement de page, une réponse HTTP ou un healthcheck peut provoquer une variation brève.

Aucune valeur de consommation réelle n'est annoncée ici : elle dépend de l'architecture du NAS, de la version de Node et du moteur Docker. Les plafonds donnent une enveloppe reproductible ; les mesures `docker stats` sur la machine cible donnent la consommation réelle.
