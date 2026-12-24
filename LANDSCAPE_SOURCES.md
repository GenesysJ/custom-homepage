# Galerie ORBIT — 32 paysages

La galerie contient **24 fichiers locaux** au format JPG ou PNG et **8 photographies Unsplash** chargées à la demande. Les 24 fichiers source locaux actuellement présents dans `assets/landscapes/` totalisent environ 50,8 Mo. Ils restent conservés dans le dépôt. Pendant le build Docker, ils sont convertis en WebP (qualité 80, largeur maximale de 1 920 px) ; seuls ces rendus optimisés sont copiés dans l'image finale. En lancement direct avec `npm start`, les originaux restent servis.

## Images locales ajoutées au dépôt

Les fichiers source suivants sont référencés dans `seasonal.js`. Docker les convertit avant de les inclure dans l'image finale :

| Fichier | Format |
| --- | --- |
| `Colorful-Mountains-Landscape-Minimalist.jpg` | JPEG |
| `Blue-purple-minimalist.png` | PNG |
| `Death-Stranding-Ending-Fire.png` | PNG |
| `Death-Stranding-Nature.jpg` | JPEG |
| `Green-Fire-Watch.png` | PNG |
| `Night-Landscape.jpg` | JPEG |
| `Purple-Fire-Watch.jpg` | JPEG |
| `Purple-Minimal-Winter-Night.jpg` | JPEG |
| `Red-Fire-Watch.jpg` | JPEG |
| `Rose-Desert.jpg` | JPEG |
| `Rose-Firewatch-Nature.jpg` | JPEG |
| `Twilight-Hues.jpg` | JPEG |
| `Winter-Landscape-Minimalist.jpg` | JPEG |
| `blue-abstract-shapes.jpg` | JPEG |
| `desert-landscape-gradient-background-moon-sun-5k-3840x2160-8383.png` | PNG |
| `full-moon-night-time-roadway-calm-landscape-flat-digital-3840x2160-6722.png` | PNG |
| `glacier-mountains-waterfall-watch-tower-moon-night-time-3840x2160-6404.png` | PNG |
| `landscape-macbook-3840x2160-10760.jpg` | JPEG |
| `landscape-rocks-3840x2160-11016.jpg` | JPEG |
| `mountain-landscape-3840x2160-26973.png` | PNG |
| `red-montains.jpg` | JPEG |
| `ship-mountains-3840x2160-9460.jpg` | JPEG |
| `vibrant-landscape-3840x2160-17436.jpg` | JPEG |
| `yellow-minimalist-mountains-night.jpg` | JPEG |

### Provenance et droits

Les 24 fichiers ont été ajoutés par dépôt direct et **aucune source, licence ou attribution vérifiable n'est actuellement enregistrée dans le dépôt**. Les noms de fichiers ne constituent pas une preuve de licence. Avant de maintenir ces fichiers dans un dépôt public, confirme que tu disposes des droits nécessaires à leur publication et à leur redistribution.

Certains noms évoquent des univers de jeux vidéo connus. Cela ne permet pas de conclure que les visuels sont libres de droits. Si tu as les URL sources ou les licences de ces fichiers, ajoute-les ici et associe-les aux entrées correspondantes dans `seasonal.js`. Les crédits de la galerie indiquent volontairement « fichier local — source/licence à vérifier » tant que cette information manque.

## Huit scènes distantes — Unsplash

Ces huit photographies sont référencées dans `seasonal.js`. Le navigateur charge une version WebP avec une largeur maximale demandée de 1 920 px ; la résolution effectivement livrée dépend du fichier source.

| Scène | Photographe | Source |
| --- | --- | --- |
| Lac alpin du Gosausee | Daniel J. Schwarz | [Unsplash](https://unsplash.com/photos/alpine-lake-surrounded-by-forests-and-mountains-hk_EGGNprdU) |
| Cascade et lac du Kaunertal | Patrick Mueller | [Unsplash](https://unsplash.com/photos/a-waterfall-flowing-into-a-lake-surrounded-by-trees-Igeq8rUfjsY) |
| Lac alpin au creux de la vallée | Jan Jobczyk | [Unsplash](https://unsplash.com/photos/alpine-lake-in-mountain-valley-SB0pcLnpklU) |
| Lac du Glacier National Park | Zihao Wang | [Unsplash](https://unsplash.com/photos/a-majestic-mountain-peak-overlooks-a-serene-alpine-lake-Flkv4kpZT6A) |
| Reflets alpins du Geroldsee | Daniel Seßler | [Unsplash](https://unsplash.com/photos/lake-below-jagged-mountain-peaks-1rNillZrlZk) |
| Cascade de la forêt de Banff | Ryan Stone | [Unsplash](https://unsplash.com/photos/landscape-photography-of-mountain-and-forest-3-Pf245rtFc) |
| Lac alpin du Fornogletscher | Christopher Politano | [Unsplash](https://unsplash.com/photos/alpine-lake-reflecting-green-mountains-mseV4ldbf_k) |
| Reflets des sommets alpins | Michael Halladay | [Unsplash](https://unsplash.com/photos/alpine-lake-reflecting-rocky-mountains-and-evergreen-forests-hlTrJWGT1mU) |

Unsplash publie ces images sous sa [licence Unsplash](https://unsplash.com/license). Les liens d'attribution sont conservés dans le catalogue et affichés dans la galerie.

## Contrôles automatisés

La suite de tests vérifie que les 24 fichiers du dossier sont bien référencés, que les signatures JPEG/PNG correspondent à leur extension et que les 8 scènes distantes conservent leurs crédits et leurs URLs Unsplash. La CI contrôle les 24 WebP dans l'image finale, leur budget total, et vérifie que les anciennes URL JPG/PNG sont servies avec le bon type MIME WebP dans Docker.
