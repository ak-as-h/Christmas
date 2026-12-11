import { COPY } from '../../content/copy';
import { scrollToSection } from '../../lib/lenis';
import { useReducedMotion } from '../../lib/useReducedMotion';
import { useStore } from '../../store/useStore';
import styles from './ChapterRail.module.css';

/**
 * Right-edge Roman numeral chapter navigation rail.
 * @returns {React.JSX.Element}
 */
export function ChapterRail() {
  const activeChapter = useStore((s) => s.activeChapter);
  const setActiveChapter = useStore((s) => s.setActiveChapter);
  const reducedMotion = useReducedMotion();

  /**
   * @param {import('../../store/useStore').ChapterId} id
   * @param {string} anchor
   */
  const handleJump = (id, anchor) => {
    setActiveChapter(id);
    const target = document.getElementById(anchor);
    if (target) {
      scrollToSection(target, reducedMotion);
    }
  };

  return (
    <nav className={styles.rail} aria-label="Story chapters">
      <ol className={styles.list}>
        {COPY.chapters.map((chapter) => {
          const isActive = activeChapter === chapter.id;
          return (
            <li key={chapter.id} className={styles.item}>
              <button
                type="button"
                className={`${styles.button} ${isActive ? styles.active : ''}`}
                onClick={() => handleJump(chapter.id, chapter.anchor)}
                aria-current={isActive ? 'step' : undefined}
                aria-label={`Chapter ${chapter.numeral}: ${chapter.title}`}
                data-cursor={chapter.numeral}
              >
                <span className={`font-mono ${styles.tooltip}`}>{chapter.title}</span>
                <span className={`font-mono ${styles.numeral}`}>{chapter.numeral}</span>
                <span className={styles.pip} aria-hidden="true" />
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
