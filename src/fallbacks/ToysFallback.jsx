import { COPY } from '../content/copy';

/**
 * Bespoke static SVG fallback for Chapter IV (Workshop toy conveyor) without WebGL2.
 * @param {{ hoveredId?: string | null }} props
 * @returns {React.JSX.Element}
 */
export function ToysFallback({ hoveredId = null }) {
  return (
    <svg
      viewBox="0 0 1200 180"
      role="img"
      aria-label="Workshop toys along the conveyor belt"
      style={{ width: '100%', height: '100%', display: 'block' }}
    >
      <line x1="0" y1="146" x2="1200" y2="146" stroke="#E8B04B" strokeOpacity="0.5" strokeWidth="3" />
      {COPY.workshop.toys.map((toy, idx) => {
        const cx = 140 + idx * 230;
        const lifted = hoveredId === toy.id ? -16 : 0;
        return (
          <g key={toy.id} transform={`translate(${cx}, ${92 + lifted})`}>
            <ellipse cx="0" cy="48" rx="44" ry="8" fill="#12261D" stroke="#E8B04B" strokeOpacity="0.45" />
            {toy.id === 'train' ? (
              <g>
                <rect x="-34" y="6" width="54" height="24" rx="4" fill="#B3261E" />
                <rect x="6" y="-8" width="24" height="36" fill="#2F5D3A" />
                <rect x="-26" y="-8" width="10" height="14" fill="#E8B04B" />
                <circle cx="-20" cy="34" r="8" fill="#E8B04B" />
                <circle cx="14" cy="34" r="8" fill="#E8B04B" />
              </g>
            ) : null}
            {toy.id === 'horse' ? (
              <g>
                <path d="M-36 32 Q0 46 36 32" fill="none" stroke="#8B5A3C" strokeWidth="5" strokeLinecap="round" />
                <rect x="-22" y="2" width="44" height="18" rx="8" fill="#F3EDE2" />
                <rect x="12" y="-16" width="14" height="24" rx="4" fill="#F3EDE2" />
                <rect x="-6" y="-2" width="14" height="8" fill="#B3261E" />
              </g>
            ) : null}
            {toy.id === 'top' ? (
              <g>
                <polygon points="-24,6 24,6 0,40" fill="#E8B04B" />
                <rect x="-24" y="-4" width="48" height="10" rx="3" fill="#B3261E" />
                <rect x="-3" y="-18" width="6" height="14" fill="#F3EDE2" />
              </g>
            ) : null}
            {toy.id === 'drum' ? (
              <g>
                <rect x="-26" y="-4" width="52" height="38" rx="4" fill="#B3261E" />
                <ellipse cx="0" cy="-4" rx="26" ry="6" fill="#F3EDE2" stroke="#E8B04B" strokeWidth="2" />
                <line x1="-18" y1="0" x2="0" y2="30" stroke="#E8B04B" strokeWidth="2" />
                <line x1="18" y1="0" x2="0" y2="30" stroke="#E8B04B" strokeWidth="2" />
              </g>
            ) : null}
            {toy.id === 'gift' ? (
              <g>
                <rect x="-24" y="-6" width="48" height="44" rx="2" fill="#2F5D3A" />
                <rect x="-5" y="-6" width="10" height="44" fill="#E8B04B" />
                <rect x="-24" y="11" width="48" height="10" fill="#E8B04B" />
                <circle cx="-7" cy="-11" r="6" fill="none" stroke="#B3261E" strokeWidth="3" />
                <circle cx="7" cy="-11" r="6" fill="none" stroke="#B3261E" strokeWidth="3" />
              </g>
            ) : null}
          </g>
        );
      })}
    </svg>
  );
}
