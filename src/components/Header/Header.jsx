import { useEffect, useRef } from 'react';
import { COPY } from '../../content/copy';
import { gsap, Observer, useGSAP } from '../../lib/gsap';
import { useReducedMotion } from '../../lib/useReducedMotion';
import { Countdown } from '../Countdown/Countdown';
import { SoundToggle } from '../SoundToggle/SoundToggle';
import styles from './Header.module.css';

/**
 * Fixed editorial header that hides on scroll down and returns on scroll up.
 * @returns {React.JSX.Element}
 */
export function Header() {
  const headerRef = useRef(null);
  const reducedMotion = useReducedMotion();

  useGSAP(
    () => {
      const el = headerRef.current;
      if (!el) return;

      if (reducedMotion) {
        gsap.set(el, { yPercent: 0 });
        return;
      }

      let hidden = false;
      const obs = Observer.create({
        target: window,
        type: 'wheel,touch,scroll',
        tolerance: 12,
        onDown: () => {
          if (window.scrollY > 90 && !hidden) {
            hidden = true;
            gsap.to(el, { yPercent: -110, duration: 0.35, ease: 'power3.out' });
          }
        },
        onUp: () => {
          if (hidden) {
            hidden = false;
            gsap.to(el, { yPercent: 0, duration: 0.4, ease: 'expo.out' });
          }
        },
      });

      return () => {
        obs.kill();
      };
    },
    { dependencies: [reducedMotion] }
  );

  useEffect(() => {
    const onScrollTop = () => {
      if (window.scrollY < 40 && headerRef.current) {
        gsap.to(headerRef.current, { yPercent: 0, duration: 0.3, ease: 'expo.out' });
      }
    };
    window.addEventListener('scroll', onScrollTop, { passive: true });
    return () => window.removeEventListener('scroll', onScrollTop);
  }, []);

  return (
    <header ref={headerRef} className={styles.header}>
      <a href="#chapter-globe" className={`editorial-link ${styles.wordmark}`} data-cursor="TOP">
        {COPY.wordmark}
      </a>
      <div className={styles.right}>
        <Countdown className={styles.countdown} />
        <SoundToggle />
      </div>
    </header>
  );
}
