import { useEffect, useRef, useState } from 'react';
import { COPY } from '../../content/copy';
import { gsap, useGSAP } from '../../lib/gsap';
import { setLenisLocked } from '../../lib/lenis';
import { useReducedMotion } from '../../lib/useReducedMotion';
import { useStore } from '../../store/useStore';
import styles from './Preloader.module.css';

/**
 * Full-screen candle preloader driven by fonts, Chapter I chunk, and first WebGL frame.
 * @returns {React.JSX.Element | null}
 */
export function Preloader() {
  const preloaderDone = useStore((s) => s.preloaderDone);
  const setPreloaderDone = useStore((s) => s.setPreloaderDone);
  const firstFrameReady = useStore((s) => s.firstFrameReady);
  const firstChapterReady = useStore((s) => s.firstChapterReady);
  const reducedMotion = useReducedMotion();

  const [fontsReady, setFontsReady] = useState(false);
  const [displayCount, setDisplayCount] = useState(0);
  const [exiting, setExiting] = useState(false);

  const rootRef = useRef(null);
  const flameRef = useRef(null);
  const wipeCircleRef = useRef(null);
  const countObj = useRef({ value: 0 });
  const mountTimeRef = useRef(0);

  useEffect(() => {
    mountTimeRef.current = performance.now();
    if (preloaderDone) return;
    document.documentElement.classList.add('scroll-locked');
    document.body.classList.add('scroll-locked');
    setLenisLocked(true);

    return () => {
      document.documentElement.classList.remove('scroll-locked');
      document.body.classList.remove('scroll-locked');
      setLenisLocked(false);
    };
  }, [preloaderDone]);

  useEffect(() => {
    let cancelled = false;
    void document.fonts.ready.then(() => {
      if (!cancelled) setFontsReady(true);
    });
    const safety = window.setTimeout(() => {
      if (!cancelled) {
        setFontsReady(true);
        useStore.getState().setFirstFrameReady();
      }
    }, 3500);
    return () => {
      cancelled = true;
      window.clearTimeout(safety);
    };
  }, []);

  const readiness =
    (fontsReady ? 35 : 8) + (firstChapterReady ? 35 : 5) + (firstFrameReady ? 30 : 5);

  useEffect(() => {
    if (preloaderDone) return;
    gsap.to(countObj.current, {
      value: readiness,
      duration: 0.45,
      ease: 'power2.out',
      onUpdate: () => {
        setDisplayCount(Math.min(100, Math.round(countObj.current.value)));
      },
    });
  }, [readiness, preloaderDone]);

  useGSAP(
    () => {
      if (preloaderDone || reducedMotion || !flameRef.current) return;
      gsap.to(flameRef.current, {
        scaleY: 1.12,
        scaleX: 0.92,
        rotation: 2.5,
        duration: 0.38,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
        transformOrigin: '50% 85%',
      });
    },
    { dependencies: [preloaderDone, reducedMotion] }
  );

  useEffect(() => {
    if (preloaderDone || exiting) return;
    if (!fontsReady || !firstChapterReady || !firstFrameReady) return;

    const elapsed = performance.now() - mountTimeRef.current;
    const minDuration = reducedMotion ? 400 : 1800;
    const remaining = Math.max(0, minDuration - elapsed);

    const timer = window.setTimeout(() => {
      setExiting(true);
    }, remaining);

    return () => window.clearTimeout(timer);
  }, [fontsReady, firstChapterReady, firstFrameReady, preloaderDone, exiting, reducedMotion]);

  useGSAP(
    () => {
      if (!exiting || preloaderDone || !rootRef.current) return;

      const finish = () => {
        document.documentElement.classList.remove('scroll-locked');
        document.body.classList.remove('scroll-locked');
        setLenisLocked(false);
        setPreloaderDone(true);
      };

      if (reducedMotion) {
        gsap.to(rootRef.current, {
          opacity: 0,
          duration: 0.35,
          ease: 'power2.out',
          onComplete: finish,
        });
        return;
      }

      const tl = gsap.timeline({ onComplete: finish });
      if (wipeCircleRef.current) {
        tl.to(wipeCircleRef.current, {
          scale: 32,
          opacity: 0.95,
          duration: 0.65,
          ease: 'power3.in',
        }).to(
          rootRef.current,
          {
            clipPath: 'circle(0% at 50% 45%)',
            opacity: 0,
            duration: 0.65,
            ease: 'expo.out',
          },
          '-=0.22'
        );
      } else {
        tl.to(rootRef.current, {
          opacity: 0,
          duration: 0.5,
          ease: 'expo.out',
        });
      }
    },
    { dependencies: [exiting, preloaderDone, reducedMotion] }
  );

  if (preloaderDone) {
    return null;
  }

  return (
    <div
      ref={rootRef}
      className={styles.overlay}
      role="status"
      aria-live="polite"
      aria-label={COPY.preloader.label}
    >
      <div className={styles.center}>
        <div ref={wipeCircleRef} className={styles.wipeGlow} aria-hidden="true" />
        <svg
          className={styles.candleSvg}
          viewBox="0 0 120 180"
          width="110"
          height="165"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id="preloader-halo" cx="50%" cy="32%" r="48%">
              <stop offset="0%" stopColor="#E8B04B" stopOpacity="0.45" />
              <stop offset="60%" stopColor="#E8B04B" stopOpacity="0.1" />
              <stop offset="100%" stopColor="#E8B04B" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="60" cy="54" r="50" fill="url(#preloader-halo)" />
          <path
            ref={flameRef}
            d="M60 22 C70 38, 72 52, 60 62 C48 52, 50 38, 60 22 Z"
            fill="#E8B04B"
          />
          <path
            d="M60 35 C65 44, 66 53, 60 59 C54 53, 55 44, 60 35 Z"
            fill="#F3EDE2"
          />
          <line x1="60" y1="60" x2="60" y2="69" stroke="#F3EDE2" strokeWidth="1.5" />
          <rect x="44" y="69" width="32" height="72" rx="3" fill="#F3EDE2" />
          <path
            d="M44 74 Q51 82 54 71 Q58 84 64 72 Q70 79 76 73 L76 69 L44 69 Z"
            fill="#E8B04B"
            fillOpacity="0.22"
          />
          <ellipse cx="60" cy="144" rx="28" ry="6" fill="#E8B04B" fillOpacity="0.45" />
          <rect x="34" y="140" width="52" height="7" rx="3.5" fill="#E8B04B" />
        </svg>
      </div>

      <div className={styles.bottom}>
        <span className={`font-mono ${styles.label}`}>{COPY.preloader.label}</span>
        <span className={`font-mono ${styles.counter}`}>
          {String(displayCount).padStart(3, '0')}
        </span>
      </div>
    </div>
  );
}
