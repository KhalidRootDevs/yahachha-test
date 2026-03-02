'use client'

import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuList,
  NavigationMenuTrigger
} from '@/components/ui/navigation-menu'
import useCheckActiveNav from '@/hooks/useCheckActiveNav'
import { cn } from '@/lib/utils'
import { BarChart, ChevronDown, FileText, HelpCircle, Inbox, Settings, ShoppingCart, Users, type LucideIcon } from 'lucide-react'
import Link from 'next/link'

// Map of icon names to Lucide components
const iconMap: Record<string, LucideIcon> = {
  FileText,
  Settings,
  Users,
  ShoppingCart,
  BarChart,
  HelpCircle,
  Inbox
}

export default function NavMenu({ links }: { links: any }) {
  const { checkActiveNav } = useCheckActiveNav()

  return (
    <NavigationMenu className="hidden pl-12 lg:flex">
      <NavigationMenuList className="space-x-3">
        {links.map((link: any) => {
          const isActive = checkActiveNav((link.href as string).split('?')[0])
          //   const Icon = link?.icon

          // If the link has sub-links, render a dropdown
          if (link.sub && Array.isArray(link.sub) && link.sub.length > 0) {
            return (
              <NavigationMenuItem key={link.title}>
                <NavigationMenuTrigger
                  className={cn(
                    'flex h-auto items-center gap-2 rounded-[30px] border border-transparent py-2 pr-5 pl-7 text-sm font-semibold transition-colors duration-300',
                    isActive
                      ? 'from-secondary/80 via-primary to-primary border-primary bg-linear-to-r font-semibold text-white'
                      : 'text-secondary hover:text-primary hover:border-primary'
                  )}
                >
                  <Link href={link.href as string} className="flex items-center gap-1">
                    {link.title}
                    <ChevronDown className="h-4 w-4 transition-transform group-data-[state=open]:rotate-180" />
                  </Link>
                </NavigationMenuTrigger>
                <NavigationMenuContent>
                  <div className="w-60 rounded-lg">
                    <div className="grid gap-3">
                      {link.sub.map((subLink: any) => {
                        // Get the icon component or default to FileText
                        // const IconComponent = subLink.icon && iconMap[subLink.icon] ? iconMap[subLink.icon] : FileText

                        return (
                          <Link
                            key={subLink.title}
                            href={subLink.href as string}
                            className={cn(
                              'flex items-center gap-3 rounded-md p-2 transition-colors hover:bg-gray-100',
                              checkActiveNav(subLink.href as string) ? 'text-primary bg-primary/5 font-semibold' : 'text-gray-700'
                            )}
                          >
                            {/* <div className="bg-primary/10 text-primary flex h-8 w-8 items-center justify-center rounded-md">
                              <IconComponent className="h-4 w-4" />
                            </div> */}
                            <div>
                              <div className="text-sm font-medium">{subLink.title}</div>
                              {subLink.description && <div className="line-clamp-1 text-xs text-gray-500">{subLink.description}</div>}
                            </div>
                          </Link>
                        )
                      })}
                    </div>
                  </div>
                </NavigationMenuContent>
              </NavigationMenuItem>
            )
          }

          // If the link has no sub-links, render a simple link
          return (
            <NavigationMenuItem key={link.title}>
              <Link
                href={link.href as string}
                className={cn(
                  'flex items-center gap-2 rounded-[30px] border border-transparent px-4 py-2 text-base font-semibold transition-colors duration-300 2xl:px-7',
                  isActive
                    ? 'from-secondary/80 via-primary to-primary border-primary bg-linear-to-r font-semibold text-white'
                    : 'text-secondary hover:text-primary hover:border-primary'
                )}
              >
                {/* icon */}
                {/* {Icon && (
                  <Icon
                    className={cn(
                      'size-4 transition-colors duration-300 xl:size-5',
                      isActive ? 'text-white' : 'text-[#035A41] group-hover:text-[#10B87F]'
                    )}
                  />
                )} */}

                <span
                  className={`text-[12px] whitespace-nowrap transition-colors duration-300 xl:text-sm ${isActive ? 'group-hover:text-white' : 'group-hover:text-[#10B87F]'}`}
                >
                  {' '}
                  {link.title}
                </span>
              </Link>
            </NavigationMenuItem>
          )
        })}
      </NavigationMenuList>
    </NavigationMenu>
  )
}
