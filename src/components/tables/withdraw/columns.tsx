'use client'

import { Badge } from '@/components/ui/badge'
import type { ColumnDef } from '@tanstack/react-table'
import CellAction from './cell-action'

export const columns: ColumnDef<any>[] = [
  {
    accessorKey: 'name',
    header: 'Name',
    cell: ({ row }) => <p>{row.original?.seller?.user?.name || row.original?.buyer?.user?.name || 'N/A'}</p>
  },
  {
    accessorKey: 'account',
    header: 'Account Details',
    cell: ({ row }) => {
      return (
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded bg-purple-100">
              <span className="text-xs font-semibold text-purple-600">K</span>
            </div>
            <div>
              <div className="text-sm font-medium text-gray-900">Khalti</div>
              <div className="text-xs text-gray-500">Digital Wallet</div>
            </div>
          </div>
          <div className="ml-8">
            <div className="text-sm font-medium">{row.original.account || 'N/A'}</div>
          </div>
        </div>
      )
    }
  },
  {
    accessorKey: 'method',
    header: 'Payment Method',
    cell: ({ row }) => {
      const { method } = row.original as { method: string; account?: string }

      return (
        <div className="flex items-center gap-2">
          <Badge
            variant={method === 'bank' ? 'default' : 'secondary'}
            className={method === 'bank' ? 'bg-blue-600 text-white' : 'bg-purple-600 text-white'}
          >
            {method === 'bank' ? 'Bank' : 'Khalti'}
          </Badge>
        </div>
      )
    }
  },
  {
    accessorKey: 'khalti_tx_id',
    header: 'Transaction ID',
    cell: ({ row }) => {
      const txId = row.original.khalti_tx_id
      return <div className="font-mono text-sm">{txId || 'N/A'}</div>
    }
  },
  {
    accessorKey: 'amount',
    header: 'Amount',
    cell: ({ row }) => {
      const amount = parseFloat(row.original.amount)
      return <div className="font-medium">{`NPR ${Number(amount).toFixed(2)}`}</div>
    }
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) => {
      const status = row.original.status

      return (
        <Badge
          variant="outline"
          className={
            status === 'approved' || status === 'completed'
              ? 'border-green-200 bg-green-100 text-green-800 hover:bg-green-200'
              : status === 'pending'
                ? 'border-yellow-200 bg-yellow-100 text-yellow-800 hover:bg-yellow-200'
                : 'border-red-200 bg-red-100 text-red-800 hover:bg-red-200'
          }
        >
          {status?.charAt?.(0).toUpperCase() + status.slice(1)}
        </Badge>
      )
    }
  },
  {
    accessorKey: 'released',
    header: 'Escrow Status',
    cell: ({ row }) => {
      const released = row.original.released
      return released ? (
        <Badge variant="outline" className="border-green-200 bg-green-100 text-green-800 hover:bg-green-200">
          Released
        </Badge>
      ) : (
        <Badge variant="outline" className="border-blue-200 bg-blue-100 text-blue-800 hover:bg-blue-200">
          In Escrow
        </Badge>
      )
    }
  },
  {
    accessorKey: 'rejected',
    header: 'Rejected',
    cell: ({ row }) => {
      const rejected = row.original.rejected
      return rejected ? (
        <Badge variant="outline" className="border-red-200 bg-red-100 text-red-800 hover:bg-red-200">
          Rejected
        </Badge>
      ) : (
        <Badge variant="outline" className="border-gray-200 bg-gray-100 text-gray-800 hover:bg-gray-200">
          No
        </Badge>
      )
    }
  },
  {
    accessorKey: 'rejectionNote',
    header: 'Rejected Note',
    cell: ({ row }) => {
      const rejectionNote = row.original.rejectionNote
      return rejectionNote ? (
        <Badge variant="outline" className="border-red-200 bg-red-100 text-red-800 hover:bg-red-200">
          <span className="w-[200px] truncate">{rejectionNote}</span>
        </Badge>
      ) : (
        <span>N/A</span>
      )
    }
  },
  {
    id: 'actions',
    cell: ({ row }) => <CellAction data={row.original} />
  }
]
