const ORNAMENT_COLORS = ['#B3261E', '#E8B04B', '#9FB8C8', '#F3EDE2'];

/**
 * Bespoke static SVG fallback for Chapter VII (Christmas Tree) supporting lit state and ornaments.
 * @param {{
 *   treeLit: boolean,
 *   ornaments: import('../lib/storage').StoredOrnament[]
 * }} props
 * @returns {React.JSX.Element}
 */
export function TreeFallback({ treeLit, ornaments }) {
  const bulbs = [
    [220, 420], [260, 428], [300, 434], [340, 428], [380, 418],
    [235, 360], [278, 370], [322, 368], [365, 355],
    [248, 305], [295, 314], [348, 304],
    [264, 250], [310, 258], [340, 246],
    [280, 198], [322, 196],
    [296, 150], [312, 148],
  ];

  return (
    <svg
      viewBox="0 0 600 580"
      role="img"
      aria-label={treeLit ? 'Lit Christmas tree' : 'Unlit Christmas tree'}
      style={{ width: '100%', height: '100%', display: 'block' }}
    >
      <defs>
        <radialGradient id="tf-star-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#E8B04B" stopOpacity={treeLit ? 0.68 : 0} />
          <stop offset="100%" stopColor="#E8B04B" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Snow ground */}
      <ellipse cx="300" cy="495" rx="190" ry="28" fill="#DFD8C8" />
      <rect x="282" y="445" width="36" height="52" fill="#3B2518" />

      {/* Layered pine boughs */}
      <polygon points="300,260 140,455 460,455" fill="#1E432A" />
      <polygon points="300,210 165,385 435,385" fill="#285234" />
      <polygon points="300,165 195,315 405,315" fill="#1E432A" />
      <polygon points="300,120 225,248 375,248" fill="#285234" />
      <polygon points="300,82 254,185 346,185" fill="#1E432A" />

      {/* Spiral garland */}
      <path
        d="M170 432 Q300 456 430 412 M194 362 Q300 390 404 345 M220 292 Q300 318 380 280 M246 226 Q300 245 354 214"
        fill="none"
        stroke="#E8B04B"
        strokeWidth="3.5"
        strokeLinecap="round"
      />

      {/* Bulbs */}
      {bulbs.map(([bx, by], i) => (
        <circle
          key={i}
          cx={bx}
          cy={by}
          r={treeLit ? 5.5 : 4}
          fill={treeLit ? ORNAMENT_COLORS[i % 3] : '#192822'}
        />
      ))}

      {/* Crown star */}
      <circle cx="300" cy="68" r="64" fill="url(#tf-star-glow)" />
      <polygon
        points="300,42 308,60 328,62 313,75 317,94 300,84 283,94 287,75 272,62 292,60"
        fill="#E8B04B"
      />

      {/* Ornaments placed by user */}
      {ornaments.map((orn, idx) => {
        const sx = 300 + orn.position[0] * 110;
        const sy = 290 - orn.position[1] * 105;
        return (
          <circle
            key={orn.id}
            cx={sx}
            cy={sy}
            r="7"
            fill={ORNAMENT_COLORS[idx % ORNAMENT_COLORS.length]}
            stroke="#F3EDE2"
            strokeWidth="1.2"
          />
        );
      })}
    </svg>
  );
}
