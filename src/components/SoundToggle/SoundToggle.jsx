import { useRef } from 'react';
import { COPY } from '../../content/copy';
import { audioEngine } from '../../lib/audio';
import { gsap, useGSAP } from '../../lib/gsap';
import { useReducedMotion } from '../../lib/useReducedMotion';
import { useStore } from '../../store/useStore';
import styles from './SoundToggle.module.css';

/**
 * Brass bell sound toggle in the header; starts/resumes Web Audio only on user click.
 * @returns {React.JSX.Element}
 */
export function SoundToggle() {
  const soundEnabled = useStore((s) => s.soundEnabled);
  const setSoundEnabled = useStore((s) => s.setSoundEnabled);
  const reducedMotion = useReducedMotion();
  const bellRef = useRef(null);

  useGSAP(
    () => {
      if (!bellRef.current) return;
      gsap.killTweensOf(bellRef.current);
      if (soundEnabled && !reducedMotion) {
        gsap.fromTo(
          bellRef.current,
          { rotation: -12 },
          {
            rotation: 12,
            duration: 1.2,
            ease: 'sine.inOut',
            yoyo: true,
            repeat: -1,
            transformOrigin: '50% 15%',
          }
        );
      } else {
        gsap.to(bellRef.current, {
          rotation: 0,
          duration: 0.25,
          ease: 'power2.out',
        });
      }
    },
    { dependencies: [soundEnabled, reducedMotion] }
  );

  const handleClick = async () => {
    const next = !soundEnabled;
    const active = await audioEngine.toggle(next);
    setSoundEnabled(active);
  };

  return (
    <button
      type="button"
      className={styles.button}
      onClick={() => void handleClick()}
      aria-pressed={soundEnabled}
      aria-label={soundEnabled ? COPY.header.soundOnLabel : COPY.header.soundOffLabel}
      data-cursor={soundEnabled ? 'MUTE' : 'SOUND'}
    >
      <svg
        ref={bellRef}
        className={`${styles.bell} ${soundEnabled ? styles.active : ''}`}
        viewBox="0 0 24 24"
        width="18"
        height="18"
        aria-hidden="true"
      >
        <path
          d="M12 3c.6 0 1 .4 1 1v.6c2.9.6 4.8 3.1 4.8 6.2v3.7l1.5 2c.3.4 0 1-.5 1H5.2c-.5 0-.8-.6-.5-1l1.5-2v-3.7c0-3.1 1.9-5.6 4.8-6.2V4c0-.6.4-1 1-1Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path
          d="M9.8 18.5a2.2 2.2 0 0 0 4.4 0"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        {!soundEnabled ? (
          <line
            x1="4"
            y1="20"
            x2="20"
            y2="4"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinecap="round"
          />
        ) : null}
      </svg>
      <span className={`font-mono ${styles.state}`}>{soundEnabled ? 'ON' : 'OFF'}</span>
    </button>
  );
}
