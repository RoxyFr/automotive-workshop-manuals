import { memo, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useVehicle } from '../app/VehicleContext';
import { ancestorsOf } from '../data/tree';
import type { CategoryNode } from '../data/types';
import { normalize } from '../search/text';
import { Icon } from '../ui/Icon';

/** Statut des pages (pastilles du sommaire), connu après construction de l'index. */
type StatusMap = Record<string, 'complete' | 'partial' | 'missing'>;

function filterTree(nodes: CategoryNode[], q: string): CategoryNode[] {
  if (!q) return nodes;
  const out: CategoryNode[] = [];
  for (const n of nodes) {
    const selfMatch = normalize(n.title).includes(q);
    const kids = n.children ? filterTree(n.children, q) : undefined;
    if (selfMatch) out.push(n);
    else if (kids?.length) out.push({ ...n, children: kids });
  }
  return out;
}

const Node = memo(function Node({
  node, depth, open, toggle, current, statuses, vehicleId, forceOpen, onNavigate,
}: {
  node: CategoryNode; depth: number; open: Set<string>; toggle: (id: string) => void; current?: string;
  statuses: StatusMap; vehicleId: string; forceOpen: boolean; onNavigate: () => void;
}) {
  if (node.page && !node.children?.length) {
    const st = statuses[node.page];
    return (
      <li>
        <Link
          className="tree-link"
          to={`/v/${vehicleId}/manuel/${node.page}`}
          aria-current={current === node.page ? 'page' : undefined}
          onClick={onNavigate}
        >
          <span>{node.title}</span>
          {st && <span className={`dot dot-${st}`} title={st === 'complete' ? 'Complète' : st === 'partial' ? 'Partielle' : 'À compléter'} />}
        </Link>
      </li>
    );
  }
  const isOpen = forceOpen || open.has(node.id);
  return (
    <li className={depth === 0 ? 'tree-group' : 'tree-group tree-sub'} data-open={isOpen}>
      <button className="tree-toggle" aria-expanded={isOpen} onClick={() => toggle(node.id)}>
        {depth === 0 && <Icon name={node.icon ?? 'book'} className="icon-cat" />}
        <span>{node.title}</span>
        <Icon name="chevron" className="chev" />
      </button>
      {isOpen && (
        <ul>
          {node.children?.map((c) => (
            <Node key={c.id} node={c} depth={depth + 1} open={open} toggle={toggle} current={current}
              statuses={statuses} vehicleId={vehicleId} forceOpen={forceOpen} onNavigate={onNavigate} />
          ))}
        </ul>
      )}
    </li>
  );
});

export function Sidebar({ current, isOpen, onNavigate }: { current?: string; isOpen: boolean; onNavigate: () => void }) {
  const { vehicle, statuses } = useVehicle();
  const [open, setOpen] = useState<Set<string>>(() => new Set(current ? ancestorsOf(vehicle.categories, current) : []));
  const [filter, setFilter] = useState('');
  const q = normalize(filter.trim());
  const tree = useMemo(() => filterTree(vehicle.categories, q), [vehicle.categories, q]);

  // Déplie automatiquement la catégorie de la page courante.
  useEffect(() => {
    if (!current) return;
    const anc = ancestorsOf(vehicle.categories, current);
    setOpen((s) => (anc.every((a) => s.has(a)) ? s : new Set([...s, ...anc])));
  }, [current, vehicle.categories]);

  const toggle = (id: string) =>
    setOpen((s) => {
      const n = new Set(s);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });

  return (
    <nav className="sidebar" data-open={isOpen} aria-label="Sommaire du manuel">
      <div className="sidebar-head">
        <Link to={`/v/${vehicle.id}`} onClick={onNavigate} style={{ fontSize: 13 }}>
          Présentation du véhicule
        </Link>
        <input
          className="field sidebar-filter"
          type="search"
          placeholder="Filtrer le sommaire"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          aria-label="Filtrer le sommaire"
        />
      </div>
      {tree.length === 0 ? (
        <p style={{ padding: '8px 16px', color: 'var(--ink-3)', fontSize: 14 }}>Aucune rubrique ne correspond.</p>
      ) : (
        <ul className="tree">
          {tree.map((n) => (
            <Node key={n.id} node={n} depth={0} open={open} toggle={toggle} current={current} statuses={statuses}
              vehicleId={vehicle.id} forceOpen={!!q} onNavigate={onNavigate} />
          ))}
        </ul>
      )}
      <div className="sidebar-legend" aria-label="Légende">
        <span><i className="dot dot-complete" style={{ width: 6, height: 6, borderRadius: '50%', display: 'inline-block' }} /> Complète</span>
        <span><i className="dot dot-partial" style={{ width: 6, height: 6, borderRadius: '50%', display: 'inline-block' }} /> Partielle</span>
        <span><i className="dot dot-missing" style={{ width: 6, height: 6, borderRadius: '50%', display: 'inline-block' }} /> À compléter</span>
      </div>
    </nav>
  );
}
