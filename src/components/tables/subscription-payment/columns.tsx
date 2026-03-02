'use client'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { buildImagePath } from '@/utils/buildImagePath'
import moment from 'moment'

export const columns: any = [
  {
    header: 'User Info',
    cell: ({ row }: any) => {
      const user = row.original?.sellerSubscription?.seller?.user
      const name = user?.name || 'N/A'
      const email = user?.email || 'N/A'
      const avatar = user?.avatar

      return (
        <div className="flex items-center gap-2">
          <Avatar className="h-9 w-9 border">
            <AvatarImage src={buildImagePath(avatar) || ''} alt={name} />
            <AvatarFallback className="bg-primary/10 text-primary text-xs font-bold">{name?.charAt(0).toUpperCase()}</AvatarFallback>
          </Avatar>
          <div className="flex flex-col">
            <span className="text-sm font-semibold">{name}</span>
            <span className="text-muted-foreground text-xs">{email}</span>
          </div>
        </div>
      )
    }
  },
  {
    header: 'Plan Info',
    cell: ({ row }: any) => {
      const plan = row.original?.sellerSubscription?.subscription
      return (
        <div className="flex flex-col">
          <span className="text-sm font-semibold">{plan?.title || 'N/A'}</span>
          <span className="text-muted-foreground text-xs capitalize italic">{plan?.durationType || ''}</span>
        </div>
      )
    }
  },
  {
    accessorKey: 'amount',
    header: 'Amount',
    cell: ({ row }: any) => {
      const amount = row.original.amount
      const currency = row.original.sellerSubscription?.subscription?.currency || 'NPR'
      try {
        const formatter = new Intl.NumberFormat('en-US', {
          style: 'currency',
          currency
        })
        return <span className="font-bold text-green-600">{formatter.format(amount)}</span>
      } catch {
        return (
          <span className="font-bold text-green-600">
            {currency} {amount}
          </span>
        )
      }
    }
  },
  {
    accessorKey: 'trxId',
    header: 'Transaction ID',
    cell: ({ row }: any) => {
      return (
        <div className="flex flex-col">
          <span className="font-mono text-xs font-medium">{row.original.trxId}</span>
          <Badge variant="outline" className="mt-1 w-fit text-[10px] capitalize">
            {row.original.method}
          </Badge>
        </div>
      )
    }
  },
  {
    accessorKey: 'createdAt',
    header: 'Date',
    cell: ({ row }: any) => {
      return (
        <div className="flex flex-col">
          <span className="text-xs font-medium">{moment(row.original.createdAt).format('DD MMM YYYY')}</span>
          <span className="text-muted-foreground text-[10px]">{moment(row.original.createdAt).format('hh:mm A')}</span>
        </div>
      )
    }
  },
  {
    header: 'Expiry Date',
    cell: ({ row }: any) => {
      const expiryDate = row.original?.sellerSubscription?.expiryDate
      return (
        <div className="flex flex-col">
          <span className="text-xs font-semibold text-orange-600">{expiryDate ? moment(expiryDate).format('DD MMM YYYY') : 'N/A'}</span>
          {expiryDate && <span className="text-muted-foreground text-[10px]">Ends in {moment(expiryDate).fromNow(true)}</span>}
        </div>
      )
    }
  }
]
