import React from 'react'
import {
  Accessibility,
  Apple,
  ArrowRight,
  Award,
  Baby,
  BookOpen,
  Briefcase,
  Building2,
  Calendar,
  Camera,
  CheckCircle2,
  Clock,
  Coins,
  Compass,
  CreditCard,
  Download,
  Droplets,
  Ear,
  ExternalLink,
  FileText,
  Gift,
  Globe,
  GraduationCap,
  HandHeart,
  Heart,
  HeartHandshake,
  HelpCircle,
  Home,
  Landmark,
  LifeBuoy,
  Mail,
  MapPin,
  Megaphone,
  MessageCircle,
  Phone,
  PiggyBank,
  Pill,
  Ribbon,
  Scale,
  Search,
  Share2,
  ShieldCheck,
  Shirt,
  Smartphone,
  Smile,
  Sparkles,
  Sprout,
  Star,
  Stethoscope,
  Sun,
  Target,
  TrendingUp,
  UserPlus,
  Users,
  Utensils,
  Video,
  Wallet,
  Wheat,
  type LucideIcon,
} from 'lucide-react'
import type { IconName } from '@/lib/icons/registry'

export interface AppIconProps {
  name?: IconName | string | null
  size?: number
  className?: string
  strokeWidth?: number
  'aria-hidden'?: boolean
  'aria-label'?: string
}

const LUCIDE_MAP: Record<string, LucideIcon> = {
  // Charity & Inclusion
  'hand-heart': HandHeart,
  'heart-handshake': HeartHandshake,
  accessibility: Accessibility,
  ear: Ear,
  baby: Baby,
  'graduation-cap': GraduationCap,
  'book-open-heart': BookOpen,
  utensils: Utensils,
  apple: Apple,
  droplets: Droplets,
  sprout: Sprout,
  wheat: Wheat,
  briefcase: Briefcase,
  stethoscope: Stethoscope,
  pill: Pill,
  shirt: Shirt,
  'home-shelter': Home,
  smile: Smile,
  sun: Sun,
  ribbon: Ribbon,
  'life-buoy': LifeBuoy,
  gift: Gift,
  coins: Coins,
  'piggy-bank': PiggyBank,
  scale: Scale,
  sparkles: Sparkles,
  // General Web
  heart: Heart,
  globe: Globe,
  users: Users,
  'user-plus': UserPlus,
  target: Target,
  'trending-up': TrendingUp,
  award: Award,
  'shield-check': ShieldCheck,
  calendar: Calendar,
  clock: Clock,
  'map-pin': MapPin,
  phone: Phone,
  mail: Mail,
  'message-circle': MessageCircle,
  megaphone: Megaphone,
  'file-text': FileText,
  download: Download,
  camera: Camera,
  video: Video,
  'credit-card': CreditCard,
  landmark: Landmark,
  smartphone: Smartphone,
  wallet: Wallet,
  'check-circle': CheckCircle2,
  star: Star,
  compass: Compass,
  'share-2': Share2,
  'external-link': ExternalLink,
  search: Search,
  'help-circle': HelpCircle,
  'building-2': Building2,
  'arrow-right': ArrowRight,
}

const renderCustomSvg = (
  name: string,
  size: number,
  className?: string,
  strokeWidth = 2,
  ariaProps?: { 'aria-hidden'?: boolean; 'aria-label'?: string },
): React.ReactNode | null => {
  const baseStroke = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    className,
    ...ariaProps,
  }

  const baseFill = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'currentColor',
    className,
    ...ariaProps,
  }

  switch (name) {
    // --- Special Charity & Disability Inclusion Icons ---
    case 'wheelchair-inclusion':
      return (
        <svg {...baseStroke}>
          <circle cx="11" cy="4.5" r="2" />
          <path d="M11 8.5v5h5.5l2 5.5" />
          <path d="M11 11h4" />
          <path d="M14.5 17.5a5 5 0 1 1-6.5-4.7" />
        </svg>
      )
    case 'braille-vision':
      return (
        <svg {...baseStroke}>
          <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z" />
          <circle cx="12" cy="12" r="2.5" />
          <circle cx="5" cy="19" r="0.8" fill="currentColor" />
          <circle cx="9" cy="19" r="0.8" fill="currentColor" />
          <circle cx="15" cy="19" r="0.8" fill="currentColor" />
          <circle cx="19" cy="19" r="0.8" fill="currentColor" />
        </svg>
      )
    case 'sanitary-dignity':
      return (
        <svg {...baseStroke}>
          <path d="M12 2.5C12 2.5 6.5 9 6.5 13.5a5.5 5.5 0 0 0 11 0C17.5 9 12 2.5 12 2.5Z" />
          <path d="M12 16.5s-2.5-1.6-2.5-3.4a1.5 1.5 0 0 1 2.5-1.1 1.5 1.5 0 0 1 2.5 1.1c0 1.8-2.5 3.4-2.5 3.4Z" />
        </svg>
      )
    case 'sewing-empowerment':
      return (
        <svg {...baseStroke}>
          <path d="M3 19h18" />
          <path d="M5 19v-7a3 3 0 0 1 3-3h9v10" />
          <path d="M17 12h2.5a1.5 1.5 0 0 1 0 3H17" />
          <path d="M8 12v3.5" />
          <circle cx="13" cy="6" r="1.5" />
          <path d="M13 7.5V9" />
        </svg>
      )

    // --- Social Media Brand Icons (Crisp Single-Color SVGs) ---
    case 'social-facebook':
      return (
        <svg {...baseFill}>
          <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5Z" />
        </svg>
      )
    case 'social-instagram':
      return (
        <svg {...baseStroke}>
          <rect width="18" height="18" x="3" y="3" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
        </svg>
      )
    case 'social-x':
      return (
        <svg {...baseFill}>
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z" />
        </svg>
      )
    case 'social-linkedin':
      return (
        <svg {...baseFill}>
          <path d="M6.94 5a2 2 0 1 1-4-.002 2 2 0 0 1 4 .002ZM7 8.48H3V21h4V8.48Zm6.32 0H9.34V21h3.94v-6.57c0-3.66 4.77-4 4.77 0V21H22v-7.93c0-6.17-7.06-5.94-8.72-2.91l.04-1.68Z" />
        </svg>
      )
    case 'social-youtube':
      return (
        <svg {...baseFill}>
          <path d="M21.582 6.186a2.506 2.506 0 0 0-1.768-1.768C18.254 4 12 4 12 4s-6.254 0-7.814.418c-.86.23-1.538.908-1.768 1.768C2 7.746 2 12 2 12s0 4.254.418 5.814c.23.86.908 1.538 1.768 1.768C5.746 20 12 20 12 20s6.254 0 7.814-.418a2.506 2.506 0 0 0 1.768-1.768C22 16.254 22 12 22 12s0-4.254-.418-5.814ZM10 15.464V8.536L16 12l-6 3.464Z" />
        </svg>
      )
    case 'social-whatsapp':
      return (
        <svg {...baseFill}>
          <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0 0 12.04 2Zm5.8 14.08c-.24.68-1.41 1.3-1.95 1.38-.5.08-1.13.11-1.82-.11-.42-.13-.96-.31-1.65-.61-2.91-1.26-4.81-4.19-4.96-4.38-.14-.2-1.18-1.57-1.18-3 0-1.43.75-2.13 1.02-2.42.26-.29.58-.36.77-.36h.55c.18 0 .42-.07.65.49.24.58.82 2 .89 2.15.07.14.12.31.02.5-.1.19-.15.31-.29.48-.15.17-.31.38-.44.51-.14.14-.3.3-.13.59.17.29.75 1.24 1.62 2.01 1.11.99 2.05 1.3 2.34 1.44.29.15.46.12.63-.07.17-.2.72-.84.91-1.13.19-.29.39-.24.65-.14.27.1 1.69.8 1.98.94.29.15.48.22.55.34.07.12.07.7-.17 1.38Z" />
        </svg>
      )
    case 'social-tiktok':
      return (
        <svg {...baseFill}>
          <path d="M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5c-1.42 0-2.6-1.16-2.6-2.6 0-1.72 1.66-3.01 3.37-2.48V9.66c-3.45-.46-6.47 2.22-6.47 5.64 0 3.33 2.76 5.7 5.69 5.7 3.14 0 5.69-2.55 5.69-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3s-1.88.09-3.24-1.48Z" />
        </svg>
      )
    case 'social-telegram':
      return (
        <svg {...baseFill}>
          <path d="M20.665 3.717 2.935 10.554c-1.21.486-1.203 1.161-.222 1.462l4.552 1.42 10.532-6.645c.498-.303.953-.14.579.192l-8.533 7.701h-.002l.002.001-.314 4.692c.46 0 .663-.211.921-.46l2.211-2.15 4.599 3.397c.848.467 1.457.227 1.668-.785l3.019-14.228c.309-1.239-.473-1.8-1.282-1.434Z" />
        </svg>
      )
    default:
      return null
  }
}

/**
 * Universal single-source-of-truth icon renderer used across both the
 * Next.js frontend and the Payload CMS visual Icon Picker.
 */
export const AppIcon: React.FC<AppIconProps> = ({
  name,
  size = 20,
  className,
  strokeWidth = 2,
  'aria-hidden': ariaHidden = true,
  'aria-label': ariaLabel,
}) => {
  if (!name) return null

  const ariaProps = ariaLabel
    ? { 'aria-label': ariaLabel, role: 'img' as const }
    : { 'aria-hidden': ariaHidden }

  const custom = renderCustomSvg(name, size, className, strokeWidth, ariaProps)
  if (custom) return custom

  const LucideComponent = LUCIDE_MAP[name]
  if (LucideComponent) {
    return (
      <LucideComponent
        size={size}
        strokeWidth={strokeWidth}
        className={className}
        {...ariaProps}
      />
    )
  }

  // Graceful fallback to Heart icon if an unknown icon string is encountered
  return <Heart size={size} strokeWidth={strokeWidth} className={className} {...ariaProps} />
}

export default AppIcon
