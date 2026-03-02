import Error from '@/components/error/Error'
import fetchData from '@/lib/fetch'
import { createMetadata } from '@/lib/metadata'
import { getCookie } from '@/lib/seterAndGeterCookies'
import { buildImagePathServer } from '@/utils/buildImagePath'
import { cookies } from 'next/headers'
import BlogDetails from './_components/blogDetails'

export async function generateMetadata({ params }: { params: Promise<{ slugId: string; slug: string }> }) {
  const { slugId, slug } = await params
  const cookieStore = await cookies()
  const getCookieFingerprint = await getCookie('fingerprint')

  try {
    const blogDetails: any = await fetchData(`/blog/${slugId}/${slug}`, {
      exHeader: {
        cookie: cookieStore.toString(),
        fingerprint: getCookieFingerprint
      }
    })
    const imageUrl = await buildImagePathServer(blogDetails.data?.blog?.image)

    return createMetadata({
      title: blogDetails?.data?.blog?.metaTitle || blogDetails?.data?.blog.title,
      description: blogDetails?.data?.blog?.metaDescription || blogDetails?.data?.blog.content,
      url: `https://www.yahachha.com/blog/${slugId}/${slug}`,
      image: imageUrl || 'https://www.yahachha.com/images/logo/logo-white.webp',
      tags: blogDetails?.data?.blog?.tags || [],
      category: blogDetails?.data?.blog?.category || [],
      imageAlt: blogDetails?.data?.blog?.imageAlt || blogDetails?.data?.blog?.metaTitle || blogDetails?.data?.blog.title || '',
      alternates: {
        canonical: `https://www.yahachha.com/blog/${slugId}/${slug}`
      }
    })
  } catch {}
}

export default async function page({ params }: { params: Promise<{ slugId: string; slug: string }> }) {
  try {
    const { slugId, slug } = await params
    const cookieStore = await cookies()
    const getCookieFingerprint = await getCookie('fingerprint')

    const blogDetails: any = await fetchData(`/blog/${slugId}/${slug}`, {
      exHeader: {
        cookie: cookieStore.toString(),
        fingerprint: getCookieFingerprint
      }
    })
    if (blogDetails.status_code === 200) {
      return <BlogDetails data={blogDetails.data} />
    } else {
      return <Error />
    }
  } catch (error) {
    return <Error />
  }
}
