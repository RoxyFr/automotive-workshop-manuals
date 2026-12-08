/**
 * Schéma des données véhicule. Tout le contenu technique vit dans public/vehicles/,
 * jamais dans les composants. Voir docs/AJOUTER-UN-VEHICULE.md.
 */

/** Fiabilité d'une information. */
export type Confidence =
  | 'verified' // concordance de sources, ou source constructeur applicable au véhicule
  | 'platform' // source constructeur officielle, mais pour un modèle proche (même plateforme)
  | 'unverified' // source unique non constructeur, ou sources en désaccord
  | 'missing'; // information non trouvée

export type PageStatus = 'complete' | 'partial' | 'missing';

export interface VehicleSummary {
  id: string;
  /** Chemin du dossier du véhicule, relatif à vehicles/ */
  path: string;
  brand: string;
  model: string;
  variant: string;
  chassis: string;
  generation: string;
  body: string;
  market: string;
  years: string;
  /** Image de présentation, relative au dossier du véhicule */
  image: string;
  /** Texte alternatif de l'image */
  imageAlt: string;
}

export interface Registry {
  vehicles: VehicleSummary[];
}

export interface Source {
  title: string;
  publisher: string;
  url?: string;
  kind: 'manufacturer' | 'reference' | 'community';
  note?: string;
}

export interface CategoryNode {
  id: string;
  title: string;
  /** Identifiant d'icône (voir src/ui/Icon.tsx) — uniquement au premier niveau */
  icon?: string;
  /** Page associée (fichier procedures/<page>.json) */
  page?: string;
  children?: CategoryNode[];
}

export interface VehicleManifest extends VehicleSummary {
  description: string;
  disclaimer: string;
  keyFacts: { label: string; value: string; confidence: Confidence; source?: string }[];
  sources: Record<string, Source>;
  categories: CategoryNode[];
}

/** Valeur sourcée affichable dans un tableau. */
export interface Cell {
  value: string;
  confidence?: Confidence;
  source?: string;
  note?: string;
}

export type CellInput = string | Cell;

export type Block =
  | { type: 'text'; text: string }
  | { type: 'heading'; text: string }
  | { type: 'list'; items: string[] }
  | { type: 'steps'; items: { text: string; note?: string }[]; source?: string }
  | { type: 'callout'; kind: 'warning' | 'caution' | 'note' | 'missing'; title?: string; text: string }
  | { type: 'table'; caption?: string; columns: string[]; rows: CellInput[][]; source?: string }
  | {
      type: 'specs';
      caption?: string;
      items: { label: string; value: string; confidence: Confidence; source?: string; note?: string }[];
    }
  | {
      type: 'torque';
      caption?: string;
      items: {
        fastener: string;
        nm: string;
        kgfm?: string;
        lbfft?: string;
        confidence: Confidence;
        source?: string;
        note?: string;
      }[];
    }
  | {
      type: 'figure';
      src: string;
      title: string;
      caption?: string;
      kind: 'reconstruction' | 'schematic' | 'pending';
      legend?: { n: string; label: string }[];
      basedOn?: string;
    }
  | { type: 'codes'; caption?: string; items: { code: string; system: string; note?: string }[]; source?: string };

export interface ManualPage {
  id: string;
  title: string;
  summary: string;
  status: PageStatus;
  /** Variantes concernées, ex. « Tous moteurs », « D14A4 uniquement » */
  applies?: string;
  keywords?: string[];
  blocks: Block[];
  related?: string[];
  sources?: string[];
  /** Ce qu'il manque pour compléter la page */
  todo?: string[];
  updated: string;
}

/** Entrée aplatie de l'arborescence, dans l'ordre de lecture. */
export interface FlatEntry {
  pageId: string;
  title: string;
  /** Titres des ancêtres, de la racine vers le parent */
  trail: { id: string; title: string }[];
}

/** Conseil pratique affiché au hasard (fichier tips.json du véhicule, facultatif). */
export interface Tip {
  id: string;
  /** Texte reformulé, mise en forme en ligne autorisée */
  text: string;
  /** Identifiant d'une source de vehicle.json */
  source: string;
  /** Page du manuel à consulter pour aller plus loin */
  page?: string;
}
