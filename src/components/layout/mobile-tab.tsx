'use client'

import { cn } from '@/lib/utils'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type React from 'react'

interface NavLink {
  title: string
  href: string
  icon?: React.ComponentType<{ className?: string }>
  badge?: string
  sub?: NavLink[]
}

interface MobileTabBarProps {
  links: NavLink[]
  isHomepage?: boolean
}

export default function MobileTabBar({ links, isHomepage }: MobileTabBarProps) {
  const pathname = usePathname()

  const getIcon = (link: NavLink) => {
    if (link.icon && typeof link.icon !== 'string') {
      const IconComponent = link.icon
      return <IconComponent className="h-6 w-6" />
    }
    return null
  }

  return (
    <div className={`fixed bottom-4 z-50 w-full lg:hidden ${isHomepage ? 'xl:hidden' : 'lg:hidden'}`}>
      <div className="relative mx-4">
        {/* Background with clean white design and subtle shadow */}
        <div className="rounded-lg border border-gray-100 bg-white shadow-[0_0_10px_0_#1DBF7326]">
          {/* Navigation items */}
          <div className="relative flex h-16 items-center justify-around overflow-hidden px-4">
            {links.map((link, index) => {
              const isActive = pathname === link.href || (link.href !== '/' && pathname.startsWith(link.href))

              return (
                <Link
                  style={{
                    height: 'inherit'
                  }}
                  key={link.title}
                  href={link.href}
                  className={cn(
                    'group relative flex flex-col items-center justify-center px-1 py-2 transition-all duration-200 ease-out',
                    'hover:scale-105 active:scale-95'
                  )}
                >
                  {/* Icon container with badge support */}
                  <div className="relative mb-1">
                    <div
                      className={cn(
                        'flex items-center justify-center transition-all duration-200',
                        isActive ? 'text-gray-900' : 'text-gray-400 group-hover:text-gray-600'
                      )}
                    >
                      {getIcon(link)}
                    </div>

                    {link.badge && (
                      <div className="absolute -top-2 -right-2 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-medium text-white">
                        {link.badge}
                      </div>
                    )}
                  </div>

                  {/* Label */}
                  <span
                    className={cn(
                      'text-center text-[11px] leading-tight font-medium transition-all duration-200',
                      isActive ? 'font-semibold text-gray-900' : 'text-gray-400 group-hover:text-gray-600'
                    )}
                  >
                    {link.title}
                  </span>

                  {/* Active indicator */}
                  {isActive && (
                    <div
                      style={{
                        borderRadius: '0px 0px 5px 5px',
                        top: '-1px'
                      }}
                      className="absolute left-1/2 h-2 w-full -translate-x-1/2 transform bg-gray-900"
                    />
                  )}
                </Link>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
