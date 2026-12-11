import { useEffect, useRef } from 'react';
import { Countdown } from '../../components/Countdown/Countdown';
import { COPY } from '../../content/copy';
import { gsap, ScrollTrigger, useGSAP } from '../../lib/gsap';
import { useReducedMotion } from '../../lib/useReducedMotion';
import { useStore } from '../../store/useStore';
import styles from './styles.module.css';

/**
 * Chapter VIII — Quiet finale with hand-drawn single-stroke "Merry Christmas" SVG,
 * live countdown, accessibility reduced-motion toggle, and keyboard easter eggs.
 * @returns {React.JSX.Element}
 */
export default function FinaleSection() {
  const sectionRef = useRef(null);
  const strokeRef = useRef(null);

  const reducedMotion = useReducedMotion();
  const toggleReducedMotion = useStore((s) => s.toggleReducedMotion);
  const webglAvailable = useStore((s) => s.webglAvailable);
  const contextLost = useStore((s) => s.contextLost);

  useEffect(() => {
    ScrollTrigger.refresh();
  }, []);

  useGSAP(
    () => {
      const path = strokeRef.current;
      if (!path) return;
      const len = path.getTotalLength();

      if (reducedMotion) {
        gsap.set(path, { strokeDasharray: len, strokeDashoffset: 0 });
        return;
      }

      gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
      gsap.to(path, {
        strokeDashoffset: 0,
        duration: 2.2,
        ease: 'power2.inOut',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 68%',
          end: 'center 52%',
          scrub: 0.7,
        },
      });
    },
    { scope: sectionRef, dependencies: [reducedMotion] }
  );

  const isIllustrationMode = !webglAvailable || contextLost;

  return (
    <footer
      ref={sectionRef}
      id="chapter-finale"
      className={styles.footer}
      aria-labelledby="finale-heading"
    >
      <div className={styles.inner}>
        <h2 id="finale-heading" className="sr-only">
          Merry Christmas
        </h2>

        {/* Hand-written single-stroke calligraphic "Merry Christmas" */}
        <svg
          className={styles.calligraphy}
          viewBox="0 0 920 210"
          role="img"
          aria-label="Merry Christmas"
        >
          <path
            ref={strokeRef}
            d="M36 136 L52 46 L76 106 L104 46 L112 134 C122 138, 138 118, 152 104 C162 94, 150 86, 138 98 C126 110, 132 134, 154 128 C168 124, 178 96, 184 94 C188 106, 186 126, 190 128 C196 108, 206 94, 214 94 C218 106, 216 126, 222 126 C230 126, 238 98, 244 96 C246 112, 250 126, 260 124 C270 122, 276 96, 278 96 C278 134, 268 172, 252 174 C240 176, 252 134, 286 112
               M362 60 C324 54, 304 126, 344 128 C374 130, 392 94, 400 44 C396 86, 392 126, 394 128 C402 98, 422 92, 428 126 C438 126, 448 98, 456 96 C460 112, 462 126, 472 124 C480 122, 488 100, 492 96 C492 110, 492 126, 502 126 C512 126, 524 102, 534 94 C544 88, 550 118, 534 126 C546 126, 566 96, 578 48 C574 88, 572 124, 584 126 C596 126, 608 98, 616 96 C622 112, 624 126, 634 96 C642 112, 646 126, 656 96 C666 112, 676 126, 692 122 C706 118, 718 96, 706 94 C692 92, 686 118, 702 124 C718 130, 738 104, 750 96 C762 90, 768 120, 750 126 C768 126, 796 102, 830 104"
            fill="none"
            stroke="#E8B04B"
            strokeWidth="4.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

        <div className={styles.countdownRow}>
          <Countdown />
        </div>

        <p className={`font-mono ${styles.signature}`}>{COPY.finale.signature}</p>

        <div className={styles.footerControls}>
          <button
            type="button"
            className={styles.motionToggle}
            onClick={() => toggleReducedMotion(reducedMotion)}
            aria-pressed={reducedMotion}
            data-cursor="TOGGLE"
          >
            <span className="font-mono">
              {reducedMotion ? COPY.finale.reduceMotionOn : COPY.finale.reduceMotionOff}
            </span>
          </button>

          <span className={`font-mono ${styles.statusBadge}`}>
            {isIllustrationMode ? COPY.finale.webglStatusFallback : COPY.finale.webglStatusOk}
          </span>
        </div>
      </div>
    </footer>
  );
}
