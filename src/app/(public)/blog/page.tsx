import fetchData from '@/lib/fetch'
import { createMetadata } from '@/lib/metadata'
import { cookies } from 'next/headers'
import Image from 'next/image'
import BlogPage from './_component/blogPage'

export async function generateMetadata() {
  return createMetadata({
    title: 'YAHA CHHA Blog – Freelancing, Online Jobs & Remote Work in Nepal',
    description:
      'Read freelancing tips, remote work guides, and the latest updates from YAHA CHHA – Nepal’s freelancing platform for online jobs and digital skills.',
    url: 'https://www.yahachha.com/blog',
    image: 'https://www.yahachha.com/images/logo/logo-white.webp',
    alternates: {
      canonical: 'https://www.yahachha.com/blog'
    }
  })
}

export default async function BLogPage() {
  const cookieStore = await cookies()
  const limit = 6

  try {
    const [featuredBlog, newAndAllBlog]: any = await Promise.all([
      fetchData(`/blog-web?featured=true&published=true`, {
        exHeader: {
          cookie: cookieStore.toString()
        }
      }),
      fetchData(`/blog-web?featured=false&published=true&limit=${limit}`, {
        exHeader: {
          cookie: cookieStore.toString()
        }
      })
    ])

    if (
      newAndAllBlog?.data?.newBlogs?.length === 0 &&
      newAndAllBlog?.data?.blogs?.totalDocs === 0 &&
      featuredBlog?.data?.blogs?.totalDocs === 0
    ) {
      return (
        <div className="flex h-[calc(100vh-70px)] flex-col items-center justify-center text-center">
          <Image src="/images/no-data.gif" alt="No blogs" className="mb-6 w-48" width={192} height={192} quality={60} />
          <h2 className="mb-2 text-xl font-semibold">No Blog Posts Yet</h2>
          <p className="text-gray-700">Looks like we haven't published any blogs yet. Please check back later!</p>
        </div>
      )
    }
    return (
      <BlogPage
        newPosts={newAndAllBlog?.data?.newBlogs}
        allPosts={newAndAllBlog?.data?.blogs?.docs}
        featuredPosts={featuredBlog?.data?.blogs?.docs}
      />
    )
  } catch (error: any) {
    return (
      <div
        style={{
          margin: '2rem auto',
          maxWidth: 500,
          padding: '2rem',
          border: '1px solid #f44336',
          borderRadius: 8,
          background: '#fff0f0',
          color: '#b71c1c',
          textAlign: 'center'
        }}
      >
        <h2>Something went wrong</h2>
        <p>
          Sorry, we couldn't load the blog posts right now.
          <br />
          Please try again later.
        </p>
        <pre
          style={{
            marginTop: '1rem',
            fontSize: '0.9em',
            color: '#d32f2f',
            background: '#fff5f5',
            padding: '0.5rem',
            borderRadius: 4,
            overflowX: 'auto'
          }}
        >
          {/* {error?.message || 'Unknown error'} */}
        </pre>
      </div>
    )
  }
}
