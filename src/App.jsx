import { lazy, Suspense, useEffect, useRef } from 'react';
import styles from './App.module.css';
import { ChapterRail } from './components/ChapterRail/ChapterRail';
import { Cursor } from './components/Cursor/Cursor';
import { ErrorBoundary } from './components/ErrorBoundary/ErrorBoundary';
import { Grain } from './components/Grain/Grain';
import { Header } from './components/Header/Header';
import { Preloader } from './components/Preloader/Preloader';
import { SnowLayer } from './components/SnowLayer/SnowLayer';
import { COPY } from './content/copy';
import { ScrollTrigger } from './lib/gsap';
import { destroyLenis, initLenis } from './lib/lenis';
import { useReducedMotion } from './lib/useReducedMotion';
import { useStore } from './store/useStore';
import { Scene } from './three/Scene';

const SnowGlobeSection = lazy(() => import('./sections/01-SnowGlobe'));
const VillageSection = lazy(() => import('./sections/02-Village'));
const AdventSection = lazy(() => import('./sections/03-Advent'));
const WorkshopSection = lazy(() => import('./sections/04-Workshop'));
const LetterSection = lazy(() => import('./sections/05-Letter'));
const SleighSection = lazy(() => import('./sections/06-Sleigh'));
const TreeSection = lazy(() => import('./sections/07-Tree'));
const FinaleSection = lazy(() => import('./sections/08-Finale'));

/**
 * Root application orchestrating persistent WebGL canvas, global HUD/snow systems,
 * easter-egg key sequences, and all eight lazy-loaded storybook chapters.
 * @returns {React.JSX.Element}
 */
export default function App() {
  const rootRef = useRef(null);
  const reducedMotion = useReducedMotion();
  const setActiveChapter = useStore((s) => s.setActiveChapter);
  const setBlizzardActive = useStore((s) => s.setBlizzardActive);
  const setSleighCursorActive = useStore((s) => s.setSleighCursorActive);

  useEffect(() => {
    initLenis(reducedMotion);
    let cancelled = false;

    void document.fonts.ready.then(() => {
      if (!cancelled) {
        ScrollTrigger.refresh();
      }
    });

    return () => {
      cancelled = true;
      destroyLenis();
    };
  }, [reducedMotion]);

  // Global keyboard easter eggs ("snow" -> 10s blizzard, "ho ho ho" -> 8s sleigh cursor)
  useEffect(() => {
    let buffer = '';
    let blizzardTimer = 0;
    let sleighTimer = 0;

    /** @param {KeyboardEvent} e */
    const onKeyDown = (e) => {
      const target = e.target;
      if (
        target instanceof HTMLElement &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key.length !== 1) return;

      const ch = e.key.toLowerCase();
      if (ch === ' ') return;
      buffer = (buffer + ch).slice(-12);

      if (buffer.endsWith('snow')) {
        window.clearTimeout(blizzardTimer);
        setBlizzardActive(true);
        blizzardTimer = window.setTimeout(() => setBlizzardActive(false), 10000);
      } else if (buffer.endsWith('hohoho')) {
        window.clearTimeout(sleighTimer);
        setSleighCursorActive(true);
        sleighTimer = window.setTimeout(() => setSleighCursorActive(false), 8000);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.clearTimeout(blizzardTimer);
      window.clearTimeout(sleighTimer);
    };
  }, [setBlizzardActive, setSleighCursorActive]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const match = COPY.chapters.find((c) => c.anchor === entry.target.id);
            if (match) setActiveChapter(match.id);
          }
        }
      },
      { rootMargin: '-40% 0px -45% 0px', threshold: 0 }
    );

    const observeAll = () => {
      COPY.chapters.forEach((ch) => {
        const el = document.getElementById(ch.anchor);
        if (el) observer.observe(el);
      });
    };

    observeAll();
    const mut = new MutationObserver(() => observeAll());
    mut.observe(document.body, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      mut.disconnect();
    };
  }, [setActiveChapter]);

  return (
    <div ref={rootRef} className={styles.root}>
      <Preloader />
      <Scene eventSource={rootRef} />
      <SnowLayer />
      <Grain />
      <Header />
      <ChapterRail />
      <Cursor />

      <main className={styles.main}>
        <ErrorBoundary label="CHAPTER I">
          <Suspense fallback={<div style={{ minHeight: '100vh' }} />}>
            <SnowGlobeSection />
          </Suspense>
        </ErrorBoundary>

        <ErrorBoundary label="CHAPTER II">
          <Suspense fallback={<div style={{ minHeight: '100vh' }} />}>
            <VillageSection />
          </Suspense>
        </ErrorBoundary>

        <ErrorBoundary label="CHAPTER III">
          <Suspense fallback={<div style={{ minHeight: '100vh' }} />}>
            <AdventSection />
          </Suspense>
        </ErrorBoundary>

        <ErrorBoundary label="CHAPTER IV">
          <Suspense fallback={<div style={{ minHeight: '100vh' }} />}>
            <WorkshopSection />
          </Suspense>
        </ErrorBoundary>

        <ErrorBoundary label="CHAPTER V">
          <Suspense fallback={<div style={{ minHeight: '100vh' }} />}>
            <LetterSection />
          </Suspense>
        </ErrorBoundary>

        <ErrorBoundary label="CHAPTER VI">
          <Suspense fallback={<div style={{ minHeight: '100vh' }} />}>
            <SleighSection />
          </Suspense>
        </ErrorBoundary>

        <ErrorBoundary label="CHAPTER VII">
          <Suspense fallback={<div style={{ minHeight: '100vh' }} />}>
            <TreeSection />
          </Suspense>
        </ErrorBoundary>

        <ErrorBoundary label="CHAPTER VIII">
          <Suspense fallback={<div style={{ minHeight: '75vh' }} />}>
            <FinaleSection />
          </Suspense>
        </ErrorBoundary>
      </main>
    </div>
  );
}
