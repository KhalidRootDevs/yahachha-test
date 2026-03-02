'use client'

import { Badge } from '@/components/ui/badge'
import type { ColumnDef } from '@tanstack/react-table'
import { format } from 'date-fns'
import { CellAction } from './cell-action'

export const columns: ColumnDef<any>[] = [
  {
    accessorKey: 'project',
    header: 'Project',
    cell: ({ row }) => (
      <div className="max-w-xs">
        {/* Make project title bolder/more prominent */}
        <p
          className="truncate text-base font-semibold"
          title={row.original.contract?.project?.title || row.original.milestone?.contract?.project?.title}
        >
          {row.original.contract?.project?.title || row.original.milestone?.contract?.project?.title || (
            <Badge variant="outline" className="text-gray-500">
              N/A
            </Badge>
          )}
        </p>
        {row.original.milestone && (
          // Slightly less prominent text for milestone details
          <p className="text-muted-foreground mt-1 text-sm">
            Milestone #{row.original.milestone.number}: {row.original.milestone.title}
          </p>
        )}
      </div>
    )
  },
  {
    accessorKey: 'reason',
    header: 'Reason',
    cell: ({ row }) => <div className="w-52 whitespace-normal">{row.original?.reason}</div>
  },
  {
    accessorKey: 'note',
    header: 'Notes',
    cell: ({ row }) => (
      <div className={`max-w-[220px] wrap-break-word whitespace-normal ${!row.original?.note ? 'text-muted-foreground italic' : ''}`}>
        {row.original?.note || 'No decision has been made yet'}
      </div>
    )
  },
  {
    accessorKey: 'assigned',
    header: 'Assigned',
    cell: ({ row }) => {
      return row.original?.admin ? (
        <Badge variant={'secondary'}>{row.original?.admin?.user?.name}</Badge> // Changed to secondary for assigned user
      ) : (
        <Badge variant={'outline'} className="text-gray-500">
          None
        </Badge> // Explicitly gray for 'None'
      )
    }
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) => {
      const status = row.original.status

      let badgeVariant: 'outline' | 'secondary' | 'destructive' | 'default' = 'outline' // Default to outline

      switch (status) {
        case 'pending':
          badgeVariant = 'outline'
          break
        case 'open':
          badgeVariant = 'secondary'
          break
        case 'declined':
          badgeVariant = 'destructive'
          break
        case 'resolved':
          badgeVariant = 'default' // This typically means primary/success
          break
        // Add more cases if there are other statuses
      }

      return (
        <Badge variant={badgeVariant} className="capitalize">
          {status}
        </Badge>
      )
    }
  },
  {
    accessorKey: 'projectContinue',
    header: 'Project Continue',
    cell: ({ row }) => (
      // Using different badge variants for Yes/No
      <Badge variant={row.original.projectContinue ? 'default' : 'destructive'}>{row.original.projectContinue ? 'Yes' : 'No'}</Badge>
    )
  },
  {
    accessorKey: 'paymentRefunded',
    header: 'Payment Refunded',
    cell: ({ row }) => (
      // Using different badge variants for Yes/No
      <Badge variant={row.original.paymentRefunded ? 'default' : 'destructive'}>{row.original.paymentRefunded ? 'Yes' : 'No'}</Badge>
    )
  },
  {
    accessorKey: 'paymentResolvedTo',
    header: 'Resolved To',
    cell: ({ row }) => (
      <Badge variant="outline" className="capitalize">
        {row.original.paymentResolvedTo || <span className="text-gray-500">N/A</span>} {/* 'N/A' inside Badge */}
      </Badge>
    )
  },
  {
    accessorKey: 'raisedBy',
    header: 'Raised By',
    cell: ({ row }) => (
      <Badge variant="outline" className="capitalize">
        {row.original.raisedBy}
      </Badge>
    )
  },
  {
    accessorKey: 'createdAt',
    header: 'Created At',
    cell: ({ row }) => <div className="text-muted-foreground text-sm">{format(new Date(row.original.createdAt), 'MMM dd, yyyy')}</div>
  },
  {
    id: 'actions',
    cell: ({ row }) => <CellAction data={row.original} />
  }
]
