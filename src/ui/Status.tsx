import type { Confidence, PageStatus } from '../data/types';

export const confidenceLabel: Record<Confidence, string> = {
  verified: 'Vérifié',
  platform: 'Plateforme',
  unverified: 'Non vérifié',
  missing: 'Manquant',
};

export const confidenceHelp: Record<Confidence, string> = {
  verified: 'Valeur confirmée par plusieurs sources concordantes ou par une source constructeur applicable.',
  platform: 'Source constructeur officielle, mais pour un modèle de la même plateforme (Civic 1996–2000 hors EJ9). À confirmer sur EJ9.',
  unverified: 'Source unique non constructeur, ou sources en désaccord. À confirmer avant usage.',
  missing: 'Information non trouvée dans une source fiable.',
};

export const pageStatusLabel: Record<PageStatus, string> = {
  complete: 'Complète',
  partial: 'Partielle',
  missing: 'À compléter',
};

export function ConfidenceBadge({ value }: { value: Confidence }) {
  return (
    <span className={`badge badge-${value}`} title={confidenceHelp[value]}>
      {confidenceLabel[value]}
    </span>
  );
}

export function PageStatusBadge({ value }: { value: PageStatus }) {
  return <span className={`badge badge-${value}`}>{pageStatusLabel[value]}</span>;
}
