import React from 'react'

/**
 * Decorative hand-drawn marks that float on the register background.
 * Reproduces the star (top-right) and sparkle (bottom-left) from the
 * reference screen. Pure SVG, no image assets needed.
 *
 * Place this as the first child of the cream card body — it positions
 * itself absolutely and sits behind the form content.
 */
export default function BgMarks({ color = '#FFFFFF', opacity = 0.9 }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className="bg-marks"
      viewBox="0 0 100 100"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <symbol id="sh-star" viewBox="0 0 100 100">
          <g fill="none" stroke={color} opacity={opacity} strokeLinecap="round">
            <line x1="50" y1="10" x2="50" y2="30" />
            <line x1="50" y1="70" x2="50" y2="90" />
            <line x1="10" y1="50" x2="30" y2="50" />
            <line x1="70" y1="50" x2="90" y2="50" />
            <line x1="22" y1="22" x2="35" y2="35" />
            <line x1="65" y1="65" x2="78" y2="78" />
            <line x1="22" y1="78" x2="35" y2="65" />
            <line x1="65" y1="35" x2="78" y2="22" />
          </g>
        </symbol>

        <symbol id="sh-sparkle" viewBox="0 0 100 100">
          <path
            d="M50 12 C62 38 88 38 78 50 C88 62 62 62 50 88 C38 62 12 62 22 50 C12 38 38 38 50 12 Z"
            fill="none"
            stroke={color}
            opacity={opacity}
            strokeLinejoin="round"
          />
        </symbol>
      </defs>

      <use href="#sh-star" x="70%" y="12%" width="70" height="70" />
      <use href="#sh-sparkle" x="8%" y="68%" width="80" height="80" />
    </svg>
  )
}