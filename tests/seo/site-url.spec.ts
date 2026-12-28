import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const repoRoot = process.cwd()

const loadSiteUrl = async () => {
  const seo = (await import('~/constants/seo')) as { SITE_URL?: string }
  return seo.SITE_URL
}

describe('Site URL single source of truth', () => {
  it('exports SITE_URL with no trailing slash from constants/seo.ts', async () => {
    const siteUrl = await loadSiteUrl()

    expect(typeof siteUrl).toBe('string')
    expect(siteUrl).toMatch(/^https:\/\/[^/]+$/)
  })

  it('imports SITE_URL from ./constants/seo in nuxt.config.ts', () => {
    const source = readFileSync(resolve(repoRoot, 'nuxt.config.ts'), 'utf8')

    expect(source).toMatch(
      /import\s*\{[^}]*\bSITE_URL\b[^}]*\}\s*from\s*['"]\.\/constants\/seo['"]/
    )
  })

  it('uses SITE_URL as site.url in nuxt.config.ts', async () => {
    const siteUrl = await loadSiteUrl()
    expect(typeof siteUrl).toBe('string')

    const globalScope = globalThis as {
      defineNuxtConfig?: (config: unknown) => unknown
    }
    const hadGlobal = 'defineNuxtConfig' in globalScope
    const original = globalScope.defineNuxtConfig
    globalScope.defineNuxtConfig = (config) => config

    try {
      // Computed path keeps TypeScript from pulling nuxt.config.ts into the app tsconfig.
      const configPath = resolve(repoRoot, 'nuxt.config.ts')
      const { default: config } = (await import(configPath)) as {
        default: { site?: { url?: string } }
      }
      expect(config.site?.url).toBe(siteUrl)
    } finally {
      if (hadGlobal) {
        globalScope.defineNuxtConfig = original
      } else {
        delete globalScope.defineNuxtConfig
      }
    }
  })

  it('pins the public/robots.txt Sitemap line to SITE_URL', async () => {
    const siteUrl = await loadSiteUrl()
    expect(typeof siteUrl).toBe('string')

    const robots = readFileSync(
      resolve(repoRoot, 'public/robots.txt'),
      'utf8'
    )
    const sitemapLine = robots
      .split(/\r?\n/)
      .find((line) => line.trimStart().startsWith('Sitemap:'))

    expect(sitemapLine).toBeDefined()
    const sitemapUrl = (sitemapLine ?? '')
      .replace(/^\s*Sitemap:\s*/, '')
      .trim()

    expect(sitemapUrl.startsWith(siteUrl ?? '')).toBe(true)
  })
})
