import { useCallback, useEffect, useRef, useState } from 'react';
import { Icon } from '../ui/Icon';

const MIN = 0.5;
const MAX = 6;

/** Visionneuse plein écran : molette / pincement pour zoomer, glisser pour déplacer, clavier (+ − 0 Échap). */
export function FigureViewer({ src, title, onClose }: { src: string; title: string; onClose: () => void }) {
  const [scale, setScale] = useState(1);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [base, setBase] = useState<{ w: number; h: number } | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ d: number; s: number } | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const clamp = (s: number) => Math.min(MAX, Math.max(MIN, s));
  const zoomBy = useCallback((f: number) => setScale((s) => clamp(s * f)), []);
  const reset = useCallback(() => {
    setScale(1);
    setPos({ x: 0, y: 0 });
  }, []);

  useEffect(() => {
    closeRef.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === '+' || e.key === '=') zoomBy(1.25);
      else if (e.key === '-') zoomBy(0.8);
      else if (e.key === '0') reset();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose, zoomBy, reset]);

  // Taille de base : l'image remplit la zone visible.
  const onLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    const stage = stageRef.current;
    if (!stage) return;
    const nw = img.naturalWidth || 1200;
    const nh = img.naturalHeight || 800;
    const fit = Math.min((stage.clientWidth - 32) / nw, (stage.clientHeight - 32) / nh);
    setBase({ w: nw * fit, h: nh * fit });
  };

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      zoomBy(e.deltaY < 0 ? 1.12 : 1 / 1.12);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [zoomBy]);

  const onPointerDown = (e: React.PointerEvent) => {
    (e.target as Element).setPointerCapture?.(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      pinch.current = { d: Math.hypot(a.x - b.x, a.y - b.y), s: scale };
    }
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const prev = pointers.current.get(e.pointerId);
    if (!prev) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2 && pinch.current) {
      const [a, b] = [...pointers.current.values()];
      setScale(clamp((pinch.current.s * Math.hypot(a.x - b.x, a.y - b.y)) / pinch.current.d));
    } else if (pointers.current.size === 1) {
      setPos((p) => ({ x: p.x + e.clientX - prev.x, y: p.y + e.clientY - prev.y }));
    }
  };
  const onPointerUp = (e: React.PointerEvent) => {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size < 2) pinch.current = null;
  };

  const w = base ? base.w * scale : undefined;
  const h = base ? base.h * scale : undefined;

  return (
    <div className="viewer" role="dialog" aria-modal="true" aria-label={`Illustration : ${title}`}>
      <div className="viewer-bar">
        <span className="viewer-title">{title}</span>
        <button className="btn btn-icon" onClick={() => zoomBy(0.8)} aria-label="Réduire">
          <Icon name="zoom-out" />
        </button>
        <span className="viewer-zoom" aria-live="polite">{Math.round(scale * 100)} %</span>
        <button className="btn btn-icon" onClick={() => zoomBy(1.25)} aria-label="Agrandir">
          <Icon name="zoom-in" />
        </button>
        <button className="btn btn-icon" onClick={reset} aria-label="Ajuster à l’écran">
          <Icon name="reset" />
        </button>
        <a className="btn btn-icon" href={src} target="_blank" rel="noopener" aria-label="Ouvrir le fichier SVG">
          <Icon name="external" />
        </a>
        <button ref={closeRef} className="btn btn-icon" onClick={onClose} aria-label="Fermer">
          <Icon name="close" />
        </button>
      </div>
      <div
        className="viewer-stage"
        ref={stageRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onDoubleClick={() => (scale > 1.01 ? reset() : zoomBy(2))}
      >
        <img
          src={src}
          alt={title}
          onLoad={onLoad}
          draggable={false}
          style={{
            width: w,
            height: h,
            transform: `translate(${pos.x - (w ?? 0) / 2}px, ${pos.y - (h ?? 0) / 2}px)`,
            visibility: base ? 'visible' : 'hidden',
          }}
        />
      </div>
    </div>
  );
}
