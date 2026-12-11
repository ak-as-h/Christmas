/**
 * Generic SVG fallback illustration when WebGL2 is unavailable or context is lost.
 * @param {{ title: string, subtitle?: string }} props
 * @returns {React.JSX.Element}
 */
export function SceneFallback({ title, subtitle }) {
  return (
    <svg
      viewBox="0 0 600 600"
      role="img"
      aria-label={title}
      style={{ width: '100%', height: '100%', display: 'block' }}
    >
      <defs>
        <radialGradient id="fallback-glow" cx="50%" cy="42%" r="48%">
          <stop offset="0%" stopColor="#E8B04B" stopOpacity="0.28" />
          <stop offset="65%" stopColor="#0E1A2B" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#0B1A14" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="300" cy="270" r="220" fill="url(#fallback-glow)" />
      <circle
        cx="300"
        cy="270"
        r="165"
        fill="none"
        stroke="#9FB8C8"
        strokeOpacity="0.35"
        strokeWidth="1.5"
      />
      <path d="M210 385 L390 385 L370 430 L230 430 Z" fill="#12261D" stroke="#E8B04B" strokeOpacity="0.5" />
      <polygon points="270,320 300,260 330,320" fill="#2F5D3A" />
      <rect x="292" y="295" width="16" height="25" fill="#12261D" />
      <rect x="297" y="302" width="6" height="8" fill="#E8B04B" />
      {subtitle ? (
        <text
          x="300"
          y="485"
          textAnchor="middle"
          fill="#9FB8C8"
          fontSize="12"
          letterSpacing="3"
          fontFamily="monospace"
        >
          {subtitle.toUpperCase()}
        </text>
      ) : null}
    </svg>
  );
}
