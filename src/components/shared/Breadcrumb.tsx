// import { cn } from "@/lib/utils"
// import { ChevronRightIcon } from "lucide-react"
// import Link from "next/link"
// import React from "react"

// export type BreadCrumbType = {
//   title: string
//   link?: string
// }

// type Props = {
//   items: BreadCrumbType[]
//   className?: string
// }

// export default function BreadCrumb({ items, className }: Props) {
//   return (
//     <div className={cn("text-muted-foreground mb-4 flex items-center space-x-1 text-sm", className)}>
//       <Link href={"/admin/dashboard"} className="overflow-hidden text-ellipsis whitespace-nowrap">
//         Dashboard
//       </Link>
//       {items?.map((item: BreadCrumbType, index: number) => (
//         <React.Fragment key={item.title}>
//           <ChevronRightIcon className="h-4 w-4" />
//           {item.link ? (
//             <Link
//               href={item.link}
//               className={cn(
//                 "font-medium",
//                 index === items.length - 1 ? "text-foreground pointer-events-none" : "text-muted-foreground",
//               )}
//             >
//               {item.title}
//             </Link>
//           ) : (
//             <p
//               className={cn(
//                 "font-medium",
//                 index === items.length - 1 ? "text-foreground pointer-events-none" : "text-muted-foreground",
//               )}
//             >
//               {item.title}
//             </p>
//           )}
//         </React.Fragment>
//       ))}
//     </div>
//   )
// }

import { cn } from '@/lib/utils'
import { ChevronRightIcon, HomeIcon } from 'lucide-react'
import Link from 'next/link'
import React from 'react'

export type BreadCrumbType = {
  title: string
  link?: string
}

type Props = {
  items: BreadCrumbType[]
  className?: string
  showHome?: boolean
  variant?: 'default' | 'pill' | 'minimal' | 'glass'
}

export default function BreadCrumb({ items, className, showHome = true, variant = 'default' }: Props) {
  const baseStyles = 'flex items-center gap-2 text-sm font-medium transition-all duration-200 mb-2'

  const variantStyles = {
    default: 'bg-card/80 backdrop-blur-sm border border-border rounded-xl px-4 py-3 shadow-sm',
    pill: 'bg-gradient-to-r from-primary/10 to-accent/10 backdrop-blur-sm border border-primary/20 rounded-full px-6 py-3 shadow-lg',
    minimal: 'bg-transparent',
    glass: 'bg-card/40 backdrop-blur-md border border-border/50 rounded-2xl px-5 py-4 shadow-xl'
  }

  return (
    <nav className={cn(baseStyles, variantStyles[variant], className)} aria-label="Breadcrumb navigation">
      {showHome && (
        <>
          <Link
            href="/admin/dashboard"
            className="group text-muted-foreground hover:text-primary flex items-center gap-1.5 transition-colors duration-200"
          >
            <HomeIcon className="h-4 w-4 transition-transform duration-200 group-hover:scale-110" />
            <span className="hidden sm:inline">Dashboard</span>
          </Link>
          {items.length > 0 && <ChevronRightIcon className="text-muted-foreground/60 h-4 w-4" />}
        </>
      )}

      {items?.map((item: BreadCrumbType, index: number) => (
        <React.Fragment key={`${item.title}-${index}`}>
          {item.link ? (
            <Link
              href={item.link}
              className={cn(
                'group relative overflow-hidden rounded-lg px-3 py-1.5 transition-all duration-200',
                index === items.length - 1
                  ? 'text-primary pointer-events-none font-semibold'
                  : 'text-muted-foreground hover:text-foreground hover:bg-accent/20 hover:shadow-sm'
              )}
            >
              <span className="relative z-10 text-balance capitalize">{item.title}</span>
              {index !== items.length - 1 && (
                <div className="via-accent/10 absolute inset-0 bg-linear-to-r from-transparent to-transparent opacity-0 transition-opacity duration-200 group-hover:opacity-100" />
              )}
            </Link>
          ) : (
            <div
              className={cn(
                'relative overflow-hidden rounded-lg px-3 py-1.5 transition-all duration-200',
                index === items.length - 1 ? 'text-primary font-semibold' : 'text-muted-foreground'
              )}
            >
              <span className="relative z-10 text-balance capitalize">{item.title}</span>
            </div>
          )}

          {index < items.length - 1 && <ChevronRightIcon className="text-muted-foreground/60 h-4 w-4 shrink-0" />}
        </React.Fragment>
      ))}
    </nav>
  )
}
