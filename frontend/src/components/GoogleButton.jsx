import React from 'react'

/**
 * Shared "Sign in with Google" button.
 * Renders the standard Google "G" glyph inline (no external image) so it works
 * offline and stays consistent across auth screens.
 */
export default function GoogleButton({ onClick, children = 'Sign in with Google' }) {
  return (
    <button
      type="button"
      className="btn btn-light w-100 d-flex align-items-center justify-content-center gap-2 fw-medium"
      style={{
        minHeight: '44px',
        borderColor: 'var(--sh-border)',
        color: 'var(--sh-text)',
        background: '#FFFFFF',
      }}
      onClick={onClick}
    >
      <GoogleG width={18} height={18} aria-hidden="true" />
      {children}
    </button>
  )
}

function GoogleG({ width, height }) {
  return (
    <svg width={width} height={height} viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.9 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.6 6.1 29.6 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.3-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.6 6.1 29.6 4 24 4 14.6 4 6.5 11.4 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.5 0 10.4-2.1 14.1-5.5l-6.5-5.5C29.6 35.1 26.7 36 24 36c-5.3 0-9.7-3.1-11.3-8l-6.5 5C7.5 38.6 15.1 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.1-4.1 5.5l6.5 5.5C41.3 35.6 44 30.3 44 24c0-1.3-.1-2.3-.4-3.5z" />
    </svg>
  )
}