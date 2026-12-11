import { useRef } from 'react';
import { gsap, useGSAP } from '../../lib/gsap';
import { useReducedMotion } from '../../lib/useReducedMotion';
import styles from './Countdown.module.css';
import { useCountdown } from './useCountdown';

/**
 * @param {{ char: string, reducedMotion: boolean }} props
 */
function RollingDigit({ char, reducedMotion }) {
  const colRef = useRef(null);
  const isDigit = /^\d$/.test(char);

  useGSAP(
    () => {
      if (!isDigit || !colRef.current) return;
      const targetY = -Number(char) * 10;
      if (reducedMotion) {
        gsap.set(colRef.current, { yPercent: targetY });
      } else {
        gsap.to(colRef.current, {
          yPercent: targetY,
          duration: 0.48,
          ease: 'expo.out',
        });
      }
    },
    { dependencies: [char, isDigit, reducedMotion] }
  );

  if (!isDigit) {
    return <span className={styles.literal}>{char}</span>;
  }

  return (
    <span className={styles.digitMask} aria-hidden="true">
      <span ref={colRef} className={styles.digitStack}>
        {'0123456789'.split('').map((d) => (
          <span key={d} className={styles.digitCell}>
            {d}
          </span>
        ))}
      </span>
    </span>
  );
}

/**
 * Live local-time Christmas countdown with vertical slot-machine digit reels.
 * @param {{ className?: string }} props
 * @returns {React.JSX.Element}
 */
export function Countdown({ className }) {
  const snapshot = useCountdown();
  const reducedMotion = useReducedMotion();

  return (
    <span
      className={`font-mono ${styles.countdown} ${className ?? ''}`}
      aria-label={`Countdown to Christmas: ${snapshot.formatted}`}
    >
      <span className={styles.visual} aria-hidden="true">
        {snapshot.formatted.split('').map((ch, idx) => (
          <RollingDigit key={idx} char={ch} reducedMotion={reducedMotion} />
        ))}
      </span>
      <span className="sr-only">{snapshot.formatted}</span>
    </span>
  );
}
