import { AdaptiveDpr, PerformanceMonitor, View } from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import { ErrorBoundary } from '../components/ErrorBoundary/ErrorBoundary';
import { getTierConfig, isTouchDevice } from '../lib/device';
import { useStore } from '../store/useStore';
import styles from './Scene.module.css';

function FirstFrameSignal() {
  const notified = useRef(false);
  const setFirstFrameReady = useStore((s) => s.setFirstFrameReady);

  useFrame(() => {
    if (!notified.current) {
      notified.current = true;
      setFirstFrameReady();
    }
  });

  return null;
}

/**
 * Single persistent fixed WebGL Canvas hosting all drei View portals across the page.
 * @param {{ eventSource: React.RefObject<HTMLElement | null> }} props
 * @returns {React.JSX.Element | null}
 */
export function Scene({ eventSource }) {
  const webglAvailable = useStore((s) => s.webglAvailable);
  const contextLost = useStore((s) => s.contextLost);
  const setContextLost = useStore((s) => s.setContextLost);
  const setFirstFrameReady = useStore((s) => s.setFirstFrameReady);
  const qualityTier = useStore((s) => s.qualityTier);
  const stepDownQuality = useStore((s) => s.stepDownQuality);

  const mobile = isTouchDevice();
  const tierConfig = getTierConfig(qualityTier, mobile);

  useEffect(() => {
    if (!webglAvailable) {
      setFirstFrameReady();
    }
  }, [webglAvailable, setFirstFrameReady]);

  if (!webglAvailable || contextLost) {
    return null;
  }

  return (
    <ErrorBoundary fallback={null}>
      <div className={styles.canvasLayer} aria-hidden="true">
        <Canvas
          className={styles.canvas}
          dpr={tierConfig.dpr}
          eventSource={eventSource}
          eventPrefix="client"
          gl={{
            antialias: tierConfig.antialias,
            alpha: true,
            powerPreference: 'high-performance',
          }}
          onCreated={({ gl }) => {
            const dom = gl.domElement;
            /** @param {Event} e */
            const handleLost = (e) => {
              e.preventDefault();
              setContextLost(true);
            };
            const handleRestored = () => {
              setContextLost(false);
            };
            dom.addEventListener('webglcontextlost', handleLost, false);
            dom.addEventListener('webglcontextrestored', handleRestored, false);
          }}
        >
          <PerformanceMonitor onDecline={stepDownQuality} />
          <AdaptiveDpr pixelated />
          <FirstFrameSignal />
          <View.Port />
        </Canvas>
      </div>
    </ErrorBoundary>
  );
}
