'use client'

import React, { useState } from 'react'

import Link from 'next/link'

import { EyeIcon } from 'lucide-react'

import { checkAccess } from '@/app/(admin)/permission/permission'
import { Button } from '@/components/ui/button'
import { adminRoute } from '@/routes/routes'
import { useDeleteBlogMutation } from '@/store/features/blog/blogApi'
import toast from 'react-hot-toast'

export const CellAction = ({ id }: { id: string }) => {
  const [deleteBlog] = useDeleteBlogMutation({})
  const [open, setOpen] = React.useState(false)

  const [isPopoverOpen, setPopoverOpen] = useState<boolean | any>(false)
  const [isDeleteBlogLoading, setIsDeleteBlogLoading] = useState<boolean>(false)
  const handleDelete = async () => {
    setIsDeleteBlogLoading(true)
    try {
      deleteBlog(id).then(() => {
        toast.success('Blog deleted successfully')
        setIsDeleteBlogLoading(false)
      })
    } catch (error) {
      toast.error('Something went wrong')
    }
    setPopoverOpen(false)
  }
  // ============permission===============
  const view_detailsPermission = checkAccess('Boost Profile', 'view_details').status
  // ============permission===============

  return (
    <div className="flex items-center justify-end gap-3">
      {view_detailsPermission && (
        <Link href={adminRoute.boostProfileView(id as string)} className="">
          <Button size="icon" variant="ghost" className="bg-gray-100 hover:bg-gray-200">
            <EyeIcon />
          </Button>
        </Link>
      )}
    </div>
  )
}
