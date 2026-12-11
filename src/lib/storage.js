const PREFIX = 'northpole_v1_';

/**
 * @typedef {Object} StoredLetter
 * @property {string} id
 * @property {string} name
 * @property {string} body
 * @property {string} reply
 * @property {string} sentAt
 */

/**
 * @typedef {'ball' | 'bell' | 'cane' | 'pinecone' | 'star'} OrnamentKind
 */

/**
 * @typedef {Object} StoredOrnament
 * @property {string} id
 * @property {OrnamentKind} kind
 * @property {[number, number, number]} position
 * @property {[number, number, number]} normal
 * @property {number} hueIndex
 */

const VALID_ORNAMENTS = new Set(['ball', 'bell', 'cane', 'pinecone', 'star']);

/**
 * Safely reads and JSON-parses a namespaced localStorage key.
 * @template T
 * @param {string} key
 * @param {T} fallback
 * @returns {T}
 */
function readJson(key, fallback) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return fallback;
    }
    const raw = window.localStorage.getItem(PREFIX + key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

/**
 * Safely JSON-stringifies and persists a namespaced localStorage key.
 * @template T
 * @param {string} key
 * @param {T} value
 * @returns {void}
 */
function writeJson(key, value) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return;
    }
    window.localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private-browsing exceptions
  }
}

/**
 * Validates that a value is a 3-number tuple.
 * @param {unknown} tuple
 * @returns {tuple is [number, number, number]}
 */
function isVec3(tuple) {
  return (
    Array.isArray(tuple) &&
    tuple.length === 3 &&
    tuple.every((n) => typeof n === 'number' && Number.isFinite(n))
  );
}

export const storage = {
  /**
   * @returns {number[]}
   */
  getOpenedDoors() {
    const data = readJson('advent_doors', []);
    if (!Array.isArray(data)) return [];
    return data.filter((d) => typeof d === 'number' && Number.isInteger(d) && d >= 1 && d <= 24);
  },

  /**
   * @param {number[]} doors
   * @returns {void}
   */
  setOpenedDoors(doors) {
    writeJson('advent_doors', Array.from(new Set(doors)));
  },

  /**
   * @returns {StoredLetter[]}
   */
  getLetters() {
    const data = readJson('letters', []);
    if (!Array.isArray(data)) return [];
    return data.filter(
      (item) =>
        typeof item === 'object' &&
        item !== null &&
        typeof item.id === 'string' &&
        typeof item.name === 'string' &&
        typeof item.body === 'string' &&
        typeof item.reply === 'string' &&
        typeof item.sentAt === 'string'
    );
  },

  /**
   * @param {StoredLetter[]} letters
   * @returns {void}
   */
  setLetters(letters) {
    writeJson('letters', letters);
  },

  /**
   * @returns {StoredOrnament[]}
   */
  getOrnaments() {
    const data = readJson('ornaments', []);
    if (!Array.isArray(data)) return [];
    return data
      .filter(
        (item) =>
          typeof item === 'object' &&
          item !== null &&
          typeof item.id === 'string' &&
          VALID_ORNAMENTS.has(item.kind) &&
          isVec3(item.position) &&
          isVec3(item.normal) &&
          typeof item.hueIndex === 'number'
      )
      .slice(0, 40);
  },

  /**
   * @param {StoredOrnament[]} ornaments
   * @returns {void}
   */
  setOrnaments(ornaments) {
    writeJson('ornaments', ornaments.slice(0, 40));
  },

  /**
   * @returns {boolean | null}
   */
  getReducedMotionOverride() {
    const data = readJson('reduced_motion', null);
    return typeof data === 'boolean' ? data : null;
  },

  /**
   * @param {boolean} value
   * @returns {void}
   */
  setReducedMotionOverride(value) {
    writeJson('reduced_motion', value);
  },

  /**
   * @returns {boolean}
   */
  getTreeLit() {
    const data = readJson('tree_lit', false);
    return typeof data === 'boolean' ? data : false;
  },

  /**
   * @param {boolean} value
   * @returns {void}
   */
  setTreeLit(value) {
    writeJson('tree_lit', value);
  },
};
