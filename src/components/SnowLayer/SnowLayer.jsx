import { useEffect, useRef } from 'react';
import { getTierConfig, isTouchDevice } from '../../lib/device';
import { getLenisVelocity } from '../../lib/lenis';
import { useReducedMotion } from '../../lib/useReducedMotion';
import { useStore } from '../../store/useStore';
import styles from './SnowLayer.module.css';

const CELL_PX = 4;
const MAX_CAP_PX = 8;

/**
 * @param {number} width
 * @param {number} height
 * @param {boolean} randomY
 */
function createFlake(width, height, randomY) {
  const layer = Math.floor(Math.random() * 3);
  const depthScale = layer === 0 ? 0.55 : layer === 1 ? 0.9 : 1.35;
  return {
    x: Math.random() * width,
    y: randomY ? Math.random() * height : -12,
    layer,
    radius: (1.0 + Math.random() * 1.4) * depthScale,
    vy: (22 + Math.random() * 24) * depthScale,
    vxBase: (Math.random() - 0.5) * 14 * depthScale,
    phase: Math.random() * Math.PI * 2,
    alpha: layer === 0 ? 0.28 : layer === 1 ? 0.5 : 0.78,
  };
}

/**
 * Global 2D snow overlay with 3 parallax layers, scroll-velocity streaks,
 * and snow accumulation along [data-snowcap] headlines.
 * @returns {React.JSX.Element | null}
 */
export function SnowLayer() {
  const canvasRef = useRef(null);
  const qualityTier = useStore((s) => s.qualityTier);
  const blizzardActive = useStore((s) => s.blizzardActive);
  const reducedMotion = useReducedMotion();

  const blizzardRef = useRef(blizzardActive);
  useEffect(() => {
    blizzardRef.current = blizzardActive;
  }, [blizzardActive]);

  useEffect(() => {
    if (reducedMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const baseCount = getTierConfig(qualityTier, isTouchDevice()).snowLayerFlakes;
    const maxFlakes = baseCount * 4;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const flakes = [];
    for (let i = 0; i < maxFlakes; i++) {
      flakes.push(createFlake(width, height, true));
    }

    const caps = new Map();
    let capsDirty = true;
    let domSyncPending = false;

    const syncCapElements = () => {
      const nodes = document.querySelectorAll('[data-snowcap]');
      const activeSet = new Set(nodes);
      for (const el of caps.keys()) {
        if (!activeSet.has(el)) {
          caps.delete(el);
        }
      }
      nodes.forEach((el) => {
        if (!caps.has(el)) {
          const w = Math.max(40, el.offsetWidth);
          const bins = Math.max(8, Math.ceil(w / CELL_PX));
          caps.set(el, {
            el,
            left: 0,
            top: -999,
            width: w,
            height: 0,
            inViewport: false,
            heights: new Float32Array(bins),
            smoothed: new Float32Array(bins),
          });
        }
      });
      capsDirty = true;
    };

    const refreshCapRects = () => {
      caps.forEach((entry) => {
        const rect = entry.el.getBoundingClientRect();
        const bins = Math.max(8, Math.ceil(rect.width / CELL_PX));
        if (bins !== entry.heights.length) {
          entry.heights = new Float32Array(bins);
          entry.smoothed = new Float32Array(bins);
        }
        entry.left = rect.left;
        entry.top = rect.top;
        entry.width = rect.width;
        entry.height = rect.height;
        entry.inViewport = rect.bottom > -20 && rect.top < height + 20 && rect.width > 0;
      });
      capsDirty = false;
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      capsDirty = true;
    };

    const markScrollDirty = () => {
      capsDirty = true;
    };

    const observer = new MutationObserver(() => {
      if (!domSyncPending) {
        domSyncPending = true;
        window.requestAnimationFrame(() => {
          domSyncPending = false;
          syncCapElements();
        });
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });

    resize();
    syncCapElements();

    window.addEventListener('scroll', markScrollDirty, { passive: true });
    window.addEventListener('resize', resize, { passive: true });

    let raf = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    /** @param {number} now */
    const tick = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      elapsed += dt;

      if (capsDirty) {
        refreshCapRects();
      }

      const isBlizzard = blizzardRef.current;
      const activeFlakeCount = isBlizzard ? maxFlakes : baseCount;
      const windX = isBlizzard ? 145 : Math.sin(elapsed * 0.35) * 10;
      const speedMult = isBlizzard ? 2.15 : 1;
      const scrollVel = getLenisVelocity();
      const stretch = Math.min(18, Math.abs(scrollVel) * 0.35);

      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = '#F3EDE2';
      ctx.strokeStyle = '#F3EDE2';

      for (let i = 0; i < activeFlakeCount; i++) {
        const f = flakes[i];
        if (!f) continue;

        const sway = Math.sin(elapsed * 1.1 + f.phase) * 14;
        f.x += (f.vxBase + windX + sway) * dt;
        f.y += f.vy * speedMult * dt;

        if (!isBlizzard && f.layer >= 1) {
          caps.forEach((cap) => {
            if (!cap.inViewport) return;
            if (
              f.x >= cap.left &&
              f.x <= cap.left + cap.width &&
              f.y >= cap.top - 3 &&
              f.y <= cap.top + 6
            ) {
              const bin = Math.min(
                cap.heights.length - 1,
                Math.max(0, Math.floor((f.x - cap.left) / CELL_PX))
              );
              const cur = cap.heights[bin] ?? 0;
              if (cur < MAX_CAP_PX) {
                cap.heights[bin] = Math.min(MAX_CAP_PX, cur + 0.55);
                if (bin > 0) {
                  cap.heights[bin - 1] = Math.min(
                    MAX_CAP_PX,
                    (cap.heights[bin - 1] ?? 0) + 0.25
                  );
                }
                if (bin < cap.heights.length - 1) {
                  cap.heights[bin + 1] = Math.min(
                    MAX_CAP_PX,
                    (cap.heights[bin + 1] ?? 0) + 0.25
                  );
                }
              }
              f.y = -10;
              f.x = Math.random() * width;
            }
          });
        }

        if (f.y > height + 12) {
          f.y = -10;
          f.x = Math.random() * width;
        }
        if (f.x > width + 16) f.x = -12;
        if (f.x < -16) f.x = width + 12;

        ctx.globalAlpha = f.alpha;
        if (stretch > 1.5) {
          ctx.lineWidth = f.radius * 1.3;
          ctx.beginPath();
          ctx.moveTo(f.x, f.y);
          ctx.lineTo(f.x - windX * 0.02, f.y - stretch);
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.globalAlpha = 0.9;
      ctx.fillStyle = '#F3EDE2';

      caps.forEach((cap) => {
        const len = cap.heights.length;
        if (len < 3) return;

        let hasSnow = false;
        if (!cap.inViewport) {
          for (let i = 0; i < len; i++) {
            const val = (cap.heights[i] ?? 0) - dt * 1.4;
            cap.heights[i] = val > 0 ? val : 0;
            if (val > 0.15) hasSnow = true;
          }
          if (!hasSnow) return;
        }

        let peak = 0;
        for (let i = 0; i < len; i++) {
          const prev = cap.heights[Math.max(0, i - 1)] ?? 0;
          const curr = cap.heights[i] ?? 0;
          const next = cap.heights[Math.min(len - 1, i + 1)] ?? 0;
          const avg = (prev + curr * 2 + next) * 0.25;
          cap.smoothed[i] = avg;
          if (avg > peak) peak = avg;
        }

        if (peak < 1.1 || !cap.inViewport) return;

        const baseY = cap.top + 3;
        ctx.beginPath();
        ctx.moveTo(cap.left, baseY);
        for (let i = 0; i < len - 1; i++) {
          const h0 = cap.smoothed[i] ?? 0;
          const h1 = cap.smoothed[i + 1] ?? 0;
          const x0 = cap.left + i * CELL_PX + CELL_PX * 0.5;
          const y0 = baseY - (h0 > 0.45 ? h0 : 0);
          const x1 = cap.left + (i + 1) * CELL_PX + CELL_PX * 0.5;
          const y1 = baseY - (h1 > 0.45 ? h1 : 0);
          const mx = (x0 + x1) * 0.5;
          const my = (y0 + y1) * 0.5;
          ctx.quadraticCurveTo(x0, y0, mx, my);
        }
        ctx.lineTo(cap.left + cap.width, baseY);
        ctx.closePath();
        ctx.fill();
      });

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
      window.removeEventListener('scroll', markScrollDirty);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVis);
      observer.disconnect();
    };
  }, [qualityTier, reducedMotion]);

  if (reducedMotion) {
    return null;
  }

  return <canvas ref={canvasRef} className={styles.snowCanvas} aria-hidden="true" />;
}
