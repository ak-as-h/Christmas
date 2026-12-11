/**
 * Bespoke static SVG fallback for Chapter I (Snow Globe) when WebGL2 is unavailable.
 * @param {{ title?: string }} props
 * @returns {React.JSX.Element}
 */
export function GlobeFallback({ title = 'Glass snow globe containing a lit winter village' }) {
  return (
    <svg
      viewBox="0 0 640 640"
      role="img"
      aria-label={title}
      style={{ width: '100%', height: '100%', display: 'block' }}
    >
      <defs>
        <radialGradient id="gf-sky" cx="50%" cy="46%" r="52%">
          <stop offset="0%" stopColor="#1B3046" />
          <stop offset="70%" stopColor="#0E1A2B" />
          <stop offset="100%" stopColor="#0B1A14" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="gf-warm" cx="50%" cy="58%" r="36%">
          <stop offset="0%" stopColor="#E8B04B" stopOpacity="0.45" />
          <stop offset="65%" stopColor="#E8B04B" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#E8B04B" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="gf-rim" x1="18%" y1="12%" x2="82%" y2="88%">
          <stop offset="0%" stopColor="#F3EDE2" stopOpacity="0.58" />
          <stop offset="45%" stopColor="#9FB8C8" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#E8B04B" stopOpacity="0.32" />
        </linearGradient>
      </defs>

      <circle cx="320" cy="285" r="245" fill="url(#gf-sky)" />
      <circle cx="320" cy="285" r="206" fill="url(#gf-warm)" />

      {/* Snowy mound inside globe */}
      <path d="M135 372 Q320 265 505 372 Q465 440 320 445 Q175 440 135 372 Z" fill="#EAE3D5" />

      {/* Pines */}
      {[
        { x: 198, y: 350, s: 0.9 },
        { x: 244, y: 334, s: 1.05 },
        { x: 396, y: 336, s: 1 },
        { x: 444, y: 355, s: 0.85 },
      ].map((p, i) => (
        <g key={i} transform={`translate(${p.x}, ${p.y}) scale(${p.s})`}>
          <polygon points="0,-46 -22,0 22,0" fill="#23472C" />
          <polygon points="0,-60 -16,-22 16,-22" fill="#2F5D3A" />
          <polygon points="0,-60 -9,-40 9,-40" fill="#F3EDE2" />
        </g>
      ))}

      {/* Central church */}
      <rect x="292" y="294" width="56" height="52" fill="#1E2D26" />
      <polygon points="286,294 320,264 354,294" fill="#F3EDE2" />
      <rect x="307" y="246" width="26" height="44" fill="#192822" />
      <polygon points="304,246 320,206 336,246" fill="#E8B04B" />
      <circle cx="320" cy="264" r="5" fill="#E8B04B" />
      <rect x="312" y="314" width="16" height="26" fill="#E8B04B" />

      {/* Side cottages */}
      <rect x="234" y="324" width="36" height="28" fill="#2A211C" />
      <polygon points="229,324 252,306 275,324" fill="#F3EDE2" />
      <rect x="247" y="332" width="10" height="10" fill="#E8B04B" />

      <rect x="366" y="326" width="38" height="28" fill="#1F2E28" />
      <polygon points="362,326 385,307 408,326" fill="#F3EDE2" />
      <rect x="380" y="334" width="10" height="10" fill="#E8B04B" />

      {/* Glass sphere outline & specular highlight */}
      <circle cx="320" cy="285" r="210" fill="none" stroke="url(#gf-rim)" strokeWidth="3" />
      <path d="M180 185 A175 175 0 0 1 275 112" fill="none" stroke="#F3EDE2" strokeOpacity="0.4" strokeWidth="4" strokeLinecap="round" />

      {/* Brass collar & turned walnut base */}
      <ellipse cx="320" cy="462" rx="146" ry="14" fill="none" stroke="#E8B04B" strokeWidth="6" />
      <path d="M174 468 L466 468 L492 540 L148 540 Z" fill="#2C1B12" stroke="#E8B04B" strokeOpacity="0.35" />
      <rect x="275" y="494" width="90" height="22" rx="2" fill="#E8B04B" fillOpacity="0.88" />
    </svg>
  );
}
