import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../app/AppContext';
import { Footer } from '../app/TopBar';
import { useVehicle } from '../app/VehicleContext';
import { assetUrl } from '../data/loader';
import { flattenTree } from '../data/tree';
import { Icon } from '../ui/Icon';
import { ConfidenceBadge } from '../ui/Status';
import { TipCard } from '../tips/TipCard';
import { RefList } from './Library';

export function VehicleOverview() {
  const { vehicle, flat, statuses } = useVehicle();
  const { store, revision } = useApp();
  void revision;

  useEffect(() => {
    document.title = `${vehicle.brand} ${vehicle.model} ${vehicle.chassis} — Workshop Manual`;
  }, [vehicle]);

  const favs = store.favorites().filter((f) => f.vehicleId === vehicle.id).slice(0, 6);
  const known = Object.keys(statuses).length > 0;
  const done = Object.values(statuses).filter((s) => s !== 'missing').length;

  return (
    <>
      <div className="page-wrap">
        <nav className="crumbs" aria-label="Fil d’Ariane">
          <Link to="/">Véhicules</Link>
          <Icon name="chevron" />
          <span>{vehicle.brand} {vehicle.model} {vehicle.chassis}</span>
        </nav>
        <div className="vehicle-hero">
          <figure>
            <img src={assetUrl(vehicle, vehicle.image)} alt={vehicle.imageAlt} />
            <figcaption>Silhouette schématique originale, non à l’échelle exacte — non officielle.</figcaption>
          </figure>
          <div>
            <h1>{vehicle.brand} {vehicle.model} {vehicle.chassis}</h1>
            <p className="lead">{vehicle.variant} — {vehicle.body}, marché {vehicle.market}, {vehicle.years}.</p>
            <dl className="keyfacts">
              {vehicle.keyFacts.map((f) => (
                <div key={f.label}>
                  <dt>{f.label}</dt>
                  <dd>
                    {f.value}
                    {f.confidence !== 'verified' && <ConfidenceBadge value={f.confidence} />}
                  </dd>
                </div>
              ))}
            </dl>
            <div className="actions">
              <Link className="btn btn-primary" to={`/v/${vehicle.id}/manuel`}>
                <Icon name="book" /> Ouvrir le Workshop Manual
              </Link>
              <Link className="btn" to="/">
                <Icon name="arrow-left" /> Changer de véhicule
              </Link>
            </div>
          </div>
        </div>

        <p className="notice" style={{ marginTop: 24 }}>{vehicle.disclaimer}</p>

        <TipCard />

        <h2 className="section-title">
          Sommaire du manuel
          {known && <span style={{ fontWeight: 400, color: 'var(--ink-3)' }}> — {done} rubriques documentées sur {flat.length}</span>}
        </h2>
        <div className="cat-grid">
          {vehicle.categories.map((c) => {
            const pages = flattenTree([c]);
            return (
              <section className="cat-cell" key={c.id}>
                <h3>
                  <Icon name={c.icon ?? 'book'} />
                  {c.title}
                  <span className="count">{pages.length}</span>
                </h3>
                <ul>
                  {pages.map((p) => (
                    <li key={p.pageId}>
                      <Link to={`/v/${vehicle.id}/manuel/${p.pageId}`} style={statuses[p.pageId] === 'missing' ? { color: 'var(--ink-3)' } : undefined}>
                        {p.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>

        {favs.length > 0 && (
          <>
            <h2 className="section-title">Vos favoris pour ce véhicule</h2>
            <RefList items={favs} empty="" />
          </>
        )}
      </div>
      <Footer />
    </>
  );
}
