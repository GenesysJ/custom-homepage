# Publier une version

Les versions suivent [Semantic Versioning](https://semver.org/) : `MAJOR.MINOR.PATCH`. Le dépôt accepte les tags comme `1.2.3` et `v1.2.3`, ainsi que les versions préliminaires comme `1.2.3-rc.1`.

## Créer une version

Publie un tag sur un commit déjà intégré à `main` :

```bash
git switch main
git pull --ff-only
git tag -a 1.2.3 -m "ORBIT 1.2.3"
git push origin 1.2.3
```

Le workflow **Publish Docker image** lance les contrôles CI, puis :

1. construit les images `linux/amd64` et `linux/arm64` ;
2. publie les tags Docker `1.2.3`, `latest` et `sha-<commit>` sur GHCR ;
3. génère la provenance de build et le SBOM ;
4. crée une GitHub Release avec les notes générées automatiquement.

Une release déjà existante n'est pas écrasée. Les détails de publication sont visibles dans l'onglet [Actions](https://github.com/GenesysJ/custom-homepage/actions).

## Utiliser une image

```bash
docker pull ghcr.io/genesysj/custom-homepage:1.2.3
docker pull ghcr.io/genesysj/custom-homepage:latest
```

Privilégie un tag de version pour un déploiement reproductible. `latest` est un alias mobile : il est actualisé après une publication réussie sur `main` ou lors de la publication d'une version.
