/**
 * Custom hand-crafted micro SVG motif for each of the 24 advent calendar doors.
 * @param {{ motif: string, active: boolean }} props
 * @returns {React.JSX.Element}
 */
export function AdventMotif({ motif, active }) {
  const animClass = active ? 'motif-live' : '';

  switch (motif) {
    case 'mitten':
      return (
        <svg viewBox="0 0 48 48" className={animClass} aria-hidden="true">
          <path
            d="M19 38V22a6 6 0 0 1 12 0v6l4-3a2.5 2.5 0 0 1 3.5 3.5L31 38H19Z"
            fill="#B3261E"
            stroke="#F3EDE2"
            strokeWidth="1.4"
          />
          <rect x="17" y="36" width="16" height="5" rx="2" fill="#F3EDE2" />
        </svg>
      );
    case 'candle':
      return (
        <svg viewBox="0 0 48 48" className={animClass} aria-hidden="true">
          <path d="M24 8c3 5 4 9 0 13-4-4-3-8 0-13Z" fill="#E8B04B" />
          <rect x="19" y="22" width="10" height="17" rx="1.5" fill="#F3EDE2" />
          <rect x="15" y="39" width="18" height="3" rx="1.5" fill="#E8B04B" />
        </svg>
      );
    case 'robin':
      return (
        <svg viewBox="0 0 48 48" className={animClass} aria-hidden="true">
          <ellipse cx="23" cy="28" rx="10" ry="7" fill="#4A3528" />
          <circle cx="27" cy="27" r="5" fill="#B3261E" />
          <circle cx="31" cy="20" r="4.5" fill="#4A3528" />
          <polygon points="35,19 40,20 35,22" fill="#E8B04B" />
          <path d="M13 28 L8 24 L15 26" fill="#4A3528" />
        </svg>
      );
    case 'cocoa':
      return (
        <svg viewBox="0 0 48 48" className={animClass} aria-hidden="true">
          <path d="M18 14c0-3 3-3 3-6M25 14c0-3 3-3 3-6" stroke="#9FB8C8" strokeWidth="1.5" fill="none" strokeLinecap="round" />
          <rect x="14" y="19" width="16" height="18" rx="3" fill="#B3261E" />
          <path d="M30 22h4a3 3 0 0 1 0 7h-4" fill="none" stroke="#F3EDE2" strokeWidth="2" />
          <ellipse cx="22" cy="19" rx="8" ry="2.2" fill="#F3EDE2" />
        </svg>
      );
    case 'star':
      return (
        <svg viewBox="0 0 48 48" className={animClass} aria-hidden="true">
          <polygon
            points="24,8 28,19 40,19 30,26 34,38 24,31 14,38 18,26 8,19 20,19"
            fill="#E8B04B"
          />
        </svg>
      );
    case 'gingerbread':
      return (
        <svg viewBox="0 0 48 48" className={animClass} aria-hidden="true">
          <circle cx="24" cy="14" r="5.5" fill="#9E5B2D" />
          <path d="M13 22h22M18 22v16M30 22v16" stroke="#9E5B2D" strokeWidth="5" strokeLinecap="round" />
          <circle cx="24" cy="24" r="1.4" fill="#F3EDE2" />
          <circle cx="24" cy="29" r="1.4" fill="#B3261E" />
        </svg>
      );
    case 'bell':
      return (
        <svg viewBox="0 0 48 48" className={animClass} aria-hidden="true">
          <path d="M24 10c-6 0-10 5-10 12v8l-3 4h26l-3-4v-8c0-7-4-12-10-12Z" fill="#E8B04B" />
          <circle cx="24" cy="37" r="3" fill="#F3EDE2" />
        </svg>
      );
    case 'sled':
      return (
        <svg viewBox="0 0 48 48" className={animClass} aria-hidden="true">
          <path d="M10 33h26c3 0 4-2 4-4" fill="none" stroke="#E8B04B" strokeWidth="2" strokeLinecap="round" />
          <rect x="13" y="23" width="22" height="4" rx="1.5" fill="#B3261E" />
          <line x1="17" y1="27" x2="17" y2="33" stroke="#F3EDE2" strokeWidth="1.6" />
          <line x1="30" y1="27" x2="30" y2="33" stroke="#F3EDE2" strokeWidth="1.6" />
        </svg>
      );
    case 'pine':
      return (
        <svg viewBox="0 0 48 48" className={animClass} aria-hidden="true">
          <polygon points="24,8 34,22 14,22" fill="#2F5D3A" />
          <polygon points="24,16 37,32 11,32" fill="#2F5D3A" />
          <rect x="21.5" y="32" width="5" height="8" fill="#5A3921" />
        </svg>
      );
    case 'lantern':
      return (
        <svg viewBox="0 0 48 48" className={animClass} aria-hidden="true">
          <path d="M19 14a5 5 0 0 1 10 0" fill="none" stroke="#E8B04B" strokeWidth="1.8" />
          <rect x="16" y="15" width="16" height="20" rx="2" fill="none" stroke="#E8B04B" strokeWidth="1.8" />
          <circle cx="24" cy="25" r="4.5" fill="#E8B04B" />
          <rect x="14" y="35" width="20" height="3" fill="#E8B04B" />
        </svg>
      );
    case 'owl':
      return (
        <svg viewBox="0 0 48 48" className={animClass} aria-hidden="true">
          <ellipse cx="24" cy="26" rx="10" ry="12" fill="#9FB8C8" fillOpacity="0.82" />
          <circle cx="20" cy="21" r="3.2" fill="#0B1A14" />
          <circle cx="28" cy="21" r="3.2" fill="#0B1A14" />
          <circle cx="20" cy="21" r="1.3" fill="#E8B04B" />
          <circle cx="28" cy="21" r="1.3" fill="#E8B04B" />
          <polygon points="22,24 26,24 24,27" fill="#E8B04B" />
        </svg>
      );
    case 'scarf':
      return (
        <svg viewBox="0 0 48 48" className={animClass} aria-hidden="true">
          <rect x="13" y="14" width="22" height="7" rx="3" fill="#B3261E" />
          <rect x="25" y="19" width="7" height="18" rx="2" fill="#B3261E" />
          <line x1="25" y1="26" x2="32" y2="26" stroke="#F3EDE2" strokeWidth="2" />
          <line x1="25" y1="31" x2="32" y2="31" stroke="#E8B04B" strokeWidth="2" />
        </svg>
      );
    case 'snowflake':
      return (
        <svg viewBox="0 0 48 48" className={animClass} aria-hidden="true">
          <g stroke="#9FB8C8" strokeWidth="1.8" strokeLinecap="round">
            <line x1="24" y1="8" x2="24" y2="40" />
            <line x1="10" y1="16" x2="38" y2="32" />
            <line x1="38" y1="16" x2="10" y2="32" />
          </g>
          <circle cx="24" cy="24" r="3" fill="#F3EDE2" />
        </svg>
      );
    case 'letter':
      return (
        <svg viewBox="0 0 48 48" className={animClass} aria-hidden="true">
          <rect x="10" y="15" width="28" height="18" rx="2" fill="#F3EDE2" />
          <path d="M10 16 L24 26 L38 16" fill="none" stroke="#12261D" strokeWidth="1.5" />
          <circle cx="24" cy="25" r="3.2" fill="#B3261E" />
        </svg>
      );
    case 'acorn':
      return (
        <svg viewBox="0 0 48 48" className={animClass} aria-hidden="true">
          <ellipse cx="24" cy="28" rx="8" ry="10" fill="#E8B04B" />
          <path d="M14 21c0-6 20-6 20 0Z" fill="#5A3921" />
          <line x1="24" y1="11" x2="26" y2="16" stroke="#5A3921" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'train':
      return (
        <svg viewBox="0 0 48 48" className={animClass} aria-hidden="true">
          <rect x="11" y="21" width="22" height="11" rx="2" fill="#B3261E" />
          <rect x="25" y="15" width="8" height="8" fill="#E8B04B" />
          <rect x="14" y="14" width="4" height="7" fill="#F3EDE2" />
          <circle cx="17" cy="34" r="3.5" fill="#E8B04B" />
          <circle cx="29" cy="34" r="3.5" fill="#E8B04B" />
        </svg>
      );
    case 'moon':
      return (
        <svg viewBox="0 0 48 48" className={animClass} aria-hidden="true">
          <path
            d="M29 12a12 12 0 1 0 7 21 10 10 0 0 1-7-21Z"
            fill="#9FB8C8"
          />
          <circle cx="34" cy="17" r="1.5" fill="#E8B04B" />
        </svg>
      );
    case 'sock':
      return (
        <svg viewBox="0 0 48 48" className={animClass} aria-hidden="true">
          <path d="M19 12h10v15l6 4a4 4 0 0 1-4 7l-12-3V12Z" fill="#B3261E" />
          <rect x="18" y="10" width="12" height="5" rx="1.5" fill="#F3EDE2" />
        </svg>
      );
    case 'compass':
      return (
        <svg viewBox="0 0 48 48" className={animClass} aria-hidden="true">
          <circle cx="24" cy="24" r="13" fill="none" stroke="#E8B04B" strokeWidth="1.8" />
          <polygon points="24,13 27,24 24,22 21,24" fill="#B3261E" />
          <polygon points="24,35 27,24 24,26 21,24" fill="#F3EDE2" />
        </svg>
      );
    case 'wreath':
      return (
        <svg viewBox="0 0 48 48" className={animClass} aria-hidden="true">
          <circle cx="24" cy="24" r="11" fill="none" stroke="#2F5D3A" strokeWidth="6" />
          <circle cx="24" cy="13" r="2.2" fill="#B3261E" />
          <circle cx="21" cy="15" r="2" fill="#B3261E" />
          <circle cx="27" cy="15" r="2" fill="#B3261E" />
        </svg>
      );
    case 'key':
      return (
        <svg viewBox="0 0 48 48" className={animClass} aria-hidden="true">
          <circle cx="17" cy="24" r="6" fill="none" stroke="#E8B04B" strokeWidth="2.2" />
          <line x1="23" y1="24" x2="38" y2="24" stroke="#E8B04B" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="33" y1="24" x2="33" y2="30" stroke="#E8B04B" strokeWidth="2" />
          <line x1="37" y1="24" x2="37" y2="29" stroke="#E8B04B" strokeWidth="2" />
        </svg>
      );
    case 'chimney':
      return (
        <svg viewBox="0 0 48 48" className={animClass} aria-hidden="true">
          <rect x="16" y="20" width="16" height="19" fill="#B3261E" />
          <rect x="14" y="17" width="20" height="4" rx="1.5" fill="#F3EDE2" />
          <circle cx="24" cy="11" r="3" fill="#9FB8C8" fillOpacity="0.65" />
        </svg>
      );
    case 'reindeer':
      return (
        <svg viewBox="0 0 48 48" className={animClass} aria-hidden="true">
          <path d="M17 18 L13 10 M15 14 L18 12 M31 18 L35 10 M33 14 L30 12" stroke="#E8B04B" strokeWidth="1.8" strokeLinecap="round" />
          <ellipse cx="24" cy="27" rx="8" ry="10" fill="#6F472B" />
          <circle cx="24" cy="31" r="3.2" fill="#B3261E" />
        </svg>
      );
    case 'crown':
    default:
      return (
        <svg viewBox="0 0 48 48" className={animClass} aria-hidden="true">
          <polygon points="10,33 12,16 19,24 24,13 29,24 36,16 38,33" fill="#E8B04B" />
          <rect x="10" y="33" width="28" height="4" rx="1.5" fill="#F3EDE2" />
        </svg>
      );
  }
}
