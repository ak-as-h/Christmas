import { useRef } from 'react';
import { SplitTextReveal } from '../../components/SplitTextReveal/SplitTextReveal';
import { COPY } from '../../content/copy';
import { gsap, useGSAP } from '../../lib/gsap';
import { useReducedMotion } from '../../lib/useReducedMotion';
import styles from './styles.module.css';

const BOOTPRINTS = [
  { x: 180, y: 808, rot: -12 },
  { x: 245, y: 782, rot: 8 },
  { x: 315, y: 760, rot: -8 },
  { x: 385, y: 742, rot: 6 },
  { x: 460, y: 726, rot: -6 },
  { x: 540, y: 714, rot: 5 },
  { x: 620, y: 704, rot: -4 },
  { x: 705, y: 696, rot: 4 },
];

/**
 * Chapter II — The Sleeping Village (2.5D 6-layer SVG parallax, flickering windows,
 * chimney smoke puffs, sequential bootprints, and bright-window zoom handoff).
 * @returns {React.JSX.Element}
 */
export default function VillageSection() {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const svgRef = useRef(null);
  const zoomLayerRef = useRef(null);
  const lineRefs = useRef([]);
  const reducedMotion = useReducedMotion();

  useGSAP(
    () => {
      if (!sectionRef.current || !stageRef.current || !svgRef.current) return;

      const windows = svgRef.current.querySelectorAll('[data-village-window]');
      const smokePuffs = svgRef.current.querySelectorAll('[data-smoke]');
      const prints = svgRef.current.querySelectorAll('[data-bootprint]');
      const heroWindowGlow = svgRef.current.querySelector('[data-hero-window]');

      if (reducedMotion) {
        gsap.set(windows, { opacity: 1 });
        gsap.set(prints, { opacity: 0.7 });
        gsap.set(lineRefs.current, { opacity: 1, y: 0 });
        return;
      }

      // Continuous chimney smoke rise loop
      smokePuffs.forEach((puff, idx) => {
        gsap.fromTo(
          puff,
          { y: 0, x: 0, opacity: 0.55, scale: 0.7 },
          {
            y: -95 - (idx % 3) * 18,
            x: 18 + (idx % 2) * 12,
            opacity: 0,
            scale: 1.75,
            duration: 3.4 + (idx % 3) * 0.7,
            repeat: -1,
            delay: idx * 0.45,
            ease: 'sine.out',
          }
        );
      });

      const mm = gsap.matchMedia();
      mm.add('(min-width: 769px)', () => {
        const layers = [
          { el: svgRef.current.querySelector('[data-layer="0"]'), x: -18, y: -12 },
          { el: svgRef.current.querySelector('[data-layer="1"]'), x: -45, y: -6 },
          { el: svgRef.current.querySelector('[data-layer="2"]'), x: -85, y: 0 },
          { el: svgRef.current.querySelector('[data-layer="3"]'), x: -135, y: 8 },
          { el: svgRef.current.querySelector('[data-layer="4"]'), x: -190, y: 14 },
          { el: svgRef.current.querySelector('[data-layer="5"]'), x: -250, y: 20 },
        ];

        gsap.set(windows, { opacity: 0.08 });
        gsap.set(prints, { opacity: 0 });
        gsap.set(lineRefs.current, { opacity: 0, y: 26 });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top top',
            end: 'bottom bottom',
            pin: stageRef.current,
            scrub: 0.75,
            anticipatePin: 1,
          },
        });

        layers.forEach((layer) => {
          if (layer.el) {
            tl.to(layer.el, { x: layer.x, y: layer.y, ease: 'none', duration: 0.85 }, 0);
          }
        });

        // Two-step candle flicker lighting up windows one by one
        windows.forEach((win, i) => {
          const at = 0.06 + i * 0.065;
          tl.to(win, { opacity: 0.75, duration: 0.03, ease: 'steps(2)' }, at)
            .to(win, { opacity: 0.35, duration: 0.025, ease: 'steps(1)' }, at + 0.03)
            .to(win, { opacity: 1, duration: 0.05, ease: 'power2.out' }, at + 0.055);
        });

        // Sequential bootprints walking down the snowy lane
        prints.forEach((pr, i) => {
          tl.to(pr, { opacity: 0.72, duration: 0.05, ease: 'power2.out' }, 0.14 + i * 0.07);
        });

        // Three editorial story lines appearing one at a time
        const lineTimings = [
          { idx: 0, inAt: 0.08, outAt: 0.32 },
          { idx: 1, inAt: 0.36, outAt: 0.62 },
          { idx: 2, inAt: 0.66, outAt: 0.88 },
        ];
        lineTimings.forEach(({ idx, inAt, outAt }) => {
          const el = lineRefs.current[idx];
          if (!el) return;
          tl.to(el, { opacity: 1, y: 0, duration: 0.12, ease: 'expo.out' }, inAt).to(
            el,
            { opacity: 0, y: -18, duration: 0.1, ease: 'power2.in' },
            outAt
          );
        });

        // Brightest awake window glow & zoom handoff into Chapter III
        if (heroWindowGlow) {
          tl.to(heroWindowGlow, { scale: 1.35, opacity: 1, duration: 0.18 }, 0.72);
        }
        if (zoomLayerRef.current) {
          tl.to(
            zoomLayerRef.current,
            {
              scale: 1.55,
              transformOrigin: '72% 54%',
              duration: 0.25,
              ease: 'power2.inOut',
            },
            0.75
          );
        }
      });

      return () => mm.revert();
    },
    { scope: sectionRef, dependencies: [reducedMotion] }
  );

  return (
    <section
      ref={sectionRef}
      id="chapter-village"
      className={`${styles.section} ${reducedMotion ? styles.reduced : ''}`}
      aria-labelledby="village-heading"
    >
      <div ref={stageRef} className={styles.stage}>
        <div ref={zoomLayerRef} className={styles.svgWrap}>
          <svg
            ref={svgRef}
            className={styles.villageSvg}
            viewBox="0 0 1600 900"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
          >
            <defs>
              <radialGradient id="village-moon-halo" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#9FB8C8" stopOpacity="0.34" />
                <stop offset="60%" stopColor="#9FB8C8" stopOpacity="0.08" />
                <stop offset="100%" stopColor="#0E1A2B" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="village-window-halo" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#E8B04B" stopOpacity="0.85" />
                <stop offset="55%" stopColor="#E8B04B" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#E8B04B" stopOpacity="0" />
              </radialGradient>
              <filter id="smoke-blur" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="7" />
              </filter>
            </defs>

            {/* Night sky base */}
            <rect width="1600" height="900" fill="#0E1A2B" />

            {/* Layer 0: Huge frost moon */}
            <g data-layer="0">
              <circle cx="1180" cy="210" r="240" fill="url(#village-moon-halo)" />
              <circle cx="1180" cy="210" r="108" fill="#9FB8C8" fillOpacity="0.92" />
              <circle cx="1148" cy="186" r="18" fill="#85A1B4" fillOpacity="0.4" />
              <circle cx="1214" cy="236" r="26" fill="#85A1B4" fillOpacity="0.32" />
              <circle cx="1192" cy="172" r="10" fill="#85A1B4" fillOpacity="0.3" />
            </g>

            {/* Layer 1: Distant mountain ridges */}
            <g data-layer="1">
              <path
                d="M-80 620 L180 420 L420 530 L680 370 L950 510 L1220 390 L1490 485 L1720 410 L1720 900 L-80 900 Z"
                fill="#0D1D28"
              />
            </g>

            {/* Layer 2: Far pine silhouette ridge */}
            <g data-layer="2">
              <path
                d="M-80 660 L80 560 L150 610 L260 510 L360 615 L470 545 L580 625 L710 520 L840 620 L980 540 L1110 615 L1260 525 L1400 610 L1560 550 L1720 635 L1720 900 L-80 900 Z"
                fill="#10231F"
              />
            </g>

            {/* Layer 3: Midground village roofs, chimneys & puffing smoke */}
            <g data-layer="3">
              {/* Chimney smoke puffs */}
              <g filter="url(#smoke-blur)" fill="#9FB8C8">
                <circle data-smoke cx="348" cy="430" r="14" />
                <circle data-smoke cx="352" cy="426" r="18" />
                <circle data-smoke cx="764" cy="402" r="15" />
                <circle data-smoke cx="768" cy="396" r="20" />
                <circle data-smoke cx="1225" cy="410" r="16" />
              </g>

              {/* Left cottages */}
              <rect x="210" y="490" width="190" height="170" fill="#12261D" />
              <polygon points="190,490 305,405 420,490" fill="#193327" />
              <rect x="335" y="425" width="26" height="58" fill="#182C22" />
              <rect data-village-window x="250" y="535" width="32" height="44" rx="2" fill="#E8B04B" />
              <rect data-village-window x="318" y="535" width="32" height="44" rx="2" fill="#E8B04B" />

              {/* Center gable & steeple */}
              <rect x="520" y="465" width="280" height="205" fill="#142B21" />
              <polygon points="495,465 660,365 825,465" fill="#1B362A" />
              <rect x="750" y="395" width="28" height="62" fill="#1A3026" />
              <rect data-village-window x="572" y="518" width="38" height="50" rx="2" fill="#E8B04B" />
              <rect data-village-window x="642" y="518" width="38" height="50" rx="2" fill="#E8B04B" />
              <rect data-village-window x="712" y="518" width="38" height="50" rx="2" fill="#E8B04B" />

              {/* Right midground cottage */}
              <rect x="930" y="505" width="185" height="160" fill="#12261D" />
              <polygon points="910,505 1022,430 1135,505" fill="#193327" />
              <rect data-village-window x="975" y="545" width="30" height="42" rx="2" fill="#E8B04B" />
              <rect data-village-window x="1040" y="545" width="30" height="42" rx="2" fill="#E8B04B" />
            </g>

            {/* Layer 4: Foreground awake house with brighter candlelit window */}
            <g data-layer="4">
              <rect x="1140" y="455" width="290" height="245" fill="#0F2119" />
              <polygon points="1115,455 1285,345 1455,455" fill="#183126" />
              {/* Snow on eaves */}
              <path d="M1115 455 Q1200 400 1285 345 Q1370 400 1455 455 L1442 465 Q1365 415 1285 362 Q1205 415 1128 465 Z" fill="#F3EDE2" fillOpacity="0.88" />
              <rect x="1210" y="405" width="32" height="58" fill="#162A21" />

              {/* Hero awake window */}
              <circle
                data-hero-window
                cx="1245"
                cy="550"
                r="88"
                fill="url(#village-window-halo)"
                opacity="0.65"
              />
              <rect
                data-village-window
                x="1212"
                y="512"
                width="66"
                height="78"
                rx="3"
                fill="#E8B04B"
              />
              <line x1="1245" y1="512" x2="1245" y2="590" stroke="#0F2119" strokeWidth="4" />
              <line x1="1212" y1="551" x2="1278" y2="551" stroke="#0F2119" strokeWidth="4" />
            </g>

            {/* Layer 5: Foreground snowy street & bootprints */}
            <g data-layer="5">
              <path
                d="M-80 730 Q360 660 820 715 Q1260 765 1720 690 L1720 920 L-80 920 Z"
                fill="#162C22"
              />
              <path
                d="M-80 765 Q420 695 880 745 Q1300 790 1720 725 L1720 920 L-80 920 Z"
                fill="#E8E1D4"
                fillOpacity="0.16"
              />
              {BOOTPRINTS.map((bp, i) => (
                <g
                  key={i}
                  data-bootprint
                  transform={`translate(${bp.x}, ${bp.y}) rotate(${bp.rot})`}
                  fill="#0B1A14"
                  fillOpacity="0.55"
                >
                  <ellipse cx="0" cy="0" rx="12" ry="6" />
                  <ellipse cx="14" cy="14" rx="12" ry="6" />
                </g>
              ))}
            </g>
          </svg>
        </div>

        {/* Editorial chapter header & story lines */}
        <div className={styles.overlay}>
          <div className={styles.headerBlock}>
            <span className={`font-mono ${styles.kicker}`}>CHAPTER II</span>
            <SplitTextReveal as="h2" id="village-heading" className={`headline-chapter ${styles.title}`} snowcap>
              {COPY.village.heading}
            </SplitTextReveal>
          </div>

          <div className={styles.linesStage} aria-live="polite">
            {COPY.village.lines.map((text, idx) => (
              <p
                key={text}
                ref={(el) => {
                  lineRefs.current[idx] = el;
                }}
                className={`${styles.storyLine} ${styles[`linePos${idx}`]}`}
              >
                {text}
              </p>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
