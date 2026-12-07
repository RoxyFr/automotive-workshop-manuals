import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../app/AppContext';
import { assetUrl, loadRegistry } from '../data/loader';
import type { VehicleSummary } from '../data/types';
import { normalize } from '../search/text';
import { Icon } from '../ui/Icon';
import { ErrorView, Loading } from '../ui/States';
import { useAsync } from '../ui/useAsync';
import { RefList } from './Library';

function VehicleRow({ v }: { v: VehicleSummary }) {
  return (
    <div className="catalog-row">
      <div className="catalog-img">
        <img src={assetUrl(v, v.image)} alt={v.imageAlt} loading="lazy" />
      </div>
      <div>
        <div className="catalog-name">
          {v.brand} {v.model} {v.chassis}
        </div>
        <div className="catalog-variant">{v.variant}</div>
        <dl className="facts">
          <div><dt>Génération</dt><dd>{v.generation}</dd></div>
          <div><dt>Carrosserie</dt><dd>{v.body}</dd></div>
          <div><dt>Marché</dt><dd>{v.market}</dd></div>
          <div><dt>Années</dt><dd>{v.years}</dd></div>
        </dl>
      </div>
      <div className="actions">
        <Link className="btn" to={`/v/${v.id}`}>Présentation</Link>
        <Link className="btn btn-primary" to={`/v/${v.id}/manuel`}>
          <Icon name="book" /> Ouvrir le manuel
        </Link>
      </div>
    </div>
  );
}

export function Home() {
  const state = useAsync(loadRegistry, []);
  const { store, revision } = useApp();
  const [q, setQ] = useState('');
  const [brand, setBrand] = useState('');

  useEffect(() => {
    document.title = 'Workshop Manuals — catalogue des véhicules';
  }, []);

  const vehicles = state.status === 'ok' ? state.data.vehicles : [];
  const brands = useMemo(() => [...new Set(vehicles.map((v) => v.brand))].sort(), [vehicles]);
  const shown = useMemo(() => {
    const nq = normalize(q.trim());
    return vehicles.filter(
      (v) =>
        (!brand || v.brand === brand) &&
        (!nq || normalize(`${v.brand} ${v.model} ${v.chassis} ${v.variant} ${v.body} ${v.market} ${v.generation}`).includes(nq)),
    );
  }, [vehicles, q, brand]);

  void revision;
  const recent = store.history().slice(0, 5);

  return (
    <div className="page-wrap">
      <div className="catalog-head">
        <div>
          <h1>Véhicules</h1>
          <p>Choisissez un véhicule pour consulter son manuel d’atelier : caractéristiques, couples de serrage, procédures et diagnostic.</p>
        </div>
        {vehicles.length > 3 && (
          <div className="catalog-tools">
            <input className="field" type="search" placeholder="Modèle, code châssis…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Filtrer les véhicules" />
            <select className="field" value={brand} onChange={(e) => setBrand(e.target.value)} aria-label="Marque">
              <option value="">Toutes les marques</option>
              {brands.map((b) => <option key={b}>{b}</option>)}
            </select>
          </div>
        )}
      </div>

      {state.status === 'loading' && <Loading label="Chargement du catalogue…" />}
      {state.status === 'error' && <ErrorView error={state.error} title="Catalogue indisponible" />}
      {state.status === 'ok' && (
        <div className="catalog">
          {shown.length === 0 ? (
            <div className="catalog-empty">Aucun véhicule ne correspond à ce filtre.</div>
          ) : (
            shown.map((v) => <VehicleRow key={v.id} v={v} />)
          )}
        </div>
      )}

      {state.status === 'ok' && (
        <p className="notice" style={{ marginTop: 16 }}>
          Seuls les véhicules dont la documentation a été réellement constituée figurent au catalogue. La Civic EJ9 n’a pas
          été commercialisée aux États-Unis sous ce code châssis : aucune fiche US n’est donc proposée.
        </p>
      )}

      {recent.length > 0 && (
        <>
          <h2 className="section-title">Consultées récemment</h2>
          <RefList items={recent} empty="" />
        </>
      )}
    </div>
  );
}
