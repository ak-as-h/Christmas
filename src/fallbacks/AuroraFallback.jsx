/**
 * Bespoke static SVG aurora ribbon fallback for Chapter VI when WebGL2 is unavailable.
 * @returns {React.JSX.Element}
 */
export function AuroraFallback() {
  return (
    <svg
      viewBox="0 0 1600 900"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label="Aurora night sky"
      style={{ width: '100%', height: '100%', display: 'block' }}
    >
      <defs>
        <linearGradient id="af-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0E1A2B" />
          <stop offset="100%" stopColor="#0B1A14" />
        </linearGradient>
        <linearGradient id="af-ribbon1" x1="0" y1="0" x2="1" y2="0.4">
          <stop offset="0%" stopColor="#2F5D3A" stopOpacity="0" />
          <stop offset="35%" stopColor="#2F5D3A" stopOpacity="0.6" />
          <stop offset="68%" stopColor="#2B8A8C" stopOpacity="0.48" />
          <stop offset="100%" stopColor="#B3261E" stopOpacity="0.18" />
        </linearGradient>
        <filter id="af-blur">
          <feGaussianBlur stdDeviation="38" />
        </filter>
      </defs>
      <rect width="1600" height="900" fill="url(#af-sky)" />
      <path
        d="M-120 340 Q380 180 820 290 T1720 210 L1720 420 Q1120 470 760 390 T-120 470 Z"
        fill="url(#af-ribbon1)"
        filter="url(#af-blur)"
      />
    </svg>
  );
}
