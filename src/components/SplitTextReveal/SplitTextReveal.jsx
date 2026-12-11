import { useRef } from 'react';
import { gsap, SplitText, useGSAP } from '../../lib/gsap';
import { useReducedMotion } from '../../lib/useReducedMotion';

/**
 * GSAP SplitText headline/copy reveal with masked lines and optional Fraunces variable axis hover.
 * @param {{
 *   children: React.ReactNode,
 *   as?: 'h1' | 'h2' | 'h3' | 'p' | 'div',
 *   className?: string,
 *   trigger?: 'ready' | 'scroll',
 *   ready?: boolean,
 *   snowcap?: boolean,
 *   animateFontAxes?: boolean,
 *   id?: string
 * }} props
 * @returns {React.JSX.Element}
 */
export function SplitTextReveal({
  children,
  as: Tag = 'h2',
  className = '',
  trigger = 'scroll',
  ready = true,
  snowcap = false,
  animateFontAxes = false,
  id,
}) {
  const elRef = useRef(null);
  const reducedMotion = useReducedMotion();

  useGSAP(
    () => {
      const el = elRef.current;
      if (!el) return;

      if (reducedMotion) {
        if (!ready) {
          gsap.set(el, { opacity: 0 });
        } else {
          gsap.to(el, { opacity: 1, duration: 0.4, ease: 'power2.out' });
        }
        return;
      }

      if (trigger === 'ready' && !ready) {
        gsap.set(el, { opacity: 0 });
        return;
      }

      gsap.set(el, { opacity: 1 });

      const split = SplitText.create(el, {
        type: 'lines,words,chars',
        mask: 'lines',
        aria: 'auto',
        autoSplit: true,
        onSplit(self) {
          const animVars = {
            yPercent: 110,
            rotationX: -80,
            transformOrigin: '50% 100%',
            stagger: 0.02,
            duration: 0.9,
            ease: 'expo.out',
          };

          if (trigger === 'scroll') {
            animVars.scrollTrigger = {
              trigger: el,
              start: 'top 84%',
              once: true,
            };
          }

          return gsap.from(self.chars, animVars);
        },
      });

      let axisCleanup;
      if (animateFontAxes) {
        const onEnter = () => {
          gsap.to(el, {
            fontWeight: 720,
            fontVariationSettings: "'opsz' 144, 'SOFT' 100, 'WONK' 1",
            duration: 0.55,
            ease: 'expo.out',
          });
        };
        const onLeave = () => {
          gsap.to(el, {
            fontWeight: 350,
            fontVariationSettings: "'opsz' 144, 'SOFT' 25, 'WONK' 1",
            duration: 0.65,
            ease: 'expo.out',
          });
        };
        el.addEventListener('mouseenter', onEnter);
        el.addEventListener('mouseleave', onLeave);
        axisCleanup = () => {
          el.removeEventListener('mouseenter', onEnter);
          el.removeEventListener('mouseleave', onLeave);
        };
      }

      return () => {
        axisCleanup?.();
        split.revert();
      };
    },
    { dependencies: [ready, trigger, reducedMotion, animateFontAxes] }
  );

  return (
    <Tag
      ref={elRef}
      id={id}
      className={className}
      data-snowcap={snowcap ? '' : undefined}
    >
      {children}
    </Tag>
  );
}
