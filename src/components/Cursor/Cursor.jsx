import { useEffect, useRef, useState } from 'react';
import { isTouchDevice } from '../../lib/device';
import { gsap, useGSAP } from '../../lib/gsap';
import { useReducedMotion } from '../../lib/useReducedMotion';
import { useStore } from '../../store/useStore';
import styles from './Cursor.module.css';

const MAX_TRAIL = 40;

/**
 * Custom desktop cursor with frost trail, data-cursor morphing, and sleigh easter egg.
 * @returns {React.JSX.Element | null}
 */
export function Cursor() {
  const reducedMotion = useReducedMotion();
  const sleighCursorActive = useStore((s) => s.sleighCursorActive);

  const [enabled] = useState(() => !isTouchDevice());
  const [cursorMode, setCursorMode] = useState({ kind: 'default', label: '' });
  const [visible, setVisible] = useState(false);

  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const trailCanvasRef = useRef(null);
  const particlesRef = useRef([]);
  const lastSpawnRef = useRef({ x: -100, y: -100 });

  useGSAP(
    () => {
      if (!enabled || reducedMotion) {
        document.body.classList.remove('custom-cursor-active');
        return;
      }

      const dot = dotRef.current;
      const ring = ringRef.current;
      if (!dot || !ring) return;

      const dotX = gsap.quickTo(dot, 'x', { duration: 0.08, ease: 'power3.out' });
      const dotY = gsap.quickTo(dot, 'y', { duration: 0.08, ease: 'power3.out' });
      const ringX = gsap.quickTo(ring, 'x', { duration: 0.28, ease: 'power3.out' });
      const ringY = gsap.quickTo(ring, 'y', { duration: 0.28, ease: 'power3.out' });

      /** @param {EventTarget | null} target */
      const updateContext = (target) => {
        if (!(target instanceof Element)) {
          setCursorMode({ kind: 'default', label: '' });
          return;
        }
        const inputEl = target.closest('input, textarea, select, [contenteditable="true"]');
        if (inputEl) {
          setCursorMode({ kind: 'default', label: '' });
          return;
        }
        const cursorEl = target.closest('[data-cursor]');
        if (cursorEl) {
          const val = cursorEl.getAttribute('data-cursor') ?? '';
          if (val === '3d') {
            setCursorMode({ kind: '3d', label: '' });
          } else if (val.length > 0) {
            setCursorMode({ kind: 'label', label: val });
          } else {
            setCursorMode({ kind: 'default', label: '' });
          }
          return;
        }
        const interactive = target.closest('a, button');
        if (interactive) {
          setCursorMode({ kind: 'label', label: 'OPEN' });
          return;
        }
        setCursorMode({ kind: 'default', label: '' });
      };

      /** @param {MouseEvent} e */
      const onMouseMove = (e) => {
        document.body.classList.add('custom-cursor-active');
        setVisible(true);
        dotX(e.clientX);
        dotY(e.clientY);
        ringX(e.clientX);
        ringY(e.clientY);
        updateContext(e.target);

        const dist = Math.hypot(
          e.clientX - lastSpawnRef.current.x,
          e.clientY - lastSpawnRef.current.y
        );
        if (dist > 6) {
          lastSpawnRef.current = { x: e.clientX, y: e.clientY };
          const list = particlesRef.current;
          if (list.length >= MAX_TRAIL) list.shift();
          list.push({
            x: e.clientX + (Math.random() - 0.5) * 4,
            y: e.clientY + (Math.random() - 0.5) * 4,
            vx: (Math.random() - 0.5) * 0.35,
            vy: Math.random() * 0.4 + 0.15,
            life: 1,
            maxLife: 0.65 + Math.random() * 0.45,
            size: 1.2 + Math.random() * 1.4,
          });
        }
      };

      /** @param {KeyboardEvent} e */
      const onKeyDown = (e) => {
        if (e.key === 'Tab') {
          document.body.classList.remove('custom-cursor-active');
          setVisible(false);
        }
      };

      const onMouseLeave = () => {
        setVisible(false);
      };

      window.addEventListener('mousemove', onMouseMove, { passive: true });
      window.addEventListener('keydown', onKeyDown);
      document.addEventListener('mouseleave', onMouseLeave);

      return () => {
        window.removeEventListener('mousemove', onMouseMove);
        window.removeEventListener('keydown', onKeyDown);
        document.removeEventListener('mouseleave', onMouseLeave);
        document.body.classList.remove('custom-cursor-active');
      };
    },
    { dependencies: [enabled, reducedMotion] }
  );

  useEffect(() => {
    if (!enabled || reducedMotion) return;
    const canvas = trailCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    let raf = 0;
    let lastTime = performance.now();

    /** @param {number} now */
    const tick = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      const list = particlesRef.current;
      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];
        if (!p) continue;
        p.life -= dt / p.maxLife;
        if (p.life <= 0) {
          list.splice(i, 1);
          continue;
        }
        p.x += p.vx;
        p.y += p.vy;
        ctx.globalAlpha = Math.max(0, p.life * 0.42);
        ctx.fillStyle = '#9FB8C8';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (!document.hidden) {
        raf = window.requestAnimationFrame(tick);
      }
    };

    const onVis = () => {
      if (document.hidden) {
        window.cancelAnimationFrame(raf);
      } else {
        lastTime = performance.now();
        raf = window.requestAnimationFrame(tick);
      }
    };

    document.addEventListener('visibilitychange', onVis);
    raf = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [enabled, reducedMotion]);

  if (!enabled || reducedMotion) {
    return null;
  }

  return (
    <>
      <canvas ref={trailCanvasRef} className={styles.trailCanvas} aria-hidden="true" />
      <div
        ref={ringRef}
        className={`${styles.ring} ${visible ? styles.visible : ''} ${
          cursorMode.kind === 'label' ? styles.hasLabel : ''
        } ${cursorMode.kind === '3d' ? styles.snowflakeMode : ''} ${
          sleighCursorActive ? styles.sleighMode : ''
        }`}
        aria-hidden="true"
      >
        {sleighCursorActive ? (
          <svg viewBox="0 0 36 20" width="32" height="18" className={styles.sleighIcon}>
            <path
              d="M4 14h18c3 0 5-2 6-5l2-1c1 2 0 7-4 8H4m4-2V9h10l2 5M6 16c-2 0-3-1-3-3"
              fill="none"
              stroke="#E8B04B"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        ) : cursorMode.kind === '3d' ? (
          <svg viewBox="0 0 36 36" width="28" height="28" className={styles.snowflake}>
            <g stroke="#F3EDE2" strokeWidth="1.3" strokeLinecap="round">
              <line x1="18" y1="4" x2="18" y2="32" />
              <line x1="5.8" y1="11" x2="30.2" y2="25" />
              <line x1="30.2" y1="11" x2="5.8" y2="25" />
            </g>
          </svg>
        ) : cursorMode.kind === 'label' ? (
          <span className={`font-mono ${styles.label}`}>{cursorMode.label}</span>
        ) : null}
      </div>
      <div
        ref={dotRef}
        className={`${styles.dot} ${visible ? styles.visible : ''}`}
        aria-hidden="true"
      />
    </>
  );
}
