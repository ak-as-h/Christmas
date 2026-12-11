import { useMemo } from 'react';

/**
 * Generates an accurate SVG gear outline with `teeth` evenly spaced around `pitchRadius`.
 * Adjacent gears with matching module `m` placed at `(r1 + r2)` mesh properly when
 * angular speeds satisfy `w2 = -w1 * (t1 / t2)`.
 * @param {{
 *   teeth: number,
 *   modulePx?: number,
 *   className?: string,
 *   style?: React.CSSProperties
 * }} props
 * @returns {React.JSX.Element}
 */
export function BrassGear({ teeth, modulePx = 9, className = '', style }) {
  const { pathData, size, pitchR } = useMemo(() => {
    const rPitch = (teeth * modulePx) / 2;
    const rOuter = rPitch + modulePx * 0.48;
    const rRoot = rPitch - modulePx * 0.52;
    const cx = rOuter + 6;
    const cy = rOuter + 6;
    const step = (Math.PI * 2) / teeth;

    let d = '';
    for (let i = 0; i < teeth; i++) {
      const a0 = i * step;
      const a1 = a0 + step * 0.18;
      const a2 = a0 + step * 0.34;
      const a3 = a0 + step * 0.56;
      const a4 = a0 + step * 0.72;

      const pt = (r, ang) => `${(cx + r * Math.cos(ang)).toFixed(2)},${(cy + r * Math.sin(ang)).toFixed(2)}`;

      d += i === 0 ? `M ${pt(rRoot, a0)} ` : `L ${pt(rRoot, a0)} `;
      d += `L ${pt(rRoot, a1)} L ${pt(rOuter, a2)} L ${pt(rOuter, a3)} L ${pt(rRoot, a4)} `;
    }
    d += 'Z';

    return { pathData: d, size: cx * 2, pitchR: rPitch };
  }, [teeth, modulePx]);

  const c = size / 2;

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      width={size}
      height={size}
      className={className}
      style={style}
      aria-hidden="true"
    >
      <path
        d={pathData}
        fill="rgba(232, 176, 75, 0.14)"
        stroke="#E8B04B"
        strokeOpacity="0.45"
        strokeWidth="1.5"
      />
      <circle
        cx={c}
        cy={c}
        r={pitchR * 0.62}
        fill="none"
        stroke="#E8B04B"
        strokeOpacity="0.28"
        strokeWidth="1.2"
      />
      <circle cx={c} cy={c} r={pitchR * 0.18} fill="#12261D" stroke="#E8B04B" strokeOpacity="0.6" strokeWidth="1.5" />
      {[0, 1, 2, 3].map((k) => {
        const ang = (k * Math.PI) / 2;
        return (
          <line
            key={k}
            x1={c + Math.cos(ang) * pitchR * 0.18}
            y1={c + Math.sin(ang) * pitchR * 0.18}
            x2={c + Math.cos(ang) * pitchR * 0.62}
            y2={c + Math.sin(ang) * pitchR * 0.62}
            stroke="#E8B04B"
            strokeOpacity="0.32"
            strokeWidth="2.4"
          />
        );
      })}
    </svg>
  );
}
