import React from 'react'

/** Compact Joyous Charity Merlot/Green heart-sunburst icon for Payload Admin sidebar & favicon */
export const BrandIcon: React.FC = () => {
  return (
    <svg
      width="28"
      height="28"
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Joyous Charity"
    >
      <circle cx="32" cy="32" r="30" fill="#A20019" />
      <circle cx="32" cy="32" r="24" stroke="#FDE68A" strokeWidth="1.5" strokeDasharray="3 4" opacity="0.65" />
      <path
        d="M32 47C32 47 18 37.8 18 27.5C18 22.8 21.6 19 26.2 19C29.1 19 31.1 20.6 32 22.4C32.9 20.6 34.9 19 37.8 19C42.4 19 46 22.8 46 27.5C46 37.8 32 47 32 47Z"
        fill="#16A34A"
        stroke="#FFFFFF"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <circle cx="32" cy="27" r="3" fill="#FFFFFF" />
    </svg>
  )
}

export default BrandIcon
