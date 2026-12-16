import { defineConfig, loadEnv } from 'vite'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { ogCacheKey, repoCount } from './scripts/build-facts.js'

// Public site identifier (visible in page source), not a secret. Committed so a
// clean clone still reports; VITE_CF_BEACON_TOKEN overrides it.
const CF_BEACON_TOKEN = '0a447798cbdb4e3f9f269db18da4c49d'

// build only: the site is registered to its Netlify hostname, so a beacon from
// localhost just logs a CORS error. type="module" matches Cloudflare's snippet.
function cloudflareAnalytics(token) {
  return {
    name: 'cloudflare-analytics',
    apply: 'build',
    transformIndexHtml() {
      if (!token) return
      return [
        {
          tag: 'script',
          attrs: {
            type: 'module',
            src: 'https://static.cloudflareinsights.com/beacon.min.js',
            'data-cf-beacon': JSON.stringify({ token }),
          },
          injectTo: 'body',
        },
      ]
    },
  }
}

// Puts src/loader.html at the top of <body> so it paints before any script.
function loadingScreen() {
  const markup = readFileSync(
    resolve(import.meta.dirname, 'src/loader.html'),
    'utf8',
  )
  return {
    name: 'loading-screen',
    transformIndexHtml: (html) =>
      html.replace(/<body[^>]*>/, (open) => open + markup),
  }
}

// Every deploy rebuilds every page, so the build date is the last-modified date.
function sitemapLastmod() {
  let outDir
  return {
    name: 'sitemap-lastmod',
    apply: 'build',
    configResolved(config) {
      outDir = config.build.outDir
    },
    closeBundle() {
      const file = resolve(outDir, 'sitemap.xml')
      if (!existsSync(file)) return
      const day = new Date().toISOString().slice(0, 10)
      writeFileSync(file, readFileSync(file, 'utf8').replace(/(<\/loc>)/g, `$1\n    <lastmod>${day}</lastmod>`))
    },
  }
}

// Rewrites og:image / twitter:image to ?v=<content hash>, per image: link
// previews are cached hard and cannot be purged, so the URL must change with the bytes.
function ogCacheBusting() {
  return {
    name: 'og-cache-busting',
    async transformIndexHtml(html) {
      for (const file of new Set(html.match(/og(?:-\w+)?\.png(?=\?v=)/g))) {
        const key = await ogCacheKey(file)
        html = html.replaceAll(new RegExp(`\\b${file}\\?v=[^"']*`, 'g'), `${file}?v=${key}`)
      }
      return html
    },
  }
}

// Preloads the upright display face so the request starts while the HTML is
// still being read. `crossorigin` must match how fonts are fetched or the
// preload is ignored. The hashed filename is read from the bundle, not hardcoded.
function preloadDisplayFont(pattern) {
  return {
    name: 'preload-display-font',
    apply: 'build',
    transformIndexHtml(html, ctx) {
      const file = Object.keys(ctx.bundle ?? {}).find((name) =>
        pattern.test(name),
      )
      if (!file) return
      return [
        {
          tag: 'link',
          attrs: {
            rel: 'preload',
            as: 'font',
            type: 'font/woff2',
            href: `/${file}`,
            crossorigin: '',
          },
          injectTo: 'head-prepend',
        },
      ]
    },
  }
}

export default defineConfig(async ({ isSsrBuild, mode }) => ({
  plugins: [
    react(),
    tailwindcss(),
    cloudflareAnalytics(
      loadEnv(mode, import.meta.dirname, '').VITE_CF_BEACON_TOKEN ||
        CF_BEACON_TOKEN,
    ),
    loadingScreen(),
    ogCacheBusting(),
    sitemapLastmod(),
    preloadDisplayFont(/archivo-latin-wght-normal-[\w-]+\.woff2$/),
  ],
  define: {
    __REPO_COUNT__: await repoCount(),
    __BUILT_AT__: JSON.stringify(new Date().toISOString()),
  },
  build: {
    // The SSR pass takes its entry from the CLI, so multi-page input is client-only.
    rollupOptions: isSsrBuild
      ? {}
      : {
        // Case studies are separate entries, not router routes.
        input: {
          main: resolve(import.meta.dirname, 'index.html'),
          gravlang: resolve(import.meta.dirname, 'gravlang/index.html'),
          talkspace: resolve(import.meta.dirname, 'talkspace/index.html'),
          playdex: resolve(import.meta.dirname, 'playdex/index.html'),
        },
      },
  },
  server: {
    port: Number(process.env.PORT) || 5173,
  },
}))
