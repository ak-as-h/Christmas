import Lenis from 'lenis';
import { isTouchDevice } from './device';
import { gsap, ScrollTrigger } from './gsap';

let lenisInstance = null;
let tickerCallback = null;

/**
 * Initialises Lenis smooth scrolling on desktop and syncs it to GSAP.
 * @param {boolean} reducedMotion
 * @returns {Lenis | null}
 */
export function initLenis(reducedMotion) {
  destroyLenis();

  if (typeof window === 'undefined' || reducedMotion || isTouchDevice()) {
    return null;
  }

  const lenis = new Lenis({
    lerp: 0.1,
    smoothWheel: true,
    syncTouch: false,
  });

  lenis.on('scroll', ScrollTrigger.update);

  const onTick = (time) => {
    lenis.raf(time * 1000);
  };

  gsap.ticker.add(onTick);
  gsap.ticker.lagSmoothing(0);

  lenisInstance = lenis;
  tickerCallback = onTick;

  return lenis;
}

/**
 * Destroys the active Lenis instance and removes its GSAP ticker callback.
 * @returns {void}
 */
export function destroyLenis() {
  if (tickerCallback) {
    gsap.ticker.remove(tickerCallback);
    tickerCallback = null;
  }
  if (lenisInstance) {
    lenisInstance.destroy();
    lenisInstance = null;
  }
}

/**
 * Returns the active Lenis instance if smooth scroll is enabled.
 * @returns {Lenis | null}
 */
export function getLenis() {
  return lenisInstance;
}

/**
 * Locks or unlocks Lenis scrolling (used during preloader).
 * @param {boolean} locked
 * @returns {void}
 */
export function setLenisLocked(locked) {
  if (!lenisInstance) return;
  if (locked) {
    lenisInstance.stop();
  } else {
    lenisInstance.start();
  }
}

/**
 * Returns current Lenis scroll velocity for snow-streak parallax.
 * @returns {number}
 */
export function getLenisVelocity() {
  return lenisInstance ? lenisInstance.velocity : 0;
}

/**
 * Smoothly scrolls to a DOM target, CSS selector, or pixel offset.
 * @param {HTMLElement | string | number} target
 * @param {boolean} [immediate=false]
 * @returns {void}
 */
export function scrollToSection(target, immediate = false) {
  if (lenisInstance && !immediate) {
    lenisInstance.scrollTo(target, { duration: 1.2 });
    return;
  }

  if (typeof target === 'number') {
    window.scrollTo({ top: target, behavior: immediate ? 'auto' : 'smooth' });
    return;
  }

  const el = typeof target === 'string' ? document.querySelector(target) : target;
  if (el) {
    el.scrollIntoView({ behavior: immediate ? 'auto' : 'smooth', block: 'start' });
  }
}
