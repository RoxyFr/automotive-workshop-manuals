import { lazy, Suspense, useState } from 'react';
import { useVehicle } from '../app/VehicleContext';
import { assetUrl } from '../data/loader';
import type { Block, CellInput } from '../data/types';
import { Icon } from '../ui/Icon';
import { ConfidenceBadge } from '../ui/Status';
import { Inline } from './Inline';

const FigureViewer = lazy(() => import('./FigureViewer').then((m) => ({ default: m.FigureViewer })));

/** Numéros de référence [n] des sources citées dans la page, dans l'ordre de la page. */
export type CiteMap = Map<string, number>;

function Cite({ id, cites }: { id?: string; cites: CiteMap }) {
  const { vehicle } = useVehicle();
  if (!id) return null;
  const n = cites.get(id);
  const src = vehicle.sources[id];
  if (!n || !src) return null;
  return (
    <sup className="cite">
      <a href={`#src-${id}`} title={src.title} onClick={(e) => {
        e.preventDefault();
        document.getElementById(`src-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }}>
        [{n}]
      </a>
    </sup>
  );
}

function SourceLine({ id, cites }: { id?: string; cites: CiteMap }) {
  const { vehicle } = useVehicle();
  if (!id || !vehicle.sources[id]) return null;
  return (
    <div className="table-source">
      Source : {vehicle.sources[id].title} <Cite id={id} cites={cites} />
    </div>
  );
}

function CellView({ c, cites }: { c: CellInput; cites: CiteMap }) {
  if (typeof c === 'string') return <Inline text={c} />;
  return (
    <>
      <Inline text={c.value} />
      <Cite id={c.source} cites={cites} />
      {c.confidence && c.confidence !== 'verified' && (
        <>
          {' '}
          <ConfidenceBadge value={c.confidence} />
        </>
      )}
      {c.note && <span className="cell-note">{c.note}</span>}
    </>
  );
}

function Figure({ b }: { b: Extract<Block, { type: 'figure' }> }) {
  const { vehicle } = useVehicle();
  const [open, setOpen] = useState(false);
  const src = assetUrl(vehicle, b.src);
  const origin =
    b.kind === 'pending'
      ? 'Illustration à réaliser'
      : b.kind === 'reconstruction'
        ? 'Reconstruction vectorielle originale — document non officiel, non issu du constructeur.'
        : 'Schéma de principe original — non à l’échelle, non officiel.';

  return (
    <figure className="fig">
      {b.kind === 'pending' ? (
        <div className="fig-pending">
          <Icon name="info" /> Illustration à réaliser : aucune source fiable ne permet encore de la reconstruire avec précision.
        </div>
      ) : (
        <button className="fig-stage" onClick={() => setOpen(true)} aria-label={`Agrandir : ${b.title}`}>
          <img src={src} alt={b.title} loading="lazy" decoding="async" />
          <span className="fig-zoom-hint">
            <Icon name="zoom-in" /> Agrandir
          </span>
        </button>
      )}
      <figcaption className="fig-foot">
        <span className="fig-title">{b.title}</span>
        {b.caption && <span className="fig-caption"><Inline text={b.caption} /></span>}
        {b.legend && (
          <ol className="fig-legend">
            {b.legend.map((l) => (
              <li key={l.n}>
                <b>{l.n}</b>
                <span>{l.label}</span>
              </li>
            ))}
          </ol>
        )}
        <span className="fig-origin">
          {origin}
          {b.basedOn && <> Établi d’après : {b.basedOn}.</>}
        </span>
      </figcaption>
      {open && (
        <Suspense fallback={null}>
          <FigureViewer src={src} title={b.title} onClose={() => setOpen(false)} />
        </Suspense>
      )}
    </figure>
  );
}

const calloutTitle = { warning: 'Danger', caution: 'Attention', note: 'Remarque', missing: 'Information manquante' } as const;
const calloutIcon = { warning: 'warning', caution: 'warning', note: 'info', missing: 'info' } as const;

export function BlockView({ b, cites }: { b: Block; cites: CiteMap }) {
  switch (b.type) {
    case 'text':
      return <p className="prose"><Inline text={b.text} /></p>;
    case 'heading':
      return <h2>{b.text}</h2>;
    case 'list':
      return (
        <ul className="list">
          {b.items.map((t, i) => <li key={i}><Inline text={t} /></li>)}
        </ul>
      );
    case 'steps':
      return (
        <div>
          <ol className="steps">
            {b.items.map((s, i) => (
              <li key={i}>
                <Inline text={s.text} />
                {s.note && <span className="step-note"><Inline text={s.note} /></span>}
              </li>
            ))}
          </ol>
          {b.source && <p style={{ fontSize: 12, color: 'var(--ink-3)', marginTop: 6 }}>Procédure rédigée d’après la source <Cite id={b.source} cites={cites} />.</p>}
        </div>
      );
    case 'callout':
      return (
        <div className={`callout callout-${b.kind}`} role={b.kind === 'warning' ? 'alert' : undefined}>
          <div className="callout-head">
            <Icon name={calloutIcon[b.kind]} />
            {b.title ?? calloutTitle[b.kind]}
          </div>
          <p><Inline text={b.text} /></p>
        </div>
      );
    case 'table':
      return (
        <div className="table-wrap">
          <table className="data">
            {b.caption && <caption>{b.caption}</caption>}
            <thead>
              <tr>{b.columns.map((c) => <th key={c} scope="col">{c}</th>)}</tr>
            </thead>
            <tbody>
              {b.rows.map((r, i) => (
                <tr key={i}>{r.map((c, j) => <td key={j}><CellView c={c} cites={cites} /></td>)}</tr>
              ))}
            </tbody>
          </table>
          <SourceLine id={b.source} cites={cites} />
        </div>
      );
    case 'specs':
      return (
        <div className="table-wrap">
          <table className="data">
            {b.caption && <caption>{b.caption}</caption>}
            <thead>
              <tr><th scope="col">Caractéristique</th><th scope="col">Valeur</th><th scope="col">Fiabilité</th></tr>
            </thead>
            <tbody>
              {b.items.map((it, i) => (
                <tr key={i}>
                  <td>{it.label}</td>
                  <td className="num">
                    <Inline text={it.value} />
                    <Cite id={it.source} cites={cites} />
                    {it.note && <span className="cell-note" style={{ fontWeight: 400 }}><Inline text={it.note} /></span>}
                  </td>
                  <td><ConfidenceBadge value={it.confidence} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case 'torque':
      return (
        <div className="table-wrap">
          <table className="data">
            {b.caption && <caption>{b.caption}</caption>}
            <thead>
              <tr>
                <th scope="col">Élément</th><th scope="col">N·m</th><th scope="col">kgf·m</th><th scope="col">lbf·ft</th><th scope="col">Fiabilité</th>
              </tr>
            </thead>
            <tbody>
              {b.items.map((it, i) => (
                <tr key={i}>
                  <td>
                    <Inline text={it.fastener} />
                    <Cite id={it.source} cites={cites} />
                    {it.note && <span className="cell-note"><Inline text={it.note} /></span>}
                  </td>
                  <td className="num">{it.nm}</td>
                  <td>{it.kgfm ?? '—'}</td>
                  <td>{it.lbfft ?? '—'}</td>
                  <td><ConfidenceBadge value={it.confidence} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case 'codes':
      return (
        <div className="table-wrap">
          <table className="data">
            {b.caption && <caption>{b.caption}</caption>}
            <thead>
              <tr><th scope="col">Code</th><th scope="col">Système ou composant désigné</th></tr>
            </thead>
            <tbody>
              {b.items.map((it) => (
                <tr key={it.code} id={`code-${it.code}`}>
                  <td className="num"><code>{it.code}</code></td>
                  <td>
                    <Inline text={it.system} />
                    {it.note && <span className="cell-note"><Inline text={it.note} /></span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <SourceLine id={b.source} cites={cites} />
        </div>
      );
    case 'figure':
      return <Figure b={b} />;
  }
}

/** Calcule la numérotation des sources dans l'ordre d'apparition. */
export function collectCites(blocks: Block[], extra: string[] = []): CiteMap {
  const order: string[] = [];
  const add = (id?: string) => id && !order.includes(id) && order.push(id);
  for (const b of blocks) {
    if ('source' in b) add(b.source);
    if (b.type === 'specs' || b.type === 'torque') b.items.forEach((i) => add(i.source));
    if (b.type === 'table') b.rows.forEach((r) => r.forEach((c) => typeof c !== 'string' && add(c.source)));
  }
  extra.forEach(add);
  return new Map(order.map((id, i) => [id, i + 1]));
}
