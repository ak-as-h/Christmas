import { create } from 'zustand';
import { detectInitialQualityTier, stepDownQualityTier } from '../lib/device';
import { storage } from '../lib/storage';
import { checkWebGL2Support } from '../lib/webgl';

/**
 * @typedef {1 | 2 | 3 | 4 | 5 | 6 | 7 | 8} ChapterId
 */

/**
 * Global Zustand store for sound, active chapter, quality tier, reduced motion, and persisted progress.
 */
export const useStore = create((set) => ({
  soundEnabled: false,
  /** @param {boolean} enabled */
  setSoundEnabled: (enabled) => set({ soundEnabled: enabled }),

  activeChapter: 1,
  /** @param {ChapterId} chapter */
  setActiveChapter: (chapter) => set({ activeChapter: chapter }),

  qualityTier: detectInitialQualityTier(),
  stepDownQuality: () =>
    set((state) => ({
      qualityTier: stepDownQualityTier(state.qualityTier),
    })),

  reducedMotionOverride: storage.getReducedMotionOverride(),
  /** @param {boolean} currentEffective */
  toggleReducedMotion: (currentEffective) => {
    const next = !currentEffective;
    storage.setReducedMotionOverride(next);
    set({ reducedMotionOverride: next });
  },

  webglAvailable: checkWebGL2Support(),
  contextLost: false,
  /** @param {boolean} lost */
  setContextLost: (lost) => set({ contextLost: lost }),

  preloaderDone: false,
  /** @param {boolean} done */
  setPreloaderDone: (done) => set({ preloaderDone: done }),

  firstFrameReady: false,
  setFirstFrameReady: () => set({ firstFrameReady: true }),

  firstChapterReady: false,
  setFirstChapterReady: () => set({ firstChapterReady: true }),

  openedDoors: storage.getOpenedDoors(),
  /** @param {number} day */
  openDoor: (day) =>
    set((state) => {
      if (state.openedDoors.includes(day)) return state;
      const next = [...state.openedDoors, day];
      storage.setOpenedDoors(next);
      return { openedDoors: next };
    }),

  letters: storage.getLetters(),
  /** @param {import('../lib/storage').StoredLetter} letter */
  addLetter: (letter) =>
    set((state) => {
      const next = [letter, ...state.letters];
      storage.setLetters(next);
      return { letters: next };
    }),

  treeLit: storage.getTreeLit(),
  /** @param {boolean} lit */
  setTreeLit: (lit) => {
    storage.setTreeLit(lit);
    set({ treeLit: lit });
  },

  ornaments: storage.getOrnaments(),
  /** @param {import('../lib/storage').StoredOrnament} ornament */
  addOrnament: (ornament) =>
    set((state) => {
      if (state.ornaments.length >= 40) return state;
      const next = [...state.ornaments, ornament];
      storage.setOrnaments(next);
      return { ornaments: next };
    }),
  clearOrnaments: () => {
    storage.setOrnaments([]);
    set({ ornaments: [] });
  },

  blizzardActive: false,
  /** @param {boolean} active */
  setBlizzardActive: (active) => set({ blizzardActive: active }),

  sleighCursorActive: false,
  /** @param {boolean} active */
  setSleighCursorActive: (active) => set({ sleighCursorActive: active }),
}));
