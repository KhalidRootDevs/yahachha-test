import { Metadata } from 'next'

type OpenGraphType =
  | 'website'
  | 'article'
  | 'book'
  | 'profile'
  | 'music.song'
  | 'music.album'
  | 'music.playlist'
  | 'music.radio_station'
  | 'video.movie'
  | 'video.episode'
  | 'video.tv_show'
  | 'video.other'

type CustomMetadata = {
  title?: string
  description?: string
  url?: string // canonical + open graph URL
  image?: string
  imageAlt?: string
  tags?: string[]
  category?: string[]
  type?: OpenGraphType
  publishedTime?: string
  modifiedTime?: string
}

type MetadataConfig = Omit<Metadata, keyof CustomMetadata> & CustomMetadata

export function createMetadata({
  title,
  description,
  url, // do NOT set default here
  image = 'https://www.yahachha.com/images/logo/logo-white.webp',
  imageAlt = 'YAHA CHHA',
  tags = [],
  category = [],
  type = 'website',
  publishedTime,
  modifiedTime,
  ...props
}: MetadataConfig): Metadata {
  const defaultTitle = 'YAHA CHHA – Nepal Freelancing Platform for Online Jobs, Skills & Remote Work'
  const defaultDescription =
    'Find freelance jobs in Nepal with YAHA CHHA. Hire skilled Nepali freelancers or work online from home. Secure payments, verified profiles, and opportunities in design, tech, writing, marketing & more.'

  const fullTitle = title || defaultTitle
  const fullDescription = description || defaultDescription

  return {
    title: fullTitle,
    description: fullDescription,

    // 🔥 Canonical must be present only when provided
    ...(url && {
      alternates: {
        canonical: url
      }
    }),

    openGraph: {
      title: fullTitle,
      description: fullDescription,
      ...(url && { url }),
      siteName: 'YAHA CHHA',
      images: [
        {
          url: image,
          width: 1200,
          height: 630,
          alt: imageAlt
        }
      ],
      locale: 'en_NP',
      type
    },

    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description: fullDescription,
      images: [image]
    },

    keywords: [...tags, ...category],

    icons: {
      icon: '/favicon.ico'
    },

    other: {
      ...(tags.length > 0 && { 'article:tag': tags }),
      ...(category.length > 0 && { 'article:section': category[0] }),
      ...(publishedTime && { 'article:published_time': publishedTime }),
      ...(modifiedTime && { 'article:modified_time': modifiedTime })
    },

    ...props
  }
}
