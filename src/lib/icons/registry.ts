export type IconCategory = 'charity' | 'web' | 'social'

export interface IconDefinition {
  name: string
  label: string
  category: IconCategory
  keywords: string[]
  /** 'lucide' renders from lucide-react; 'custom' renders crisp purpose-built SVG (brand/social/special NGO icons) */
  source: 'lucide' | 'custom'
}

/**
 * Single source of truth for all icons available across Payload Admin (Visual Icon Picker)
 * and the Next.js frontend (<AppIcon />).
 *
 * Organized into 3 curated sets:
 * 1. Charity, Humanitarian, Less-Privileged & Disability Inclusion
 * 2. General Web & UI
 * 3. Social Media & Sharing
 */
export const ICON_REGISTRY: readonly IconDefinition[] = [
  // =========================================================================
  // 1. CHARITY, LESS-PRIVILEGED & DISABILITY INCLUSION
  // =========================================================================
  {
    name: 'hand-heart',
    label: 'Charity & Care',
    category: 'charity',
    keywords: ['donate', 'giving', 'love', 'support', 'humanitarian', 'charity'],
    source: 'lucide',
  },
  {
    name: 'heart-handshake',
    label: 'Community Partnership',
    category: 'charity',
    keywords: ['volunteer', 'partner', 'unity', 'solidarity', 'help'],
    source: 'lucide',
  },
  {
    name: 'accessibility',
    label: 'Disability Inclusion',
    category: 'charity',
    keywords: ['disabled', 'handicapped', 'inclusion', 'ability', 'accessible'],
    source: 'lucide',
  },
  {
    name: 'wheelchair-inclusion',
    label: 'Mobility & Wheelchair',
    category: 'charity',
    keywords: ['wheelchair', 'disability', 'mobility', 'handicap', 'inclusion'],
    source: 'custom',
  },
  {
    name: 'braille-vision',
    label: 'Visual Impairment Support',
    category: 'charity',
    keywords: ['blind', 'vision', 'braille', 'disability', 'eye'],
    source: 'custom',
  },
  {
    name: 'ear',
    label: 'Hearing & Speech Inclusion',
    category: 'charity',
    keywords: ['deaf', 'hearing', 'disability', 'listen'],
    source: 'lucide',
  },
  {
    name: 'baby',
    label: 'Orphans & Children',
    category: 'charity',
    keywords: ['orphan', 'child', 'kids', 'orphanage', 'youth'],
    source: 'lucide',
  },
  {
    name: 'graduation-cap',
    label: 'Education & Scholarships',
    category: 'charity',
    keywords: ['school', 'scholarship', 'student', 'back to school', 'learning'],
    source: 'lucide',
  },
  {
    name: 'book-open-heart',
    label: 'Books & Learning Aid',
    category: 'charity',
    keywords: ['books', 'supplies', 'education', 'bible', 'literacy'],
    source: 'lucide',
  },
  {
    name: 'utensils',
    label: 'Orphanage Feeding',
    category: 'charity',
    keywords: ['food', 'meal', 'feeding', 'hunger', 'nutrition'],
    source: 'lucide',
  },
  {
    name: 'apple',
    label: 'Child Nutrition',
    category: 'charity',
    keywords: ['nutrition', 'healthy', 'food', 'fruit', 'no to hunger'],
    source: 'lucide',
  },
  {
    name: 'droplets',
    label: 'Clean Water Project',
    category: 'charity',
    keywords: ['water', 'tap', 'borehole', 'sanitation', 'hygiene'],
    source: 'lucide',
  },
  {
    name: 'sanitary-dignity',
    label: 'Sanitary Pads & Dignity',
    category: 'charity',
    keywords: ['menstruation', 'pads', 'hygiene', 'girls', 'women', 'health'],
    source: 'custom',
  },
  {
    name: 'sprout',
    label: 'Agriculture & Farming',
    category: 'charity',
    keywords: ['farm', 'plantain', 'pawpaw', 'cassava', 'sustainability', 'agro'],
    source: 'lucide',
  },
  {
    name: 'wheat',
    label: 'Food Security & Harvest',
    category: 'charity',
    keywords: ['harvest', 'crops', 'maize', 'agriculture', 'self-reliance'],
    source: 'lucide',
  },
  {
    name: 'sewing-empowerment',
    label: 'Vocational & Sewing Machines',
    category: 'charity',
    keywords: ['widows', 'women', 'sewing', 'machine', 'skills', 'empowerment', 'livelihood'],
    source: 'custom',
  },
  {
    name: 'briefcase',
    label: 'Entrepreneurship & Careers',
    category: 'charity',
    keywords: ['business', 'startup', 'career', 'job', 'youth empowerment'],
    source: 'lucide',
  },
  {
    name: 'stethoscope',
    label: 'Free Health Outreach',
    category: 'charity',
    keywords: ['medical', 'clinic', 'health', 'doctor', 'hospital'],
    source: 'lucide',
  },
  {
    name: 'pill',
    label: 'Medical Supplies',
    category: 'charity',
    keywords: ['medicine', 'pharmacy', 'aid', 'health'],
    source: 'lucide',
  },
  {
    name: 'shirt',
    label: 'Clothing & Essentials',
    category: 'charity',
    keywords: ['clothes', 'uniforms', 'essentials', 'distribution'],
    source: 'lucide',
  },
  {
    name: 'home-shelter',
    label: 'Orphanage & Safe Shelter',
    category: 'charity',
    keywords: ['shelter', 'home', 'orphanage', 'idp', 'displaced', 'family'],
    source: 'lucide',
  },
  {
    name: 'smile',
    label: "Let's Smile Together",
    category: 'charity',
    keywords: ['joy', 'hope', 'smile', 'happiness', 'slogan'],
    source: 'lucide',
  },
  {
    name: 'sun',
    label: 'Hope & Renewal',
    category: 'charity',
    keywords: ['hope', 'light', 'future', 'bright', 'faith'],
    source: 'lucide',
  },
  {
    name: 'ribbon',
    label: 'Advocacy & Awareness',
    category: 'charity',
    keywords: ['awareness', 'campaign', 'cause', 'support'],
    source: 'lucide',
  },
  {
    name: 'life-buoy',
    label: 'Emergency Relief & IDPs',
    category: 'charity',
    keywords: ['emergency', 'relief', 'crisis', 'refugee', 'idp'],
    source: 'lucide',
  },
  {
    name: 'gift',
    label: 'Holiday & Gift Drives',
    category: 'charity',
    keywords: ['christmas', 'december', 'gifts', 'donation', 'generosity'],
    source: 'lucide',
  },
  {
    name: 'coins',
    label: 'Fundraising & Grants',
    category: 'charity',
    keywords: ['fundraising', 'money', 'budget', 'goal', 'capital', 'microfinance'],
    source: 'lucide',
  },
  {
    name: 'piggy-bank',
    label: 'Donate & Savings',
    category: 'charity',
    keywords: ['donate', 'fund', 'savings', 'contribution'],
    source: 'lucide',
  },
  {
    name: 'scale',
    label: 'Justice & Human Rights',
    category: 'charity',
    keywords: ['rights', 'equality', 'legal', 'fairness'],
    source: 'lucide',
  },
  {
    name: 'sparkles',
    label: 'Talent Nurturing',
    category: 'charity',
    keywords: ['talent', 'potential', 'greatness', 'transformation'],
    source: 'lucide',
  },

  // =========================================================================
  // 2. GENERAL WEB & UI ICONS
  // =========================================================================
  {
    name: 'heart',
    label: 'Heart',
    category: 'web',
    keywords: ['love', 'favorite', 'care'],
    source: 'lucide',
  },
  {
    name: 'globe',
    label: 'Global / International',
    category: 'web',
    keywords: ['world', 'international', 'ambassador', 'sdg', 'earth'],
    source: 'lucide',
  },
  {
    name: 'users',
    label: 'Team & Community',
    category: 'web',
    keywords: ['people', 'staff', 'group', 'community', 'volunteers'],
    source: 'lucide',
  },
  {
    name: 'user-plus',
    label: 'Join / Volunteer',
    category: 'web',
    keywords: ['join', 'signup', 'member', 'volunteer'],
    source: 'lucide',
  },
  {
    name: 'target',
    label: 'Goal & Mission',
    category: 'web',
    keywords: ['goal', 'objective', 'mission', 'target', 'fundraising'],
    source: 'lucide',
  },
  {
    name: 'trending-up',
    label: 'Impact & Growth',
    category: 'web',
    keywords: ['progress', 'impact', 'metrics', 'stats', 'growth'],
    source: 'lucide',
  },
  {
    name: 'award',
    label: 'Recognition & Excellence',
    category: 'web',
    keywords: ['badge', 'legal', 'certified', 'award', 'ngo'],
    source: 'lucide',
  },
  {
    name: 'shield-check',
    label: 'Verified & Transparent',
    category: 'web',
    keywords: ['trust', 'security', 'verified', 'transparency', 'safe'],
    source: 'lucide',
  },
  {
    name: 'calendar',
    label: 'Calendar & Schedule',
    category: 'web',
    keywords: ['date', 'event', 'yearly', 'monthly', 'weekly', 'campaign'],
    source: 'lucide',
  },
  {
    name: 'clock',
    label: 'Ongoing / Time',
    category: 'web',
    keywords: ['time', 'recurring', 'schedule', 'deadline'],
    source: 'lucide',
  },
  {
    name: 'map-pin',
    label: 'Location & Office',
    category: 'web',
    keywords: ['address', 'buea', 'cameroon', 'map', 'place'],
    source: 'lucide',
  },
  {
    name: 'phone',
    label: 'Phone Call',
    category: 'web',
    keywords: ['call', 'telephone', 'contact', 'mobile'],
    source: 'lucide',
  },
  {
    name: 'mail',
    label: 'Email',
    category: 'web',
    keywords: ['email', 'inbox', 'newsletter', 'contact', 'message'],
    source: 'lucide',
  },
  {
    name: 'message-circle',
    label: 'Chat & Testimonials',
    category: 'web',
    keywords: ['chat', 'quote', 'feedback', 'contact'],
    source: 'lucide',
  },
  {
    name: 'megaphone',
    label: 'News & Announcements',
    category: 'web',
    keywords: ['announcement', 'news', 'campaign', 'update', 'alert'],
    source: 'lucide',
  },
  {
    name: 'file-text',
    label: 'Reports & Proposals',
    category: 'web',
    keywords: ['pdf', 'document', 'report', 'newsletter', 'proposal'],
    source: 'lucide',
  },
  {
    name: 'download',
    label: 'Download',
    category: 'web',
    keywords: ['download', 'save', 'pdf', 'file'],
    source: 'lucide',
  },
  {
    name: 'camera',
    label: 'Photo Gallery',
    category: 'web',
    keywords: ['photos', 'gallery', 'pictures', 'media'],
    source: 'lucide',
  },
  {
    name: 'video',
    label: 'Field Videos',
    category: 'web',
    keywords: ['video', 'film', 'media', 'watch'],
    source: 'lucide',
  },
  {
    name: 'credit-card',
    label: 'Online Payment',
    category: 'web',
    keywords: ['card', 'pay', 'camerpay', 'paypal', 'checkout'],
    source: 'lucide',
  },
  {
    name: 'landmark',
    label: 'Bank Transfer',
    category: 'web',
    keywords: ['bank', 'ecobank', 'wire', 'iban', 'swift'],
    source: 'lucide',
  },
  {
    name: 'smartphone',
    label: 'Mobile Money',
    category: 'web',
    keywords: ['momo', 'mtn', 'orange', 'mobile money', 'phone'],
    source: 'lucide',
  },
  {
    name: 'wallet',
    label: 'Wallet & Giving',
    category: 'web',
    keywords: ['wallet', 'donation', 'fund'],
    source: 'lucide',
  },
  {
    name: 'check-circle',
    label: 'Verified / Success',
    category: 'web',
    keywords: ['check', 'done', 'completed', 'confirmed'],
    source: 'lucide',
  },
  {
    name: 'star',
    label: 'Featured / Star',
    category: 'web',
    keywords: ['featured', 'highlight', 'popular', 'star'],
    source: 'lucide',
  },
  {
    name: 'compass',
    label: 'Vision & Direction',
    category: 'web',
    keywords: ['vision', 'guide', 'explore', 'discover'],
    source: 'lucide',
  },
  {
    name: 'share-2',
    label: 'Share',
    category: 'web',
    keywords: ['share', 'social', 'spread', 'link'],
    source: 'lucide',
  },
  {
    name: 'external-link',
    label: 'External Link',
    category: 'web',
    keywords: ['link', 'open', 'website'],
    source: 'lucide',
  },
  {
    name: 'search',
    label: 'Search',
    category: 'web',
    keywords: ['find', 'search', 'lookup'],
    source: 'lucide',
  },
  {
    name: 'help-circle',
    label: 'FAQ & Help',
    category: 'web',
    keywords: ['faq', 'question', 'help', 'support'],
    source: 'lucide',
  },
  {
    name: 'building-2',
    label: 'Organization / Partner',
    category: 'web',
    keywords: ['ngo', 'office', 'partner', 'institution'],
    source: 'lucide',
  },
  {
    name: 'arrow-right',
    label: 'Arrow Right',
    category: 'web',
    keywords: ['next', 'go', 'cta', 'action'],
    source: 'lucide',
  },

  // =========================================================================
  // 3. SOCIAL MEDIA & SHARING ICONS (Crisp Brand SVGs)
  // =========================================================================
  {
    name: 'social-facebook',
    label: 'Facebook',
    category: 'social',
    keywords: ['facebook', 'fb', 'meta', 'social', 'share'],
    source: 'custom',
  },
  {
    name: 'social-instagram',
    label: 'Instagram',
    category: 'social',
    keywords: ['instagram', 'ig', 'photos', 'social'],
    source: 'custom',
  },
  {
    name: 'social-x',
    label: 'X (Twitter)',
    category: 'social',
    keywords: ['twitter', 'x', 'tweet', 'social', 'share'],
    source: 'custom',
  },
  {
    name: 'social-linkedin',
    label: 'LinkedIn',
    category: 'social',
    keywords: ['linkedin', 'professional', 'network', 'social', 'share'],
    source: 'custom',
  },
  {
    name: 'social-youtube',
    label: 'YouTube',
    category: 'social',
    keywords: ['youtube', 'video', 'channel', 'social'],
    source: 'custom',
  },
  {
    name: 'social-whatsapp',
    label: 'WhatsApp',
    category: 'social',
    keywords: ['whatsapp', 'chat', 'message', 'cameroon', 'social', 'share'],
    source: 'custom',
  },
  {
    name: 'social-tiktok',
    label: 'TikTok',
    category: 'social',
    keywords: ['tiktok', 'short video', 'social'],
    source: 'custom',
  },
  {
    name: 'social-telegram',
    label: 'Telegram',
    category: 'social',
    keywords: ['telegram', 'channel', 'chat', 'social', 'share'],
    source: 'custom',
  },
] as const

export type IconName = (typeof ICON_REGISTRY)[number]['name']

export const ICON_NAMES: IconName[] = ICON_REGISTRY.map((i) => i.name)

export const ICON_CATEGORY_LABELS: Record<IconCategory, string> = {
  charity: 'Charity & Inclusion',
  web: 'General Web',
  social: 'Social Media',
}

export const getIconDefinition = (name?: string | null): IconDefinition | undefined =>
  ICON_REGISTRY.find((item) => item.name === name)
