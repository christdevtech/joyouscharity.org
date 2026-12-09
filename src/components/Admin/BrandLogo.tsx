import React from 'react'
import type { Payload } from 'payload'
import { BrandIcon } from './BrandIcon'

/** Full Joyous Charity Admin Panel & Login whitelabel logo */
export const BrandLogo: React.FC<{ payload?: Payload }> = ({ payload }) => {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
      <BrandIcon payload={payload} size={56} />
      <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.18 }}>
        <span style={{ fontWeight: 800, fontSize: '20px', letterSpacing: '-0.02em' }}>
          Joyous Charity
        </span>
        <span
          style={{
            fontSize: '11px',
            opacity: 0.78,
            letterSpacing: '0.09em',
            textTransform: 'uppercase',
            marginTop: '2px',
          }}
        >
          Let&apos;s Smile Together · CMS
        </span>
      </div>
    </div>
  )
}

export default BrandLogo
