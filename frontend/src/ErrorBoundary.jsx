import React from 'react'
import './index.css'

/**
 * Global error boundary.
 *
 * Catches any render error in the tree and shows it on screen instead of a
 * blank white page — so you can read the actual failure from the browser.
 * Remove this once the app is stable.
 */
export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { error: null }
  }

  static getDerivedStateFromError(error) {
    return { error }
  }

  render() {
    if (this.state.error) {
      return (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: '#fff',
            color: '#b91c1c',
            fontFamily: 'Inter, system-ui, sans-serif',
            padding: '2rem',
            overflow: 'auto',
            whiteSpace: 'pre-wrap',
          }}
        >
          <h2 style={{ marginTop: 0 }}>Something broke</h2>
          <pre style={{ background: '#fef2f2', padding: '1rem', borderRadius: 8 }}>
            {this.state.error.stack || String(this.state.error)}
          </pre>
          <button
            onClick={() => this.setState({ error: null })}
            style={{ marginTop: '1rem', padding: '0.5rem 1rem' }}
          >
            Reload view
          </button>
        </div>
      )
    }
    return this.props.children
  }
}