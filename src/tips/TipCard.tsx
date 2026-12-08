import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useVehicle } from '../app/VehicleContext';
import { loadTips } from '../data/loader';
import type { Tip } from '../data/types';
import { Inline } from '../manual/Inline';
import { pickIndex } from './pick';

/** Conseil pratique tiré au hasard, avec sa source. N'affiche rien si le véhicule n'a pas de conseils. */
export function TipCard({ exclude }: { exclude?: string }) {
  const { vehicle, entry } = useVehicle();
  const [tips, setTips] = useState<Tip[]>([]);
  const [index, setIndex] = useState(-1);

  useEffect(() => {
    let alive = true;
    loadTips(vehicle).then((all) => {
      if (!alive) return;
      const usable = all.filter((t) => t.text && vehicle.sources[t.source]);
      setTips(usable);
      setIndex(pickIndex(usable.length, null));
    });
    return () => {
      alive = false;
    };
  }, [vehicle]);

  const tip = tips[index];
  if (!tip) return null;
  const source = vehicle.sources[tip.source];
  const target = tip.page && tip.page !== exclude && entry(tip.page) ? entry(tip.page) : undefined;

  return (
    <aside className="tip" aria-label="Conseil d’atelier">
      <div className="tip-head">
        <h2>Conseil d’atelier</h2>
        {tips.length > 1 && (
          <button className="btn btn-ghost tip-next" onClick={() => setIndex((i) => pickIndex(tips.length, i))}>
            Autre conseil
          </button>
        )}
      </div>
      <p className="tip-text" aria-live="polite">
        <Inline text={tip.text} />
      </p>
      <p className="tip-meta">
        Source :{' '}
        {source.url ? (
          <a href={source.url} target="_blank" rel="noopener noreferrer">{source.publisher}</a>
        ) : (
          source.publisher
        )}
        {target && (
          <>
            {' · '}
            <Link to={`/v/${vehicle.id}/manuel/${tip.page}`}>Voir « {target.title} »</Link>
          </>
        )}
      </p>
    </aside>
  );
}
