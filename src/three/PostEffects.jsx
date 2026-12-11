import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing';
import { getTierConfig, isTouchDevice } from '../lib/device';
import { useReducedMotion } from '../lib/useReducedMotion';
import { useStore } from '../store/useStore';

/**
 * Per-view Bloom + Vignette postprocessing disabled on low quality tier and reduced motion.
 * @param {{
 *   enabled?: boolean,
 *   bloomThreshold?: number,
 *   bloomIntensity?: number,
 *   vignetteDarkness?: number
 * }} props
 * @returns {React.JSX.Element | null}
 */
export function PostEffects({
  enabled = true,
  bloomThreshold = 0.6,
  bloomIntensity = 0.85,
  vignetteDarkness = 0.55,
}) {
  const qualityTier = useStore((s) => s.qualityTier);
  const reducedMotion = useReducedMotion();
  const tier = getTierConfig(qualityTier, isTouchDevice());

  if (!enabled || !tier.bloomEnabled || reducedMotion) {
    return null;
  }

  return (
    <EffectComposer multisampling={0} renderPriority={2}>
      <Bloom
        mipmapBlur
        luminanceThreshold={bloomThreshold}
        luminanceSmoothing={0.2}
        intensity={bloomIntensity}
      />
      <Vignette eskil={false} offset={0.25} darkness={vignetteDarkness} />
    </EffectComposer>
  );
}
