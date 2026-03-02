'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

export default function AppLogo({ white }: { white?: boolean }) {
  const pathname = usePathname()

  const getHomePage = () => {
    if (pathname.includes('buyer')) {
      return '/buyer'
    } else if (pathname.includes('seller')) {
      return '/seller/find-work'
    } else if (pathname.includes('admin')) {
      return '/admin'
    } else {
      return '/'
    }
  }

  return (
    <div className="text-primary text-2xl font-bold">
      <Link href={getHomePage()}>
        <img
          src={`${white ? '/images/logo/logo-white.webp' : '/images/logo/logo.webp'}`}
          alt="App Logo"
          className="mr-2 inline-block h-8 w-auto rounded md:h-10"
          loading="lazy"
        />
        {/* <span className="logo-text-gradient text-2xl font-bold md:text-3xl"></span> */}
      </Link>
    </div>
  )
}
