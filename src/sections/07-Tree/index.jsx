import { View } from '@react-three/drei';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ErrorBoundary } from '../../components/ErrorBoundary/ErrorBoundary';
import { MagneticButton } from '../../components/MagneticButton/MagneticButton';
import { SplitTextReveal } from '../../components/SplitTextReveal/SplitTextReveal';
import { COPY } from '../../content/copy';
import { TreeFallback } from '../../fallbacks/TreeFallback';
import { audioEngine } from '../../lib/audio';
import { getTierConfig, isTouchDevice } from '../../lib/device';
import { ScrollTrigger } from '../../lib/gsap';
import { useInView } from '../../lib/useInView';
import { useReducedMotion } from '../../lib/useReducedMotion';
import { useStore } from '../../store/useStore';
import { ChristmasTree } from '../../three/ChristmasTree';
import styles from './styles.module.css';

const ORNAMENT_KINDS = ['ball', 'bell', 'cane', 'pinecone', 'star'];

/**
 * Custom SVG icon for ornament tray buttons.
 * @param {{ kind: string }} props
 */
function OrnamentIcon({ kind }) {
  switch (kind) {
    case 'ball':
      return (
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
          <rect x="10" y="3" width="4" height="3" fill="#E8B04B" />
          <circle cx="12" cy="14" r="7" fill="#B3261E" />
        </svg>
      );
    case 'bell':
      return (
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
          <path d="M12 4c-3.5 0-5.5 3-5.5 7v5l-2 2.5h15l-2-2.5v-5c0-4-2-7-5.5-7Z" fill="#E8B04B" />
          <circle cx="12" cy="20" r="1.8" fill="#F3EDE2" />
        </svg>
      );
    case 'cane':
      return (
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
          <path d="M15 8a3.5 3.5 0 0 0-7 0v12" fill="none" stroke="#F3EDE2" strokeWidth="3" strokeLinecap="round" />
          <path d="M15 8a3.5 3.5 0 0 0-7 0v12" fill="none" stroke="#B3261E" strokeWidth="3" strokeDasharray="3 3" strokeLinecap="round" />
        </svg>
      );
    case 'pinecone':
      return (
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
          <ellipse cx="12" cy="13" rx="5.5" ry="7.5" fill="#8B5A3C" />
          <path d="M7 11h10M8 15h8" stroke="#E8B04B" strokeWidth="1.4" />
        </svg>
      );
    case 'star':
    default:
      return (
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
          <polygon
            points="12,3 14.5,9 21,9.5 16,13.8 17.5,20.2 12,16.8 6.5,20.2 8,13.8 3,9.5 9.5,9"
            fill="#E8B04B"
          />
        </svg>
      );
  }
}

/**
 * Chapter VII — The Tree (procedural 3D Christmas tree, bottom-to-top light cascade,
 * star bloom ignition, raycast ornament placement, keyboard random hang, and shake off).
 * @returns {React.JSX.Element}
 */
export default function TreeSection() {
  const sectionRef = useRef(null);
  const [selectedKind, setSelectedKind] = useState('ball');
  const [droppingOrnaments, setDroppingOrnaments] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  const treeLit = useStore((s) => s.treeLit);
  const setTreeLit = useStore((s) => s.setTreeLit);
  const ornaments = useStore((s) => s.ornaments);
  const addOrnament = useStore((s) => s.addOrnament);
  const clearOrnaments = useStore((s) => s.clearOrnaments);
  const webglAvailable = useStore((s) => s.webglAvailable);
  const contextLost = useStore((s) => s.contextLost);
  const qualityTier = useStore((s) => s.qualityTier);
  const bulbCount = getTierConfig(qualityTier, isTouchDevice()).treeBulbs;

  const reducedMotion = useReducedMotion();
  const inView = useInView(sectionRef, '250px 0px');

  useEffect(() => {
    ScrollTrigger.refresh();
  }, []);

  const handleLightTree = () => {
    if (!treeLit) {
      setTreeLit(true);
      audioEngine.playTreeArpeggio();
      setStatusMessage('Tree lights cascading from base to star.');
    }
  };

  const placeOrnament = useCallback(
    (position, normal) => {
      if (ornaments.length >= 40) {
        setStatusMessage(COPY.tree.maxReached);
        return;
      }
      const next = {
        id: `orn_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        kind: selectedKind,
        position,
        normal,
        hueIndex: ornaments.length,
      };
      addOrnament(next);
      audioEngine.playGlassChime(960 + ornaments.length * 14, 0.14);
      setStatusMessage(
        `${COPY.tree.ornamentNames[selectedKind]} hung (${ornaments.length + 1}/40).`
      );
    },
    [ornaments.length, selectedKind, addOrnament]
  );

  const handleHangRandom = () => {
    const t = 0.1 + Math.random() * 0.78;
    const angle = Math.random() * Math.PI * 2;
    const radius = 1.48 * (1 - t * 0.78);
    const y = -1.45 + t * 3.35;
    const nx = Math.cos(angle);
    const nz = Math.sin(angle);
    placeOrnament([nx * radius, y, nz * radius], [nx, 0.25, nz]);
  };

  const handleShakeOff = () => {
    if (ornaments.length === 0) return;
    if (reducedMotion) {
      clearOrnaments();
      setStatusMessage('Ornaments cleared.');
      return;
    }
    setDroppingOrnaments(true);
    audioEngine.playSleighBells();
    window.setTimeout(() => {
      clearOrnaments();
      setDroppingOrnaments(false);
      setStatusMessage('Every ornament dropped cleanly into the snow.');
    }, 750);
  };

  const canRender3D = webglAvailable && !contextLost;

  return (
    <section
      ref={sectionRef}
      id="chapter-tree"
      className={`${styles.section} ${treeLit ? styles.litGlow : ''}`}
      aria-labelledby="tree-heading"
    >
      <div className={styles.layout}>
        <div className={styles.controlsCol}>
          <span className={`font-mono ${styles.kicker}`}>{COPY.tree.kicker}</span>
          <SplitTextReveal
            as="h2"
            id="tree-heading"
            className={`headline-chapter ${styles.heading}`}
            snowcap
            animateFontAxes
          >
            {COPY.tree.heading}
          </SplitTextReveal>

          {!treeLit ? (
            <div className={styles.lightWrap}>
              <MagneticButton
                variant="primary"
                cursorLabel={COPY.tree.cursorLight}
                onClick={handleLightTree}
              >
                {COPY.tree.lightButton}
              </MagneticButton>
            </div>
          ) : (
            <div className={styles.decoratePanel}>
              <p className={`font-mono ${styles.litBadge}`}>ALL {bulbCount} BULBS LIT</p>
              <h3 className={styles.decorateTitle}>{COPY.tree.decoratePrompt}</h3>
              <p className={styles.decorateHint}>{COPY.tree.decorateHint}</p>

              <div className={styles.tray} role="radiogroup" aria-label="Choose an ornament">
                {ORNAMENT_KINDS.map((kind) => {
                  const selected = selectedKind === kind;
                  return (
                    <button
                      key={kind}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setSelectedKind(kind)}
                      className={`${styles.trayBtn} ${selected ? styles.trayBtnActive : ''}`}
                      data-cursor={COPY.tree.cursorHang}
                    >
                      <OrnamentIcon kind={kind} />
                      <span className={`font-mono ${styles.trayLabel}`}>
                        {COPY.tree.ornamentNames[kind]}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className={styles.actionRow}>
                <MagneticButton
                  variant="ghost"
                  cursorLabel={COPY.tree.cursorHang}
                  onClick={handleHangRandom}
                  disabled={ornaments.length >= 40}
                >
                  {COPY.tree.hangRandom}
                </MagneticButton>
                <MagneticButton
                  variant="ghost"
                  cursorLabel="SHAKE"
                  onClick={handleShakeOff}
                  disabled={ornaments.length === 0 || droppingOrnaments}
                >
                  {COPY.tree.shakeOff}
                </MagneticButton>
              </div>
            </div>
          )}

          <p className={`font-mono ${styles.statusLine}`} aria-live="polite">
            {statusMessage || `ORNAMENTS · ${ornaments.length} / 40`}
          </p>
        </div>

        <div
          className={styles.treeCol}
          data-cursor={treeLit ? COPY.tree.cursorHang : '3d'}
        >
          <ErrorBoundary fallback={<TreeFallback treeLit={treeLit} ornaments={ornaments} />}>
            {canRender3D && inView ? (
              <View className={styles.treeView} frames={reducedMotion ? 1 : Infinity}>
                <ChristmasTree
                  treeLit={treeLit}
                  ornaments={ornaments}
                  droppingOrnaments={droppingOrnaments}
                  canDecorate={treeLit}
                  onPlaceOrnament={placeOrnament}
                />
              </View>
            ) : (
              <TreeFallback treeLit={treeLit} ornaments={ornaments} />
            )}
          </ErrorBoundary>
        </div>
      </div>
    </section>
  );
}
