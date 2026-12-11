import { View } from '@react-three/drei';
import { useEffect, useRef } from 'react';
import { ErrorBoundary } from '../../components/ErrorBoundary/ErrorBoundary';
import { SplitTextReveal } from '../../components/SplitTextReveal/SplitTextReveal';
import { COPY } from '../../content/copy';
import { AuroraFallback } from '../../fallbacks/AuroraFallback';
import { audioEngine } from '../../lib/audio';
import { getTierConfig, isTouchDevice } from '../../lib/device';
import { gsap, ScrollTrigger, useGSAP } from '../../lib/gsap';
import { useInView } from '../../lib/useInView';
import { useReducedMotion } from '../../lib/useReducedMotion';
import { useStore } from '../../store/useStore';
import { Aurora } from '../../three/Aurora';
import styles from './styles.module.css';

const CHIMNEY_SPARKS = [
  { cx: 280, cy: 760, delay: 0.18 },
  { cx: 460, cy: 745, delay: 0.34 },
  { cx: 780, cy: 740, delay: 0.5 },
  { cx: 1090, cy: 755, delay: 0.68 },
  { cx: 1320, cy: 765, delay: 0.82 },
];

/**
 * Chapter VI — The Sleigh (aurora GLSL shader / CSS low-tier fallback, full moon,
 * MotionPathPlugin sleigh-and-reindeer silhouette crossing the moon, "Right on time.",
 * sleigh bells audio, and gold sparks dropping onto chimneys).
 * @returns {React.JSX.Element}
 */
export default function SleighSection() {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const sleighRef = useRef(null);
  const pathRef = useRef(null);
  const captionRef = useRef(null);
  const sparkRefs = useRef([]);
  const bellsPlayedRef = useRef(false);

  const reducedMotion = useReducedMotion();
  const webglAvailable = useStore((s) => s.webglAvailable);
  const contextLost = useStore((s) => s.contextLost);
  const qualityTier = useStore((s) => s.qualityTier);
  const inView = useInView(sectionRef, '250px 0px');

  const tierConfig = getTierConfig(qualityTier, isTouchDevice());
  const useShaderAurora = webglAvailable && !contextLost && tierConfig.auroraShader;

  useEffect(() => {
    ScrollTrigger.refresh();
  }, []);

  useGSAP(
    () => {
      if (!sectionRef.current || !stageRef.current || !sleighRef.current || !pathRef.current) {
        return;
      }

      if (reducedMotion) {
        gsap.set(sleighRef.current, { x: 740, y: 245, rotation: -6 });
        if (captionRef.current) {
          gsap.set(captionRef.current, { opacity: 1, y: 0 });
        }
        return;
      }

      const mm = gsap.matchMedia();
      mm.add('(max-width: 768px)', () => {
        gsap.set(sleighRef.current, { x: 740, y: 245, rotation: -6 });
        if (captionRef.current) {
          gsap.set(captionRef.current, { opacity: 1, y: 0 });
        }
      });

      mm.add('(min-width: 769px)', () => {
        if (captionRef.current) {
          gsap.set(captionRef.current, { opacity: 0, y: 20 });
        }

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top top',
            end: 'bottom bottom',
            pin: stageRef.current,
            scrub: 0.65,
            anticipatePin: 1,
            onUpdate: (self) => {
              if (self.progress >= 0.44 && self.progress <= 0.6 && !bellsPlayedRef.current) {
                bellsPlayedRef.current = true;
                audioEngine.playSleighBells();
              } else if (self.progress < 0.25 || self.progress > 0.85) {
                bellsPlayedRef.current = false;
              }
            },
          },
        });

        tl.to(
          sleighRef.current,
          {
            motionPath: {
              path: pathRef.current,
              align: pathRef.current,
              alignOrigin: [0.5, 0.5],
              autoRotate: true,
            },
            duration: 1,
            ease: 'none',
          },
          0
        );

        if (captionRef.current) {
          tl.to(captionRef.current, { opacity: 1, y: 0, duration: 0.14, ease: 'expo.out' }, 0.42);
        }

        CHIMNEY_SPARKS.forEach((sp, idx) => {
          const el = sparkRefs.current[idx];
          if (!el) return;
          gsap.set(el, { opacity: 0, y: -180, scale: 0.6 });
          tl.to(
            el,
            { opacity: 1, y: 0, scale: 1.25, duration: 0.12, ease: 'power2.in' },
            sp.delay
          ).to(el, { opacity: 0, scale: 0.2, duration: 0.1, ease: 'power2.out' }, sp.delay + 0.12);
        });
      });

      return () => mm.revert();
    },
    { scope: sectionRef, dependencies: [reducedMotion] }
  );

  return (
    <section
      ref={sectionRef}
      id="chapter-sleigh"
      className={`${styles.section} ${reducedMotion ? styles.reduced : ''}`}
      aria-labelledby="sleigh-heading"
    >
      <div ref={stageRef} className={styles.stage}>
        {/* Aurora background: WebGL shader on high/medium, CSS drift on low/fallback */}
        <div className={styles.auroraWrap}>
          {useShaderAurora && inView ? (
            <ErrorBoundary fallback={<AuroraFallback />}>
              <View className={styles.auroraView} frames={reducedMotion ? 1 : Infinity}>
                <Aurora />
              </View>
            </ErrorBoundary>
          ) : !webglAvailable || contextLost ? (
            <AuroraFallback />
          ) : (
            <div className={styles.cssAurora} />
          )}
        </div>

        {/* Moon, sleigh MotionPath SVG, sparks, and tiny village rooftops */}
        <svg
          className={styles.skySvg}
          viewBox="0 0 1600 900"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id="sleigh-moon-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#F3EDE2" stopOpacity="0.95" />
              <stop offset="52%" stopColor="#9FB8C8" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#0E1A2B" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Huge full moon centered high for silhouette framing */}
          <circle cx="800" cy="275" r="245" fill="url(#sleigh-moon-glow)" />
          <circle cx="800" cy="275" r="118" fill="#F3EDE2" fillOpacity="0.96" />
          <circle cx="764" cy="250" r="20" fill="#D5CCB9" fillOpacity="0.45" />
          <circle cx="835" cy="296" r="28" fill="#D5CCB9" fillOpacity="0.35" />

          {/* Flight arc across the moon */}
          <path
            ref={pathRef}
            d="M -140 480 Q 420 260 800 265 T 1740 165"
            fill="none"
            stroke="#E8B04B"
            strokeOpacity="0.22"
            strokeWidth="2"
            strokeDasharray="6 14"
          />

          {/* Custom sleigh + reindeer silhouette (no clip-art) */}
          <g ref={sleighRef}>
            {/* Sleigh + runner + driver silhouette */}
            <path
              d="M -78 14 C -78 24, -62 28, -26 28 L -14 28 C -8 28, -4 24, -4 18 L -8 18 L -12 24 L -64 24 C -70 24, -74 20, -74 14 Z
                 M -66 18 L -66 2 L -56 2 L -52 10 L -22 10 L -18 2 L -12 18 Z
                 M -46 6 C -46 -4, -36 -4, -36 6 Z
                 M -12 12 L 58 6"
              fill="#0B1A14"
              stroke="#0B1A14"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            {/* Lead & pair reindeer silhouettes */}
            {[
              { x: 14, y: 4 },
              { x: 42, y: 0 },
              { x: 70, y: -3 },
            ].map((r, i) => (
              <g key={i} transform={`translate(${r.x}, ${r.y})`}>
                <path
                  d="M -8 8 L -4 2 L 6 2 L 10 -6 L 13 -6 L 11 2 L 14 4 L 11 7 L 7 7 L 9 14 L 6 14 L 4 8 L -2 8 L -4 14 L -7 14 Z
                     M 10 -6 L 8 -12 M 12 -6 L 15 -11"
                  fill="#0B1A14"
                  stroke="#0B1A14"
                  strokeWidth="1.1"
                  strokeLinecap="round"
                />
                {i === 2 ? <circle cx="15" cy="-4" r="2.2" fill="#B3261E" /> : null}
              </g>
            ))}
          </g>

          {/* Dropping gold chimney sparks */}
          {CHIMNEY_SPARKS.map((sp, i) => (
            <g
              key={i}
              ref={(el) => {
                sparkRefs.current[i] = el;
              }}
              transform={`translate(${sp.cx}, ${sp.cy})`}
            >
              <circle cx="0" cy="0" r="6" fill="#E8B04B" />
              <circle cx="-8" cy="-12" r="3" fill="#F3EDE2" />
              <circle cx="10" cy="-8" r="3.5" fill="#E8B04B" />
            </g>
          ))}

          {/* Tiny distant rooftops along bottom edge */}
          <path
            d="M0 845 L140 845 L180 795 L220 845 L268 845 L268 770 L292 770 L292 845 L420 845 L460 785 L500 845 L740 845 L780 775 L825 845 L1050 845 L1090 790 L1135 845 L1290 845 L1325 800 L1365 845 L1600 845 L1600 900 L0 900 Z"
            fill="#0B1A14"
          />
        </svg>

        <div className={styles.overlay}>
          <div>
            <span className={`font-mono ${styles.kicker}`}>{COPY.sleigh.kicker}</span>
            <SplitTextReveal as="h2" id="sleigh-heading" className={`headline-chapter ${styles.heading}`} snowcap>
              {COPY.sleigh.heading}
            </SplitTextReveal>
          </div>

          <p ref={captionRef} className={styles.caption}>
            {COPY.sleigh.caption}
          </p>
        </div>
      </div>
    </section>
  );
}
