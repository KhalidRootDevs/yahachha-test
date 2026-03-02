/** @type {import('next').NextConfig} */
const nextConfig = {
  // Keep trailing slashes consistent (false = no trailing slash)
  trailingSlash: false,

  // Redirect non-canonical hosts to canonical host (www.yahachha.com)
  async redirects() {
    return [
      // Redirect non-www -> www (www.yahachha.com is canonical)
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'yahachha.com' }],
        destination: 'https://www.yahachha.com/:path*',
        permanent: true
      },
      // Redirect any *.vercel.app -> canonical
      {
        source: '/:path*',
        has: [{ type: 'host', value: ':sub.vercel.app' }],
        destination: 'https://www.yahachha.com/:path*',
        permanent: true
      },
      // Redirect trailing slashes (if trailingSlash: false, redirect /path/ -> /path)
      // Note: Only redirect if path has trailing slash and is not root
      {
        source: '/:path+/',
        destination: '/:path+',
        permanent: true
      }
    ]
  },

  // Add noindex headers for preview/staging environments
  async headers() {
    return [
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'yahachha-frontend-yaha-chha.vercel.app' }],
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }]
      },
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'staging.yahachha.com' }],
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }]
      },
      // Noindex any vercel.app preview deployments
      {
        source: '/:path*',
        has: [{ type: 'host', value: ':sub.vercel.app' }],
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }]
      }
    ]
  },

  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**'
      }
    ]
  },
  crossOrigin: 'anonymous'
}

export default nextConfig
