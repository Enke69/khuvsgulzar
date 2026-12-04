import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  images: {
    // Every <Image> is served as-is: the pages never call /_next/image.
    unoptimized: true,
    // `unoptimized` alone does not switch off Vercel's /_next/image endpoint,
    // and old cached links (search engines, social previews) kept hitting it
    // and using up the Hobby plan's Image Optimization quota. Allowing no
    // local or remote sources makes that endpoint refuse every request.
    localPatterns: [],
    remotePatterns: [],
  },
}

export default nextConfig
