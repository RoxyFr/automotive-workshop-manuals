import { useEffect, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useApp } from '../app/AppContext';
import { useVehicle } from '../app/VehicleContext';
import { loadPage } from '../data/loader';
import { neighbours } from '../data/tree';
import { BlockView, collectCites } from '../manual/Blocks';
import { TipCard } from '../tips/TipCard';
import { Icon } from '../ui/Icon';
import { PageStatusBadge } from '../ui/Status';
import { ErrorView, Loading } from '../ui/States';
import { useAsync } from '../ui/useAsync';

const kindLabel = { manufacturer: 'Constructeur', reference: 'Référence', community: 'Communauté' } as const;

export function ManualPageView() {
  const { pageId = '' } = useParams();
  const { vehicle, flat, entry } = useVehicle();
  const { store, revision, toggleFavorite, pushHistory } = useApp();
  const known = entry(pageId);
  const state = useAsync(() => loadPage(vehicle, pageId), [vehicle, pageId]);
  const { prev, next } = useMemo(() => neighbours(flat, pageId), [flat, pageId]);
  const category = known?.trail.map((t) => t.title).join(' › ') ?? '';

  const page = state.status === 'ok' ? state.data : null;

  useEffect(() => {
    if (!page) return;
    document.title = `${page.title} — ${vehicle.brand} ${vehicle.model} ${vehicle.chassis}`;
    pushHistory({ vehicleId: vehicle.id, pageId, title: page.title, category });
    window.scrollTo({ top: 0 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  const cites = useMemo(() => (page ? collectCites(page.blocks, page.sources) : new Map<string, number>()), [page]);

  if (!known)
    return (
      <ErrorView
        error={new Error('Cette rubrique n’existe pas dans le sommaire de ce véhicule.')}
        title="Rubrique introuvable"
        back={{ to: `/v/${vehicle.id}`, label: 'Présentation du véhicule' }}
      />
    );
  if (state.status === 'loading') return <Loading />;
  if (state.status === 'error') return <ErrorView error={state.error} back={{ to: `/v/${vehicle.id}`, label: 'Présentation du véhicule' }} />;

  const p = state.data;
  void revision; // relit l'état favori après modification
  const fav = store.isFavorite({ vehicleId: vehicle.id, pageId });

  return (
    <article>
      <nav className="crumbs" aria-label="Fil d’Ariane">
        <Link to="/">Véhicules</Link>
        <Icon name="chevron" />
        <Link to={`/v/${vehicle.id}`}>{vehicle.model} {vehicle.chassis}</Link>
        {known.trail.map((t) => (
          <span key={t.id} style={{ display: 'contents' }}>
            <Icon name="chevron" />
            <span>{t.title}</span>
          </span>
        ))}
      </nav>

      <header className="page-head">
        <div className="page-head-row">
          <h1>{p.title}</h1>
          <div className="actions page-actions">
            <button
              className="btn btn-icon"
              aria-pressed={fav}
              aria-label={fav ? 'Retirer des favoris' : 'Ajouter aux favoris'}
              title={fav ? 'Retirer des favoris' : 'Ajouter aux favoris'}
              onClick={() => toggleFavorite({ vehicleId: vehicle.id, pageId, title: p.title, category })}
            >
              <svg className="icon" viewBox="0 0 24 24" aria-hidden="true" style={fav ? { fill: 'var(--warn)', stroke: 'var(--warn)' } : undefined}>
                <path d="M12 3.5l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.8l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z" />
              </svg>
            </button>
            <button className="btn btn-icon hide-mobile" onClick={() => window.print()} aria-label="Imprimer la page" title="Imprimer">
              <Icon name="print" />
            </button>
          </div>
        </div>
        <p className="summary">{p.summary}</p>
        <div className="page-meta">
          <PageStatusBadge value={p.status} />
          {p.applies && <span>Concerne : {p.applies}</span>}
          <span>Mise à jour : {new Date(p.updated).toLocaleDateString('fr-FR')}</span>
        </div>
      </header>

      <div className="blocks">
        {p.blocks.map((b, i) => (
          <BlockView key={i} b={b} cites={cites} />
        ))}

        <TipCard exclude={pageId} />

        {p.todo && p.todo.length > 0 && (
          <>
            <h2>Reste à documenter</h2>
            <ul className="todo">
              {p.todo.map((t, i) => <li key={i}>{t}</li>)}
            </ul>
          </>
        )}

        {p.related && p.related.some((r) => entry(r)) && (
          <>
            <h2>Procédures associées</h2>
            <div className="related">
              {p.related.map((r) => {
                const e = entry(r);
                if (!e) return null;
                return (
                  <Link key={r} to={`/v/${vehicle.id}/manuel/${r}`}>
                    <small>{e.trail.map((t) => t.title).join(' › ')}</small>
                    {e.title}
                  </Link>
                );
              })}
            </div>
          </>
        )}

        {cites.size > 0 && (
          <>
            <h2>Sources</h2>
            <ol className="sources">
              {[...cites.entries()].map(([id]) => {
                const s = vehicle.sources[id];
                if (!s) return null;
                return (
                  <li key={id} id={`src-${id}`}>
                    {s.url ? <a href={s.url} target="_blank" rel="noopener noreferrer">{s.title}</a> : s.title}
                    {' — '}{s.publisher} <span className="kind">({kindLabel[s.kind]})</span>
                    {s.note && <div className="kind">{s.note}</div>}
                  </li>
                );
              })}
            </ol>
          </>
        )}
      </div>

      <nav className="pager" aria-label="Pages précédente et suivante">
        {prev ? (
          <Link to={`/v/${vehicle.id}/manuel/${prev.pageId}`} rel="prev">
            <small><Icon name="arrow-left" /> Précédent</small>
            {prev.title}
          </Link>
        ) : <span />}
        {next && (
          <Link className="next" to={`/v/${vehicle.id}/manuel/${next.pageId}`} rel="next">
            <small>Suivant <Icon name="arrow-right" /></small>
            {next.title}
          </Link>
        )}
      </nav>
    </article>
  );
}
