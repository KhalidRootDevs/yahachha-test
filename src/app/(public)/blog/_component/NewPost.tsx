import { formatRelativeTime } from '@/lib/utils'
import { cn } from '@/lib/utils'
import { PublicRoute } from '@/routes/routes'
import Link from 'next/link'
import NewPostCard from './NewPostCard'

export default function NewPost({ newPosts }: { newPosts: any }) {
  return (
    <div className="mb-7">
      <h2 className="mb-4 text-center text-2xl font-bold text-gray-900 md:mb-6 md:text-start md:text-xl">New Post</h2>

      <div className="grid grid-cols-2 grid-rows-2 gap-4 md:grid-cols-7 md:grid-rows-1">
        {newPosts.map((post: any, index: number) => (
          <Link
            href={PublicRoute.blogDetails(post.slug_id as string, post.slug as string)}
            key={post.id}
            style={{
              animationDelay: `${index * 100}ms`,
              animationFillMode: 'both'
            }}
            className={cn(
              index === 0 || index === 2
                ? 'col-span-2 min-[500px]:col-span-1 md:col-span-2'
                : 'col-span-2 col-start-1 row-start-1 md:col-span-3 md:col-start-3',
              `animate-in fade-in transform transition-all duration-500 ease-out hover:scale-[1.02]`
            )}
          >
            <NewPostCard
              id={post.id}
              image={post.image}
              title={post.title}
              date={formatRelativeTime(post.createdAt)}
              type={index === 0 || index === 2 ? 'primary' : 'secondary'}
            />
          </Link>
        ))}
      </div>
    </div>
  )
}
