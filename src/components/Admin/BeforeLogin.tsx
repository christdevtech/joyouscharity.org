import React from 'react'

export const BeforeLogin: React.FC = () => {
  return (
    <div
      style={{
        marginBottom: '20px',
        padding: '14px 16px',
        borderRadius: '10px',
        borderLeft: '4px solid #A20019',
        background: 'var(--theme-elevation-50)',
      }}
    >
      <p style={{ margin: 0, fontWeight: 700, fontSize: '14px' }}>
        Joyous Charity Content Management Portal
      </p>
      <p style={{ margin: '4px 0 0', fontSize: '13px', opacity: 0.8 }}>
        Sign in to publish field updates, manage programs, update donation details, and review
        volunteer &amp; contact submissions.
      </p>
    </div>
  )
}

export default BeforeLogin
