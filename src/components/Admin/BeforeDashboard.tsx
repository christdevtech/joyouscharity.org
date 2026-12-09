import React from 'react'
import Link from 'next/link'

const quickActions = [
  {
    title: 'Active Fundraising & Programs',
    description: 'Launch weekly, monthly, quarterly, or yearly fundraising goals & track live budgets.',
    href: '/admin/collections/programs',
    accent: '#A20019',
  },
  {
    title: 'Donations & CamerPay Ledger',
    description: 'View verified CamerPay donations or record offline bank/MoMo gifts & receipts.',
    href: '/admin/collections/donations',
    accent: '#0E7C4B',
  },
  {
    title: 'Post a News Update',
    description: 'Publish field stories with interactive Zoom Lightbox photo galleries.',
    href: '/admin/collections/posts',
    accent: '#D99B26',
  },
  {
    title: 'Volunteer Applications',
    description: 'Review new volunteer submissions and privately stored CVs & photos.',
    href: '/admin/collections/volunteer-applications',
    accent: '#7A0013',
  },
  {
    title: 'Reports & Newsletters (PDF)',
    description: 'Upload English or French newsletters, progress reports & project proposals.',
    href: '/admin/collections/reports',
    accent: '#0E7C4B',
  },
  {
    title: 'Edit Pages & Homepage',
    description: 'Arrange hero sections, impact metrics, galleries & forms with Live Preview.',
    href: '/admin/collections/pages',
    accent: '#A20019',
  },
  {
    title: 'Donation & CamerPay Settings',
    description: 'Update CamerPay mode, exchange rate, PayPal, WorldRemit, MTN MoMo & Ecobank wire.',
    href: '/admin/globals/donation-settings',
    accent: '#D99B26',
  },
  {
    title: 'Site Settings & Email Alerts',
    description: 'Update contact phones, WhatsApp, socials, campaign banner & form recipients.',
    href: '/admin/globals/site-settings',
    accent: '#18141A',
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
        <p style={{ margin: '6px 0 0', fontSize: '13.5px', opacity: 0.9, maxWidth: '700px' }}>
          Launch active fundraising campaigns with CamerPay, publish field stories with Zoom
          Lightbox galleries, manage team profiles, and update any page without writing code.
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
              padding: '15px 16px',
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
