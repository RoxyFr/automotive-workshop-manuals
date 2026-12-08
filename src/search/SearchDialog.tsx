import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useVehicle } from '../app/VehicleContext';
import { Icon } from '../ui/Icon';
import { PageStatusBadge } from '../ui/Status';
import type { SearchEngine, SearchHit } from './engine';
import { tokenize } from './text';

/** Met en évidence les termes de la requête dans un texte. */
function Highlight({ text, query }: { text: string; query: string }) {
  const terms = tokenize(query).filter((t) => t.length > 1);
  if (!terms.length) return <>{text}</>;
  const escaped = terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  // Correspondance insensible aux accents : on compare sur une version normalisée caractère par caractère.
  const plain = text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const re = new RegExp(escaped.join('|'), 'g');
  const parts: JSX.Element[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  while ((m = re.exec(plain)) && k < 50) {
    if (m.index > last) parts.push(<span key={k++}>{text.slice(last, m.index)}</span>);
    parts.push(<mark key={k++}>{text.slice(m.index, m.index + m[0].length)}</mark>);
    last = m.index + m[0].length;
    if (m[0].length === 0) re.lastIndex++;
  }
  parts.push(<span key={k++}>{text.slice(last)}</span>);
  return plain.length === text.length ? <>{parts}</> : <>{text}</>;
}

export function SearchDialog({ onClose }: { onClose: () => void }) {
  const { vehicle, getSearch } = useVehicle();
  const navigate = useNavigate();
  const [engine, setEngine] = useState<SearchEngine | null>(null);
  const [failed, setFailed] = useState(false);
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    getSearch().then(setEngine, () => setFailed(true));
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [getSearch]);

  const hits: SearchHit[] = useMemo(() => (engine ? engine.search(q, 30) : []), [engine, q]);
  useEffect(() => setSel(0), [q]);
  useEffect(() => {
    listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [sel]);

  const open = (h: SearchHit) => {
    onClose();
    navigate(`/v/${vehicle.id}/manuel/${h.pageId}`);
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') onClose();
    else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSel((s) => Math.min(s + 1, hits.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSel((s) => Math.max(s - 1, 0));
    } else if (e.key === 'Enter' && hits[sel]) open(hits[sel]);
  };

  return (
    <div className="dialog-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="dialog" role="dialog" aria-modal="true" aria-label="Recherche dans le manuel" onKeyDown={onKey}>
        <div className="dialog-search">
          <Icon name="search" />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={`Rechercher dans ${vehicle.brand} ${vehicle.model} ${vehicle.chassis}`}
            aria-label="Termes de recherche"
            role="combobox"
            aria-expanded={hits.length > 0}
            aria-controls="search-results"
            aria-activedescendant={hits[sel] ? `hit-${hits[sel].pageId}` : undefined}
            autoComplete="off"
            spellCheck={false}
          />
          <button className="btn btn-ghost btn-icon" onClick={onClose} aria-label="Fermer la recherche">
            <Icon name="close" />
          </button>
        </div>
        <div className="dialog-results" id="search-results" role="listbox" ref={listRef}>
          {failed && <div className="dialog-empty">L’index de recherche n’a pas pu être construit. Rechargez la page.</div>}
          {!failed && !engine && <div className="loading-bar" />}
          {engine && !q.trim() && (
            <div className="dialog-empty">
              Recherche dans les titres, le contenu, les couples de serrage et les codes défaut. Exemples :
              <ul>
                {['écrou de roue', '44 N·m', 'code 14', 'jeu soupapes', 'fusible', 'surchauffe'].map((ex) => (
                  <li key={ex}>
                    <button className="btn btn-ghost" style={{ height: 26, padding: '0 6px' }} onClick={() => setQ(ex)}>
                      {ex}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {engine && q.trim() && hits.length === 0 && (
            <div className="dialog-empty">
              Aucun résultat pour « {q} ». Essayez un terme plus court ou un synonyme (ex. « bougie » plutôt que « bougies d’allumage »).
            </div>
          )}
          {hits.map((h, i) => (
            <a
              key={h.pageId}
              id={`hit-${h.pageId}`}
              role="option"
              aria-selected={i === sel}
              className="result"
              href={`#/v/${vehicle.id}/manuel/${h.pageId}`}
              onClick={(e) => {
                e.preventDefault();
                open(h);
              }}
              onMouseMove={() => setSel(i)}
            >
              <div className="result-cat">{h.category}</div>
              <div className="result-title">
                <span>
                  <Highlight text={h.title} query={q} />
                </span>
                {h.status !== 'complete' && <PageStatusBadge value={h.status} />}
              </div>
              <div className="result-excerpt">
                <Highlight text={h.excerpt} query={q} />
              </div>
            </a>
          ))}
        </div>
        <div className="dialog-foot">
          <span><kbd>↑</kbd> <kbd>↓</kbd> naviguer</span>
          <span><kbd>Entrée</kbd> ouvrir</span>
          <span><kbd>Échap</kbd> fermer</span>
          {engine && q.trim() && <span style={{ marginLeft: 'auto' }}>{hits.length} résultat{hits.length > 1 ? 's' : ''}</span>}
        </div>
      </div>
    </div>
  );
}
