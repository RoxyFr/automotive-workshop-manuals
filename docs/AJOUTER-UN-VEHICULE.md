# Ajouter un véhicule

Un véhicule est un dossier de fichiers JSON et SVG dans `public/vehicles/`.
Aucune modification du code n'est nécessaire. Sur un site déjà déployé, il suffit de copier
les mêmes fichiers dans `vehicles/` à côté de `index.html`.

## 1. Créer le dossier

```
public/vehicles/<marque>/<modele>/
  vehicle.json
  tips.json        (facultatif)
  procedures/
  illustrations/
```

Exemple : `public/vehicles/peugeot/205-gti/`.

## 2. Déclarer le véhicule dans le registre

Ajouter une entrée dans `public/vehicles/index.json` :

```json
{
  "id": "peugeot-205-gti-eu",
  "path": "peugeot/205-gti",
  "brand": "Peugeot",
  "model": "205",
  "variant": "GTI 1.9",
  "chassis": "20C",
  "generation": "1re génération",
  "body": "Berline 3 portes",
  "market": "Europe",
  "years": "1986 – 1994",
  "image": "illustrations/vehicle-profile.svg",
  "imageAlt": "Silhouette de profil de la Peugeot 205 GTI"
}
```

- `id` : identifiant unique, en minuscules, chiffres et tirets. Il apparaît dans les URL et dans les
  favoris : ne plus le modifier une fois publié.
- `path` : chemin du dossier, relatif à `vehicles/`.
- `image` : relatif au dossier du véhicule.

Un véhicule ne figure au catalogue que si sa documentation existe réellement.
Ne créez pas de fiche pour un marché ou une variante sans source.

## 3. Écrire `vehicle.json`

Il reprend les champs du registre et ajoute :

| Champ | Contenu |
| --- | --- |
| `description` | Résumé affiché sur la fiche du véhicule |
| `disclaimer` | Avertissement propre à ce véhicule (sources utilisées, limites) |
| `keyFacts` | Caractéristiques principales : `{ "label", "value", "confidence", "source" }` |
| `sources` | Dictionnaire des sources : `{ "<id>": { "title", "publisher", "url", "kind", "note" } }` |
| `categories` | Sommaire du manuel (voir ci-dessous) |

`kind` vaut `manufacturer`, `reference` ou `community`.

### Sommaire

```json
"categories": [
  {
    "id": "engine",
    "title": "Moteur",
    "icon": "cat-engine",
    "children": [
      { "id": "n-eng-timing", "title": "Distribution", "page": "eng-timing" }
    ]
  }
]
```

- Icônes disponibles au premier niveau : `cat-general`, `cat-engine`, `cat-transmission`,
  `cat-chassis`, `cat-electrical`, `cat-body`, `cat-diagnostic`.
- Un nœud peut contenir des `children` (sous-groupes) ou pointer vers une `page`.
- `page` correspond au fichier `procedures/<page>.json`.

## 4. Écrire les pages

Une page par fichier : `procedures/<id>.json`. L'identifiant ne contient que `a-z`, `0-9` et `-`.

```json
{
  "id": "eng-timing",
  "title": "Distribution",
  "summary": "Dépose et repose de la courroie de distribution.",
  "status": "partial",
  "applies": "Tous moteurs",
  "updated": "2026-12-07",
  "keywords": ["courroie", "calage"],
  "sources": ["mon-source-id"],
  "related": ["eng-cylinder-head"],
  "todo": ["Couple de la poulie de vilebrequin"],
  "blocks": []
}
```

`status` : `complete`, `partial` (des éléments manquent, listés dans `todo`) ou `missing` (aucune source trouvée).

### Blocs disponibles

| `type` | Champs | Usage |
| --- | --- | --- |
| `text` | `text` | Paragraphe |
| `heading` | `text` | Intertitre |
| `list` | `items[]` | Liste à puces |
| `steps` | `items[{text, note}]`, `source` | Procédure numérotée |
| `callout` | `kind` (`warning`, `caution`, `note`, `missing`), `title`, `text` | Avertissement ou encadré |
| `table` | `caption`, `columns[]`, `rows[][]`, `source` | Tableau ; une cellule est un texte ou `{value, confidence, source, note}` |
| `specs` | `caption`, `items[{label, value, confidence, source, note}]` | Caractéristiques |
| `torque` | `caption`, `items[{fastener, nm, kgfm, lbfft, confidence, source, note}]` | Couples de serrage |
| `figure` | `src`, `title`, `caption`, `kind`, `legend[{n, label}]`, `basedOn` | Illustration |
| `codes` | `caption`, `items[{code, system, note}]`, `source` | Codes défaut |

Mise en forme dans les textes : `**gras**`, `[lien interne](page:eng-timing)`, `[lien externe](https://…)`.

### Niveaux de fiabilité (`confidence`)

- `verified` : sources concordantes, ou source constructeur applicable au véhicule.
- `platform` : source constructeur officielle d'un modèle proche (même plateforme).
- `unverified` : source unique non constructeur, ou sources en désaccord. Expliquez le désaccord dans `note`.
- `missing` : information non trouvée.

**Règle absolue** : ne jamais estimer ni recopier une valeur d'un autre moteur sans le signaler.
Une valeur absente se signale par un bloc `callout` de type `missing`.

## 5. Illustrations

- Format SVG, dans `illustrations/`, référencées par `figure.src` (chemin relatif au dossier du véhicule).
- Dessins originaux uniquement. Ne jamais reproduire une planche d'un manuel constructeur.
- `kind` : `reconstruction` (dessin d'après une source, citée dans `basedOn`), `schematic` (schéma de principe)
  ou `pending` (illustration à réaliser : aucun fichier requis, un cadre « à réaliser » s'affiche).
- Utilisez des couleurs fixes et un fond blanc : l'illustration s'affiche sur fond clair dans les deux thèmes.

## 6. Conseils d'atelier (facultatif)

`tips.json` contient des conseils courts, affichés au hasard sur la fiche du véhicule et en bas
de chaque page du manuel, avec un bouton « Autre conseil ».

```json
{
  "tips": [
    {
      "id": "oil-washer",
      "text": "Remplacez la rondelle du bouchon de vidange à **chaque** vidange.",
      "source": "honda-om-1999",
      "page": "eng-lubrication"
    }
  ]
}
```

- `source` est obligatoire et doit exister dans `vehicle.json` : un conseil sans source n'est pas publié.
- `page` (facultatif) ajoute un lien « Voir … » vers la page du manuel.
- Même règle que pour les pages : texte reformulé, aucune valeur inventée.

Sans fichier `tips.json`, l'encart ne s'affiche pas.

## 7. Vérifier

```bash
npm run validate
```

Le script contrôle le registre, les sources citées, le sommaire, les liens entre pages,
le nombre de cellules des tableaux, la présence des illustrations et les conseils. Corrigez chaque erreur signalée,
puis lancez `npm run dev` pour relire les pages.
