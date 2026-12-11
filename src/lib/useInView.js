import { useEffect, useState } from 'react';

/**
 * Tracks whether a DOM element intersects the viewport (for pausing offscreen Views).
 * @param {React.RefObject<HTMLElement | null>} ref
 * @param {string} [rootMargin='200px 0px']
 * @param {number} [threshold=0]
 * @returns {boolean}
 */
export function useInView(ref, rootMargin = '200px 0px', threshold = 0) {
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setInView(entry.isIntersecting);
        }
      },
      { rootMargin, threshold }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, rootMargin, threshold]);

  return inView;
}
