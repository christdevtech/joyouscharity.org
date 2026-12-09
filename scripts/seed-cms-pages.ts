/**
 * Idempotent Modular CMS Pages Seeder for Joyous Charity Organization.
 *
 * Seeds ALL 9 core pages (`about`, `programs`, `news`, `reports`, `gallery`,
 * `team`, `donate`, `volunteer`, `contact`) as 100% block-driven Payload CMS Pages
 * (alongside the already-seeded `home` slideshow page) and populates the editable
 * Footer CTA banner so non-technical editors can modify ANY heading, paragraph,
 * icon, button, or section order directly inside Payload Admin without touching code.
 *
 * Usage (staging):
 *   set CLOUDFLARE_ENV=staging && set NODE_ENV=production && set PAYLOAD_USE_WRANGLER_PROXY=true && npx tsx scripts/seed-cms-pages.ts
 */
import 'dotenv/config'
import { getPayload } from 'payload'
import config from '../src/payload.config'

const SKIP_CTX = { disableRevalidate: true }

const makeParagraph = (text: string) => ({
  type: 'paragraph',
  direction: 'ltr',
  format: '',
  indent: 0,
  textFormat: 0,
  version: 1,
  children: [
    {
      type: 'text',
      detail: 0,
      format: 0,
      mode: 'normal',
      style: '',
      text,
      version: 1,
    },
  ],
})

const wrapLexical = (paragraphs: string[]) => ({
  root: {
    type: 'root',
    direction: 'ltr',
    format: '',
    indent: 0,
    version: 1,
    children: paragraphs.map(makeParagraph),
  },
})

async function main() {
  const payload = await getPayload({ config })

  const contactFormRes = await payload.find({
    collection: 'forms',
    where: { title: { equals: 'Contact Form' } },
    limit: 1,
    depth: 0,
  })
  const contactFormId = contactFormRes.docs[0]?.id

  const pageDefs = [
    // 1. ABOUT PAGE
    {
      slug: 'about',
      title: 'About Joyous Charity Organization',
      meta: {
        title: 'About Joyous Charity Organization',
        description:
          'Founded in 2018 by Atud Clovis Tendong and legalized in Cameroon (N°442/G. 37/C84/VOL I/SAAJP), discover our story, mission, vision, focus pillars, and partners.',
      },
      layout: [
        {
          blockType: 'hero',
          variant: 'banner',
          eyebrow: 'Legalized Cameroon NGO · N°442/G. 37/C84/VOL I/SAAJP',
          headline: 'Love · Transformation · Greatness',
          subheadline:
            'Started in May 2018 by founder Atud Clovis Tendong out of lived experience as an orphan, Joyous Charity Organization was officially legalized as a Civil Society Organization on June 8, 2021 in Buea, Cameroon.',
          backgroundTheme: 'merlot-aurora',
        },
        {
          blockType: 'content',
          eyebrow: 'Who We Are',
          heading: 'Guided by Compassion, Driven by Lasting Impact',
          background: 'ivory',
          columns: [
            {
              size: 'half',
              icon: 'target',
              columnTitle: 'Our Mission',
              richText: wrapLexical([
                'To inspire, encourage, nurture, transform, and illuminate the minds of orphans, youths, widows, internally displaced persons, and persons with disabilities in Cameroon through humanitarian outreach, education, entrepreneurial skills, and sustainable community programs.',
              ]),
            },
            {
              size: 'half',
              icon: 'compass',
              columnTitle: 'Our Vision',
              richText: wrapLexical([
                'A compassionate society where poverty and hunger are eradicated, every vulnerable child accesses quality education and dignity, and empowered youths build thriving, self-sustaining communities aligned with the UN Sustainable Development Goals.',
              ]),
            },
          ],
        },
        {
          blockType: 'focusAreas',
          eyebrow: 'What We Stand For',
          heading: 'Our Core Focus Pillars',
          subheading:
            'Every outreach and active fundraising campaign directly advances one or more of these six community transformation pillars.',
          displayStyle: 'cards',
          items: [
            {
              icon: 'sparkles',
              title: 'Talent Nurturing',
              description:
                'Helping orphans and vulnerable youths discover, develop, and express their God-given talents with pride.',
            },
            {
              icon: 'compass',
              title: 'Career Drilling & Guidance',
              description:
                'Committed to educating and orientating over 95,000 youths on career and destiny paths before 2035.',
            },
            {
              icon: 'briefcase',
              title: 'Entrepreneurial Development',
              description:
                'Equipping youths, widows, and women with startup capital, sewing machines, and practical business mentorship.',
            },
            {
              icon: 'sprout',
              title: 'Agricultural Self-Sustainability',
              description:
                'Teaching orphanages and vulnerable communities to grow plantains, pawpaw, cassava, maize, and poultry.',
            },
            {
              icon: 'accessibility',
              title: 'Disability Inclusion & Dignity',
              description:
                'Advocating for persons living with disabilities—proving daily that disability is never inability.',
            },
            {
              icon: 'sun',
              title: 'Spiritual & Psychosocial Care',
              description:
                'Sharing free Bibles, moral mentorship, counseling, and trauma-informed community care.',
            },
          ],
        },
        {
          blockType: 'partnersStrip',
          eyebrow: 'Together We Go Further',
          heading: 'Partners & Collaborators',
        },
        {
          blockType: 'callToAction',
          eyebrow: 'Meet the People & See Our Stewardship',
          heading: 'Explore Our Global Team & Official Reports',
          body: 'Meet the 24+ coordinators, volunteers, and international ambassadors powering Joyous Charity, or download our bilingual EN/FR newsletters and project proposals.',
          theme: 'emerald-waves',
          buttons: [
            { icon: 'users', link: { label: 'Meet Our Team & Ambassadors', url: '/team', appearance: 'primary' } },
            { icon: 'file-text', link: { label: 'Read Newsletters & Reports', url: '/reports', appearance: 'outline' } },
          ],
        },
      ],
    },

    // 2. PROGRAMS & ACTIVE FUNDRAISING PAGE
    {
      slug: 'programs',
      title: 'Programs & Active Fundraising Campaigns',
      meta: {
        title: 'Programs & Active Fundraising Campaigns',
        description:
          'Explore Joyous Charity Organization’s active fundraising drives and ongoing humanitarian programs across education, orphanage feeding, clean water, sanitary dignity, agriculture, women empowerment, and disability inclusion.',
      },
      layout: [
        {
          blockType: 'hero',
          variant: 'banner',
          eyebrow: 'Active Fundraising & Impact Pillars',
          headline: 'Programs & Ongoing Fundraising Campaigns',
          subheadline:
            'Every open campaign displays its transparent USD target budget, live progress bar, and direct CamerPay / international donation options. Pick a cause close to your heart and fund real change today.',
          backgroundTheme: 'merlot-aurora',
        },
        {
          blockType: 'programsGrid',
          eyebrow: '',
          heading: 'Browse by Cause or Open Fundraising',
          subheading: '',
          populateBy: 'auto',
          limit: 24,
          showCategoryFilter: true,
        },
      ],
    },

    // 3. NEWS & FIELD STORIES PAGE
    {
      slug: 'news',
      title: 'News & Field Stories',
      meta: {
        title: 'News & Field Stories',
        description:
          'Read field updates, outreach stories, scholarship drives, orphanage visits, and interactive photo galleries from Joyous Charity Organization in Cameroon.',
      },
      layout: [
        {
          blockType: 'hero',
          variant: 'banner',
          eyebrow: 'From the Field in Cameroon',
          headline: 'News, Outreaches & Photo Stories',
          subheadline:
            'Explore documented visits to orphanages, back-to-school drives, Free Pads outreaches, agricultural harvests, and partner spotlights—complete with interactive zoom photo galleries.',
          backgroundTheme: 'geometric-rings',
        },
        {
          blockType: 'latestNews',
          eyebrow: '',
          heading: '',
          enableFiltersAndPagination: true,
          limit: 12,
        },
      ],
    },

    // 4. REPORTS & NEWSLETTERS PAGE
    {
      slug: 'reports',
      title: 'Newsletters, Progress Reports & Project Proposals',
      meta: {
        title: 'Newsletters, Progress Reports & Project Proposals (EN / FR)',
        description:
          'Download official Joyous Charity Organization newsletters, progress reports, and project budget proposals in English and French.',
      },
      layout: [
        {
          blockType: 'hero',
          variant: 'banner',
          eyebrow: 'Accountability & Transparency',
          headline: 'Newsletters, Progress Reports & Proposals',
          subheadline:
            'Download our official PDF editions, annual progress reports, and agricultural sustainability project proposals—available in English and French where published.',
          backgroundTheme: 'emerald-waves',
        },
        {
          blockType: 'reportsArchive',
          eyebrow: '',
          heading: '',
          showFilterBar: true,
          filterType: 'all',
        },
      ],
    },

    // 5. PHOTO & VIDEO GALLERY PAGE
    {
      slug: 'gallery',
      title: 'Photo & Video Gallery',
      meta: {
        title: 'Photo & Video Gallery',
        description:
          'Browse Joyous Charity Organization field photography and outreach videos across Cameroon with full zoom lightbox viewing.',
      },
      layout: [
        {
          blockType: 'hero',
          variant: 'banner',
          eyebrow: 'Visual Impact Archive',
          headline: 'Photo & Video Gallery',
          subheadline:
            'Tap any photo or video to open our full-screen Lightbox with smooth zoom, drag-to-pan, and keyboard or swipe navigation.',
          backgroundTheme: 'merlot-aurora',
        },
        {
          blockType: 'mediaGallery',
          eyebrow: '',
          heading: '',
          populateBy: 'public-archive',
          layout: 'grid-3',
        },
      ],
    },

    // 6. TEAM & AMBASSADORS PAGE
    {
      slug: 'team',
      title: 'Our Team, Coordinators & International Ambassadors',
      meta: {
        title: 'Our Team, Coordinators & International Ambassadors',
        description:
          'Meet the dedicated founders, coordinators, volunteers, and international ambassadors powering Joyous Charity Organization.',
      },
      layout: [
        {
          blockType: 'hero',
          variant: 'banner',
          eyebrow: 'The People Behind the Smiles',
          headline: 'Our Team & Global Ambassadors',
          subheadline:
            'Meet the passionate leaders, coordinators, counselors, volunteers, and international ambassadors carrying Joyous Charity’s mission across Cameroon and the diaspora.',
          backgroundTheme: 'geometric-rings',
        },
        {
          blockType: 'teamGrid',
          eyebrow: '',
          heading: '',
          groupByRole: true,
          limit: 60,
        },
        {
          blockType: 'callToAction',
          eyebrow: 'Serve With Us',
          heading: 'Ready to Join Our Team as a Volunteer or Ambassador?',
          body: 'Whether you are in Cameroon or anywhere in the world, your skills in education, health, media, fundraising, or outreach can transform lives.',
          theme: 'merlot-aurora',
          buttons: [
            { icon: 'user-plus', link: { label: 'Apply to Volunteer', url: '/volunteer', appearance: 'primary' } },
            { icon: 'mail', link: { label: 'Contact Our Office', url: '/contact', appearance: 'outline' } },
          ],
        },
      ],
    },

    // 7. DONATE PAGE
    {
      slug: 'donate',
      title: 'Donate & Support Active Campaigns',
      meta: {
        title: 'Donate & Support Active Campaigns',
        description:
          'Support Joyous Charity Organization online via CamerPay (MTN MoMo, Orange Money, Visa/Mastercard, PayPal), WorldRemit, or Ecobank Cameroon bank transfer.',
      },
      layout: [
        {
          blockType: 'hero',
          variant: 'banner',
          eyebrow: 'Give With Confidence',
          headline: 'Every Gift Brings a Smile & Lasting Change',
          subheadline:
            'Support an active weekly, monthly, quarterly, or yearly fundraising goal—or our general humanitarian fund—via CamerPay online checkout (MTN MoMo, Orange Money, Visa/Mastercard, PayPal) or direct transfer.',
          backgroundTheme: 'merlot-aurora',
        },
        {
          blockType: 'donationChannels',
          eyebrow: '',
          heading: '',
          showCamerPayCheckout: true,
          showImpactTiers: true,
          showManualChannels: true,
          showFaqs: true,
          impactTiersHeading: 'What Your Generosity Funds',
          manualChannelsHeading: 'Direct Transfer & International Channels',
          faqsHeading: 'Donation Frequently Asked Questions',
        },
      ],
    },

    // 8. VOLUNTEER PAGE
    {
      slug: 'volunteer',
      title: 'Volunteer & Become a Member',
      meta: {
        title: 'Volunteer & Become a Member',
        description:
          'Join Joyous Charity Organization as a local or international volunteer across 23+ specialist areas in education, health, agriculture, media, fundraising, and community outreach.',
      },
      layout: [
        {
          blockType: 'hero',
          variant: 'banner',
          eyebrow: 'Get Involved',
          headline: 'Become a Joyous Charity Volunteer',
          subheadline:
            'Whether you’re a teacher, doctor, agricultural expert, storyteller, lawyer, or compassionate supporter anywhere in the world—your skills can brighten a child’s future.',
          backgroundTheme: 'emerald-waves',
        },
        {
          blockType: 'volunteerSection',
          highlights: [
            {
              icon: 'globe',
              title: 'Local & International Roles',
              description:
                'Serve on the ground in Cameroon or remotely as a grant writer, ambassador, designer, or fundraiser.',
            },
            {
              icon: 'shield-check',
              title: 'Private Document Handling',
              description:
                'Uploaded CVs and photos are stored securely in our private admin-only vault—never exposed publicly.',
            },
            {
              icon: 'heart-handshake',
              title: 'Real Community Impact',
              description:
                'Join an active, welcoming network dedicated to Love, Transformation, and Greatness.',
            },
          ],
        },
      ],
    },

    // 9. CONTACT PAGE
    {
      slug: 'contact',
      title: 'Contact Joyous Charity Organization',
      meta: {
        title: 'Contact Joyous Charity Organization',
        description:
          'Reach our Molyko-Buea, Cameroon office by phone, WhatsApp, email, or online contact form.',
      },
      layout: [
        {
          blockType: 'hero',
          variant: 'banner',
          eyebrow: 'Get In Touch',
          headline: "Let's Connect & Smile Together",
          subheadline:
            'Have a question about donating, partnering internationally, volunteering, or supporting a specific community project? Our team in Buea responds promptly.',
          backgroundTheme: 'merlot-aurora',
        },
        {
          blockType: 'contactSection',
          officeHeading: 'Buea Headquarters',
          officeIntro:
            'Visit our office in Molyko-Buea or message us directly on WhatsApp, email, or through the form.',
          whatsappLabel: 'WhatsApp Us',
          mapsLabel: 'Open in Maps',
          ...(contactFormId ? { form: contactFormId } : {}),
        },
      ],
    },
  ]

  for (const def of pageDefs) {
    const existing = await payload.find({
      collection: 'pages',
      where: { slug: { equals: def.slug } },
      limit: 1,
      depth: 0,
    })

    if (existing.docs[0]) {
      console.log(`  • Page /${def.slug} already exists (id=${existing.docs[0].id}) — skipping to preserve editor changes.`)
      continue
    }

    const created = await payload.create({
      collection: 'pages',
      data: {
        title: def.title,
        slug: def.slug,
        meta: def.meta,
        layout: def.layout as never,
        _status: 'published',
      },
      context: SKIP_CTX,
    })
    console.log(`  ✓ Seeded editable CMS Page /${def.slug} (id=${created.id})`)
  }

  // Ensure Footer CTA banner defaults are saved in Footer global
  const currentFooter = await payload.findGlobal({ slug: 'footer', depth: 0 })
  if (!currentFooter?.ctaBanner?.heading) {
    await payload.updateGlobal({
      slug: 'footer',
      data: {
        ctaBanner: {
          enabled: true,
          heading: 'Help Us Fund Our Active Campaigns & Transform Lives Today',
          body: "Give directly toward Back-to-School scholarships, Orphanage feeding, Clean Water, Sanitary Pads, or Women's Empowerment via CamerPay, PayPal, or Bank Transfer.",
          primaryLabel: 'Donate Now',
          primaryUrl: '/donate',
          secondaryLabel: 'Join as Volunteer',
          secondaryUrl: '/volunteer',
        },
      },
      context: SKIP_CTX,
    })
    console.log('  ✓ Seeded editable Footer CTA Banner in Footer Global.')
  }

  console.log('\n✅ All 10 Core Pages are now 100% CMS Block-Driven!')
  process.exit(0)
}

main().catch((err) => {
  console.error('❌ Failed to seed CMS pages:', err)
  process.exit(1)
})
