import LoginForm from '@/components/forms/auth/login-form'
import SocialAuth from '@/components/forms/auth/social-auth'
import { House } from 'lucide-react'
import Link from 'next/link'

export default function LoginPage() {
  return (
    <div className="mx-auto my-4 min-h-125 rounded-xl border border-gray-200 bg-white p-2 sm:my-6 sm:min-h-137.5 sm:rounded-2xl md:my-8 md:min-h-150 md:rounded-2xl lg:min-h-[66vh] xl:max-w-5xl xl:rounded-3xl 2xl:max-w-(--breakpoint-xl)">
      <div className="grid grid-cols-1 lg:grid-cols-2">
        {/* Left side with background image - hidden on mobile, visible on large screens */}
        <div className="relative hidden w-full border bg-[url('/images/auth.webp')] bg-cover bg-center bg-no-repeat shadow md:max-w-md md:rounded-2xl lg:block lg:min-h-[66vh] lg:max-w-full xl:rounded-3xl">
          {/* <div
            className="bg-opacity-65 absolute inset-0 z-10 h-full w-full rounded-3xl"
            style={{
              background: 'linear-gradient(180deg, rgba(255,255,255,0) 53%, rgba(0,0,0,0.6783088235294117) 100%)'
            }}
          ></div> */}
          {/* <div className="relative z-20 flex h-full max-w-[380px] flex-col justify-end p-5 text-white md:gap-2 lg:gap-5">
            <h2 className="flex flex-col text-2xl font-extrabold sm:text-3xl md:text-4xl lg:text-5xl 2xl:text-6xl">
              <span>Get</span> <span>Everything</span> <span>You want</span>
            </h2>
            <p className="text-xs text-white sm:text-sm">
              You can get everything you want if you work hard, trust the process and stick to the plan
            </p>
          </div> */}

          {/* Logo */}
          {/* <div className="absolute top-5 left-5 z-30">
            <AppLogo white={true} />
          </div> */}
        </div>

        {/* Mobile background image - only visible on mobile */}
        <div className="relative mb-4 h-45 w-full rounded-xl border bg-[url('/images/auth.webp')] bg-cover bg-center bg-no-repeat shadow sm:h-55 sm:rounded-2xl lg:hidden">
          {/* <div
            className="bg-opacity-65 absolute inset-0 z-10 h-full w-full rounded-xl sm:rounded-2xl"
            style={{
              background: 'linear-gradient(180deg, rgba(255,255,255,0) 53%, rgba(0,0,0,0.6783088235294117) 100%)'
            }}
          ></div>
          
          <div className="relative z-20 flex h-full flex-col justify-end p-4 text-white">
            <h2 className="text-2xl font-bold sm:text-3xl">Get Everything You want</h2>
            <p className="mt-1 text-xs text-white">Work hard, trust the process, stick to the plan</p>
          </div>
        
          <div className="absolute top-1/2 left-1/2 z-30 -translate-x-1/2 -translate-y-1/2 transform pb-4">
            <AppLogo white={true} />
          </div> */}
        </div>

        {/* Right side with login form */}
        <div className="lg:pl-4">
          <div className="relative pt-0 pb-5 text-center sm:py-4 md:py-5">
            <Link
              href={'/'}
              className="bg-primary/10 text-primary absolute top-5 left-4 rounded-md p-2 transition-all duration-300 hover:bg-teal-900 hover:text-white md:top-10 md:left-36 lg:top-8 lg:left-6 xl:left-22 2xl:left-25"
              aria-label="Go to home page"
            >
              <House size={20} />
            </Link>
            <h1 className="my-2 text-xl font-bold sm:text-2xl">Login</h1>
            <p className="text-sm sm:text-base">
              New user?{' '}
              <Link className="text-primary font-bold underline" href={'/auth/register'}>
                Create an account
              </Link>{' '}
            </p>
          </div>
          <LoginForm />
          <div className="mx-auto my-4 flex max-w-sm items-center px-4">
            <div className="grow border-t border-gray-200" />
            <span className="mx-4 text-gray-400">or</span>
            <div className="grow border-t border-gray-200" />
          </div>

          <SocialAuth />
        </div>
      </div>
    </div>
  )
}
