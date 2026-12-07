# Automotive Workshop Manuals Implementation Plan

> Exécution : native (l'utilisateur a demandé de se lancer directement).

**Goal:** Plateforme web de manuels d'atelier, premier véhicule Honda Civic EJ9 (EU).
**Architecture:** SPA Vite + React + TS ; données véhicules en JSON/SVG dans `public/vehicles/`, chargées au runtime via un registre ; recherche MiniSearch côté client.
**Tech Stack:** Vite, React 18, TypeScript, react-router (HashRouter), MiniSearch, Vitest, Playwright (vérif. navigateur).
**Spec:** docs/superpowers/specs/2026-12-07-workshop-manuals-design.md

## Global Constraints
- Aucune valeur technique sans source ; statut `verified` / `unverified` / `missing` affiché.
- Illustrations : SVG originaux, mention « Reconstruction — non officiel Honda ».
- Pas de compte, pas de backend ; favoris/historique/thème en localStorage (try/catch).
- Design sobre : pas de dégradés, rayons ≤ 4px, une couleur d'accent.

## Review Focus
- Page inconnue / JSON manquant → écran d'erreur clair, pas de page blanche.
- localStorage indisponible → l'app fonctionne sans persistance.
- Recherche avec accents / casse / unités (« 108 N·m », « nm ») → résultats.
- Mobile < 768px : barre latérale en tiroir, pas de scroll horizontal (tableaux défilants).
- Favori sur une page supprimée du manuel → ignoré proprement.

### Task 1: Schéma de données + loader (src/data/) — tests Vitest sur validation et résolution d'arbre.
### Task 2: Recherche (src/search/) — tests : normalisation accents, recherche couple/code.
### Task 3: Stockage local (src/storage/) — tests : favoris/historique, quota d'historique, localStorage absent.
### Task 4: UI : shell, accueil/sélection, présentation véhicule, lecteur, À propos, thème.
### Task 5: Contenu EJ9 sourcé + illustrations SVG.
### Task 6: Vérif navigateur desktop/mobile, build prod, ZIP, README, GitHub.
