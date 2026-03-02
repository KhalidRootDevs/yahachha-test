import { ToasterProvider } from '@/components/ui/toaster-provider'
import { Providers } from '@/providers'
import { disableConsoleInProduction } from '@/utils/disableConsole'
import type { Metadata } from 'next'
import { Roboto } from 'next/font/google'
import Script from 'next/script'
import NextTopLoader from 'nextjs-toploader'
import React from 'react'
import './globals.css'
import GoogleAnalytics from './google-analytics'
import GoogleTag from './google-tag'
import '/public/css/style.css'

// Disable console logs in production
disableConsoleInProduction()

const SITE_URL = process.env.SITE_URL || 'https://www.yahachha.com'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'YAHA CHHA | Nepal Freelancing Platform & Online Jobs',
  applicationName: 'YAHA CHHA',
  robots: 'index, follow',
  authors: [{ name: 'YAHA CHHA', url: SITE_URL }],
  creator: 'YAHA CHHA',
  publisher: 'YAHA CHHA',

 description:
  'Hire top Nepali freelancers or find remote jobs in Nepal. YAHA CHHA connects clients and skilled professionals with secure payments.',

  keywords: [
    'YAHACHHA',
    'YAHA CHHA',
    'Yaha Chha',
    'yahachha',
    'yaha chha',
    'Yaha Chha Nepal',
    'freelance jobs Nepal',
    'Nepal freelancing platform',
    'hire freelancers Nepal',
    'online work Nepal',
    'remote jobs Nepal',
    'online earning Nepal',
    'work from home Nepal',
    'skill marketplace Nepal',
    'IT jobs Nepal',
    'web development Nepal',
    'graphic design Nepal',
    'content writing Nepal',
    'digital marketing Nepal',
    'SEO services Nepal',
    'photographer hire Nepal',
    'video editing Nepal',
    'data entry jobs Nepal',
    'virtual assistant Nepal'
  ],

  alternates: {
    canonical: SITE_URL
  },

  openGraph: {
    type: 'website',
    url: SITE_URL,
    siteName: 'YAHA CHHA',
    title: 'YAHA CHHA – Nepal Freelancing Platform for Online Jobs, Skills & Remote Work',
    description: 'Find freelance jobs in Nepal with YAHA CHHA. Work online from home or hire skilled Nepali freelancers.',
    images: [
      {
        url: `${SITE_URL}/images/logo/logo.webp`,
        width: 1200,
        height: 630,
        alt: 'YAHA CHHA – Freelancing Platform Nepal'
      }
    ]
  },

  twitter: {
    card: 'summary_large_image',
    site: '@yahachha0',
    creator: '@rootdevs_',
    title: 'YAHA CHHA – Nepal Freelancing Platform for Online Jobs',
    description: 'Find freelance jobs in Nepal with YAHA CHHA. Secure payments, verified freelancers & online opportunities.',
    images: [`${SITE_URL}/images/logo/logo-white.webp`]
  }
}

const roboto = Roboto({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700']
})

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const orgJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'YAHA CHHA',
    url: SITE_URL,
    logo: `${SITE_URL}/images/logo/logo.webp`,
    sameAs: [
      'https://facebook.com/yahachha0',
      'https://instagram.com/yahachha0',
      'https://twitter.com/yahachha0',
      'https://tiktok.com/@yahachha',
      'https://youtube.com/@yahachha',
      'https://linkedin.com/company/yahachha'
    ],
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: '+977 23591379',
      email: 'csd@yahachha.com',
      contactType: 'customer support'
    }
  }

  const websiteJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'YAHA CHHA',
    url: SITE_URL,
    potentialAction: {
      '@type': 'SearchAction',
      target: `${SITE_URL}/search?q={search_term_string}`,
      'query-input': 'required name=search_term_string'
    }
  }

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/favicon.ico" />

        {/* Google Site Verification */}
        <meta name="google-site-verification" content="UoCCyBh1hDavqhdUpaz4m1oHrqdz_sevWS1oSLqjTO4" />

        {/* ✔ JSON-LD */}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }} />
      </head>

      <body className={roboto.className}>
        <NextTopLoader color="#02958a" showSpinner={false} />

        <Providers>{children}</Providers>
        <ToasterProvider />

        {/* Global Scripts */}
        <GoogleTag />
        <GoogleAnalytics />

        {/* Google Login Script */}
        <Script src="https://accounts.google.com/gsi/client" strategy="beforeInteractive" />
      </body>
    </html>
  )
}
