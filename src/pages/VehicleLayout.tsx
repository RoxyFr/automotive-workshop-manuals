import { useCallback, useEffect, useState } from 'react';
import { Outlet, useParams } from 'react-router-dom';
import { Footer, TopBar } from '../app/TopBar';
import { VehicleProvider } from '../app/VehicleContext';
import { loadVehicle } from '../data/loader';
import { SearchDialog } from '../search/SearchDialog';
import { ErrorView, Loading } from '../ui/States';
import { useAsync } from '../ui/useAsync';

export interface VehicleOutletCtx {
  menuOpen: boolean;
  setMenuOpen: (v: boolean) => void;
  openSearch: () => void;
}

/** Charge le manifeste du véhicule et fournit le contexte (barre supérieure, recherche). */
export function VehicleLayout() {
  const { vehicleId = '' } = useParams();
  const state = useAsync(() => loadVehicle(vehicleId), [vehicleId]);
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const openSearch = useCallback(() => setSearchOpen(true), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test((e.target as HTMLElement)?.tagName ?? '');
      if ((e.key === 'k' && (e.ctrlKey || e.metaKey)) || (e.key === '/' && !typing)) {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  if (state.status === 'loading')
    return (
      <>
        <TopBar />
        <div className="page-wrap"><Loading label="Chargement du véhicule…" /></div>
      </>
    );
  if (state.status === 'error')
    return (
      <>
        <TopBar />
        <div className="page-wrap"><ErrorView error={state.error} title="Véhicule indisponible" /></div>
      </>
    );

  return (
    <VehicleProvider vehicle={state.data}>
      <TopBar onSearch={openSearch} onMenu={() => setMenuOpen(true)} />
      <Outlet context={{ menuOpen, setMenuOpen, openSearch } satisfies VehicleOutletCtx} />
      {searchOpen && <SearchDialog onClose={() => setSearchOpen(false)} />}
    </VehicleProvider>
  );
}

export function PlainLayout() {
  return (
    <>
      <TopBar />
      <main>
        <Outlet />
      </main>
      <Footer />
    </>
  );
}
