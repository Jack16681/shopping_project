import React, { useState } from 'react'

/**
 * Shared auth form field.
 *
 * Renders a rounded input with an optional leading icon and, for password
 * fields, an inline show/hide toggle. The styling lives here so every auth
 * screen stays consistent without duplicating markup.
 */
export default function AuthFormInput({
  id,
  label,
  type = 'text',
  placeholder,
  value,
  onChange,
  error,
  icon: Icon,
  showToggle = false,
  required = false,
  disabled = false,
  ...props
}) {
  const [visible, setVisible] = useState(!showToggle)
  const inputType = showToggle ? (visible ? 'text' : 'password') : type

  return (
    <div className="mb-3">
      {label && (
        <label
          htmlFor={id}
          className="form-label fw-semibold small mb-1"
          style={{ color: 'var(--sh-text)' }}
        >
          {label}
        </label>
      )}

      <div className="input-group auth-input-group">
        {Icon && (
          <span
            className="input-group-text auth-input-icon"
            style={{ color: 'var(--sh-muted)' }}
            aria-hidden="true"
          >
            <Icon width={18} height={18} />
          </span>
        )}

        <input
          id={id}
          className="form-control auth-input"
          type={inputType}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          required={required}
          disabled={disabled}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-err` : undefined}
          {...props}
        />

        {showToggle && (
          <span
            className="input-group-text auth-input-icon auth-input-toggle"
            role="button"
            tabIndex={0}
            aria-label={visible ? 'Hide password' : 'Show password'}
            onClick={() => setVisible((v) => !v)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                setVisible((v) => !v)
              }
            }}
          >
            {visible ? (
              <EyeOffIcon />
            ) : (
              <EyeOnIcon />
            )}
          </span>
        )}
      </div>

      {error && (
        <div id={`${id}-err`} className="text-danger small mt-1">
          {error}
        </div>
      )}
    </div>
  )
}

function EyeOnIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  )
}

function EyeOffIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-7-11-7a18.45 18.45 0 0 1 5.06-6.09" />
      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 7 11 7a18.5 18.5 0 0 1-2.16 3.19" />
      <line x1="1" y1="1" x2="23" y2="23" />
      <path d="M9.53 9.56A3.5 3.5 0 0 0 12 15.5a3.5 3.5 0 0 0 3.5-3.5c0-.5-.1-.98-.29-1.42" />
    </svg>
  )
}