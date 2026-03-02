'use client'

import { useAuth } from '@/hooks/use-auth'
import Link from 'next/link'
import { useState } from 'react'
import RegistrationComingSoonModal from '../custom/registration-coming-soon-modal'
import { LoginIcon, UserIcon } from './client/_component/image'
import UserNav from './user-nav'

export default function AuthNav() {
  const { isAuthenticated } = useAuth()

  const [open, setOpen] = useState(false)

  return (
    <>
      {!isAuthenticated ? (
        <div className="flex items-center space-x-4">
          <button className="hidden md:block">
            <Link
              href={'/auth/register'}
              className="border-secondary text-secondary flex items-center justify-center gap-2 rounded-[30px] border px-6 py-2.5 text-[15px] font-medium md:justify-baseline"
            >
              <span>
                <UserIcon />
              </span>
              Register
            </Link>
            {/* <div
              onClick={() => setOpen(true)}
              // href={'/auth/register'}
              className="flex items-center gap-2 rounded-[30px] border border-[#035A41] px-8 py-2.5 font-medium text-[#035A41]"
            >
              <span>
                <UserIcon />
              </span>
              Register
            </div> */}
          </button>
          <button>
            <Link
              href={'/auth/login'}
              className="from-secondary/80 via-primary to-primary border-primary flex items-center justify-center gap-2 rounded-[30px] border bg-linear-to-r px-6 py-2.5 text-[15px] font-medium text-white md:justify-baseline"
            >
              <span>
                <LoginIcon />
              </span>
              Login
            </Link>
          </button>
        </div>
      ) : (
        <UserNav />
      )}

      <RegistrationComingSoonModal
        isOpen={open}
        onClose={() => {
          setOpen(false)
        }}
      />
    </>
  )
}
