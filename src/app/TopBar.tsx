import { Link } from 'react-router-dom';
import { BrandMark, Icon } from '../ui/Icon';
import { useApp } from './AppContext';
import { useOptionalVehicle } from './VehicleContext';

export function TopBar({ onMenu, onSearch }: { onMenu?: () => void; onSearch?: () => void }) {
  const { theme, toggleTheme } = useApp();
  const v = useOptionalVehicle();
  const favTo = v ? `/v/${v.vehicle.id}/favoris` : '/favoris';

  return (
    <header className="topbar">
      {onMenu && (
        <button className="btn btn-ghost btn-icon only-mobile" onClick={onMenu} aria-label="Ouvrir le sommaire">
          <Icon name="menu" />
        </button>
      )}
      <Link to="/" className="brand" title="Catalogue des véhicules">
        <BrandMark />
        <span className="brand-text">
          Workshop Manuals
        </span>
      </Link>
      {v && (
        <>
          <span className="topbar-sep hide-mobile" />
          <Link to={`/v/${v.vehicle.id}`} className="topbar-vehicle" style={{ color: 'inherit', textDecoration: 'none' }}>
            <strong>
              {v.vehicle.brand} {v.vehicle.model} {v.vehicle.chassis}
            </strong>
            <span className="hide-mobile">
              {v.vehicle.body} · {v.vehicle.market} · {v.vehicle.years}
            </span>
          </Link>
        </>
      )}
      <span className="topbar-spacer" />
      {onSearch && (
        <button className="search-trigger" onClick={onSearch} aria-label="Rechercher dans le manuel">
          <Icon name="search" />
          <span className="label">Rechercher une pièce, un couple, un code…</span>
          <kbd>Ctrl K</kbd>
        </button>
      )}
      {v && (
        <Link to="/" className="btn btn-ghost hide-mobile" title="Changer de véhicule">
          <Icon name="grid" />
          <span>Véhicules</span>
        </Link>
      )}
      <Link to={favTo} className="btn btn-ghost btn-icon" title="Favoris et historique" aria-label="Favoris et historique">
        <Icon name="star" />
      </Link>
      <button
        className="btn btn-ghost btn-icon"
        onClick={toggleTheme}
        aria-label={theme === 'dark' ? 'Passer en thème clair' : 'Passer en thème sombre'}
        title={theme === 'dark' ? 'Thème clair' : 'Thème sombre'}
      >
        <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
      </button>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <span>Workshop Manuals — documentation technique indépendante, non affiliée aux constructeurs.</span>
      <span>
        <Link to="/about">À propos et sources</Link>
      </span>
    </footer>
  );
}
