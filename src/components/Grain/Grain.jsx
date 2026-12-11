import styles from './Grain.module.css';

/**
 * Full-screen subtle animated SVG noise grain overlay.
 * @returns {React.JSX.Element}
 */
export function Grain() {
  return <div className={styles.grain} aria-hidden="true" />;
}
