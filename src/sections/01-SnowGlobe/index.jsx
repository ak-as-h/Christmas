import { View } from '@react-three/drei';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Countdown } from '../../components/Countdown/Countdown';
import { ErrorBoundary } from '../../components/ErrorBoundary/ErrorBoundary';
import { MagneticButton } from '../../components/MagneticButton/MagneticButton';
import { SplitTextReveal } from '../../components/SplitTextReveal/SplitTextReveal';
import { COPY } from '../../content/copy';
import { GlobeFallback } from '../../fallbacks/GlobeFallback';
import { audioEngine } from '../../lib/audio';
import { gsap, useGSAP } from '../../lib/gsap';
import { useInView } from '../../lib/useInView';
import { useReducedMotion } from '../../lib/useReducedMotion';
import { useStore } from '../../store/useStore';
import { Globe } from '../../three/Globe';
import styles from './styles.module.css';

/**
 * Chapter I — The Snow Globe hero with interactive shake and pinned camera-dive transition.
 * @returns {React.JSX.Element}
 */
export default function SnowGlobeSection() {
  const sectionRef = useRef(null);
  const pinRef = useRef(null);
  const viewWrapRef = useRef(null);
  const copyColRef = useRef(null);
  const flashRef = useRef(null);
  const arrowPathRef = useRef(null);
  const diveProgressRef = useRef(0);
  const lastTapRef = useRef(0);

  const [shakeCount, setShakeCount] = useState(0);

  const reducedMotion = useReducedMotion();
  const webglAvailable = useStore((s) => s.webglAvailable);
  const contextLost = useStore((s) => s.contextLost);
  const preloaderDone = useStore((s) => s.preloaderDone);
  const setFirstChapterReady = useStore((s) => s.setFirstChapterReady);
  const inView = useInView(sectionRef, '250px 0px');

  useEffect(() => {
    setFirstChapterReady();
  }, [setFirstChapterReady]);

  const triggerShake = useCallback(() => {
    setShakeCount((c) => c + 1);
    audioEngine.playGlassChime(920, 0.2);
  }, []);

  const handleTouchTap = () => {
    const now = performance.now();
    if (now - lastTapRef.current < 320) {
      triggerShake();
    }
    lastTapRef.current = now;
  };

  useGSAP(
    () => {
      if (reducedMotion || !arrowPathRef.current) return;
      const path = arrowPathRef.current;
      const length = path.getTotalLength();
      gsap.set(path, { strokeDasharray: length, strokeDashoffset: length });
      gsap.to(path, {
        strokeDashoffset: 0,
        duration: 1.5,
        ease: 'power2.inOut',
        repeat: -1,
        repeatDelay: 0.6,
      });
    },
    { dependencies: [reducedMotion] }
  );

  useGSAP(
    () => {
      if (reducedMotion || !sectionRef.current || !pinRef.current) return;
      diveProgressRef.current = 0;

      const mm = gsap.matchMedia();
      mm.add('(min-width: 769px)', () => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top top',
            end: 'bottom bottom',
            pin: pinRef.current,
            scrub: 0.7,
            anticipatePin: 1,
          },
        });

        if (copyColRef.current) {
          tl.to(
            copyColRef.current,
            {
              opacity: 0,
              y: -48,
              duration: 0.38,
              ease: 'power2.in',
            },
            0
          );
        }

        tl.to(
          diveProgressRef,
          {
            current: 1,
            duration: 0.72,
            ease: 'power2.inOut',
          },
          0.05
        );

        if (viewWrapRef.current) {
          tl.to(
            viewWrapRef.current,
            {
              scale: 1.18,
              duration: 0.72,
              ease: 'power2.in',
            },
            0.05
          );
        }

        if (flashRef.current) {
          tl.to(
            flashRef.current,
            {
              opacity: 0.9,
              duration: 0.25,
              ease: 'power2.in',
            },
            0.62
          ).to(
            flashRef.current,
            {
              opacity: 0,
              duration: 0.2,
              ease: 'power2.out',
            },
            0.86
          );
        }
      });

      return () => mm.revert();
    },
    { scope: sectionRef, dependencies: [reducedMotion] }
  );

  const canRender3D = webglAvailable && !contextLost;

  return (
    <section
      ref={sectionRef}
      id="chapter-globe"
      className={`${styles.section} ${reducedMotion ? styles.reducedSection : ''}`}
      aria-labelledby="hero-heading"
    >
      <div ref={pinRef} className={styles.stage}>
        <div
          ref={viewWrapRef}
          className={styles.viewLayer}
          data-cursor="3d"
          onTouchEnd={handleTouchTap}
        >
          <ErrorBoundary fallback={<GlobeFallback title={COPY.snowGlobe.globeAriaLabel} />}>
            {canRender3D && inView ? (
              <View className={styles.view} frames={reducedMotion ? 1 : Infinity}>
                <Globe
                  shakeCount={shakeCount}
                  diveProgressRef={diveProgressRef}
                  onTriggerShake={triggerShake}
                />
              </View>
            ) : (
              <div className={styles.fallbackWrap}>
                <GlobeFallback title={COPY.snowGlobe.globeAriaLabel} />
              </div>
            )}
          </ErrorBoundary>
          <div className={styles.vignette} aria-hidden="true" />
        </div>

        <button
          type="button"
          className={styles.globeHotspot}
          onClick={triggerShake}
          aria-label={COPY.snowGlobe.globeAriaLabel}
          data-cursor={COPY.snowGlobe.cursorLabel}
        />

        <div className={styles.overlayGrid}>
          <div ref={copyColRef} className={styles.copyCol}>
            <p className={`font-mono ${styles.kicker}`}>{COPY.snowGlobe.kicker}</p>
            <SplitTextReveal
              as="h1"
              id="hero-heading"
              className={`headline-hero ${styles.headline}`}
              trigger="ready"
              ready={preloaderDone}
              snowcap
              animateFontAxes
            >
              {COPY.snowGlobe.headlineLines.map((line) => (
                <span key={line} className={styles.line}>
                  {line}
                </span>
              ))}
            </SplitTextReveal>

            <div className={styles.metaRow}>
              <Countdown />
              <MagneticButton
                variant="ghost"
                cursorLabel={COPY.snowGlobe.cursorLabel}
                onClick={triggerShake}
              >
                {COPY.snowGlobe.shakeButton}
              </MagneticButton>
            </div>

            <div className={styles.scrollCue}>
              <span className={`font-mono ${styles.scrollLabel}`}>{COPY.snowGlobe.scrollCue}</span>
              <svg
                className={styles.arrowSvg}
                viewBox="0 0 24 34"
                width="18"
                height="26"
                aria-hidden="true"
              >
                <path
                  ref={arrowPathRef}
                  d="M12 2 C12.5 11, 11.5 21, 12 30 M5 23 C8.5 26, 10.5 28.5, 12 31 C13.5 28.5, 16 25.5, 19 23"
                  fill="none"
                  stroke="#E8B04B"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>
        </div>

        <div ref={flashRef} className={styles.snowFlash} aria-hidden="true" />
      </div>
    </section>
  );
}
