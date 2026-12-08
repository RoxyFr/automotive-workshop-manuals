import type { ManualPage, Registry, Tip, VehicleManifest, VehicleSummary } from './types';

/** Racine des données, relative au document (fonctionne en sous-dossier). */
export const DATA_ROOT = 'vehicles';

export class DataError extends Error {
  constructor(
    message: string,
    public readonly url: string,
    public readonly status?: number,
  ) {
    super(message);
    this.name = 'DataError';
  }
}

const cache = new Map<string, Promise<unknown>>();

async function fetchJson<T>(url: string): Promise<T> {
  const hit = cache.get(url);
  if (hit) return hit as Promise<T>;
  const p = (async () => {
    let res: Response;
    try {
      res = await fetch(url, { headers: { Accept: 'application/json' } });
    } catch {
      throw new DataError('Le serveur est injoignable. Vérifiez la connexion puis rechargez la page.', url);
    }
    if (!res.ok) {
      throw new DataError(
        res.status === 404 ? 'Ce contenu n’existe pas dans les données du véhicule.' : `Erreur serveur (${res.status}).`,
        url,
        res.status,
      );
    }
    try {
      return (await res.json()) as T;
    } catch {
      throw new DataError('Le fichier de données est mal formé (JSON invalide).', url);
    }
  })();
  cache.set(url, p);
  p.catch(() => cache.delete(url)); // autoriser une nouvelle tentative après erreur
  return p;
}

export function loadRegistry(): Promise<Registry> {
  return fetchJson<Registry>(`${DATA_ROOT}/index.json`);
}

export async function findVehicle(vehicleId: string): Promise<VehicleSummary> {
  const reg = await loadRegistry();
  const v = reg.vehicles.find((x) => x.id === vehicleId);
  if (!v) throw new DataError('Ce véhicule n’est pas référencé dans le catalogue.', `${DATA_ROOT}/index.json`, 404);
  return v;
}

export async function loadVehicle(vehicleId: string): Promise<VehicleManifest> {
  const v = await findVehicle(vehicleId);
  const manifest = await fetchJson<Omit<VehicleManifest, keyof VehicleSummary>>(`${DATA_ROOT}/${v.path}/vehicle.json`);
  return { ...v, ...manifest };
}

export async function loadPage(vehicle: VehicleSummary, pageId: string): Promise<ManualPage> {
  if (!/^[a-z0-9-]+$/.test(pageId)) {
    throw new DataError('Identifiant de page invalide.', pageId, 400);
  }
  return fetchJson<ManualPage>(`${DATA_ROOT}/${vehicle.path}/procedures/${pageId}.json`);
}

/** Conseils du véhicule. Le fichier est facultatif : absent ou illisible, la liste est vide. */
export async function loadTips(vehicle: VehicleSummary): Promise<Tip[]> {
  try {
    const data = await fetchJson<{ tips?: Tip[] }>(`${DATA_ROOT}/${vehicle.path}/tips.json`);
    return Array.isArray(data.tips) ? data.tips : [];
  } catch {
    return [];
  }
}

/** URL d'une ressource (image, schéma) du véhicule. */
export function assetUrl(vehicle: VehicleSummary, relative: string): string {
  return `${DATA_ROOT}/${vehicle.path}/${relative}`;
}
