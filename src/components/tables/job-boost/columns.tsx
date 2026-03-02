'use client'

import { Badge } from '@/components/ui/badge'
import type { ColumnDef } from '@tanstack/react-table'
import { format } from 'date-fns'
import { Sparkles } from 'lucide-react'
import CellAction from './cell-action'

export type Root = IJobBoostData[]

export interface IJobBoostData {
  id: string
  amount: string
  fee: string
  pidx: any
  trxId?: string
  method: string
  status: string
  visible: boolean
  createdAt: string
  projectId: string
  project: Project
}

export interface Project {
  id: string
  title: string
  status: string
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
    case 'pending':
      return (
        <Badge variant="secondary" className="bg-yellow-500 text-white shadow-sm">
          pending
        </Badge>
      )
    default:
      return <Badge variant="outline">{status}</Badge>
  }
}

export const columns: ColumnDef<IJobBoostData>[] = [
  {
    accessorKey: 'title',
    header: 'Project Name',
    cell: ({ row }) => (
      <div>
        <p className="font-medium">{row.original?.project?.title}</p>
      </div>
    )
  },
  {
    accessorKey: 'boostDate',
    header: 'Boost Date',
    cell: ({ row }) => {
      const date = row.original.createdAt
      if (!date) return 'N/A'
      try {
        return (
          <div className="text-sm">
            <p>{format(new Date(date), 'MMM d, yyyy')}</p>
          </div>
        )
      } catch {
        return 'Invalid Date'
      }
    }
  },
  {
    accessorKey: 'amount',
    header: 'Amount',
    cell: ({ row }) => {
      const amount = row?.original?.amount
      return <div className="text-sm">{amount}</div>
    }
  },
  {
    accessorKey: 'status',
    header: 'Project Status',
    cell: ({ row }) => {
      return getStatusBadge(row?.original?.project?.status)
    }
  },
  {
    id: 'actions',
    header: 'Actions',
    cell: ({ row }) => <CellAction data={row.original} />
  }
]
