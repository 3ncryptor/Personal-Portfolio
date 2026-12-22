import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // buildPlan §4: Cache Components (with Partial Prefetching, as the 16.5 docs require) and the React Compiler
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  // footer paintings: AVIF first, then WebP (buildPlan §8.8)
  images: { formats: ['image/avif', 'image/webp'] },
  // /writing/<slug>.md serves the post's public Markdown (buildPlan §9.4)
  rewrites() {
    return Promise.resolve([{ source: '/writing/:slug.md', destination: '/api/md/:slug' }])
  }
}

export default nextConfig
