'use client'

import React, { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { AnimatePresence, motion } from 'motion/react'
import { ChevronDown, Menu, Search, X } from 'lucide-react'
import type { Header as HeaderType, SiteSetting } from '@/payload-types'
import { AppIcon } from '@/components/Icons/AppIcon'
import { BrandMark } from '@/components/Brand/BrandMark'
import { SearchModal } from '@/components/Search/SearchModal'
import { cn } from '@/lib/utils'

interface NavSubLink {
  label: string
  url: string
  description?: string | null
  icon?: string | null
  newTab?: boolean | null
}

interface NavItemNormalized {
  label: string
  url: string
  newTab?: boolean | null
  subLinks: NavSubLink[]
}

const DEFAULT_NAV: NavItemNormalized[] = [
  {
    label: 'About',
    url: '/about',
    subLinks: [
      {
        label: 'Our Story & Mission',
        url: '/about',
        description: 'Founded in 2018 in Buea to uplift orphans, youths & disabled communities.',
        icon: 'compass',
      },
      {
        label: 'Team & Ambassadors',
        url: '/team',
        description: 'Meet our coordinators, volunteers, and international ambassadors.',
        icon: 'users',
      },
      {
        label: 'Reports & Newsletters',
        url: '/reports',
        description: 'Download transparent EN/FR progress reports & project proposals.',
        icon: 'file-text',
      },
    ],
  },
  {
    label: 'Programs',
    url: '/programs',
    subLinks: [
      {
        label: 'Active Fundraising Drives',
        url: '/programs?fundraising=open',
        description: 'Weekly, monthly & yearly campaigns open for direct support now.',
        icon: 'coins',
      },
      {
        label: 'All Humanitarian Programs',
        url: '/programs',
        description: 'Education, Free Pads, Clean Water, Agriculture & Disability Inclusion.',
        icon: 'hand-heart',
      },
      {
        label: 'Photo & Video Gallery',
        url: '/gallery',
        description: 'Explore high-res moments from our outreaches in Cameroon.',
        icon: 'camera',
      },
    ],
  },
  { label: 'News & Impact', url: '/news', subLinks: [] },
  {
    label: 'Get Involved',
    url: '/volunteer',
    subLinks: [
      {
        label: 'Donate Now',
        url: '/donate',
        description: 'Give via CamerPay (MoMo, Orange, Card, PayPal), WorldRemit or Ecobank.',
        icon: 'heart-handshake',
      },
      {
        label: 'Become a Volunteer',
        url: '/volunteer',
        description: 'Join 23+ specialist volunteer areas locally in Cameroon or remotely.',
        icon: 'user-plus',
      },
    ],
  },
  { label: 'Contact', url: '/contact', subLinks: [] },
]

export const SiteHeader: React.FC<{
  header?: HeaderType | null
  siteSettings?: SiteSetting | null
}> = ({ header, siteSettings }) => {
  const pathname = usePathname()
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [openMobileGroup, setOpenMobileGroup] = useState<string | null>(null)
  const [searchOpen, setSearchOpen] = useState(false)
  const [openDropdown, setOpenDropdown] = useState<string | null>(null)
  const [bannerDismissed, setBannerDismissed] = useState(false)
  const closeDropdownTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const navRef = useRef<HTMLElement | null>(null)

  const clearCloseTimer = useCallback(() => {
    if (closeDropdownTimer.current) {
      clearTimeout(closeDropdownTimer.current)
      closeDropdownTimer.current = null
    }
  }, [])

  const handleOpenDropdown = useCallback(
    (label: string) => {
      clearCloseTimer()
      setOpenDropdown(label)
    },
    [clearCloseTimer],
  )

  const handleScheduleClose = useCallback(() => {
    clearCloseTimer()
    closeDropdownTimer.current = setTimeout(() => {
      setOpenDropdown(null)
    }, 280)
  }, [clearCloseTimer])

  useEffect(() => {
    return () => clearCloseTimer()
  }, [clearCloseTimer])

  // Close dropdown on Escape or clicking outside desktop nav
  useEffect(() => {
    if (!openDropdown) return
    const onPointerDown = (e: PointerEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        clearCloseTimer()
        setOpenDropdown(null)
      }
    }
    const onEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        clearCloseTimer()
        setOpenDropdown(null)
      }
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onEscape)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onEscape)
    }
  }, [openDropdown, clearCloseTimer])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Lock body scroll & close mobile slide-out drawer on Escape
  useEffect(() => {
    if (!mobileOpen) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false)
    }
    document.addEventListener('keydown', onEscape)
    return () => {
      document.body.style.overflow = prevOverflow
      document.removeEventListener('keydown', onEscape)
    }
  }, [mobileOpen])

  // Ctrl+K / Cmd+K global search shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearchOpen((prev) => !prev)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const navItems: NavItemNormalized[] =
    header?.navItems && header.navItems.length > 0
      ? header.navItems.map((item) => ({
          label: item.link?.label || 'Link',
          url: item.link?.url || '/',
          newTab: item.link?.newTab,
          subLinks: (item.subLinks || []).map((sub) => ({
            label: sub.link?.label || 'Link',
            url: sub.link?.url || '/',
            description: sub.link?.description,
            icon: sub.icon,
            newTab: sub.link?.newTab,
          })),
        }))
      : DEFAULT_NAV

  const orgName = siteSettings?.shortName || 'Joyous Charity'
  const slogan = siteSettings?.slogan || "Let's Smile Together"
  const whatsapp = (siteSettings?.whatsappNumber || '237674928982').replace(/\D/g, '')
  const announcement = siteSettings?.announcementBar
  const showAnnouncement = Boolean(announcement?.enabled && announcement?.message && !bannerDismissed)
  const donateLabel = header?.donateLabel || 'Donate Now'
  const donateUrl = header?.donateUrl || '/donate'
  const showSearch = header?.showSearch !== false
  const showDonate = header?.showDonateCta !== false

  return (
    <>
      <header className="sticky top-0 z-50 w-full">
        {/* Optional Campaign Announcement Bar */}
        {showAnnouncement && announcement?.message && (
          <div className="bg-gradient-to-r from-[#7A0013] via-[#A20019] to-[#0E7C4B] px-4 py-2 text-white">
            <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 text-xs font-medium sm:text-sm">
              <div className="flex items-center gap-2.5 truncate">
                <span className="inline-flex h-2 w-2 shrink-0 animate-pulse rounded-full bg-[#F0B940]" />
                <span className="truncate">{announcement.message}</span>
                {announcement.ctaUrl && (
                  <Link
                    href={announcement.ctaUrl}
                    className="shrink-0 rounded-full bg-white/15 px-3 py-0.5 text-xs font-bold text-white underline-offset-2 transition hover:bg-white hover:text-[#A20019]"
                  >
                    {announcement.ctaLabel || 'Learn More'} →
                  </Link>
                )}
              </div>
              <button
                type="button"
                onClick={() => setBannerDismissed(true)}
                aria-label="Dismiss announcement"
                className="shrink-0 rounded p-0.5 text-white/80 hover:bg-white/10 hover:text-white"
              >
                <X size={15} />
              </button>
            </div>
          </div>
        )}

        {/* Scroll-Reactive Glassmorphic Main Bar */}
        <div
          className={cn(
            'transition-all duration-300',
            scrolled
              ? 'border-b border-neutral-200/80 bg-white/90 py-2.5 shadow-lg shadow-black/[0.04] backdrop-blur-xl'
              : 'border-b border-neutral-200/50 bg-[#FAF8F5]/95 py-3.5 backdrop-blur-md',
          )}
        >
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            {/* Brand Emblem */}
            <Link href="/" className="group flex items-center gap-3">
              <BrandMark
                media={siteSettings?.logo}
                alt={orgName}
                size={46}
                className="h-11 w-11 shrink-0 shadow-sm ring-2 ring-[#A20019]/15 transition group-hover:scale-105"
              />
              <div className="leading-tight">
                <div className="font-display text-lg font-extrabold tracking-tight text-[#18141A] transition group-hover:text-[#A20019]">
                  {orgName}
                </div>
                <div className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#0E7C4B]">
                  {slogan}
                </div>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <nav ref={navRef} aria-label="Primary" className="hidden items-center gap-1 lg:flex">
              {navItems.map((item) => {
                const isActive =
                  pathname === item.url || (item.url !== '/' && pathname?.startsWith(item.url))
                const hasDropdown = item.subLinks.length > 0

                if (!hasDropdown) {
                  return (
                    <Link
                      key={item.label}
                      href={item.url}
                      target={item.newTab ? '_blank' : undefined}
                      onMouseEnter={() => {
                        clearCloseTimer()
                        setOpenDropdown(null)
                      }}
                      className={cn(
                        'rounded-full px-4 py-2 text-sm font-semibold transition',
                        isActive
                          ? 'bg-[#FDF2F4] text-[#A20019]'
                          : 'text-[#18141A]/85 hover:bg-neutral-100 hover:text-[#A20019]',
                      )}
                    >
                      {item.label}
                    </Link>
                  )
                }

                return (
                  <div
                    key={item.label}
                    className="relative"
                    onMouseEnter={() => handleOpenDropdown(item.label)}
                    onMouseLeave={handleScheduleClose}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        clearCloseTimer()
                        setOpenDropdown((prev) => (prev === item.label ? null : item.label))
                      }}
                      aria-expanded={openDropdown === item.label}
                      className={cn(
                        'inline-flex items-center gap-1 rounded-full px-4 py-2 text-sm font-semibold transition',
                        isActive || openDropdown === item.label
                          ? 'bg-[#FDF2F4] text-[#A20019]'
                          : 'text-[#18141A]/85 hover:bg-neutral-100 hover:text-[#A20019]',
                      )}
                    >
                      <span>{item.label}</span>
                      <ChevronDown
                        size={15}
                        className={cn(
                          'transition-transform duration-200',
                          openDropdown === item.label && 'rotate-180',
                        )}
                      />
                    </button>

                    <AnimatePresence>
                      {openDropdown === item.label && (
                        /* Seamless hover bridge (pt-2.5) prevents dead-zone collapse while moving cursor into menu */
                        <div
                          onMouseEnter={() => handleOpenDropdown(item.label)}
                          onMouseLeave={handleScheduleClose}
                          className="absolute top-full left-0 z-50 pt-2.5"
                        >
                          <motion.div
                            initial={{ opacity: 0, y: 8, scale: 0.98 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 6, scale: 0.98 }}
                            transition={{ duration: 0.18 }}
                            className="w-80 overflow-hidden rounded-2xl border border-neutral-200/90 bg-white p-2 shadow-2xl shadow-black/10"
                          >
                            {item.subLinks.map((sub) => (
                              <Link
                                key={sub.url + sub.label}
                                href={sub.url}
                                target={sub.newTab ? '_blank' : undefined}
                                onClick={() => {
                                  clearCloseTimer()
                                  setOpenDropdown(null)
                                }}
                                className="group flex items-start gap-3 rounded-xl p-3 transition hover:bg-[#FAF8F5]"
                              >
                                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FDF2F4] text-[#A20019] transition group-hover:bg-[#A20019] group-hover:text-white">
                                  <AppIcon name={sub.icon || 'arrow-right'} size={18} />
                                </div>
                                <div className="min-w-0">
                                  <div className="font-display text-sm font-bold text-[#18141A] group-hover:text-[#A20019]">
                                    {sub.label}
                                  </div>
                                  {sub.description && (
                                    <p className="mt-0.5 text-xs leading-snug text-neutral-500">
                                      {sub.description}
                                    </p>
                                  )}
                                </div>
                              </Link>
                            ))}
                          </motion.div>
                        </div>
                      )}
                    </AnimatePresence>
                  </div>
                )
              })}
            </nav>

            {/* Right Actions */}
            <div className="flex items-center gap-2">
              {showSearch && (
                <button
                  type="button"
                  onClick={() => setSearchOpen(true)}
                  aria-label="Search site"
                  className="inline-flex h-10 items-center gap-2 rounded-full border border-neutral-200 bg-white px-3 text-sm font-medium text-neutral-600 transition hover:border-[#A20019]/40 hover:text-[#A20019]"
                >
                  <Search size={16} />
                  <span className="hidden xl:inline">Search</span>
                  <kbd className="hidden rounded bg-neutral-100 px-1.5 py-0.5 text-[10px] font-bold text-neutral-400 xl:inline">
                    Ctrl K
                  </kbd>
                </button>
              )}

              <a
                href={`https://wa.me/${whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Chat on WhatsApp"
                title="WhatsApp Joyous Charity"
                className="hidden h-10 w-10 items-center justify-center rounded-full border border-emerald-200 bg-emerald-50 text-[#0E7C4B] transition hover:bg-[#0E7C4B] hover:text-white sm:inline-flex"
              >
                <AppIcon name="social-whatsapp" size={18} />
              </a>

              {showDonate && (
                <Link
                  href={donateUrl}
                  className="btn-shimmer hidden items-center gap-2 rounded-full bg-gradient-to-r from-[#A20019] to-[#c8102e] px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-[#A20019]/25 transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[#A20019]/35 md:inline-flex"
                >
                  <AppIcon name="hand-heart" size={16} />
                  <span>{donateLabel}</span>
                </Link>
              )}

              {/* Mobile Hamburger */}
              <button
                type="button"
                onClick={() => setMobileOpen((prev) => !prev)}
                aria-label="Toggle navigation menu"
                aria-expanded={mobileOpen}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-neutral-200 bg-white text-[#18141A] transition hover:border-[#A20019]/40 hover:text-[#A20019] lg:hidden"
              >
                {mobileOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Scrollable Slide-Out Drawer with Collapsible Dropdowns */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            {/* Backdrop Scrim */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMobileOpen(false)}
              aria-hidden="true"
              className="fixed inset-0 z-[65] bg-black/55 backdrop-blur-[2px] lg:hidden"
            />

            {/* Slide-Out Panel */}
            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-label="Mobile Navigation"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 320 }}
              className="fixed inset-y-0 right-0 z-[70] flex w-[86vw] max-w-sm flex-col bg-white shadow-2xl lg:hidden"
            >
              {/* Drawer Header */}
              <div className="flex shrink-0 items-center justify-between border-b border-neutral-200 bg-[#FAF8F5] px-5 py-4">
                <Link
                  href="/"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2.5"
                >
                  <BrandMark media={siteSettings?.logo} alt={orgName} size={36} className="h-9 w-9 shrink-0" />
                  <div className="leading-tight">
                    <div className="font-display text-sm font-extrabold text-[#18141A]">{orgName}</div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#0E7C4B]">
                      {slogan}
                    </div>
                  </div>
                </Link>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation menu"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-neutral-200 bg-white text-[#18141A] hover:border-[#A20019] hover:text-[#A20019]"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Independently Scrollable Navigation List */}
              <nav aria-label="Mobile Primary" className="flex-1 overflow-y-auto overscroll-contain px-4 py-4">
                <div className="space-y-1.5">
                  {navItems.map((item) => {
                    const hasDropdown = item.subLinks.length > 0
                    const isExpanded = openMobileGroup === item.label
                    const isActive =
                      pathname === item.url || (item.url !== '/' && pathname?.startsWith(item.url))

                    if (!hasDropdown) {
                      return (
                        <Link
                          key={item.label}
                          href={item.url}
                          target={item.newTab ? '_blank' : undefined}
                          onClick={() => setMobileOpen(false)}
                          className={cn(
                            'flex items-center justify-between rounded-xl px-4 py-3 font-display text-base font-bold transition',
                            isActive
                              ? 'bg-[#FDF2F4] text-[#A20019]'
                              : 'text-[#18141A] hover:bg-[#FAF8F5] hover:text-[#A20019]',
                          )}
                        >
                          <span>{item.label}</span>
                        </Link>
                      )
                    }

                    return (
                      <div
                        key={item.label}
                        className="overflow-hidden rounded-xl border border-neutral-200/80 bg-white"
                      >
                        <div className="flex items-center">
                          <Link
                            href={item.url}
                            target={item.newTab ? '_blank' : undefined}
                            onClick={() => setMobileOpen(false)}
                            className={cn(
                              'flex-1 px-4 py-3 font-display text-base font-bold transition',
                              isActive ? 'text-[#A20019]' : 'text-[#18141A] hover:text-[#A20019]',
                            )}
                          >
                            {item.label}
                          </Link>
                          <button
                            type="button"
                            onClick={() =>
                              setOpenMobileGroup((prev) => (prev === item.label ? null : item.label))
                            }
                            aria-expanded={isExpanded}
                            aria-label={`Toggle ${item.label} submenu`}
                            className="flex h-11 w-11 shrink-0 items-center justify-center border-l border-neutral-100 text-neutral-600 transition hover:bg-[#FAF8F5] hover:text-[#A20019]"
                          >
                            <ChevronDown
                              size={18}
                              className={cn(
                                'transition-transform duration-200',
                                isExpanded && 'rotate-180 text-[#A20019]',
                              )}
                            />
                          </button>
                        </div>

                        <AnimatePresence initial={false}>
                          {isExpanded && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.2 }}
                              className="overflow-hidden border-t border-neutral-100 bg-[#FAF8F5]/70"
                            >
                              <div className="space-y-1 p-2">
                                {item.subLinks.map((sub) => (
                                  <Link
                                    key={sub.url + sub.label}
                                    href={sub.url}
                                    target={sub.newTab ? '_blank' : undefined}
                                    onClick={() => setMobileOpen(false)}
                                    className="flex items-start gap-3 rounded-lg px-3 py-2.5 text-sm transition hover:bg-white"
                                  >
                                    <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#FDF2F4] text-[#A20019]">
                                      <AppIcon name={sub.icon || 'arrow-right'} size={14} />
                                    </span>
                                    <span className="min-w-0">
                                      <span className="block font-display text-sm font-bold text-[#18141A]">
                                        {sub.label}
                                      </span>
                                      {sub.description && (
                                        <span className="mt-0.5 block text-xs leading-snug text-neutral-500">
                                          {sub.description}
                                        </span>
                                      )}
                                    </span>
                                  </Link>
                                ))}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    )
                  })}
                </div>
              </nav>

              {/* Drawer Footer Quick Actions */}
              <div className="shrink-0 space-y-2 border-t border-neutral-200 bg-[#FAF8F5] p-4">
                {showDonate && (
                  <Link
                    href={donateUrl}
                    onClick={() => setMobileOpen(false)}
                    className="btn-shimmer flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#A20019] to-[#c8102e] py-3 text-sm font-bold text-white shadow-md"
                  >
                    <AppIcon name="hand-heart" size={16} />
                    <span>{donateLabel}</span>
                  </Link>
                )}
                <a
                  href={`https://wa.me/${whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 py-2.5 text-xs font-bold text-[#0E7C4B]"
                >
                  <AppIcon name="social-whatsapp" size={16} />
                  <span>Chat With Us on WhatsApp</span>
                </a>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Sticky Mobile Quick Action Dock (Donate + WhatsApp) */}
      <div className="fixed right-3 bottom-3 left-3 z-40 flex items-center gap-2 rounded-2xl border border-white/20 bg-[#18141A]/92 p-2 shadow-2xl backdrop-blur-lg md:hidden">
        <Link
          href={donateUrl}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#A20019] to-[#c8102e] py-2.5 text-sm font-bold text-white shadow"
        >
          <AppIcon name="hand-heart" size={16} />
          <span>{donateLabel}</span>
        </Link>
        <a
          href={`https://wa.me/${whatsapp}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-1.5 rounded-xl bg-[#0E7C4B] px-4 py-2.5 text-sm font-bold text-white"
        >
          <AppIcon name="social-whatsapp" size={17} />
          <span>WhatsApp</span>
        </a>
      </div>

      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  )
}

export default SiteHeader
