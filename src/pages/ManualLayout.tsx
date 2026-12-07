import { useEffect } from 'react';
import { Navigate, Outlet, useLocation, useOutletContext, useParams } from 'react-router-dom';
import { useVehicle } from '../app/VehicleContext';
import { Sidebar } from '../manual/Sidebar';
import type { VehicleOutletCtx } from './VehicleLayout';

export function ManualLayout() {
  const { pageId } = useParams();
  const { flat, vehicle } = useVehicle();
  const ctx = useOutletContext<VehicleOutletCtx>();
  const location = useLocation();

  // Fermer le tiroir mobile à chaque navigation.
  useEffect(() => ctx.setMenuOpen(false), [location.pathname]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!pageId && flat[0]) return <Navigate to={`/v/${vehicle.id}/manuel/${flat[0].pageId}`} replace />;

  return (
    <div className="manual">
      <Sidebar current={pageId} isOpen={ctx.menuOpen} onNavigate={() => ctx.setMenuOpen(false)} />
      {ctx.menuOpen && <div className="scrim only-mobile-block" onClick={() => ctx.setMenuOpen(false)} />}
      <main className="content" id="contenu">
        <div className="content-inner">
          <Outlet context={ctx} />
        </div>
      </main>
    </div>
  );
}
