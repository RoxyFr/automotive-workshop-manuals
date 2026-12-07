/** Jeu d'icônes homogène : grille 24, trait 1,6, extrémités arrondies. */
const paths: Record<string, JSX.Element> = {
  search: <><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4.5 4.5" /></>,
  star: <path className="icon-star" d="M12 3.5l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.8l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z" />,
  history: <><path d="M3.5 12a8.5 8.5 0 1 0 2.5-6" /><path d="M3.5 4v4h4" /><path d="M12 8v4.5l3 2" /></>,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" /></>,
  moon: <path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z" />,
  chevron: <path d="M9 5.5l6.5 6.5L9 18.5" />,
  menu: <path d="M4 6.5h16M4 12h16M4 17.5h16" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  'arrow-left': <path d="M19 12H5M11 6l-6 6 6 6" />,
  'arrow-right': <path d="M5 12h14M13 6l6 6-6 6" />,
  'zoom-in': <><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4.5 4.5M8.5 11h5M11 8.5v5" /></>,
  'zoom-out': <><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4.5 4.5M8.5 11h5" /></>,
  reset: <><path d="M4 12a8 8 0 1 0 2.4-5.7" /><path d="M4 4.5v4h4" /></>,
  info: <><circle cx="12" cy="12" r="8.5" /><path d="M12 11v5.5M12 7.6v.2" /></>,
  warning: <><path d="M12 3.8l9 15.7H3z" /><path d="M12 10v4.5M12 17.2v.2" /></>,
  book: <><path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5z" /><path d="M20 5.5A1.5 1.5 0 0 0 18.5 4H13v16h5.5a1.5 1.5 0 0 0 1.5-1.5z" /></>,
  external: <><path d="M14 4h6v6M20 4l-9 9" /><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" /></>,
  grid: <><path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" /></>,
  print: <><path d="M7 9V4h10v5" /><path d="M7 17H5a1 1 0 0 1-1-1v-6a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1h-2" /><path d="M7 14h10v6H7z" /></>,
  // Catégories du manuel
  'cat-general': <><path d="M6 3.5h9l3.5 3.5v13.5H6z" /><path d="M14.5 3.5V7.5h4M9 11h6M9 14h6M9 17h4" /></>,
  'cat-engine': <><path d="M4 10h2V8h3V6h6v2h3v3h2v5h-2v2h-5l-2 2H9l-2-2H6v-3H4z" /><path d="M10 6V4h4v2" /></>,
  'cat-transmission': <><circle cx="12" cy="12" r="3" /><path d="M12 3.5v2.3M12 18.2v2.3M3.5 12h2.3M18.2 12h2.3M6 6l1.6 1.6M16.4 16.4L18 18M6 18l1.6-1.6M16.4 7.6L18 6" /><circle cx="12" cy="12" r="6.2" /></>,
  'cat-chassis': <><circle cx="7" cy="16.5" r="3.5" /><circle cx="17" cy="16.5" r="3.5" /><path d="M7 13V7.5h10V13M7 7.5l3-3h4l3 3" /></>,
  'cat-electrical': <path d="M13 2.5L5.5 13.5H12l-1 8 7.5-11H12z" />,
  'cat-body': <><path d="M5 20.5V5.5a2 2 0 0 1 2-2h8l4 5v12z" /><path d="M5 10h14M15 14h2" /></>,
  'cat-diagnostic': <><path d="M3 12h4l2-5 3.5 10L15 9l1.5 3H21" /></>,
};

export function Icon({ name, className = '', label }: { name: string; className?: string; label?: string }) {
  return (
    <svg
      className={`icon ${className}`}
      viewBox="0 0 24 24"
      aria-hidden={label ? undefined : true}
      role={label ? 'img' : undefined}
      aria-label={label}
      focusable="false"
    >
      {paths[name] ?? paths.info}
    </svg>
  );
}

/** Marque de l'application : clé plate stylisée sur une page. */
export function BrandMark() {
  return (
    <svg className="brand-mark" viewBox="0 0 26 26" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round">
      <rect x="2" y="2" width="22" height="22" />
      <path d="M8 18l6.2-6.2a3.4 3.4 0 0 0 4.3-4.3l-2 2-1.8-.3-.3-1.8 2-2a3.4 3.4 0 0 0-4.3 4.3L6 16" strokeLinecap="round" />
    </svg>
  );
}
