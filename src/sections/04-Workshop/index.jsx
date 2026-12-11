import { View } from '@react-three/drei';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ErrorBoundary } from '../../components/ErrorBoundary/ErrorBoundary';
import { SplitTextReveal } from '../../components/SplitTextReveal/SplitTextReveal';
import { COPY } from '../../content/copy';
import { ToysFallback } from '../../fallbacks/ToysFallback';
import { gsap, ScrollTrigger, useGSAP } from '../../lib/gsap';
import { scrollToSection } from '../../lib/lenis';
import { useInView } from '../../lib/useInView';
import { useReducedMotion } from '../../lib/useReducedMotion';
import { useStore } from '../../store/useStore';
import { Toys } from '../../three/Toys';
import { BrassGear } from './BrassGear';
import styles from './styles.module.css';

/**
 * Chapter IV — The Workshop (desktop horizontal scroll track, meshing brass gears,
 * swaying lamps, ledger panels, 3D conveyor toys, and self-tying ribbon gift box).
 * @returns {React.JSX.Element}
 */
export default function WorkshopSection() {
  const sectionRef = useRef(null);
  const trackRef = useRef(null);
  const ribbonBowRef = useRef(null);
  const gearARef = useRef(null);
  const gearBRef = useRef(null);
  const gearCRef = useRef(null);
  const lampRefs = useRef([]);
  const scrollTriggerRef = useRef(null);

  const [toysFinished, setToysFinished] = useState(1204388);
  const [hoveredToyName, setHoveredToyName] = useState(null);
  const [hoveredToyId, setHoveredToyId] = useState(null);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 768 : false
  );

  const reducedMotion = useReducedMotion();
  const webglAvailable = useStore((s) => s.webglAvailable);
  const contextLost = useStore((s) => s.contextLost);
  const inView = useInView(sectionRef, '250px 0px');

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener('resize', onResize, { passive: true });
    ScrollTrigger.refresh();
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Live ledger counter ticking gently
  useEffect(() => {
    if (reducedMotion) return;
    const id = window.setInterval(() => {
      setToysFinished((n) => n + Math.floor(Math.random() * 4) + 1);
    }, 1600);
    return () => window.clearInterval(id);
  }, [reducedMotion]);

  const handleToyHover = useCallback((name, id) => {
    setHoveredToyName(name);
    setHoveredToyId(id);
  }, []);

  // Meshing brass gears, swaying lamps, and horizontal scroll pin
  useGSAP(
    () => {
      if (!sectionRef.current || !trackRef.current) return;

      if (!reducedMotion) {
        // Meshing tooth ratios: 18 : 12 : 24 => speeds 1 : -1.5 : +0.75
        if (gearARef.current) {
          gsap.to(gearARef.current, {
            rotation: 360,
            duration: 24,
            repeat: -1,
            ease: 'none',
          });
        }
        if (gearBRef.current) {
          gsap.to(gearBRef.current, {
            rotation: -360,
            duration: 16,
            repeat: -1,
            ease: 'none',
          });
        }
        if (gearCRef.current) {
          gsap.to(gearCRef.current, {
            rotation: 360,
            duration: 32,
            repeat: -1,
            ease: 'none',
          });
        }

        lampRefs.current.forEach((lamp, idx) => {
          if (!lamp) return;
          gsap.fromTo(
            lamp,
            { rotation: -3.5 },
            {
              rotation: 3.5,
              duration: 3.2 + idx * 0.4,
              repeat: -1,
              yoyo: true,
              ease: 'sine.inOut',
              transformOrigin: '50% 0%',
            }
          );
        });
      }

      if (reducedMotion) return;

      const mm = gsap.matchMedia();
      mm.add('(min-width: 769px)', () => {
        const track = trackRef.current;
        if (!track) return;

        const getDist = () => Math.max(0, track.scrollWidth - window.innerWidth);

        const tween = gsap.to(track, {
          x: () => -getDist(),
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top top',
            end: () => `+=${getDist()}`,
            pin: true,
            scrub: 0.7,
            invalidateOnRefresh: true,
            anticipatePin: 1,
          },
        });

        scrollTriggerRef.current = tween.scrollTrigger ?? null;

        if (ribbonBowRef.current) {
          const paths = ribbonBowRef.current.querySelectorAll('path');
          paths.forEach((p) => {
            const len = p.getTotalLength();
            gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
          });

          gsap.to(paths, {
            strokeDashoffset: 0,
            stagger: 0.15,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: ribbonBowRef.current,
              containerAnimation: tween,
              start: 'left 78%',
              end: 'left 35%',
              scrub: 0.6,
            },
          });
        }

        return () => {
          scrollTriggerRef.current = null;
        };
      });

      return () => mm.revert();
    },
    { scope: sectionRef, dependencies: [reducedMotion] }
  );

  // Scroll horizontal track to keep keyboard-focused controls visible
  const handleTrackFocus = (e) => {
    const st = scrollTriggerRef.current;
    const track = trackRef.current;
    if (!st || !track || isMobile) return;
    const target = e.target;
    if (!(target instanceof HTMLElement)) return;

    const maxX = Math.max(1, track.scrollWidth - window.innerWidth);
    const targetLeft = target.getBoundingClientRect().left;
    const trackLeft = track.getBoundingClientRect().left;
    const offsetInTrack = targetLeft - trackLeft - window.innerWidth * 0.35;
    const progress = Math.min(1, Math.max(0, offsetInTrack / maxX));
    const scrollTarget = st.start + progress * (st.end - st.start);
    scrollToSection(scrollTarget, reducedMotion);
  };

  const canRender3D = webglAvailable && !contextLost;

  return (
    <section
      ref={sectionRef}
      id="chapter-workshop"
      className={`${styles.section} ${reducedMotion ? styles.reduced : ''}`}
      aria-labelledby="workshop-heading"
    >
      {/* Background timber beams, swaying lamps, and meshing brass gears */}
      <div className={styles.backdrop} aria-hidden="true">
        <div className={styles.beamTop} />
        <div className={styles.lampsRow}>
          {[0, 1, 2].map((idx) => (
            <div
              key={idx}
              ref={(el) => {
                lampRefs.current[idx] = el;
              }}
              className={styles.lamp}
            >
              <svg viewBox="0 0 80 120" width="64" height="96">
                <line x1="40" y1="0" x2="40" y2="54" stroke="#E8B04B" strokeOpacity="0.45" strokeWidth="1.5" />
                <path d="M18 74 L62 74 L50 54 L30 54 Z" fill="#12261D" stroke="#E8B04B" strokeWidth="1.5" />
                <circle cx="40" cy="76" r="8" fill="#E8B04B" />
                <circle cx="40" cy="76" r="26" fill="#E8B04B" fillOpacity="0.16" />
              </svg>
            </div>
          ))}
        </div>

        <div className={styles.gearCluster}>
          <div ref={gearARef} className={styles.gearA}>
            <BrassGear teeth={18} modulePx={10} />
          </div>
          <div ref={gearBRef} className={styles.gearB}>
            <BrassGear teeth={12} modulePx={10} style={{ transform: 'rotate(15deg)' }} />
          </div>
          <div ref={gearCRef} className={styles.gearC}>
            <BrassGear teeth={24} modulePx={10} style={{ transform: 'rotate(7.5deg)' }} />
          </div>
        </div>
      </div>

      {/* Horizontal track on desktop, vertical stack on mobile */}
      <div ref={trackRef} className={styles.track} onFocus={handleTrackFocus}>
        {/* Panel 1: Opening title */}
        <div className={styles.panel}>
          <span className={`font-mono ${styles.kicker}`}>{COPY.workshop.kicker}</span>
          <SplitTextReveal
            as="h2"
            id="workshop-heading"
            className={`headline-chapter ${styles.heading}`}
            snowcap
            animateFontAxes
          >
            {COPY.workshop.heading}
          </SplitTextReveal>
          <p className={styles.introCopy}>
            Long benches of cedar, brass calipers, and sixty-four pairs of spectacles catching
            lantern light.
          </p>
        </div>

        {/* Panel 2: Antique ledger-style tallies */}
        <div className={styles.panel}>
          <div className={styles.ledger}>
            <div className={styles.ledgerHeader}>
              <span className="font-mono">NIGHT SHIFT LEDGER · NO. 12</span>
              <span className="font-mono">VERIFIED BY HEAD ELF</span>
            </div>
            <dl className={styles.ledgerRows}>
              <div className={styles.ledgerRow}>
                <dt className="font-mono">{COPY.workshop.ledger[0].label}</dt>
                <dd className={styles.ledgerValue}>
                  {toysFinished.toLocaleString('en-US')}
                </dd>
              </div>
              <div className={styles.ledgerRow}>
                <dt className="font-mono">{COPY.workshop.ledger[1].label}</dt>
                <dd className={styles.ledgerValueText}>{COPY.workshop.ledger[1].value}</dd>
              </div>
              <div className={styles.ledgerRow}>
                <dt className="font-mono">{COPY.workshop.ledger[2].label}</dt>
                <dd className={styles.ledgerValueText}>{COPY.workshop.ledger[2].value}</dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Panel 3: Conveyor toy inspection controls (keyboard-accessible mirror of 3D belt) */}
        <div className={styles.panel}>
          <div className={styles.benchBlock}>
            <span className="font-mono" style={{ color: 'var(--frost)' }}>
              INSPECTION BENCH · HOVER OR SELECT A TOY BELOW
            </span>
            <div className={styles.toyRoster} role="group" aria-label="Workshop toys on conveyor">
              {COPY.workshop.toys.map((toy) => (
                <button
                  key={toy.id}
                  type="button"
                  className={`${styles.toyTag} ${hoveredToyId === toy.id ? styles.toyTagActive : ''}`}
                  onMouseEnter={() => handleToyHover(toy.name, toy.id)}
                  onMouseLeave={() => handleToyHover(null, null)}
                  onFocus={() => handleToyHover(toy.name, toy.id)}
                  onBlur={() => handleToyHover(null, null)}
                  data-cursor="INSPECT"
                >
                  <span className="font-mono">{toy.name}</span>
                </button>
              ))}
            </div>
            <p className={`font-mono ${styles.toyReadout}`} aria-live="polite">
              {hoveredToyName ? `INSPECTING · ${hoveredToyName}` : 'CONVEYOR RUNNING AT STEADY PACE'}
            </p>
          </div>
        </div>

        {/* Panel 4: Gift box tying its own ribbon -> handoff to Chapter V */}
        <div className={styles.panel}>
          <div className={styles.parcelWrap}>
            <svg
              ref={ribbonBowRef}
              className={styles.ribbonSvg}
              viewBox="0 0 220 220"
              width="200"
              height="200"
              aria-hidden="true"
            >
              <rect
                x="46"
                y="78"
                width="128"
                height="108"
                rx="4"
                fill="#12261D"
                stroke="#E8B04B"
                strokeOpacity="0.45"
                strokeWidth="1.5"
              />
              <rect
                x="40"
                y="62"
                width="140"
                height="22"
                rx="3"
                fill="#183126"
                stroke="#E8B04B"
                strokeOpacity="0.6"
                strokeWidth="1.5"
              />
              {/* Self-tying ribbon stroke paths */}
              <path
                d="M110 186 L110 62"
                fill="none"
                stroke="#B3261E"
                strokeWidth="10"
                strokeLinecap="round"
              />
              <path
                d="M46 130 L174 130"
                fill="none"
                stroke="#B3261E"
                strokeWidth="10"
                strokeLinecap="round"
              />
              <path
                d="M110 62 C92 34, 62 36, 72 56 C80 68, 102 64, 110 62 C118 64, 140 68, 148 56 C158 36, 128 34, 110 62"
                fill="none"
                stroke="#E8B04B"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <p className={styles.closingLine}>{COPY.workshop.closingLine}</p>
          </div>
        </div>
      </div>

      {/* Conveyor belt 3D View */}
      <div className={styles.conveyorBand} data-cursor="3d">
        <div className={styles.beltSurface} aria-hidden="true" />
        <ErrorBoundary fallback={<ToysFallback hoveredId={hoveredToyId} />}>
          {canRender3D && inView ? (
            <View className={styles.conveyorView} frames={reducedMotion ? 1 : Infinity}>
              <Toys vertical={isMobile} hoveredId={hoveredToyId} onHover={handleToyHover} />
            </View>
          ) : (
            <ToysFallback hoveredId={hoveredToyId} />
          )}
        </ErrorBoundary>
      </div>
    </section>
  );
}
