// columns.ts
'use client'

import { ColumnDef } from '@tanstack/react-table'

interface ICommission {
  id: string
  amount: string
  projectId: string
  createdAt: string
  project: {
    fixedAmount: string
    title: string
    projectType?: string
  }
  bill: {
    amount?: string
  }
}

export const columns: ColumnDef<ICommission>[] = [
  {
    header: 'Project Title',
    accessorKey: 'project.title',
    cell: ({ row }) => row.original.project.title
  },

  // Uncomment and update this section once the backend implementation is complete.

  //   {
  //     header: 'Project Type',
  //     accessorKey: 'project.projectType',
  //     cell: ({ row }) => {
  //       const rawType = row.original?.project?.projectType || ''
  //       const normalized = rawType.toString().toLowerCase()
  //       const isProject = normalized.includes('project') && !normalized.includes('milestone')
  //       const isMilestone = normalized.includes('milestone')
  //       const label = isProject ? 'By Project' : isMilestone ? 'By Milesone' : rawType || '—'
  //       const variant = isProject ? 'default' : isMilestone ? 'secondary' : 'outline'
  //       return <Badge variant={variant as any}>{label}</Badge>
  //     }
  //   },
  {
    header: 'Total Paid Amount',
    accessorKey: 'totalPaidAmount',
    cell: ({ row }) => `NPR ${(Number(row.original?.bill?.amount) / 100).toFixed(2)}`
  },
  {
    header: 'Commission Amount',
    accessorKey: 'amount',
    cell: ({ row }) => `NPR ${row.original.amount}`
  },
  {
    header: 'Created At',
    accessorKey: 'createdAt',
    cell: ({ row }) => new Date(row.original.createdAt).toLocaleDateString()
  }
]
