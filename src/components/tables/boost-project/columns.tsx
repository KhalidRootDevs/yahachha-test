'use client'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { IUser } from '@/types'
import { buildImagePath } from '@/utils/buildImagePath'
import { ColumnDef } from '@tanstack/react-table'
import { BoostProjectCellAction } from './cell-action'

type IProject = {
  id: string
  description: string
  fixedAmount: string
  minAmount: string
  maxAmount: string
  method: string
  amount: string
  city: string
  country: string
  expertise: string
  status: string
  duration: number
  startDate: string
  endDate: string
  remainingDays: number
  project: {
    title: string
    id: string
    status?: string
    fixedAmount?: string
    minAmount?: string
    maxAmount?: string
    buyer: {
      user: IUser
      paymentVerified: boolean
      totalSpent: string
      completedProjects: number
    }
  }
}

export const columns: ColumnDef<IProject>[] = [
  {
    header: 'User Info',
    accessorKey: 'user',
    cell: ({ row }) => (
      <div className="flex items-center border-b border-gray-200 py-3 last:border-b-0">
        <Avatar className="mr-3 h-10 w-10">
          <AvatarImage
            src={buildImagePath(row.original.project?.buyer?.user?.avatar) || '/placeholder.svg'}
            alt={row.original?.project?.buyer?.user?.name}
          />
          <AvatarFallback className="text-white">{row.original?.project?.buyer?.user?.name?.charAt(0).toUpperCase()}</AvatarFallback>
        </Avatar>
        <div className="grow">
          <p className="text-sm font-semibold text-gray-800">{row.original?.project?.buyer?.user?.name}</p>
          <p className="text-sm font-semibold text-gray-800">{row.original?.project?.buyer?.user?.email}</p>
          <p className="text-sm font-semibold text-gray-800">{row.original?.project?.buyer?.user?.phone}</p>
        </div>
      </div>
    )
  },
  {
    header: 'Project Title',
    accessorKey: 'title',
    cell: ({ row }) => (
      <div className="max-w-[300px] truncate" title={row.original.project.title}>
        {row.original.project.title}
      </div>
    )
  },
  {
    header: 'Project Amount',
    accessorKey: 'boostAmount',
    cell: ({ row }) => {
      const project = row.original.project
      const isFixed = Number(project.fixedAmount) > 0

      return (
        <div title={project.title}>{isFixed ? `NPR ${project.fixedAmount}` : `NPR ${project.minAmount} - NPR ${project.maxAmount}`}</div>
      )
    }
  },
  {
    header: 'Boost Amount',
    accessorKey: 'boostAmount',
    cell: ({ row }) => `NPR ${row.original.amount}`
  },

  {
    header: 'Payment Method',
    cell: ({ row }) => row.original.method
  },
  {
    header: 'Boost Info',
    id: 'boostInfo',
    cell: ({ row }) => {
      const start = new Date(row.original.startDate)
      const end = new Date(row.original.endDate)
      const status = row.original.status
      const remainingDays = row.original.remainingDays
      const format = (d: Date) => d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })

      return (
        <div className="space-y-1 text-sm">
          {remainingDays > 0 && (
            <div>
              <span className="text-gray-500">Remaining:</span>{' '}
              <span
                className={`${status === 'suspended' ? 'text-destructive' : status === 'completed' ? 'font-medium text-green-600' : 'font-medium'}`}
              >
                {`${remainingDays} day${remainingDays === 1 ? '' : 's'}`}
              </span>
            </div>
          )}
          <div>
            <span className="text-gray-500">Start:</span> <span className="font-medium">{format(start)}</span>
          </div>
          <div>
            <span className="text-gray-500">End:</span> <span className="font-medium">{format(end)}</span>
          </div>
        </div>
      )
    }
  },
  {
    header: 'Status',
    accessorKey: 'status',
    cell: ({ row }) => {
      const status = row.original.status

      return (
        <Badge
          className={cn('capitalize', status === 'ongoing' && 'border border-blue-500 bg-blue-100 text-blue-500')}
          variant={status === 'suspended' ? 'destructive' : status === 'ongoing' ? 'outline' : 'default'}
        >
          {status}
        </Badge>
      )
    }
  },
  {
    header: () => <div className="text-end">Action</div>,
    id: 'Actions',
    cell: ({ row }) => {
      return <BoostProjectCellAction id={row.original.project.id} status={row.original.status} />
    }
  }
]
// isRejected={row.original.project?.boosted === false && row.original.project?.projectBoost !== null}
