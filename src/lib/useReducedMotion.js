import { useEffect, useState } from 'react';
import { useStore } from '../store/useStore';

/**
 * Resolves effective reduced-motion preference from OS setting and user footer toggle.
 * @returns {boolean}
 */
export function useReducedMotion() {
  const override = useStore((s) => s.reducedMotionOverride);
  const [systemPrefers, setSystemPrefers] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (event) => {
      setSystemPrefers(event.matches);
    };
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);

  const reduced = override ?? systemPrefers;

  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.documentElement.classList.toggle('reduced-motion', reduced);
  }, [reduced]);

  return reduced;
}
