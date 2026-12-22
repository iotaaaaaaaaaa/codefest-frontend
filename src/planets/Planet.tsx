'use client';

import {
  useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent,
} from 'react';
import { bodies, type BodyId } from './catalog';
import { createRenderer, type PlanetRenderer, type View } from './renderer';
import { planetPoster } from './posters';
import './planet.css';

export type RenderMode = 'loading' | '3d' | 'image';

export interface PlanetProps {
  /** CSS width, or a pixel width when passed a number. Defaults to the parent's width. */
  size?: number | string;
  className?: string;
  style?: CSSProperties;
  /** Slow, continuous rotation. Respects prefers-reduced-motion. */
  animated?: boolean;
  /** Enables drag and keyboard controls. */
  interactive?: boolean;
  /** Multiplier for continuous rotation. Negative values reverse direction. */
  rotationSpeed?: number;
  /** Magnification from 0.7 to 1.8. */
  zoom?: number;
  resetKey?: number;
  label?: string;
  decorative?: boolean;
  onRenderModeChange?: (mode: RenderMode) => void;
}

function clampPitch(pitch: number) {
  return Math.max(-0.34, Math.min(0.34, pitch));
}

export function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(query.matches);
    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);
  return reduced;
}

export function Planet({
  body, size, className, style, animated = true, interactive = true, rotationSpeed = 1, zoom = 1,
  resetKey = 0, label, decorative = false, onRenderModeChange,
}: PlanetProps & { body: BodyId }) {
  const data = bodies[body];
  const reducedMotion = useReducedMotion();
  const spin = animated && !reducedMotion;
  const shouldRender = animated || interactive;
  const [result, setResult] = useState<{ body: BodyId; mode: RenderMode }>({ body, mode: 'loading' });
  const [contextVersion, setContextVersion] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const renderer = useRef<PlanetRenderer | null>(null);
  const view = useRef<View>({ longitude: 0, pitch: 0, zoom: 1 });
  const drag = useRef<{ id: number; x: number; y: number } | null>(null);
  const redraw = useRef<(() => void) | null>(null);
  const settings = useRef({ spin, rotationSpeed });
  const mode = shouldRender ? (result.body === body ? result.mode : 'loading') : 'image';
  const canInteract = interactive && mode === '3d' && !decorative;

  useEffect(() => {
    settings.current = { spin, rotationSpeed };
    redraw.current?.();
  }, [spin, rotationSpeed]);

  useEffect(() => {
    view.current.longitude = 0;
    view.current.pitch = 0;
    drag.current = null;
    redraw.current?.();
  }, [body, resetKey]);

  useEffect(() => {
    view.current.zoom = Number.isFinite(zoom) ? Math.min(1.8, Math.max(0.7, zoom)) : 1;
    redraw.current?.();
  }, [zoom]);

  useEffect(() => onRenderModeChange?.(mode), [mode, onRenderModeChange]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !shouldRender) return;

    const controller = new AbortController();
    let frame = 0;
    let previous = 0;
    let visible = true;
    let dirty = true;

    function schedule() {
      if (frame || !renderer.current || !visible || document.hidden) return;
      frame = requestAnimationFrame(draw);
    }

    function draw(now: number) {
      frame = 0;
      if (!renderer.current || !visible || document.hidden) return;
      const rotating = settings.current.spin && !drag.current;
      if (rotating) {
        const elapsed = previous ? Math.min(50, now - previous) : 0;
        const speed = Number.isFinite(settings.current.rotationSpeed) ? settings.current.rotationSpeed : 1;
        view.current.longitude = (view.current.longitude + elapsed * 0.000019 * speed * (data.rotationDirection ?? 1)) % 1;
      }
      previous = now;
      if (rotating || dirty) renderer.current.draw(view.current);
      dirty = false;
      if (settings.current.spin) schedule();
    }

    function invalidate() {
      dirty = true;
      previous = 0;
      schedule();
    }

    function resize() {
      const ratio = Math.min(devicePixelRatio || 1, 2);
      const scale = Math.min(ratio, 1500 / Math.max(canvas!.clientWidth, canvas!.clientHeight, 1));
      const width = Math.max(1, Math.round(canvas!.clientWidth * scale));
      const height = Math.max(1, Math.round(canvas!.clientHeight * scale));
      if (canvas!.width !== width || canvas!.height !== height) {
        canvas!.width = width;
        canvas!.height = height;
      }
      invalidate();
    }

    function onLost(event: Event) {
      event.preventDefault();
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      setResult({ body, mode: 'image' });
    }

    function onRestored() {
      setContextVersion((version) => version + 1);
    }

    setResult({ body, mode: 'loading' });
    redraw.current = invalidate;
    const observer = new ResizeObserver(resize);
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      invalidate();
    });
    observer.observe(canvas);
    intersection.observe(canvas);
    document.addEventListener('visibilitychange', invalidate);
    canvas.addEventListener('webglcontextlost', onLost);
    canvas.addEventListener('webglcontextrestored', onRestored);

    createRenderer(canvas, data, controller.signal).then((ready) => {
      if (controller.signal.aborted) {
        ready.dispose();
        return;
      }
      renderer.current = ready;
      resize();
      ready.draw(view.current);
      setResult({ body, mode: '3d' });
    }).catch(() => {
      if (!controller.signal.aborted) setResult({ body, mode: 'image' });
    });

    return () => {
      controller.abort();
      cancelAnimationFrame(frame);
      observer.disconnect();
      intersection.disconnect();
      document.removeEventListener('visibilitychange', invalidate);
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', onRestored);
      redraw.current = null;
      renderer.current?.dispose();
      renderer.current = null;
    };
  }, [body, data, shouldRender, contextVersion]);

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    if (!canInteract || event.button !== 0 || !event.isPrimary) return;
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function moveDrag(event: PointerEvent<HTMLDivElement>) {
    const active = drag.current;
    if (!active || active.id !== event.pointerId) return;

    view.current.longitude = (view.current.longitude + (event.clientX - active.x) * 0.0018) % 1;
    view.current.pitch = clampPitch(view.current.pitch + (event.clientY - active.y) * 0.004);
    active.x = event.clientX;
    active.y = event.clientY;
    redraw.current?.();
  }

  function stopDrag(event: PointerEvent<HTMLDivElement>) {
    if (drag.current?.id === event.pointerId) {
      drag.current = null;
      redraw.current?.();
    }
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (!canInteract || event.target !== event.currentTarget) return;
    switch (event.key) {
      case 'ArrowLeft': view.current.longitude -= 0.035; break;
      case 'ArrowRight': view.current.longitude += 0.035; break;
      case 'ArrowUp': view.current.pitch = clampPitch(view.current.pitch - 0.08); break;
      case 'ArrowDown': view.current.pitch = clampPitch(view.current.pitch + 0.08); break;
      default: return;
    }
    event.preventDefault();
    redraw.current?.();
  }

  const accessibleLabel = label ?? data.name;
  return (
    <div
      className={['aphelion-planet', className].filter(Boolean).join(' ')}
      style={{ width: size, ...style }}
      data-mode={mode}
      data-ringed={data.rings || undefined}
      role={decorative ? undefined : canInteract ? 'group' : 'img'}
      aria-label={decorative ? undefined : canInteract ? `${accessibleLabel}. Use arrow keys to rotate.` : accessibleLabel}
      aria-hidden={decorative || undefined}
      tabIndex={canInteract ? 0 : undefined}
      onKeyDown={onKeyDown}
    >
      <div
        className="aphelion-planet__surface"
        data-draggable={canInteract || undefined}
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={stopDrag}
        onPointerCancel={stopDrag}
        onLostPointerCapture={stopDrag}
        aria-hidden="true"
      >
        {mode !== '3d' && <img className="aphelion-planet__poster" src={planetPoster(body)} alt="" draggable={false} />}
        {shouldRender && <canvas className="aphelion-planet__canvas" ref={canvasRef} />}
      </div>
    </div>
  );
}
