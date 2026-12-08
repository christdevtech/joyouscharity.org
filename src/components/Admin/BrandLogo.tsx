import React from 'react'
import { BrandIcon } from './BrandIcon'

/** Full Joyous Charity Admin Panel logo */
export const BrandLogo: React.FC = () => {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
      <BrandIcon />
      <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.15 }}>
        <span style={{ fontWeight: 800, fontSize: '18px', letterSpacing: '-0.02em' }}>
          Joyous Charity
        </span>
        <span style={{ fontSize: '11px', opacity: 0.72, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
          Let&apos;s Smile Together · CMS
        </span>
      </div>
    </div>
  )
}

export default BrandLogo
