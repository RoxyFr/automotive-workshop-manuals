import { Fragment, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useVehicle } from '../app/VehicleContext';

/**
 * Balisage en ligne minimal, sûr (aucun HTML interprété) :
 *   **gras**   [texte](page:identifiant)   [texte](https://…)
 */
export function Inline({ text }: { text: string }) {
  const { vehicle, entry } = useVehicle();
  const out: ReactNode[] = [];
  const re = /\*\*([^*]+)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(<Fragment key={k++}>{text.slice(last, m.index)}</Fragment>);
    if (m[1]) out.push(<strong key={k++}>{m[1]}</strong>);
    else {
      const label = m[2];
      const href = m[3];
      if (href.startsWith('page:')) {
        const id = href.slice(5);
        out.push(
          entry(id) ? (
            <Link key={k++} to={`/v/${vehicle.id}/manuel/${id}`}>
              {label}
            </Link>
          ) : (
            <span key={k++}>{label}</span>
          ),
        );
      } else if (/^https?:\/\//.test(href)) {
        out.push(
          <a key={k++} href={href} target="_blank" rel="noopener noreferrer">
            {label}
          </a>,
        );
      } else out.push(<Fragment key={k++}>{label}</Fragment>);
    }
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(<Fragment key={k++}>{text.slice(last)}</Fragment>);
  return <>{out}</>;
}
