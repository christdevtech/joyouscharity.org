/**
 * Reusable seed script for all 10 official Joyous Charity CamerPay Payment Links.
 * Keeps staging and Phase 6 production D1 databases 100% consistent.
 *
 * Run against staging:
 *   NODE_ENV=production PAYLOAD_USE_WRANGLER_PROXY=true CLOUDFLARE_ENV=staging pnpm exec tsx scripts/seed-camerpay-links.ts
 */
import 'dotenv/config'
import { getPayload } from 'payload'
import config from '../src/payload.config'

const GENERAL_FUND_LINK = {
  url: 'https://camerpay.biz/l/cfuzxgvu7k',
  code: 'cfuzxgvu7k',
}

const CAMPAIGN_LINKS: Record<string, { url: string; code: string }> = {
  education: { url: 'https://camerpay.biz/l/ijrqabzofd', code: 'ijrqabzofd' },
  'remember-an-orphan': { url: 'https://camerpay.biz/l/qfnzl0a36g', code: 'qfnzl0a36g' },
  'women-and-widows-empowerment-machines': { url: 'https://camerpay.biz/l/xmdlwprtt8', code: 'xmdlwprtt8' },
  'disability-is-not-inability': { url: 'https://camerpay.biz/l/iksywcyyz5', code: 'iksywcyyz5' },
  'menstruation-is-a-fame-and-not-a-shame': { url: 'https://camerpay.biz/l/azh5sljmsx', code: 'azh5sljmsx' },
  'agricultural-projects': { url: 'https://camerpay.biz/l/qq2edvtrwq', code: 'qq2edvtrwq' },
  'community-development-in-kompina': { url: 'https://camerpay.biz/l/sepeap1oib', code: 'sepeap1oib' },
  'orphanage-outreach-dorcas-orphanage-mutengene-tiko-road': {
    url: 'https://camerpay.biz/l/6tmpw5lknk',
    code: '6tmpw5lknk',
  },
  'hope-givers': { url: 'https://camerpay.biz/l/anyuz2zpay', code: 'anyuz2zpay' },
}

async function main() {
  const payload = await getPayload({ config })

  const settings = await payload.findGlobal({ slug: 'donation-settings', depth: 0 })
  await payload.updateGlobal({
    slug: 'donation-settings',
    data: {
      camerpay: {
        ...settings.camerpay,
        enabled: true,
        mode: 'live',
        paymentLinkUrl: GENERAL_FUND_LINK.url,
        paymentLinkCode: GENERAL_FUND_LINK.code,
      },
    },
    context: { disableRevalidate: true },
  })
  console.log(`Updated General Fund Payment Link -> ${GENERAL_FUND_LINK.url}`)

  const programs = await payload.find({ collection: 'programs', limit: 100, depth: 0 })
  for (const prog of programs.docs) {
    const match = prog.slug ? CAMPAIGN_LINKS[prog.slug] : undefined
    if (!match) continue
    await payload.update({
      collection: 'programs',
      id: prog.id,
      data: {
        camerpayPaymentLinkUrl: match.url,
        camerpayPaymentLinkCode: match.code,
      },
      context: { disableRevalidate: true },
    })
    console.log(`Updated [${prog.slug}] -> ${match.url}`)
  }

  console.log('All CamerPay Payment Links seeded successfully!')
  process.exit(0)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
