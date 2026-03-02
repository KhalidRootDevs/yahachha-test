'use client'

import { Badge } from '@/components/ui/badge'
import { IBlog } from '@/types'
import { buildImagePath } from '@/utils/buildImagePath'
import { ColumnDef } from '@tanstack/react-table'
import { format } from 'date-fns'
import { Calendar, Eye, EyeOff, Star, User } from 'lucide-react'
import Image from 'next/image'
import { BlogCellAction } from './cell-action'

export const columns: ColumnDef<IBlog>[] = [
  {
    header: 'Image',
    cell: ({ row }) => (
      <Image
        className="h-20 w-20 rounded-sm border object-cover"
        width={500}
        height={500}
        src={buildImagePath(row.original.image)}
        alt={row.original.title || 'Blog Image'}
      />
    )
  },
  {
    header: 'Title',
    cell: ({ row }) => (
      <div className="max-w-[300px]">
        <div className="truncate font-medium text-gray-900">{row.original.title}</div>
        <div className="truncate text-sm text-gray-500">{row.original.slug}</div>
      </div>
    )
  },
  {
    header: 'Categories',
    cell: ({ row }) => (
      <div className="flex max-w-[200px] flex-wrap gap-1">
        {row.original.blog_category?.slice(0, 2).map((cat: any, index: number) => (
          <Badge key={index} variant="secondary" className="text-xs">
            {cat.category?.name}
          </Badge>
        ))}
        {(row.original.blog_category?.length || 0) > 2 && (
          <Badge variant="outline" className="text-xs">
            +{(row.original.blog_category?.length || 0) - 2}
          </Badge>
        )}
      </div>
    )
  },
  {
    header: 'Tags',
    cell: ({ row }) => (
      <div className="flex max-w-50 flex-wrap gap-1">
        {row.original.blog_tag?.slice(0, 2).map((tag: any, index: number) => (
          <Badge key={index} variant="outline" className="text-xs">
            {tag.tag?.name}
          </Badge>
        ))}
        {(row.original.blog_tag?.length || 0) > 2 && (
          <Badge variant="outline" className="text-xs">
            +{(row.original.blog_tag?.length || 0) - 2}
          </Badge>
        )}
      </div>
    )
  },
  {
    header: 'Status',
    cell: ({ row }) => (
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-1">
          {row.original.published ? (
            <Badge variant="default" className="text-xs">
              <Eye className="mr-1 h-3 w-3" />
              Published
            </Badge>
          ) : (
            <Badge variant="secondary" className="text-xs">
              <EyeOff className="mr-1 h-3 w-3" />
              Draft
            </Badge>
          )}
        </div>
        {row.original.featured && (
          <Badge variant="outline" className="text-xs">
            <Star className="mr-1 h-3 w-3" />
            Featured
          </Badge>
        )}
      </div>
    )
  },
  {
    header: 'Author',
    cell: ({ row }) => (
      <div className="flex items-center gap-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-200">
          {row.original.author?.avatar ? (
            <Image
              src={buildImagePath(row.original.author.avatar)}
              alt={row.original.author.name}
              width={32}
              height={32}
              className="rounded-full"
            />
          ) : (
            <User className="h-4 w-4 text-gray-500" />
          )}
        </div>
        <span className="text-sm text-gray-700 capitalize">{row.original.author?.name}</span>
      </div>
    )
  },
  {
    header: 'Created',
    cell: ({ row }) => (
      <div className="flex items-center gap-1 text-sm text-gray-600">
        <Calendar className="h-4 w-4" />
        {row.original.createdAt ? format(new Date(row.original.createdAt), 'MMM dd, yyyy') : 'N/A'}
      </div>
    )
  },
  {
    header: () => <div className="text-end">Action</div>,
    id: 'Actions',
    cell: ({ row }) => <BlogCellAction id={row.original.id} />
  }
]
