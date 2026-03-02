'use client'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { buildImagePath } from '@/utils/buildImagePath'
import type { ColumnDef } from '@tanstack/react-table'
import { format } from 'date-fns'
import CellAction from './cell-action'

const allColumns: ColumnDef<any>[] = [
  {
    accessorKey: 'userInfo',
    header: 'User',
    cell: ({ row }) => {
      const address = row.original.address
      const avatar = buildImagePath(row.original.avatar)
      const city = address?.city || ''
      const country = address?.country || ''
      const name = row.original.name

      return (
        <div className="flex gap-3">
          <div>
            <Avatar className="mx-auto mb-3 size-8 md:size-12">
              <AvatarImage src={avatar || '/placeholder.svg'} alt={name} />
              <AvatarFallback className="text-sm sm:text-base md:text-lg">{name?.charAt?.(0).toUpperCase()}</AvatarFallback>
            </Avatar>
          </div>
          <div className="space-y-2">
            <div className="font-medium">{row.original.name}</div>
            <div>{city && country ? `${city}, ${country}` : city || country || 'N/A'}</div>
          </div>
        </div>
      )
    }
  },
  {
    accessorKey: 'email',
    header: 'Email'
  },
  //   {
  //     accessorKey: 'role',
  //     header: 'Current Role',
  //     cell: ({ row }) => (
  //       <Badge variant="outline" className="capitalize">
  //         {row.original.role}
  //       </Badge>
  //     )
  //   },
  {
    accessorKey: 'subscriptionStatus',
    header: 'Subscription',
    cell: ({ row, table }) => {
      const subscriptionStatus = row.original.subscriptionStatus
      const allStatuses: string[] = Array.from(new Set(table.options.data.map((item: any) => item.subscriptionStatus)))
      const statusIndex = allStatuses.indexOf(subscriptionStatus)

      const colorVariants = [
        'border-green-200 bg-green-100 text-green-800 hover:bg-green-200',
        'border-yellow-200 bg-yellow-100 text-yellow-800 hover:bg-yellow-200',
        'border-purple-200 bg-purple-100 text-purple-800 hover:bg-purple-200',
        'border-blue-200 bg-blue-100 text-blue-800 hover:bg-blue-200',
        'border-pink-200 bg-pink-100 text-pink-800 hover:bg-pink-200'
      ]
      const badgeColor = colorVariants[statusIndex] ?? 'border-gray-200 bg-gray-100 text-gray-800 hover:bg-gray-200'

      return (
        <Badge variant="outline" className={badgeColor}>
          {subscriptionStatus}
        </Badge>
      )
    }
  },
  {
    accessorKey: 'verificationStatus',
    header: 'KYC',
    cell: ({ row }) => {
      const status = row.original.verificationStatus

      switch (status) {
        case 'approved':
          return (
            <Badge variant="outline" className="border-green-200 bg-green-100 text-green-800 hover:bg-green-200">
              Approved
            </Badge>
          )
        case 'applied':
          return (
            <Badge variant="outline" className="border-yellow-200 bg-yellow-100 text-yellow-800 hover:bg-yellow-200">
              Applied
            </Badge>
          )
        case 'rejected':
          return (
            <Badge variant="outline" className="border-red-200 bg-red-100 text-red-800 hover:bg-red-200">
              Rejected
            </Badge>
          )
        case 'draft':
          return (
            <Badge variant="outline" className="border-gray-400 bg-gray-200 text-gray-800 hover:bg-gray-300">
              Draft
            </Badge>
          )
        default:
          return (
            <Badge variant="outline" className="border-slate-300 bg-slate-100 text-slate-700 hover:bg-slate-200">
              Not Applied
            </Badge>
          )
      }
    }
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) => {
      const blocked = row.original.blocked
      const blockedUntil = row.original.blockedUntil

      if (blocked) {
        const suspensionDate = blockedUntil ? new Date(blockedUntil) : null
        const isTemporarySuspension = suspensionDate && suspensionDate > new Date()

        return (
          <div className="space-y-1">
            <Badge variant="destructive">{isTemporarySuspension ? 'Suspended' : 'Banned'}</Badge>
            {isTemporarySuspension && <p className="text-muted-foreground text-xs">Until {format(suspensionDate, 'MMM d, yyyy')}</p>}
          </div>
        )
      }

      return (
        <Badge variant="outline" className="border-green-200 bg-green-100 text-green-800 hover:bg-green-200">
          Active
        </Badge>
      )
    }
  },
  {
    accessorKey: 'flagged',
    header: 'Flagged',
    cell: ({ row }) => {
      const flagged = row.original.flagged
      return flagged ? (
        <Badge variant="destructive">Under Review</Badge>
      ) : (
        <Badge variant="outline" className="border-green-200 bg-green-100 text-green-800">
          Clear
        </Badge>
      )
    }
  },
  {
    accessorKey: 'proposalRestriction',
    header: 'Job Restriction',
    cell: ({ row }) => {
      const isRestricted = row.original.proposal_ban
      const restrictionDate = row.original.proposal_ban_until

      if (!isRestricted) {
        return (
          <Badge variant="outline" className="border-green-200 bg-green-100 text-green-800">
            No Restriction
          </Badge>
        )
      }

      const endDate = restrictionDate ? new Date(restrictionDate) : null
      const isExpired = endDate && endDate < new Date()

      if (isExpired) {
        return (
          <Badge variant="outline" className="border-gray-300 bg-gray-100 text-gray-700">
            Expired
          </Badge>
        )
      }

      return (
        <div className="space-y-1">
          <Badge variant="outline" className="border-red-200 bg-red-100 text-red-800">
            Restricted
          </Badge>
          {endDate && <p className="text-muted-foreground text-xs">Until {format(endDate, 'MMM d, yyyy')}</p>}
        </div>
      )
    }
  },
  {
    accessorKey: 'total_deadline_missed',
    header: 'Total Missed',
    cell: ({ row }) => {
      const count = row.original.total_deadline_missed
      return (
        <div className="text-center">
          {count > 0 ? (
            <Badge variant="outline" className="border-orange-200 bg-orange-100 text-orange-800">
              {count}
            </Badge>
          ) : (
            <Badge variant="outline" className="border-green-200 bg-green-100 text-green-800">
              {count}
            </Badge>
          )}
        </div>
      )
    }
  },
  {
    accessorKey: 'consecutive_deadline_missed',
    header: 'Consecutive Missed',
    cell: ({ row }) => {
      const count = row.original.consecutive_deadline_missed
      return (
        <div className="text-center">
          {count > 0 ? (
            <Badge variant="outline" className="border-red-200 bg-red-100 text-red-800">
              {count}
            </Badge>
          ) : (
            <Badge variant="outline" className="border-green-200 bg-green-100 text-green-800">
              {count}
            </Badge>
          )}
        </div>
      )
    }
  },
  {
    accessorKey: 'createdAt',
    header: 'Joined',
    cell: ({ row }) => {
      const date = row.original.createdAt
      if (!date) return 'N/A'

      try {
        return format(new Date(date), 'MMM d, yyyy')
      } catch (error) {
        return 'Invalid Date'
      }
    }
  },
  {
    id: 'actions',
    cell: ({ row }) => <CellAction data={row.original} />
  }
]

export const getColumns = (userType: 'seller' | 'buyer' | 'all' = 'all'): ColumnDef<any>[] => {
  if (userType === 'buyer') {
    return allColumns.filter((column): column is ColumnDef<any> & { accessorKey: string } =>
      'accessorKey' in column
        ? !['subscriptionStatus', 'total_deadline_missed', 'consecutive_deadline_missed', 'flagged', 'proposalRestriction'].includes(
            column.accessorKey as string
          )
        : true
    )
  }

  if (userType === 'seller') {
    return allColumns
  }

  return allColumns.filter((column): column is ColumnDef<any> & { accessorKey: string } =>
    'accessorKey' in column
      ? !['total_deadline_missed', 'consecutive_deadline_missed', 'flagged', 'proposalRestriction'].includes(column.accessorKey as string)
      : true
  )
}

export const columns = allColumns
