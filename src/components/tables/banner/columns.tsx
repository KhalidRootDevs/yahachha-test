'use client'

import type { IBanner } from '@/types'
import { buildImagePath } from '@/utils/buildImagePath'
import type { ColumnDef } from '@tanstack/react-table'
import { Link } from 'lucide-react'
import Image from 'next/image'
import { CellAction } from './cell-action'

export const columns: ColumnDef<IBanner>[] = [
  {
    accessorKey: 'cover',
    header: 'Cover Image',
    cell: ({ row }) => {
      const cover = buildImagePath(row.original.cover || '')
      return cover ? (
        <div className="relative aspect-3/1 h-12 overflow-hidden rounded">
          <Image src={cover || '/placeholder.svg'} alt={row.original.title || 'Banner cover'} fill className="object-cover" sizes="80px" />
        </div>
      ) : (
        <div className="text-muted-foreground text-sm">No image</div>
      )
    }
  },
  {
    accessorKey: 'title',
    header: 'Title',
    cell: ({ row }) => <div className="font-medium">{row.original.title || 'N/A'}</div>
  },
  {
    header: 'Targeting',
    cell: ({ row }) => {
      const target_users = row.original.target_users
      const target_devices = row.original.target_devices
      return (
        <div className="flex flex-col gap-1 text-xs text-gray-700">
          <div>
            <span className="font-semibold text-gray-600">Users:</span>{' '}
            <span className="inline-block rounded bg-blue-100 px-2 py-0.5 text-blue-700">{target_users}</span>
          </div>
          <div>
            <span className="font-semibold text-gray-600">Devices:</span>{' '}
            <span className="inline-block rounded bg-green-100 px-2 py-0.5 text-green-700">{target_devices}</span>
          </div>
        </div>
      )
    }
  },
  {
    accessorKey: 'cta',
    header: 'CTA',
    cell: ({ row }) =>
      row.original.cta ? (
        <a
          href={row.original.cta}
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-600 underline transition-colors hover:text-blue-800"
          title={row.original.cta}
        >
          <Link />
        </a>
      ) : (
        <div className="text-muted-foreground text-sm">N/A</div>
      )
  },
  {
    accessorKey: 'ctaText',
    header: 'Button Text',
    cell: ({ row }) => <div>{row.original.ctaText || 'N/A'}</div>
  },
  {
    id: 'actions',
    cell: ({ row }) => <CellAction data={row.original} />
  }
]
