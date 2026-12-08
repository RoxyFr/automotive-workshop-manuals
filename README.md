# Workshop Manuals

Plateforme web de consultation de manuels d'atelier automobile, en français.
Premier véhicule documenté : **Honda Civic EJ9** (hayon 3 portes, marché Europe, 1996 – 2000, moteurs D14).

**Consulter le site : https://roxyfr.github.io/automotive-workshop-manuals/**

L'application est un site statique : aucune base de données, aucun compte utilisateur.
Le contenu technique est stocké sous forme de fichiers JSON et SVG, séparé de l'interface,
et chargé à l'exécution. Un nouveau véhicule s'ajoute en déposant ses fichiers, sans recompiler l'application.

## Principes du contenu

- **Rien n'est inventé.** Aucune procédure, valeur de serrage ou schéma électrique n'est créé sans source.
  Une information introuvable est signalée « À compléter », jamais estimée.
- **Chaque valeur a un niveau de fiabilité**, affiché à côté de la valeur :

  | Niveau | Signification |
  | --- | --- |
  | Vérifié | Sources concordantes, ou source constructeur applicable au véhicule |
  | Plateforme | Source constructeur officielle, mais pour un modèle proche (ici : Civic 1999 US, même génération) |
  | Non vérifié | Source unique non constructeur, ou sources en désaccord |
  | Manquant | Information non trouvée |

- **Chaque page cite ses sources**, avec lien.
- **Droits d'auteur** : les textes sont reformulés, jamais copiés. Les illustrations sont des schémas
  vectoriels originaux, marqués comme non officiels. Une illustration qui ne peut pas être reconstituée
  fidèlement est indiquée « à réaliser ».

## Fonctionnalités

- Catalogue des véhicules et fiche de présentation
- Lecteur de manuel : sommaire repliable et filtrable, fil d'Ariane, tableaux, avertissements, liens entre pages
- Recherche plein texte instantanée (`Ctrl K` ou `/`), tolérante aux accents et aux fautes de frappe,
  qui comprend les unités (N·m, kgf·m, lbf·ft)
- Conseils d'atelier sourcés, affichés au hasard (« Autre conseil »)
- Favoris et historique enregistrés dans le navigateur
- Navigation page précédente / suivante
- Zoom sur les illustrations (molette, pincement, clavier) et déplacement
- Thème clair et sombre, mise en page adaptée au mobile, impression

## Installation

Prérequis : [Node.js](https://nodejs.org/) 18 ou plus récent.

```bash
npm install
npm run dev
```

L'application est servie sur http://localhost:5173.

### Commandes

| Commande | Rôle |
| --- | --- |
| `npm run dev` | Serveur de développement |
| `npm run validate` | Vérifie la cohérence des données véhicules (liens, sources, fichiers manquants) |
| `npm test` | Tests unitaires (Vitest) |
| `npm run build` | Validation des données, contrôle TypeScript puis build de production dans `dist/` |
| `npm run preview` | Sert le build de production sur http://localhost:4173 |
| `npm run zip` | Produit une archive `release/` contenant les sources et le build |
| `npm run deploy` | Construit et publie le site sur GitHub Pages |

### Déploiement

Le dossier `dist/` est autonome : il peut être copié sur n'importe quel hébergement statique
(GitHub Pages, Netlify, serveur Apache ou Nginx), à la racine ou dans un sous-dossier.
Le routage utilise des URL avec `#`, aucune configuration serveur n'est nécessaire.
La commande `npm run deploy` construit le site et le publie sur GitHub Pages (branche `gh-pages`).

## Structure

```
public/vehicles/
  index.json                     registre des véhicules du catalogue
  honda/civic-ej9/
    vehicle.json                 fiche, sources, sommaire
    tips.json                    conseils d'atelier (facultatif)
    procedures/<page>.json       une page du manuel par fichier
    illustrations/*.svg          schémas originaux
src/
  data/       types, chargement des données, arborescence
  search/     index et moteur de recherche (MiniSearch)
  storage/    favoris, historique, thème (localStorage)
  manual/     rendu des pages : blocs, illustrations, sommaire
  tips/       conseils tirés au hasard
  pages/      écrans de l'application
  app/        contexte global, barre supérieure
  styles/     feuille de style unique
scripts/
  validate-data.mjs              contrôle des données
  make-zip.mjs                   archive de livraison
```

## Ajouter un véhicule

Voir [docs/AJOUTER-UN-VEHICULE.md](docs/AJOUTER-UN-VEHICULE.md).

## Sources de la Honda Civic EJ9

| Source | Éditeur | Usage |
| --- | --- | --- |
| [Honda Civic 1996-2000 Service Manual](https://www.manualslib.com/manual/464698/Honda-Civic.html) | American Honda Motor Co. | Manuel d'atelier US (moteurs D16Y, boîte S40) : couples, procédures, cotes (niveau « Plateforme ») |
| [1999 Civic Sedan — Online Reference Owner's Manual](https://techinfo.honda.com/rjanisis/pubs/om/CV9999/CV9999MAINIDX.pdf) | American Honda Motor Co. | Entretien courant, capacités, couples (niveau « Plateforme ») |
| [Technical information EJ9](https://www.ej9.ru/en/art/technical_information) | EJ9.RU (club de propriétaires) | Caractéristiques propres à l'EJ9 |
| EJ9.RU : [soupapes](https://www.ej9.ru/art/valve_clearances), [fusibles](https://www.ej9.ru/advice/fuses), [jantes](https://www.ej9.ru/art/disk), [défauts courants](https://www.ej9.ru/art/bolezni) | EJ9.RU | Jeux aux soupapes D14, fusibles, roues, conseils |
| [Honda D engine](https://en.wikipedia.org/wiki/Honda_D_engine) | Wikipedia | Moteurs D14 |
| [Honda Civic (sixth generation)](https://en.wikipedia.org/wiki/Honda_Civic_(sixth_generation)) | Wikipedia | Génération, codes châssis |
| [Honda Civic 1.4i S specs](https://www.encycarpedia.com/honda/96-civic-1-4i-s-hatch) | encyCARpedia | Dimensions, performances |
| [Honda OBD1 code retrieval procedure](https://2carpros.com/articles/honda-car-1990-1995-obd1-code-retrieval-procedure-and-definition-table) | 2CarPros | Codes défaut |
| [Honda OBD1 codes](https://dannysengineportal.com/honda-obd1-codes/) | Danny's Engine Portal | Codes défaut |

Le manuel d'atelier Honda utilisé couvre les Civic US de même génération (moteurs D16Y) : ses valeurs
sont marquées « Plateforme » et restent à confirmer pour les moteurs D14. Les rubriques sans source
(schémas électriques, carrosserie, dépose moteur) restent signalées « À compléter ».
Les contributions sourcées sont les bienvenues.

## Avertissement

Projet indépendant, non affilié à Honda ni à aucun constructeur. Les noms de marques appartiennent
à leurs propriétaires. Les informations sont fournies sans garantie : vérifiez toujours une valeur
dans la documentation officielle avant d'intervenir sur un véhicule.

## Licence

Code source sous licence MIT (voir [LICENSE](LICENSE)). Les documents cités restent la propriété de leurs auteurs.
