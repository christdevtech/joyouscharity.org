import { describe, expect, it } from 'vitest'
import {
  LEGACY_JET_DOWNLOAD_REDIRECTS,
  LEGACY_PATH_REDIRECTS,
  resolveLegacyRedirect,
} from '@/lib/redirects/legacyRedirects'

describe('Zero-Broken-Link Legacy WordPress Redirects', () => {
  it('contains all core static, project, post, staff, and PDF redirects', () => {
    expect(Object.keys(LEGACY_PATH_REDIRECTS).length).toBeGreaterThanOrEqual(115)
    expect(Object.keys(LEGACY_JET_DOWNLOAD_REDIRECTS).length).toBe(9)
  })

  it('resolves static pages, typo slugs, emoji slugs, staff, and ?jet_download PDFs', () => {
    expect(resolveLegacyRedirect('/about-us/')).toBe('/about')
    expect(resolveLegacyRedirect('/about-us/who-we-are/')).toBe('/about/team')
    expect(resolveLegacyRedirect('/projects/education/')).toBe('/programs/education')
    expect(resolveLegacyRedirect('/disabilitiy/no-one-left-behind/')).toBe('/news/no-one-left-behind')
    expect(resolveLegacyRedirect('/category/disabilitiy/')).toBe('/news?category=disability')
    expect(resolveLegacyRedirect('/staff/atud-clovis-tendong/')).toBe('/team/atud-clovis-tendong')
    expect(resolveLegacyRedirect('/orphanage/lets-smile-together-%f0%9f%98%8a%f0%9f%a5%b0/')).toBe(
      '/news/lets-smile-together',
    )
    expect(
      resolveLegacyRedirect(
        '/',
        new URLSearchParams('jet_download=3d4939d53fbb0c0900e6cf54511ba54904ec732a'),
      ),
    ).toBe('/reports?highlight=poultry-project-proposal')
  })

  it('has zero self-referential redirect loops', () => {
    for (const [from, to] of Object.entries(LEGACY_PATH_REDIRECTS)) {
      const targetPath = to.split('?')[0].split('#')[0].replace(/\/+$/, '') || '/'
      expect(from).not.toBe(targetPath)
    }
  })
})
