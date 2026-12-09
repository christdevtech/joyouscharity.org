import fs from 'fs'
import path from 'path'
import { sqliteD1Adapter } from '@payloadcms/db-d1-sqlite'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import { CloudflareContext, getCloudflareContext } from '@opennextjs/cloudflare'
import { GetPlatformProxyOptions } from 'wrangler'

import { ApplicationFiles } from './collections/ApplicationFiles'
import { Categories } from './collections/Categories'
import { Documents } from './collections/Documents'
import { Donations } from './collections/Donations'
import { Media } from './collections/Media'
import { Pages } from './collections/Pages'
import { Partners } from './collections/Partners'
import { Posts } from './collections/Posts'
import { ProgramCategories } from './collections/ProgramCategories'
import { Programs } from './collections/Programs'
import { Reports } from './collections/Reports'
import { TeamMembers } from './collections/TeamMembers'
import { Testimonials } from './collections/Testimonials'
import { Users } from './collections/Users'
import { VolunteerApplications } from './collections/VolunteerApplications'

import { DonationSettings } from './globals/DonationSettings'
import { Footer } from './globals/Footer'
import { Header } from './globals/Header'
import { SiteSettings } from './globals/SiteSettings'

import { buildPlugins } from './plugins'
import { cloudflareEmailAdapter } from './utilities/cloudflareEmailAdapter'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)
const realpath = (value: string) => {
  try {
    return fs.existsSync(value) ? fs.realpathSync(value) : undefined
  } catch {
    return undefined
  }
}

const isPayloadCLI = process.argv.some((value) => {
  const resolved = realpath(value)
  return Boolean(resolved && resolved.endsWith(path.join('payload', 'bin.js')))
})
const isNextCLI = process.argv.some((value) => {
  const resolved = realpath(value)
  return Boolean(resolved && resolved.endsWith(path.join('next', 'dist', 'bin', 'next')))
})
const isNextBuild = process.env.NEXT_PHASE === 'phase-production-build'
const isCLI = isPayloadCLI || isNextCLI || isNextBuild
const isProduction = process.env.NODE_ENV === 'production'
const useRemoteBindings =
  isProduction && !isNextBuild && (isPayloadCLI || process.env.PAYLOAD_USE_WRANGLER_PROXY === 'true')

const createLog =
  (level: string, fn: typeof console.log) => (objOrMsg: object | string, msg?: string) => {
    if (typeof objOrMsg === 'string') {
      fn(JSON.stringify({ level, msg: objOrMsg }))
    } else {
      fn(JSON.stringify({ level, ...objOrMsg, msg: msg ?? (objOrMsg as { msg?: string }).msg }))
    }
  }

const cloudflareLogger = {
  level: process.env.PAYLOAD_LOG_LEVEL || 'info',
  trace: createLog('trace', console.debug),
  debug: createLog('debug', console.debug),
  info: createLog('info', console.log),
  warn: createLog('warn', console.warn),
  error: createLog('error', console.error),
  fatal: createLog('fatal', console.error),
  silent: () => {},
} as any // Use PayloadLogger type when exported

const useWranglerProxy = isCLI || !isProduction || process.env.PAYLOAD_USE_WRANGLER_PROXY === 'true'

const cloudflare = useWranglerProxy
  ? await getCloudflareContextFromWrangler()
  : await getCloudflareContext({ async: true })

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
    meta: {
      titleSuffix: ' — Joyous Charity CMS',
      icons: [
        {
          rel: 'icon',
          type: 'image/png',
          url: '/images/joyous-charity-logo.png',
        },
      ],
    },
    components: {
      graphics: {
        Icon: '@/components/Admin/BrandIcon#BrandIcon',
        Logo: '@/components/Admin/BrandLogo#BrandLogo',
      },
      beforeLogin: ['@/components/Admin/BeforeLogin#BeforeLogin'],
      beforeDashboard: ['@/components/Admin/BeforeDashboard#BeforeDashboard'],
    },
    livePreview: {
      breakpoints: [
        { label: 'Mobile', name: 'mobile', width: 390, height: 844 },
        { label: 'Tablet', name: 'tablet', width: 768, height: 1024 },
        { label: 'Desktop', name: 'desktop', width: 1440, height: 900 },
      ],
    },
  },
  collections: [
    Pages,
    Programs,
    Posts,
    Reports,
    Categories,
    ProgramCategories,
    TeamMembers,
    Partners,
    Testimonials,
    Donations,
    VolunteerApplications,
    Media,
    Documents,
    ApplicationFiles,
    Users,
  ],
  globals: [SiteSettings, DonationSettings, Header, Footer],
  auth: {
    // Cloudflare Workers Web Crypto API enforces a maximum of 100,000 PBKDF2 iterations
    passwordHashIterations: 100000,
  },
  editor: lexicalEditor(),
  email: cloudflareEmailAdapter({
    binding: cloudflare.env.EMAIL,
    defaultFromAddress: process.env.EMAIL_FROM_ADDRESS || 'notifications@joyouscharity.org',
    defaultFromName: process.env.EMAIL_FROM_NAME || 'Joyous Charity Organization',
  }),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: sqliteD1Adapter({
    binding: cloudflare.env.D1,
  }),
  logger: isProduction ? cloudflareLogger : undefined,
  plugins: buildPlugins({
    R2: cloudflare.env.R2,
    R2_PRIVATE: cloudflare.env.R2_PRIVATE,
  }),
})

// Adapted from https://github.com/opennextjs/opennextjs-cloudflare/blob/d00b3a13e42e65aad76fba41774815726422cc39/packages/cloudflare/src/api/cloudflare-context.ts#L328C36-L328C46
function getCloudflareContextFromWrangler(): Promise<CloudflareContext> {
  return import(/* webpackIgnore: true */ `${'__wrangler'.replaceAll('_', '')}`).then(
    ({ getPlatformProxy }) =>
      getPlatformProxy({
        environment: process.env.CLOUDFLARE_ENV,
        remoteBindings: useRemoteBindings,
      } satisfies GetPlatformProxyOptions),
  )
}
