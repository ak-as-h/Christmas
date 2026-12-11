/**
 * @typedef {'high' | 'medium' | 'low'} QualityTier
 */

/**
 * @typedef {Object} TierConfig
 * @property {number} snowLayerFlakes
 * @property {number} globeParticles
 * @property {number} treeBulbs
 * @property {boolean} bloomEnabled
 * @property {[number, number]} dpr
 * @property {boolean} antialias
 * @property {boolean} physicalGlass
 * @property {boolean} auroraShader
 */

/**
 * Returns true on coarse-pointer or touch-capable devices.
 * @returns {boolean}
 */
export function isTouchDevice() {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(pointer: coarse)').matches ||
    'ontouchstart' in window ||
    navigator.maxTouchPoints > 0
  );
}

/**
 * Detects initial rendering quality tier from hardware hints and screen size.
 * @returns {QualityTier}
 */
export function detectInitialQualityTier() {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return 'medium';
  }

  const cores = navigator.hardwareConcurrency ?? 4;
  const memory = navigator.deviceMemory ?? 4;
  const isSmallScreen = window.innerWidth < 768;
  const coarsePointer = window.matchMedia('(pointer: coarse)').matches;

  if ((coarsePointer || isSmallScreen) && isSmallScreen) {
    return cores >= 8 && memory >= 6 && !coarsePointer ? 'medium' : 'low';
  }

  if (cores <= 2 || memory <= 2) {
    return 'low';
  }

  if (cores >= 8 && memory >= 8 && !isSmallScreen) {
    return 'high';
  }

  return 'medium';
}

/**
 * Steps quality tier down one level when frame rate declines.
 * @param {QualityTier} current
 * @returns {QualityTier}
 */
export function stepDownQualityTier(current) {
  if (current === 'high') return 'medium';
  return 'low';
}

/**
 * Returns particle, shader, and post-processing settings for a quality tier.
 * @param {QualityTier} tier
 * @param {boolean} [mobile=false]
 * @returns {TierConfig}
 */
export function getTierConfig(tier, mobile = false) {
  switch (tier) {
    case 'high':
      return {
        snowLayerFlakes: 150,
        globeParticles: 2000,
        treeBulbs: 300,
        bloomEnabled: true,
        dpr: mobile ? [1, 1.5] : [1, 2],
        antialias: !mobile,
        physicalGlass: true,
        auroraShader: true,
      };
    case 'medium':
      return {
        snowLayerFlakes: 100,
        globeParticles: 1200,
        treeBulbs: 200,
        bloomEnabled: true,
        dpr: [1, 1.5],
        antialias: !mobile,
        physicalGlass: true,
        auroraShader: true,
      };
    case 'low':
    default:
      return {
        snowLayerFlakes: 50,
        globeParticles: 600,
        treeBulbs: 120,
        bloomEnabled: false,
        dpr: [1, 1.25],
        antialias: false,
        physicalGlass: false,
        auroraShader: false,
      };
  }
}
