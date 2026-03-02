'use client'

import { Badge } from '@/components/ui/badge'
import type { ColumnDef } from '@tanstack/react-table'
import { format } from 'date-fns'
import { Sparkles } from 'lucide-react'
import CellAction from './cell-action'

export interface AllJobData {
  id: string
  paymentType: string
  title: string
  description: string
  fixedAmount: string
  minAmount: string
  maxAmount: string
  postedAt: string
  status: string
  amount: string
  visible: boolean
  payWithCash: boolean
  platformFee: number
  completedDate: any
  updatedAt: string
  createdAt: string
  connectionId: string
  sellerId: string
  buyerId: string
  projectId: string
  project: Project
  seller: Seller
  buyer: Buyer
  milestones: any[]
  bill: Bill
  review: any[]
  dispute: any[]
}

export interface Project {
  id: string
  title: string
  description: string
  fixedAmount: string
  minAmount: string
  maxAmount: string
  effectivePrice: string
  shortList: boolean
  duration: number
  published: boolean
  boosted: boolean
  boostAmount: string
  proposalCount: number
  paymentType: string
  options: any
  status: string
  denied_reason_type: any
  denied_reason: any
  expertise: string
  city: string
  country: string
  place: string
  lat: number
  lng: number
  buyerId: string
  buyer_rating: number
  ended: boolean
  completionNotificationSent: boolean
  visible: boolean
  postedAt: string
  createdAt: string
  categoryId: string
  view_count: number
  click_count: number
  category: Category
  subCategories: SubCategory[]
  reviews: any[]
}

export interface Category {
  id: string
  name: string
  featured: boolean
  visible: boolean
  position: number
  cashPayment: boolean
  createdAt: string
  sellerId: any
  parentCategoryId: any
}

export interface SubCategory {
  id: string
  name: string
  featured: boolean
  visible: boolean
  position: number
  cashPayment: boolean
  createdAt: string
  sellerId: any
  parentCategoryId: string
}

export interface Seller {
  id: string
  type: string
  title: string
  description: string
  cover: any
  videoIntro: any
  verified: boolean
  subscribed: boolean
  rate: string
  dailyconnects: number
  visitCount: number
  escrowAmount: string
  availableAmount: string
  totalEarned: string
  withdrawAmount: string
  isTopRated: boolean
  socialMediaLinks: any
  pan: any
  nid: any
  nidFront: any
  nidBack: any
  verificationStatus: string
  verificationReason: any
  verificationAppliedAt: any
  userId: string
  visible: boolean
  createdAt: string
  linkedin: string
  facebook: any
  instagram: any
  twitter: any
  portfolio: any
  user: User
  categories: Category2[]
}

export interface User {
  name: string
  avatar: any
  address: Address
}

export interface Address {
  id: string
  postal: any
  addressLine1: string
  addressLine2: any
  city: string
  country: string
  visible: boolean
  createdAt: string
}

export interface Category2 {
  id: string
  name: string
  featured: boolean
  visible: boolean
  position: number
  cashPayment: boolean
  createdAt: string
  sellerId: any
  parentCategoryId?: string
}

export interface Buyer {
  id: string
  type: string
  verified: boolean
  paymentVerified: boolean
  totalSpent: string
  completedProjects: number
  accountBalance: string
  ongoingProjectsCount: number
  userId: string
  visible: boolean
  createdAt: string
  user: User2
}

export interface User2 {
  name: string
  avatar: string
  address: Address2
}

export interface Address2 {
  id: string
  postal: any
  addressLine1: string
  addressLine2: any
  city: string
  country: string
  visible: boolean
  createdAt: string
}

export interface Bill {
  id: string
  buyerId: string
  sellerId: string
  adminId: any
  statusInAdmin: string
  trxId: string
  method: string
  amount: string
  platformFee: number
  fee: string
  payWithCash: boolean
  visible: boolean
  createdAt: string
  milestoneId: any
  contractId: string
  reqBySeller: boolean
  apprByBuyer: boolean
  released: boolean
  paymentStatus: string
}

const getStatusBadge = (status: string, boosted?: boolean) => {
  if (boosted) {
    return (
      <Badge className="bg-linear-to-r from-yellow-400 to-orange-500 text-white shadow-md">
        <Sparkles className="mr-1 h-3 w-3" />
        Boosted
      </Badge>
    )
  }

  switch (status.toLowerCase()) {
    case 'draft':
      return (
        <Badge variant="secondary" className="bg-gray-100 text-gray-700 shadow-sm hover:text-white">
          Draft
        </Badge>
      )
    case 'published':
      return <Badge className="bg-linear-to-r from-green-500 to-emerald-600 text-white shadow-md">Published</Badge>
    case 'ongoing':
      return <Badge className="bg-linear-to-r from-blue-500 to-cyan-600 text-white shadow-md">Ongoing</Badge>
    case 'completed':
      return <Badge className="bg-linear-to-r from-purple-500 to-indigo-600 text-white shadow-md">Completed</Badge>
    case 'pending_verification':
      return (
        <Badge variant="secondary" className="bg-yellow-500 text-white shadow-sm">
          pending
        </Badge>
      )
    default:
      return <Badge variant="outline">{status}</Badge>
  }
}

export const columns: ColumnDef<AllJobData>[] = [
  {
    accessorKey: 'title',
    header: 'Project Name',
    cell: ({ row }) => (
      <div>
        <p className="font-medium">{row.original?.title}</p>
      </div>
    )
  },
  {
    accessorKey: 'name',
    header: 'Buyer',
    cell: ({ row }) => (
      <div>
        <p className="font-medium">{row.original.buyer?.user?.name}</p>
      </div>
    )
  },
  {
    accessorKey: 'postedAt',
    header: 'Posted',
    cell: ({ row }) => {
      const date = row.original.postedAt
      if (!date) return 'N/A'
      try {
        return (
          <div className="text-sm">
            <p>{format(new Date(date), 'MMM d, yyyy')}</p>
            {/* <p className="text-muted-foreground text-xs">By: {row.original.issuedBy}</p> */}
          </div>
        )
      } catch {
        return 'Invalid Date'
      }
    }
  },
  {
    accessorKey: 'price',
    header: 'Price',
    cell: ({ row }) => {
      const paymentType = row.original?.paymentType
      const fixedAmount = row.original?.fixedAmount
      const minAmount = row.original?.minAmount
      const maxAmount = row.original?.maxAmount

      const amount = (() => {
        if (paymentType === 'fixed' || paymentType == 'milestoneBased' || paymentType === 'projectBased') {
          return `NPR ${(fixedAmount ?? 0).toLocaleString()}`
        }
        if (paymentType === 'hourly') {
          return `NPR ${(minAmount ?? 0).toLocaleString()} - ${(maxAmount ?? 0).toLocaleString()}`
        }
        return `NPR ${(0).toLocaleString()}`
      })()

      return <div className="text-sm">{amount}</div>
    }
  },
  {
    accessorKey: 'status',
    header: 'Project Status',
    cell: ({ row }) => {
      return getStatusBadge(row?.original?.status)
    }
  },
  {
    id: 'actions',
    header: 'Actions',
    cell: ({ row }) => <CellAction data={row.original} />
  }
]
