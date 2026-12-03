import React from 'react'

/**
 * ShopHub logo mark.
 *
 * Reproduces the reference mark from the auth screens: a diamond on top of a
 * stylised "W" (two overlapping chevrons). Renders as inline SVG so it scales
 * crisply at any size and inherits the current text colour.
 */
export default function Logo({ size = 48, color = 'currentColor', ...props }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      {...props}
    >
      {/* Diamond */}
      <path
        d="M24 4 L40 16 L24 28 L8 16 Z"
        stroke={color}
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {/* Left chevron of the "W" */}
      <path
        d="M8 20 L16 30 L24 22"
        stroke={color}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Right chevron of the "W" */}
      <path
        d="M40 20 L32 30 L24 22"
        stroke={color}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}