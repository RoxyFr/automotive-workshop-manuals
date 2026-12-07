import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { loadPage } from '../data/loader';
import { flattenTree } from '../data/tree';
import type { FlatEntry, PageStatus, VehicleManifest } from '../data/types';
import type { SearchEngine } from '../search/engine';

interface VehicleCtx {
  vehicle: VehicleManifest;
  flat: FlatEntry[];
  entry: (pageId: string) => FlatEntry | undefined;
  /** Construit (une seule fois) l'index de recherche du véhicule. */
  getSearch: () => Promise<SearchEngine>;
  /** Statut de chaque page, disponible une fois l'index construit en arrière-plan. */
  statuses: Record<string, PageStatus>;
}

const Ctx = createContext<VehicleCtx | null>(null);

export function VehicleProvider({ vehicle, children }: { vehicle: VehicleManifest; children: ReactNode }) {
  const searchRef = useRef<Promise<SearchEngine> | null>(null);
  const [statuses, setStatuses] = useState<Record<string, PageStatus>>({});

  const base = useMemo(() => {
    const flat = flattenTree(vehicle.categories);
    const byId = new Map(flat.map((e) => [e.pageId, e]));
    const getSearch = () => {
      if (!searchRef.current) {
        searchRef.current = (async () => {
          const { SearchEngine, toDoc } = await import('../search/engine');
          // Les pages manquantes ou invalides sont ignorées : la recherche reste disponible.
          const settled = await Promise.allSettled(flat.map((e) => loadPage(vehicle, e.pageId)));
          const docs = settled.flatMap((r, i) => (r.status === 'fulfilled' ? [toDoc(flat[i], r.value)] : []));
          return new SearchEngine(docs);
        })();
        searchRef.current.catch(() => (searchRef.current = null));
      }
      return searchRef.current;
    };
    return { vehicle, flat, entry: (id: string) => byId.get(id), getSearch };
  }, [vehicle]);

  // Préchargement de l'index quand le navigateur est inactif.
  useEffect(() => {
    let alive = true;
    const run = () => base.getSearch().then((e) => alive && setStatuses(e.statuses()), () => {});
    const w = window as Window & { requestIdleCallback?: (cb: () => void) => number };
    const id = w.requestIdleCallback ? w.requestIdleCallback(run) : window.setTimeout(run, 300);
    return () => {
      alive = false;
      if (!w.requestIdleCallback) clearTimeout(id);
    };
  }, [base]);

  const value = useMemo(() => ({ ...base, statuses }), [base, statuses]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useVehicle(): VehicleCtx {
  const c = useContext(Ctx);
  if (!c) throw new Error('useVehicle hors VehicleProvider');
  return c;
}

export function useOptionalVehicle(): VehicleCtx | null {
  return useContext(Ctx);
}
