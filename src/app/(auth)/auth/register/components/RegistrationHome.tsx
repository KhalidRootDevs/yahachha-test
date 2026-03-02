'use client'
import RegisterForm from '@/components/forms/auth/register-form'
import SocialAuth from '@/components/forms/auth/social-auth'
import { House } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import RoleCheck from '../RoleCheck'

export default function RegisterPage() {
  const [role, setRole] = useState<string | null>(null)
  const [checkedBox, setCheckedBox] = useState({
    checked: false,
    type: '' as 'buyer' | 'seller',
    createActive: false
  })

  const handleCheckboxClick = (type: 'buyer' | 'seller') => {
    const { pathname, search } = window.location
    window.history.replaceState(null, '', `${pathname}${search}#${type}`)
    setCheckedBox(prevState => ({
      ...prevState,
      checked: prevState.type === type ? !prevState.checked : true,
      type
    }))
  }

  function handleSubmit() {
    if (checkedBox.checked) {
      setCheckedBox(prevState => ({
        ...prevState,
        createActive: true
      }))
    } else {
      alert('select your position')
    }
  }

  useEffect(() => {
    const hash = window.location.hash.replace('#', '')

    if (hash === 'buyer' || hash === 'seller') {
      setRole(hash)

      setCheckedBox({
        checked: true,
        type: hash,
        createActive: false
      })
    }
  }, [])

  return (
    <div className="mx-auto my-4 min-h-[500px] rounded-xl border border-gray-200 bg-white p-2 sm:my-6 sm:min-h-[550px] sm:rounded-2xl md:my-8 md:min-h-[600px] md:rounded-2xl lg:min-h-[66vh] xl:max-w-5xl xl:rounded-3xl 2xl:max-w-(--breakpoint-xl)">
      <div className="grid h-full grid-cols-1 lg:min-h-[640px] lg:grid-cols-2">
        <div className='relative w-full rounded-3xl bg-[url("/images/auth.webp")] bg-cover bg-center bg-no-repeat lg:min-h-[640px] lg:border lg:shadow'>
          {/* <div
            className="bg-opacity-65 absolute inset-0 z-10 h-full w-full rounded-3xl"
            style={{
              background: 'linear-gradient(180deg, rgba(255,255,255,0) 53%, rgba(0,0,0,0.6783088235294117) 100%)'
            }}
          ></div> */}
          {/* <div className="relative z-20 flex h-full max-w-[380px] flex-col justify-end gap-2 p-5 text-white lg:gap-5">
            <h2 className="flex flex-col text-2xl font-extrabold sm:text-3xl md:text-4xl lg:text-5xl 2xl:text-6xl">
              <span>Get</span> <span>Everything</span> <span>You want</span>
            </h2>
            <p className="text-xs text-white">You can get everything you want if you work hard, trust the process and stick to the plan </p>
          </div> */}

          {/* Logo */}
          {/* <div className="absolute top-5 right-4 z-30 lg:top-5 lg:left-5">
            <AppLogo white={true} />
          </div> */}
        </div>
        {checkedBox.createActive ? (
          <div className="relative mx-auto w-full max-w-md">
            {/* Home button positioned absolutely in the top left */}

            <Link
              href={'/'}
              className="bg-primary/10 text-primary absolute top-5 left-4 rounded-md p-2 transition-all duration-300 hover:bg-teal-900 hover:text-white sm:top-10 md:left-10 lg:top-8"
              aria-label="Go to home page"
            >
              <House size={20} />
            </Link>

            <div className="pt-5 pb-2 text-center md:py-5">
              <h1 className="text-xl font-bold md:text-2xl">Register</h1>
              <p className="mt-2 sm:mt-0">
                Already have an account?{' '}
                <Link className="text-primary underline" href={'/auth/login'}>
                  Login
                </Link>
              </p>
            </div>

            <RegisterForm role={checkedBox.type} />
            <div className="mb-4 flex items-center px-4">
              <div className="grow border-t border-gray-200" />
              <span className="mx-4 text-gray-400">or</span>
              <div className="grow border-t border-gray-200" />
            </div>
            <SocialAuth role={checkedBox.type} />
          </div>
        ) : (
          <RoleCheck handleSubmit={handleSubmit} checkedBox={checkedBox} handleCheckboxClick={handleCheckboxClick} />
        )}
      </div>
    </div>
  )
}
