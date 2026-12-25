import type { NextConfig } from 'next'

const isDev = process.env.NODE_ENV === 'development'

/**
 * Static CSP (buildPlan §11). Nonces would force every page to render per request, which Cache
 * Components' static shells cannot do, so inline scripts are allowed (Next's documented setup
 * without nonces). Everything the browser loads comes from this origin: fonts are self-hosted,
 * analytics posts to /_vercel/insights, GitHub stars are fetched on the server.
 */
const CSP = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "media-src 'self'",
  "connect-src 'self'",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isDev ? [] : ['upgrade-insecure-requests'])
].join('; ')

const SECURITY_HEADERS = [
  { key: 'Content-Security-Policy', value: CSP },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()'
  },
  // No includeSubDomains/preload until the custom domain (Q2) is settled.
  { key: 'Strict-Transport-Security', value: 'max-age=63072000' }
]

// Only people who open the network tab see these. The real framework header is switched off below.
const HELLO_HEADERS = [
  { key: 'X-Hello', value: 'You read response headers. So do I. Try /robots.txt next.' },
  { key: 'X-Powered-By', value: 'kulhad chai' }
]

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // buildPlan §4: Cache Components (with Partial Prefetching, as the 16.5 docs require) and the React Compiler
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  // footer paintings: AVIF first, then WebP (buildPlan §8.8)
  images: { formats: ['image/avif', 'image/webp'] },
  // /writing/<slug>.md serves the post's public Markdown (buildPlan §9.4)
  headers() {
    return Promise.resolve([
      { source: '/:path*', headers: [...SECURITY_HEADERS, ...HELLO_HEADERS] }
    ])
  },
  redirects() {
    // the fake login (/wp-admin) catches the other URL every scanner tries first
    return Promise.resolve([
      { source: '/wp-login.php', destination: '/wp-admin', permanent: false }
    ])
  },
  rewrites() {
    return Promise.resolve([{ source: '/writing/:slug.md', destination: '/api/md/:slug' }])
  }
}

export default nextConfig
