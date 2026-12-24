# Galerie ORBIT — 24 paysages locaux, hors ligne

La galerie contient **24 fichiers locaux** au format JPG ou PNG. Aucun visuel distant ni CDN n'est utilisé. Les 24 fichiers source locaux actuellement présents dans `assets/landscapes/` totalisent environ 50,8 Mo. Ils restent conservés dans le dépôt. Pendant le build Docker, ils sont convertis en WebP (qualité 80, largeur maximale de 1 920 px) ; seuls ces rendus optimisés sont copiés dans l'image finale. En lancement direct avec `npm start`, le serveur de développement Node sert les originaux. En production, Nginx réécrit les anciennes URLs JPG/PNG vers les fichiers WebP.

## Images locales ajoutées au dépôt

Les fichiers source suivants sont référencés dans `seasonal.js`. Le build Docker les convertit avant que Nginx ne les serve depuis l'image finale :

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

## Fonctionnement hors ligne

ORBIT choisit exclusivement une image du dossier local. La CSP n'autorise que `self` pour les images et les connexions ; le conteneur Docker utilise un réseau `internal: true` sans sortie Internet.

## Contrôles automatisés

La suite de tests vérifie que les 24 fichiers du dossier sont bien référencés, que les signatures JPEG/PNG correspondent à leur extension et qu'aucune scène distante n'est déclarée. La CI contrôle les 24 WebP dans l'image finale, leur budget total, et vérifie que les anciennes URL JPG/PNG sont servies avec le bon type MIME WebP dans Docker.
