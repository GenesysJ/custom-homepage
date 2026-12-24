# Catalogue de démonstration ORBIT

Le catalogue est piloté par les données dans `config.js`. Cette version est conçue comme une maquette visuelle : toutes les cartes sont fictives, affichent un badge **DÉMO** et ne déclenchent aucune navigation.

## Ajouter une carte fictive

Ajoute un objet dans le tableau `services` de `config.js` :

```js
{
  id: "sample-workspace",
  name: "Sample Workspace",
  category: "productivity",
  icon: "✦",
  accent: "#8b7bff",
  demo: true,
  roles: ["user", "admin"],
  description: {
    fr: "Espace de démonstration fictif",
    en: "Fictional demo workspace"
  }
}
```

Une carte `demo: true` ne doit **pas** contenir de champ `url`. Le validateur rejette les URL pour les cartes de démonstration et le front-end affiche « Aperçu uniquement » au lieu d'un lien.

## Règles des champs

| Champ | Règle |
| --- | --- |
| `id` | Identifiant unique, stable, en minuscules avec tirets. |
| `name` | Nom affiché, de 1 à 40 caractères. |
| `category` | `media`, `productivity`, `automation`, `security` ou `infrastructure`. |
| `icon` | Emoji ou glyphe texte court. |
| `accent` | Couleur hexadécimale sur six chiffres. |
| `demo` | Booléen obligatoire. Utiliser `true` pour une carte fictive. |
| `roles` | Liste non vide contenant `user`, `admin`, ou les deux. |
| `description` | Description courte en français et en anglais, 100 caractères maximum chacune. |
| `url` | Absente pour une carte DÉMO. Pour une intégration réelle explicitement souhaitée, elle doit être une URL HTTP(S) valide, sans identifiant ni jeton. |

## Catégories

- `media` : galeries et aperçus multimédias fictifs.
- `productivity` : espace de travail, notes, documents et calendrier de démonstration.
- `automation` : exemples fictifs de flux et de tâches.
- `security` : écrans d'aperçu sans stockage de données sensibles.
- `infrastructure` : métriques et consoles simulées.

## Contrôle qualité

Après chaque modification :

```bash
npm run check
npm test
```

Le validateur vérifie le schéma, les identifiants uniques, les catégories, les rôles, les couleurs, les descriptions et les URL. Il interdit notamment de définir une URL sur une carte `demo: true`.
