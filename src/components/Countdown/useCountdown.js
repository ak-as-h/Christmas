import { useEffect, useState } from 'react';
import { getChristmasCountdown } from '../../lib/date';

const listeners = new Set();
let intervalId = null;
let currentSnapshot = getChristmasCountdown();

function ensureInterval() {
  if (intervalId !== null || typeof window === 'undefined') return;
  currentSnapshot = getChristmasCountdown();
  intervalId = window.setInterval(() => {
    currentSnapshot = getChristmasCountdown();
    listeners.forEach((cb) => cb(currentSnapshot));
  }, 1000);
}

function releaseInterval() {
  if (listeners.size === 0 && intervalId !== null) {
    window.clearInterval(intervalId);
    intervalId = null;
  }
}

/**
 * Subscribes to the single shared 1-second local-time Christmas countdown interval.
 * @returns {import('../../lib/date').CountdownSnapshot}
 */
export function useCountdown() {
  const [snapshot, setSnapshot] = useState(() => getChristmasCountdown());

  useEffect(() => {
    listeners.add(setSnapshot);
    ensureInterval();
    return () => {
      listeners.delete(setSnapshot);
      releaseInterval();
    };
  }, []);

  return snapshot;
}
