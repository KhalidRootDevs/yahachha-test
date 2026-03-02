'use client'

import { checkAccess } from '@/app/(admin)/permission/permission'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { formatCurrency } from '@/lib/utils'
import { adminRoute } from '@/routes/routes'
import { buildImagePath } from '@/utils/buildImagePath'
import { ColumnDef } from '@tanstack/react-table'
import { format } from 'date-fns'
import { Eye, FileText } from 'lucide-react'
import Link from 'next/link'

export const columns: ColumnDef<any>[] = [
  {
    header: 'Seller',
    cell: ({ row }) => {
      const proposal = row.original
      const seller = proposal.connection?.seller?.user
      return (
        <div className="flex items-center gap-3">
          <Avatar className="h-10 w-10">
            <AvatarImage src={buildImagePath(seller?.avatar)} />
            <AvatarFallback>{seller?.name?.[0]}</AvatarFallback>
          </Avatar>
          <div className="max-w-[150px]">
            <div className="truncate font-medium text-gray-900">{seller?.name}</div>
            <div className="truncate text-xs text-gray-500">{seller?.email}</div>
          </div>
        </div>
      )
    }
  },
  {
    header: 'Buyer',
    cell: ({ row }) => {
      const proposal = row.original
      const buyer = proposal.connection?.buyer?.user
      return (
        <div className="flex items-center gap-3">
          <Avatar className="h-10 w-10">
            <AvatarImage src={buildImagePath(buyer?.avatar)} />
            <AvatarFallback>{buyer?.name?.[0]}</AvatarFallback>
          </Avatar>
          <div className="max-w-[150px]">
            <div className="truncate font-medium text-gray-900">{buyer?.name}</div>
            <div className="truncate text-xs text-gray-500">{buyer?.email}</div>
          </div>
        </div>
      )
    }
  },
  {
    header: 'Project Title',
    cell: ({ row }) => {
      const proposal = row.original
      return (
        <div className="max-w-[200px]">
          <Link href={adminRoute.allJobDetails(proposal.connection?.projectId)} className="hover:underline">
            <div className="line-clamp-2 text-sm font-medium">
              {proposal.connection?.project?.title || proposal.connection?.projectTitle || 'View Project'}
            </div>
          </Link>
        </div>
      )
    }
  },
  {
    header: 'Budget',
    cell: ({ row }) => {
      const proposal = row.original
      return (
        <div>
          <div className="text-primary font-bold">{formatCurrency(proposal.amount)}</div>
          <div className="text-xs text-gray-500 capitalize">{proposal.paymentType?.replace(/([A-Z])/g, ' $1')}</div>
        </div>
      )
    }
  },
  {
    header: 'Status',
    cell: ({ row }) => {
      const status = row.original.status
      return <Badge className={getStatusColor(status)}>{status.toUpperCase()}</Badge>
    }
  },
  {
    header: 'Applied Date',
    cell: ({ row }) => {
      const date = row.original.createdAt
      return <div className="text-sm text-gray-500">{date ? format(new Date(date), 'MMM dd, yyyy') : 'N/A'}</div>
    }
  },
  {
    header: 'Submission Date',
    cell: ({ row }) => {
      const proposal = row.original
      let submissionDate = null

      if (proposal.paymentType === 'projectBased') {
        submissionDate = proposal.deadline
      } else if (proposal.paymentType === 'milestoneBased') {
        const milestones = proposal.milestones || []
        if (milestones.length > 0) {
          submissionDate = milestones[milestones.length - 1].date
        }
      }

      return <div className="text-sm text-gray-500">{submissionDate ? format(new Date(submissionDate), 'MMM dd, yyyy') : 'N/A'}</div>
    }
  },
  {
    header: () => <div className="text-right">Actions</div>,
    id: 'actions',
    cell: ({ row }) => {
      const proposal = row.original
      return (
        <div className="flex justify-end gap-2">
          {checkAccess('Proposal', 'view_details').status && (
            <Link href={adminRoute.allProposalDetails(proposal.id)} title="View Proposal Details">
              <Button
                type="button"
                size="icon"
                variant="outline"
                className="hover:from-primary/20 hover:via-primary/20 hover:to-primary/10 bg-linear-to-b text-slate-600 hover:text-slate-900"
              >
                <Eye className="h-4 w-4 text-blue-600" />
              </Button>
            </Link>
          )}
          <Link href={adminRoute.allJobDetails(proposal.connection?.projectId)} title="View Job Details">
            <Button
              type="button"
              size="icon"
              variant="outline"
              className="hover:from-primary/20 hover:via-primary/20 hover:to-primary/10 bg-linear-to-b text-slate-600 hover:text-slate-900"
            >
              <FileText className="h-4 w-4 text-gray-600" />
            </Button>
          </Link>
        </div>
      )
    }
  }
]

function getStatusColor(status: string) {
  switch (status?.toLowerCase()) {
    case 'pending':
      return 'bg-amber-100 text-amber-700 border-amber-200 hover:bg-amber-100'
    case 'seen':
      return 'bg-sky-100 text-sky-700 border-sky-200 hover:bg-sky-100'
    case 'accepted':
      return 'bg-emerald-100 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
    case 'rejected':
      return 'bg-rose-100 text-rose-700 border-rose-200 hover:bg-rose-100'
    case 'hired':
      return 'bg-indigo-100 text-indigo-700 border-indigo-200 hover:bg-indigo-100'
    case 'ended':
      return 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-100'
    case 'shortlisted':
      return 'bg-blue-100 text-blue-700 border-blue-200 hover:bg-blue-100'
    default:
      return 'bg-gray-100 text-gray-700 border-gray-200 hover:bg-gray-100'
  }
}
