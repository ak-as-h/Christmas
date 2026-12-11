import { Component } from 'react';
import styles from './ErrorBoundary.module.css';

/**
 * @typedef {Object} ErrorBoundaryProps
 * @property {React.ReactNode} children
 * @property {React.ReactNode} [fallback]
 * @property {string} [label]
 */

/**
 * Catches rendering errors in 3D Views or lazy chapters and shows an accessible fallback.
 */
export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    // Error captured by fallback state
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback !== undefined) {
        return this.props.fallback;
      }
      return (
        <div className={styles.fallback} role="status">
          <span className="font-mono">{this.props.label ?? 'SCENE RESTING'}</span>
        </div>
      );
    }
    return this.props.children;
  }
}
