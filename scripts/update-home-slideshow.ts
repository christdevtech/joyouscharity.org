/**
 * Updates the CMS Homepage (`home`) Hero block to the 4-slide Mission & Fundraising Slideshow
 * using real migrated Joyous Charity photography already in R2/D1.
 *
 * Usage:
 *   set CLOUDFLARE_ENV=staging && set NODE_ENV=production && set PAYLOAD_USE_WRANGLER_PROXY=true && npx tsx scripts/update-home-slideshow.ts
 */
import 'dotenv/config'
import { getPayload } from 'payload'
import config from '../src/payload.config'

async function main() {
  const payload = await getPayload({ config })

  const [homeRes, progsRes] = await Promise.all([
    payload.find({ collection: 'pages', where: { slug: { equals: 'home' } }, limit: 1, depth: 0 }),
    payload.find({ collection: 'programs', limit: 20, depth: 0 }),
  ])

  const home = homeRes.docs[0]
  if (!home) {
    console.error('Home page not found.')
    process.exit(1)
  }

  const bySlug = new Map(progsRes.docs.map((p) => [p.slug, p]))
  const mediaIdOf = (val: unknown): number | undefined => {
    if (typeof val === 'number') return val
    if (val && typeof val === 'object' && 'id' in val) return Number((val as { id: number }).id)
    return undefined
  }

  const edu = bySlug.get('education')
  const orphan = bySlug.get('remember-an-orphan')
  const women = bySlug.get('women-and-widows-empowerment-machines')
  const agri = bySlug.get('agricultural-projects')
  const pads = bySlug.get('menstruation-is-a-fame-and-not-a-shame')
  const disability = bySlug.get('disability-is-not-inability')

  const slides = [
    {
      tabLabel: 'Our Mission',
      eyebrow: "Let's Smile Together · Legalized Cameroon NGO",
      headline: 'Empowering Orphans, Youths & Persons with Disabilities to Thrive',
      subheadline:
        'Support active weekly, monthly, quarterly, and yearly campaigns in Buea & across Cameroon—bringing education, daily meals, clean water, sanitary dignity, and sustainable livelihoods to vulnerable communities.',
      backgroundTheme: 'merlot-aurora',
      ...(mediaIdOf(orphan?.heroImage) ? { heroMedia: mediaIdOf(orphan?.heroImage) } : {}),
      ...(mediaIdOf(edu?.heroImage) ? { secondaryMedia: mediaIdOf(edu?.heroImage) } : {}),
      ctas: [
        { icon: 'hand-heart', link: { label: 'Donate to a Campaign', url: '/donate', appearance: 'primary' } },
        { icon: 'compass', link: { label: 'Explore Active Drives', url: '/programs?fundraising=open', appearance: 'outline' } },
      ],
    },
    {
      tabLabel: 'Back to School',
      eyebrow: 'Yearly Fundraising · $10,000 Goal',
      headline: 'Equip Orphans & Displaced Children for School Success',
      subheadline:
        'Every $25 provides books, uniforms, and learning materials for a child in Buea, Limbe, or Kompina—building toward our 2035 vision of mentoring 95,000+ youths.',
      backgroundTheme: 'emerald-waves',
      ...(mediaIdOf(edu?.heroImage) ? { heroMedia: mediaIdOf(edu?.heroImage) } : {}),
      ...(mediaIdOf(disability?.heroImage) ? { secondaryMedia: mediaIdOf(disability?.heroImage) } : {}),
      ctas: [
        { icon: 'graduation-cap', link: { label: 'Sponsor Back to School', url: '/donate?campaign=education', appearance: 'primary' } },
        { icon: 'arrow-right', link: { label: 'View Education Program', url: '/programs/education', appearance: 'outline' } },
      ],
    },
    {
      tabLabel: 'Women & Widows',
      eyebrow: 'Yearly Empowerment Drive · $7,500 Goal',
      headline: 'Sewing Machines & Livelihoods for Widows & Vulnerable Mothers',
      subheadline:
        'Help us purchase sewing machines and vocational startup kits so widows and single mothers can build independent, dignified incomes for their families.',
      backgroundTheme: 'geometric-rings',
      ...(mediaIdOf(women?.heroImage) ? { heroMedia: mediaIdOf(women?.heroImage) } : {}),
      ...(mediaIdOf(pads?.heroImage) ? { secondaryMedia: mediaIdOf(pads?.heroImage) } : {}),
      ctas: [
        { icon: 'sewing-empowerment', link: { label: 'Sponsor a Machine ($180)', url: '/donate?campaign=women-and-widows-empowerment-machines', appearance: 'primary' } },
        { icon: 'arrow-right', link: { label: 'Read Campaign Budget', url: '/programs/women-and-widows-empowerment-machines', appearance: 'outline' } },
      ],
    },
    {
      tabLabel: 'Food & Agriculture',
      eyebrow: 'Monthly & Yearly Relief · Active Campaigns',
      headline: 'Nourishing Orphanages & Growing Self-Sustaining Community Farms',
      subheadline:
        'From daily orphanage meals and Free Sanitary Pads drives to poultry, plantain, and pawpaw farms—your generosity builds lasting food security and dignity.',
      backgroundTheme: 'merlot-aurora',
      ...(mediaIdOf(agri?.heroImage) ? { heroMedia: mediaIdOf(agri?.heroImage) } : {}),
      ...(mediaIdOf(orphan?.heroImage) ? { secondaryMedia: mediaIdOf(orphan?.heroImage) } : {}),
      ctas: [
        { icon: 'sprout', link: { label: 'Support Agriculture', url: '/donate?campaign=agricultural-projects', appearance: 'primary' } },
        { icon: 'utensils', link: { label: 'Remember an Orphan', url: '/programs/remember-an-orphan', appearance: 'outline' } },
      ],
    },
  ]

  const existingLayout = Array.isArray(home.layout) ? home.layout : []
  const updatedLayout = existingLayout.map((block, idx) => {
    if (idx === 0 && block.blockType === 'hero') {
      return {
        ...block,
        variant: 'slideshow',
        autoplaySeconds: 6,
        slides,
      }
    }
    return block
  })

  await payload.update({
    collection: 'pages',
    id: home.id,
    data: {
      layout: updatedLayout as never,
      _status: 'published',
    },
    context: { disableRevalidate: true },
  })

  console.log('✅ Updated CMS Homepage (`home`) to 4-slide Hero Slideshow!')
  process.exit(0)
}

main().catch((err) => {
  console.error('❌ Failed to update home slideshow:', err)
  process.exit(1)
})
