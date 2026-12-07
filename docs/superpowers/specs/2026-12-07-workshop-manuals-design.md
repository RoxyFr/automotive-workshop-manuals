# Automotive Workshop Manuals — Design (approuvé 2026-12-07)

## Intention
Plateforme de consultation de manuels d'atelier automobile, crédible comme logiciel pro. Premier véhicule : Honda Civic EJ9 Hatchback (EU). Évolutive multi-marques.

## Objectifs / non-objectifs / anti-objectifs
- Objectifs : lecteur de manuel complet (arborescence, recherche locale, favoris, historique, préc./suiv., zoom SVG, thème clair/sombre, responsive), données séparées du front, ajout de véhicule sans rebuild.
- Non-objectifs : comptes utilisateurs, IA, backend.
- Anti-objectifs : contenu inventé (procédures, couples, schémas), look « site IA » (dégradés violets, cartes arrondies, glassmorphism), republication du manuel Honda.

## Contraintes
- Pas de manuel fourni : sources publiques uniquement, chaque valeur sourcée + statut (verified / unverified / missing).
- Pas d'EJ9 US (code châssis EU) → pas de fiche US.
- Illustrations : SVG originaux, marqués « reconstruction — non officiel Honda ».

## Approches
1. **Vite + React + TS, données chargées au runtime depuis `public/vehicles/`** — retenue (ajout de véhicule sans rebuild, hébergement statique).
2. Astro statique — rejetée (rebuild par véhicule).
3. Vanilla JS — rejetée (maintenabilité).

## Design
- Registre `vehicles/index.json` → `vehicles/<marque>/<modèle>/vehicle.json` (méta + arbre de catégories) → `procedures/<id>.json` (blocs : texte, étapes, tableau, avertissement, figure, liens) → `illustrations/*.svg`, `diagrams/*.svg`.
- Index de recherche construit côté client (MiniSearch) à partir de `search-index.json` généré par script (`npm run index`), avec repli sur construction à la volée.
- Routes (HashRouter) : `/`, `/v/:vehicle`, `/v/:vehicle/manual/:page`, `/about`.
- Stockage local : favoris, historique, thème.
