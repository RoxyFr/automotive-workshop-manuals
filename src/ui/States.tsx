import { Component, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { DataError } from '../data/loader';

export function Loading({ label = 'Chargement…' }: { label?: string }) {
  return (
    <div role="status" aria-live="polite">
      <div className="loading-bar" />
      <span className="visually-hidden">{label}</span>
      <div className="skeleton" style={{ width: '40%', height: 22, marginTop: 24 }} />
      <div className="skeleton" />
      <div className="skeleton" style={{ width: '80%' }} />
      <div className="skeleton" style={{ width: '65%' }} />
    </div>
  );
}

export function ErrorView({ error, title, back }: { error: unknown; title?: string; back?: { to: string; label: string } }) {
  const isData = error instanceof DataError;
  const notFound = isData && error.status === 404;
  return (
    <div className="state" role="alert">
      <h1>{title ?? (notFound ? 'Page introuvable' : 'Impossible d’afficher ce contenu')}</h1>
      <p>{error instanceof Error ? error.message : 'Erreur inconnue.'}</p>
      {isData && <p className="mono">{error.url}</p>}
      <div className="actions" style={{ marginTop: 16 }}>
        {!notFound && (
          <button className="btn" onClick={() => window.location.reload()}>
            Recharger
          </button>
        )}
        <Link className="btn" to={back?.to ?? '/'}>
          {back?.label ?? 'Retour au catalogue'}
        </Link>
      </div>
    </div>
  );
}

export class ErrorBoundary extends Component<{ children: ReactNode }, { error: unknown }> {
  state = { error: null as unknown };
  static getDerivedStateFromError(error: unknown) {
    return { error };
  }
  componentDidCatch(error: unknown) {
    console.error(error);
  }
  render() {
    if (this.state.error) {
      return (
        <div className="page-wrap">
          <div className="state" role="alert">
            <h1>Une erreur inattendue est survenue</h1>
            <p>L’affichage a été interrompu. Rechargez la page ; si le problème persiste, signalez-le avec l’adresse de la page.</p>
            <button className="btn" onClick={() => (window.location.hash = '#/', window.location.reload())}>
              Revenir au catalogue
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
