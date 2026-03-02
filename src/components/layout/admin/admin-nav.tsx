// 'use client'

// import { ChevronDown, Layers, LayoutGrid, User, Wallet, type LucideIcon } from 'lucide-react'
// import Link from 'next/link'
// import { usePathname, useSearchParams } from 'next/navigation'
// import * as React from 'react'

// import { checkDefaultValue, checkMultipleServicesAccess, ServiceProps } from '@/app/(admin)/permission/permission'
// import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
// import {
//   Sidebar,
//   SidebarContent,
//   SidebarHeader,
//   SidebarMenu,
//   SidebarMenuButton,
//   SidebarMenuItem,
//   SidebarMenuSub,
//   SidebarMenuSubButton,
//   SidebarMenuSubItem,
//   useSidebar
// } from '@/components/ui/sidebar'
// import { cn } from '@/lib/utils'
// import AppLogo from '../app-logo'

// interface NavItem {
//   href: string
//   label: string
//   icon: LucideIcon
//   exact?: boolean
// }

// interface NavSection {
//   title: string
//   icon: LucideIcon
//   links: Omit<NavItem, 'icon' | 'exact'>[]
// }

// const mainNavLinks: NavItem[] = [{ href: '/admin', label: 'Dashboard', icon: LayoutGrid, exact: true }]

// const navSections: NavSection[] = [
//   {
//     title: 'Content Management',
//     icon: Layers,
//     links: [
//       { href: '/admin/all-job', label: 'All Job' },
//       { href: '/admin/categories', label: 'Categories' },
//       { href: '/admin/banners', label: 'Banner' },
//       { href: '/admin/blog', label: 'Blog' }
//     ]
//   },
//   {
//     title: 'User Management',
//     icon: User,
//     links: [
//       { href: '/admin/users?role=buyer', label: 'Buyer' },
//       { href: '/admin/users?role=seller', label: 'Seller' },
//       { href: '/admin/admins', label: 'Admin' },
//       // { href: '/admin/system-logs', label: 'System Logs' },
//       { href: '/admin/kyc', label: 'Kyc Verification' }
//     ]
//   },
//   {
//     title: 'Payment Management',
//     icon: Wallet,
//     links: [
//       { href: '/admin/bill', label: 'Payment (Bill)' },
//       { href: '/admin/subscription', label: 'Subscription' },
//       { href: '/admin/boost-profile', label: 'Boost Profile' },
//       { href: '/admin/boost-project', label: 'Boost Project' },
//       { href: '/admin/bid-points', label: 'Bid Points' },
//       { href: '/admin/commissions', label: 'Commissions' },
//       { href: '/admin/withdraw-proposal', label: 'Payout' }
//     ]
//   },
//   {
//     title: 'Help & Support',
//     icon: LayoutGrid,
//     links: [
//       { href: '/admin/disputes', label: 'Dispute' },
//       { href: '/admin/contacts', label: 'Contact' },
//       { href: '/admin/faq', label: 'FAQ' }
//     ]
//   }
// ]

// const settingsNavLink: NavItem = {
//   href: '/admin/settings',
//   label: 'General Settings',
//   icon: LayoutGrid
// }

// export default function AdminSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
//   const pathname = usePathname()
//   const searchParams = useSearchParams()
//   const { state: sidebarState } = useSidebar()
//   const defaultOpenSections = navSections.map(section => section.title)
//   const [openCollapsibles, setOpenCollapsibles] = React.useState<string[]>(defaultOpenSections)

//   const toggleCollapsible = (title: string) => {
//     setOpenCollapsibles(prev => (prev.includes(title) ? prev.filter(s => s !== title) : [...prev, title]))
//   }

//   // Helper function to check if a link is active
//   const isLinkActive = (href: string) => {
//     const [path, query] = href.split('?')
//     const isPathMatch = pathname.startsWith(path)

//     if (!isPathMatch) return false

//     if (!query) return true

//     const currentRole = searchParams.get('role')
//     const linkRole = new URLSearchParams(query).get('role')

//     return currentRole === linkRole
//   }

//   return (
//     <Sidebar collapsible="offcanvas" {...props} className="m-3 w-64 rounded-2xl border-none bg-[#F7F7F7]">
// <SidebarHeader className="flex h-16 items-center justify-center px-4 lg:px-6">
//   <AppLogo />
// </SidebarHeader>
//       <SidebarContent className="py-4">
//         <SidebarMenu className="space-y-1 pr-2 pl-0">
//           {mainNavLinks.map(link => {
//             const isActive = link.exact ? pathname === link.href : pathname.startsWith(link.href)
//             return (
//               dashboard[link.label as keyof typeof checkMultipleServices]?.status && (
//                 <SidebarMenuItem key={link.href}>
//                   <SidebarMenuButton asChild isActive={isActive} className="gap-3">
//                     <Link href={link.href}>
//                       <link.icon className={cn('h-4 w-4 shrink-0')} />
//                       {sidebarState === 'expanded' && <span>{link.label}</span>}
//                     </Link>
//                   </SidebarMenuButton>
//                 </SidebarMenuItem>
//               )
//             )
//           })}

//           {navSections.map(section => {
//             const isSectionActive = section.links.some(link => isLinkActive(link.href))
//             const isOpen = openCollapsibles.includes(section.title)
//             return (
//               checkSubAllActive(section.links) && (
//                 <Collapsible key={section.title} open={isOpen} onOpenChange={() => toggleCollapsible(section.title)}>
//                   <SidebarMenuItem className="space-y-0.5">
//                     <CollapsibleTrigger asChild>
//                       <SidebarMenuButton className="gap-3">
//                         <section.icon
//                           className={cn('h-4 w-4 shrink-0', isSectionActive && !isOpen ? 'text-brand-active-text' : 'text-brand-icon')}
//                         />
//                         {sidebarState === 'expanded' && <span className="flex-1 text-left text-nowrap">{section.title}</span>}
//                         {sidebarState === 'expanded' && (
//                           <ChevronDown className={cn('h-4 w-4 shrink-0 transition-transform duration-200', isOpen && 'rotate-180')} />
//                         )}
//                       </SidebarMenuButton>
//                     </CollapsibleTrigger>
//                     <CollapsibleContent>
//                       {sidebarState === 'expanded' && (
//                         <SidebarMenuSub className="border-l-slate-300 pl-5">
//                           {section.links.map(link => {
//                             const isActive = isLinkActive(link.href)
//                             return (
//                               checkMenuPermission(link.label) && (
//                                 <SidebarMenuSubItem key={link.href}>
//                                   <SidebarMenuSubButton
//                                     asChild
//                                     isActive={isActive}
//                                     className={cn('w-full justify-start rounded-md px-3 py-2 text-sm')}
//                                   >
//                                     <Link href={link.href}>{link.label}</Link>
//                                   </SidebarMenuSubButton>
//                                 </SidebarMenuSubItem>
//                               )
//                             )
//                           })}
//                         </SidebarMenuSub>
//                       )}
//                     </CollapsibleContent>
//                   </SidebarMenuItem>
//                 </Collapsible>
//               )
//             )
//           })}

//           {checkDefaultValue()?.value && (
//             <SidebarMenuItem>
//               <SidebarMenuButton asChild isActive={pathname.startsWith(settingsNavLink.href)} className="gap-3">
//                 <Link href={settingsNavLink.href}>
//                   <settingsNavLink.icon className={cn('h-4 w-4 shrink-0')} />
//                   {sidebarState === 'expanded' && <span>{settingsNavLink.label}</span>}
//                 </Link>
//               </SidebarMenuButton>
//             </SidebarMenuItem>
//           )}
//         </SidebarMenu>
//       </SidebarContent>
//     </Sidebar>
//   )
// }
// // ============permission===view============

// const serviceMap: Record<string, string> = {
//   Category: 'Categories',
//   Banners: 'Banner',
//   Blog: 'Blog',
//   buyer: 'Buyer',
//   seller: 'Seller',
//   kyc: 'Kyc Verification',
//   Admins: 'Admin',
//   'Payment (Bill)': 'Payment (Bill)',
//   Subscription: 'Subscription',
//   'Boost Profile': 'Boost Profile',
//   'Boost Project': 'Boost Project',
//   'Bid Points': 'Bid Points',
//   Commissions: 'Commissions',
//   Payout: 'Payout',
//   Dispute: 'Dispute',
//   Contacts: 'Contact',
//   faq: 'FAQ',
//   'All Job': 'All Job',
//   'System Logs': 'System Logs'
// }

// const checkMultipleServices = checkMultipleServicesAccess(Object.keys(serviceMap) as ServiceProps[], 'view')
// const dashboard = checkMultipleServicesAccess(['Dashboard'], 'view')

// function checkMenuPermission(permissionName: string) {
//   // Find the key in serviceMap whose value matches permissionName
//   const serviceKey = Object.keys(serviceMap).find(key => serviceMap[key] === permissionName)
//   if (serviceKey && checkMultipleServices[serviceKey as keyof typeof checkMultipleServices]?.status) {
//     return true
//   }

//   return false // No access to any service
// }
// function checkSubAllActive(links: { label: string }[]) {
//   // Return true if at least one link has permission (status true)
//   return links.some(link => checkMenuPermission(link.label))
// }

// // ============permission===view============

'use client'

import { Bell, ChevronDown, Layers, LayoutGrid, LifeBuoy, Settings, User, Wallet, type LucideIcon } from 'lucide-react'
import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import * as React from 'react'

import { getDecodedPermissions, getDefaultSettingsValue } from '@/app/(admin)/permission/permission'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  useSidebar
} from '@/components/ui/sidebar'
import { useAuth } from '@/hooks/use-auth'
import { cn } from '@/lib/utils'
import AppLogo from '../app-logo'
import { useMenuPermissions } from './use-permissions'

interface NavItem {
  href: string
  label: string
  icon: LucideIcon
  exact?: boolean
}

interface NavSection {
  title: string
  icon: LucideIcon
  links: Omit<NavItem, 'icon' | 'exact'>[]
}

const mainNavLinks: NavItem[] = [{ href: '/admin', label: 'Dashboard', icon: LayoutGrid, exact: true }]

const settingsNavLink: NavItem = {
  href: '/admin/settings',
  label: 'General Settings',
  icon: Settings
}

export default function AdminSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const { state: sidebarState } = useSidebar()
  const { checkMenuPermission, checkSubAllActive, isLoaded, permissions } = useMenuPermissions()
  const { user } = useAuth()
  const decodedPermission = getDecodedPermissions()
  const navSections: NavSection[] = [
    {
      title: 'Content Management',
      icon: Layers,
      links: [
        { href: '/admin/all-job', label: 'All Job' },
        { href: '/admin/all-proposals', label: 'All Proposals' },
        { href: '/admin/address', label: 'Address' },
        { href: '/admin/categories', label: 'Categories' },
        { href: '/admin/banners', label: 'Banner' },
        { href: '/admin/blog', label: 'Blog' }
      ]
    },
    {
      title: 'User Management',
      icon: User,
      links: [
        { href: '/admin/users?role=buyer', label: 'Buyer' },
        { href: '/admin/users?role=seller', label: 'Seller' },
        ...(user?.isSuper === true || decodedPermission.length > 0 ? [{ href: '/admin/admins', label: 'Admin' }] : []),
        { href: '/admin/kyc', label: 'Kyc Verification' },
        { href: '/admin/chat-monitoring', label: 'Chat Monitoring' }
      ]
    },
    {
      title: 'Payment Management',
      icon: Wallet,
      links: [
        { href: '/admin/bill', label: 'Payment (Bill)' },
        { href: '/admin/subscription', label: 'Subscription' },
        { href: '/admin/sub-payment', label: 'Subscription Payment' },
        { href: '/admin/boost-profile', label: 'Boost Profile' },
        { href: '/admin/boost-project', label: 'Boost Project' },
        { href: '/admin/bid-points', label: 'Bid Points' },
        { href: '/admin/commissions', label: 'Commissions' },
        { href: '/admin/withdraw-proposal', label: 'Payout' }
      ]
    },
    {
      title: 'Help & Support',
      icon: LifeBuoy,
      links: [
        { href: '/admin/disputes', label: 'Dispute' },
        { href: '/admin/contacts', label: 'Contact' },
        { href: '/admin/faq', label: 'FAQ' }
      ]
    }
  ]
  const defaultOpenSections = navSections.map(section => section.title)
  const [openCollapsibles, setOpenCollapsibles] = React.useState<string[]>(defaultOpenSections)

  const toggleCollapsible = (title: string) => {
    setOpenCollapsibles(prev => (prev.includes(title) ? prev.filter(s => s !== title) : [...prev, title]))
  }

  // Helper function to check if a link is active
  const isLinkActive = (href: string) => {
    const [path, query] = href.split('?')
    const isPathMatch = pathname.startsWith(path)

    if (!isPathMatch) return false

    if (!query) return true

    const currentRole = searchParams.get('role')
    const linkRole = new URLSearchParams(query).get('role')

    return currentRole === linkRole
  }

  if (!isLoaded) {
    return (
      <Sidebar collapsible="offcanvas" {...props} className="m-3 w-64 rounded-2xl border-none bg-[#F7F7F7]">
        <SidebarHeader className="flex h-16 items-center justify-center px-4 lg:px-6">
          <AppLogo />
        </SidebarHeader>
        <SidebarContent className="py-4">
          <div className="flex items-center justify-center p-4">
            <div className="text-muted-foreground text-sm">Loading permissions...</div>
          </div>
        </SidebarContent>
      </Sidebar>
    )
  }

  return (
    <Sidebar collapsible="offcanvas" {...props} className="m-3 w-64 rounded-2xl border-none bg-[#F7F7F7]">
      <SidebarHeader className="flex h-16 items-center justify-center px-4 lg:px-6">
        <AppLogo />
      </SidebarHeader>
      <SidebarContent className="py-4">
        <SidebarMenu className="space-y-1 pr-2 pl-0">
          {mainNavLinks.map(link => {
            const isActive = link.exact ? pathname === link.href : pathname.startsWith(link.href)
            return (
              permissions[link.label as keyof typeof permissions]?.status && (
                <SidebarMenuItem key={link.href}>
                  <SidebarMenuButton asChild isActive={isActive} className="gap-2">
                    <Link href={link.href}>
                      <link.icon className={cn('h-4 w-4 shrink-0')} />
                      {sidebarState === 'expanded' && <span>{link.label}</span>}
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              )
            )
          })}

          {navSections.map(section => {
            const isSectionActive = section.links.some(link => isLinkActive(link.href))
            const isOpen = openCollapsibles.includes(section.title)
            return (
              checkSubAllActive(section.links) && (
                <Collapsible key={section.title} open={isOpen} onOpenChange={() => toggleCollapsible(section.title)}>
                  <SidebarMenuItem className="space-y-0.5">
                    <CollapsibleTrigger asChild>
                      <SidebarMenuButton className="gap-2">
                        <section.icon className={cn('h-4 w-4 shrink-0')} />
                        {sidebarState === 'expanded' && <span className="flex-1 text-left text-nowrap">{section.title}</span>}
                        {sidebarState === 'expanded' && (
                          <ChevronDown className={cn('h-4 w-4 shrink-0 transition-transform duration-200', isOpen && 'rotate-180')} />
                        )}
                      </SidebarMenuButton>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      {sidebarState === 'expanded' && (
                        <SidebarMenuSub className="border-l-slate-300 pl-3">
                          {section.links.map(link => {
                            const isActive = isLinkActive(link.href)
                            return (
                              checkMenuPermission(link.label) && (
                                <SidebarMenuSubItem key={link.href}>
                                  <SidebarMenuSubButton
                                    asChild
                                    isActive={isActive}
                                    className={cn('w-full justify-start rounded-md px-3 py-2 text-sm')}
                                  >
                                    <Link href={link.href}>{link.label}</Link>
                                  </SidebarMenuSubButton>
                                </SidebarMenuSubItem>
                              )
                            )
                          })}
                        </SidebarMenuSub>
                      )}
                    </CollapsibleContent>
                  </SidebarMenuItem>
                </Collapsible>
              )
            )
          })}

          {/* Notification Link */}
          {permissions.Notifications?.status && (
            <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={pathname.startsWith('/admin/notifications/send')} className="gap-2">
                <Link href="/admin/notifications/send">
                  <Bell className={cn('h-4 w-4 shrink-0')} />
                  {sidebarState === 'expanded' && <span>Notifications</span>}
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          )}

          {getDefaultSettingsValue()?.value && (
            <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={pathname.startsWith(settingsNavLink.href)} className="gap-2">
                <Link href={settingsNavLink.href}>
                  <settingsNavLink.icon className={cn('h-4 w-4 shrink-0')} />
                  {sidebarState === 'expanded' && <span>{settingsNavLink.label}</span>}
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          )}
        </SidebarMenu>
      </SidebarContent>
    </Sidebar>
  )
}
