import React from 'react'
import Link from 'next/link'

const quickActions = [
  {
    title: 'Site Settings',
    description: 'Update phones, WhatsApp, socials, announcement bar & email destinations.',
    href: '/admin/globals/site-settings',
    accent: '#A20019',
  },
  {
    title: 'Donation Details',
    description: 'Edit PayPal, WorldRemit, MTN Mobile Money, Ecobank wire & impact tiers.',
    href: '/admin/globals/donation-settings',
    accent: '#0E7C4B',
  },
  {
    title: 'Header & Menu',
    description: 'Customize top navigation links, dropdown menus, and Donate button.',
    href: '/admin/globals/header',
    accent: '#D99B26',
  },
  {
    title: 'Media Library',
    description: 'Upload and organize photos & field videos into clean folders.',
    href: '/admin/collections/media',
    accent: '#7A0013',
  },
]

export const BeforeDashboard: React.FC = () => {
  return (
    <div style={{ marginBottom: '28px' }}>
      <div
        style={{
          padding: '20px 24px',
          borderRadius: '14px',
          background: 'linear-gradient(135deg, #A20019 0%, #6D0011 100%)',
          color: '#FFFFFF',
          marginBottom: '16px',
        }}
      >
        <div
          style={{
            fontSize: '11px',
            fontWeight: 700,
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
            color: '#FDE68A',
            marginBottom: '6px',
          }}
        >
          Joyous Charity Organization · Let&apos;s Smile Together
        </div>
        <h2 style={{ margin: 0, fontSize: '20px', fontWeight: 800, color: '#FFFFFF' }}>
          Welcome to Your Website Control Center
        </h2>
        <p style={{ margin: '6px 0 0', fontSize: '13.5px', opacity: 0.9, maxWidth: '680px' }}>
          Every section of joyouscharity.org can be edited right here without writing code. Changes
          publish live across Cloudflare&apos;s global network within seconds.
        </p>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '12px',
        }}
      >
        {quickActions.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            style={{
              display: 'block',
              padding: '16px',
              borderRadius: '12px',
              border: '1px solid var(--theme-elevation-150)',
              borderTop: `3px solid ${item.accent}`,
              background: 'var(--theme-elevation-50)',
              textDecoration: 'none',
              color: 'inherit',
            }}
          >
            <div style={{ fontWeight: 700, fontSize: '14px', marginBottom: '4px' }}>
              {item.title} →
            </div>
            <div style={{ fontSize: '12.5px', opacity: 0.78, lineHeight: 1.45 }}>
              {item.description}
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}

export default BeforeDashboard
