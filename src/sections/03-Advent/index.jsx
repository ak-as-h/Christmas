import { useMemo, useRef, useState } from 'react';
import { SplitTextReveal } from '../../components/SplitTextReveal/SplitTextReveal';
import { COPY } from '../../content/copy';
import { audioEngine } from '../../lib/audio';
import {
  getAdventDateStatus,
  isAdventDoorToday,
  isAdventDoorUnlocked,
  nightsUntilAdventDoor,
} from '../../lib/date';
import { gsap } from '../../lib/gsap';
import { useReducedMotion } from '../../lib/useReducedMotion';
import { useStore } from '../../store/useStore';
import { AdventMotif } from './AdventMotif';
import styles from './styles.module.css';

// Asymmetric mosaic spans on desktop (24 doors tiling a flush 6x5 = 30-cell cabinet)
const MOSAIC_SPANS = [
  'spanWide',
  'spanNorm',
  'spanTall',
  'spanNorm',
  'spanNorm',
  'spanNorm',
  'spanTall',
  'spanNorm',
  'spanNorm',
  'spanNorm',
  'spanNorm',
  'spanWide',
  'spanNorm',
  'spanNorm',
  'spanNorm',
  'spanNorm',
  'spanNorm',
  'spanNorm',
  'spanTall',
  'spanNorm',
  'spanNorm',
  'spanWide',
  'spanNorm',
  'spanNorm',
];

/**
 * Chapter III — Interactive 24-door Advent Calendar using real local date locks,
 * 3D CSS door swings, unique micro SVG surprises, and localStorage persistence.
 * @returns {React.JSX.Element}
 */
export default function AdventSection() {
  const openedDoors = useStore((s) => s.openedDoors);
  const openDoor = useStore((s) => s.openDoor);
  const reducedMotion = useReducedMotion();

  const [selectedDay, setSelectedDay] = useState(null);
  const [lockedMessage, setLockedMessage] = useState('');
  const doorRefs = useRef({});

  const dateStatus = useMemo(() => getAdventDateStatus(), []);

  /**
   * @param {number} day
   */
  const handleDoorClick = (day) => {
    const unlocked = isAdventDoorUnlocked(day);
    const el = doorRefs.current[day];

    if (!unlocked) {
      const nights = nightsUntilAdventDoor(day);
      setLockedMessage(COPY.advent.lockedTemplate(nights));
      if (el && !reducedMotion) {
        gsap.fromTo(
          el,
          { x: -6 },
          {
            x: 0,
            duration: 0.45,
            ease: 'elastic.out(1.4, 0.3)',
          }
        );
      }
      return;
    }

    setLockedMessage('');
    openDoor(day);
    setSelectedDay(day);
    audioEngine.playGlassChime(740 + day * 18, 0.16);
  };

  const activeSurprise =
    selectedDay !== null
      ? COPY.advent.surprises.find((s) => s.day === selectedDay) ?? null
      : null;

  return (
    <section
      id="chapter-advent"
      className={styles.section}
      aria-labelledby="advent-heading"
    >
      <div className={styles.container}>
        <div className={styles.leftCol}>
          <span className={`font-mono ${styles.kicker}`}>CHAPTER III</span>
          <SplitTextReveal
            as="h2"
            id="advent-heading"
            className={`headline-chapter ${styles.heading}`}
            snowcap
            animateFontAxes
          >
            {COPY.advent.headingLines.map((line) => (
              <span key={line} className={styles.line}>
                {line}
              </span>
            ))}
          </SplitTextReveal>

          {dateStatus.previewMode ? (
            <p className={`font-mono ${styles.previewTag}`}>{COPY.advent.previewLabel}</p>
          ) : (
            <p className={`font-mono ${styles.previewTag}`}>
              DECEMBER {String(dateStatus.todayDay).padStart(2, '0')} · {openedDoors.length}/24 OPENED
            </p>
          )}

          <div className={styles.noteBox} aria-live="polite">
            {lockedMessage ? (
              <p className={`font-mono ${styles.lockedText}`}>{lockedMessage}</p>
            ) : activeSurprise ? (
              <div className={styles.noteContent}>
                <span className={`font-mono ${styles.noteDay}`}>
                  DAY {String(activeSurprise.day).padStart(2, '0')}
                </span>
                <p className={styles.noteCopy}>{activeSurprise.note}</p>
              </div>
            ) : (
              <p className={styles.noteHint}>
                Open any unlocked wooden door to reveal tonight&apos;s keepsake.
              </p>
            )}
          </div>
        </div>

        <div className={styles.cabinet} role="region" aria-label="Advent calendar doors">
          {COPY.advent.surprises.map((item, idx) => {
            const unlocked = isAdventDoorUnlocked(item.day);
            const isToday = isAdventDoorToday(item.day);
            const isOpened = openedDoors.includes(item.day);
            const nights = nightsUntilAdventDoor(item.day);
            const spanClass = styles[MOSAIC_SPANS[idx] ?? 'spanNorm'] ?? '';

            const ariaLabel = isOpened
              ? `Day ${item.day}, opened`
              : unlocked
                ? `Day ${item.day}, unlocked`
                : `Day ${item.day}, locked, ${nights} ${nights === 1 ? 'night' : 'nights'} to go`;

            return (
              <div
                key={item.day}
                ref={(el) => {
                  doorRefs.current[item.day] = el;
                }}
                className={`${styles.cell} ${spanClass}`}
              >
                <button
                  type="button"
                  onClick={() => handleDoorClick(item.day)}
                  aria-label={ariaLabel}
                  aria-expanded={isOpened}
                  data-cursor={unlocked ? COPY.advent.cursorLabel : 'LOCKED'}
                  className={`${styles.doorButton} ${isOpened ? styles.opened : ''} ${
                    isToday && !isOpened ? styles.todayPulse : ''
                  } ${!unlocked ? styles.locked : ''}`}
                >
                  {/* Inside recess revealed when door swings open */}
                  <span className={styles.recess} aria-hidden="true">
                    <span className={styles.motifWrap}>
                      <AdventMotif motif={item.motif} active={isOpened} />
                    </span>
                    <span className={styles.recessNote}>{item.note}</span>
                  </span>

                  {/* Hinged 3D wooden/paper door leaf */}
                  <span className={styles.leaf} aria-hidden="true">
                    <span className={styles.numeral}>{item.day}</span>
                    <span className={styles.knob} />
                  </span>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
