import { useRef } from 'react';
import { isTouchDevice } from '../../lib/device';
import { gsap, useGSAP } from '../../lib/gsap';
import { useReducedMotion } from '../../lib/useReducedMotion';
import styles from './MagneticButton.module.css';

/**
 * Button that pulls gently toward the cursor within 80px and springs back on leave.
 * @param {React.ButtonHTMLAttributes<HTMLButtonElement> & {
 *   variant?: 'primary' | 'ghost' | 'wax',
 *   cursorLabel?: string
 * }} props
 * @returns {React.JSX.Element}
 */
export function MagneticButton({
  children,
  variant = 'primary',
  cursorLabel,
  className = '',
  disabled,
  type = 'button',
  ...rest
}) {
  const btnRef = useRef(null);
  const reducedMotion = useReducedMotion();

  useGSAP(
    () => {
      const el = btnRef.current;
      if (!el || reducedMotion || isTouchDevice() || disabled) return;

      const xTo = gsap.quickTo(el, 'x', { duration: 0.4, ease: 'power3.out' });
      const yTo = gsap.quickTo(el, 'y', { duration: 0.4, ease: 'power3.out' });

      /** @param {MouseEvent} e */
      const onMove = (e) => {
        const rect = el.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = e.clientX - cx;
        const dy = e.clientY - cy;
        const dist = Math.hypot(dx, dy);
        if (dist < 80) {
          xTo(dx * 0.28);
          yTo(dy * 0.28);
        } else {
          xTo(0);
          yTo(0);
        }
      };

      const onLeave = () => {
        gsap.to(el, {
          x: 0,
          y: 0,
          duration: 0.65,
          ease: 'elastic.out(1, 0.45)',
        });
      };

      window.addEventListener('mousemove', onMove, { passive: true });
      el.addEventListener('mouseleave', onLeave);

      return () => {
        window.removeEventListener('mousemove', onMove);
        el.removeEventListener('mouseleave', onLeave);
      };
    },
    { dependencies: [reducedMotion, disabled] }
  );

  return (
    <button
      ref={btnRef}
      type={type}
      disabled={disabled}
      data-cursor={cursorLabel}
      className={`${styles.btn} ${styles[variant]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
