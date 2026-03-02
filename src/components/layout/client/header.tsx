'use client'

import { clientNavLinks } from '@/routes'
import AppLogo from '../app-logo'
import AuthNav from '../auth-nav'
import MobileTabBar from '../mobile-tab'
import NavMenu from '../nav-menu'

export default function ClientHeader() {
  return (
    <>
      <header className="sticky top-0 z-50 h-18 bg-white shadow-md">
        <div className="mx-auto flex h-full max-w-(--breakpoint-xl) items-center justify-between px-4 py-4 2xl:px-0">
          {/* Logo */}
          <AppLogo />

          {/* Navigation */}
          <NavMenu links={clientNavLinks} />
          {/* Auth Nav */}
          <AuthNav />
        </div>
      </header>
      {clientNavLinks && <MobileTabBar isHomepage={true} links={clientNavLinks as []} />}
    </>
  )
}
