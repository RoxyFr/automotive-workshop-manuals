import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../app/AppContext';
import { useOptionalVehicle } from '../app/VehicleContext';
import type { PageRef } from '../storage/storage';
import { Icon } from '../ui/Icon';

function when(ts: number): string {
  const d = new Date(ts);
  const today = new Date();
  return d.toDateString() === today.toDateString()
    ? d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
    : d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
}

export function RefList({ items, empty, onRemove }: { items: PageRef[]; empty: string; onRemove?: (r: PageRef) => void }) {
  if (!items.length) return <div className="reflist reflist-empty">{empty}</div>;
  return (
    <ul className="reflist">
      {items.map((r) => (
        <li key={`${r.vehicleId}/${r.pageId}`} style={{ display: 'flex', alignItems: 'center' }}>
          <Link to={`/v/${r.vehicleId}/manuel/${r.pageId}`} style={{ flex: 1, minWidth: 0 }}>
            <span style={{ minWidth: 0 }}>
              <span className="ref-title">{r.title}</span>
              <br />
              <span className="ref-cat">{r.category}</span>
            </span>
            <span className="ref-meta">{when(r.at)}</span>
          </Link>
          {onRemove && (
            <button className="btn btn-ghost btn-icon" style={{ marginRight: 6 }} onClick={() => onRemove(r)} aria-label={`Retirer « ${r.title} » des favoris`}>
              <Icon name="close" />
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}

/** Favoris et historique. Dans le contexte d'un véhicule, la liste est filtrée sur ce véhicule. */
export function Library() {
  const { store, revision, removeFavorite, clearHistory } = useApp();
  const v = useOptionalVehicle();
  void revision;
  const scope = (list: PageRef[]) => (v ? list.filter((r) => r.vehicleId === v.vehicle.id) : list);
  const favs = scope(store.favorites());
  const hist = scope(store.history());

  useEffect(() => {
    document.title = 'Favoris et historique — Workshop Manuals';
  }, []);

  return (
    <div className="page-wrap">
      <div className="catalog-head">
        <div>
          <h1 style={{ fontSize: 22 }}>Favoris et historique</h1>
          <p>
            {v ? `${v.vehicle.brand} ${v.vehicle.model} ${v.vehicle.chassis}. ` : ''}
            Enregistrés uniquement dans ce navigateur, sans compte.
          </p>
        </div>
        {v && <Link className="btn" to={`/v/${v.vehicle.id}/manuel`}><Icon name="book" /> Retour au manuel</Link>}
      </div>
      {!store.persistent && (
        <p className="notice">Le stockage local est désactivé dans ce navigateur (navigation privée ou réglage) : favoris et historique ne seront pas conservés.</p>
      )}
      <div className="two-col">
        <section>
          <h2 className="section-title">Favoris</h2>
          <RefList items={favs} empty="Aucun favori. Utilisez l’étoile en haut d’une page du manuel pour l’ajouter ici." onRemove={removeFavorite} />
        </section>
        <section>
          <h2 className="section-title" style={{ display: 'flex', alignItems: 'center' }}>
            Dernières pages consultées
            {hist.length > 0 && (
              <button className="btn btn-ghost" style={{ marginLeft: 'auto', height: 26, fontSize: 12 }} onClick={clearHistory}>
                Effacer l’historique
              </button>
            )}
          </h2>
          <RefList items={hist} empty="Aucune page consultée pour l’instant." />
        </section>
      </div>
    </div>
  );
}
