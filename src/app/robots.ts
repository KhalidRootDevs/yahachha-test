import { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/admin/', '/mobile/', '/_next/', '/.next/']
      }
    ],
    sitemap: 'https://www.yahachha.com/sitemap.xml'
  }
}
