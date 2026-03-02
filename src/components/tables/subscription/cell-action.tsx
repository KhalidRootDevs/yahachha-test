'use client'

import React, { useState } from 'react'

import Link from 'next/link'

import { Pencil, Trash } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'

import { checkAccess } from '@/app/(admin)/permission/permission'
import { useAuth } from '@/hooks/use-auth'
import { adminRoute } from '@/routes/routes'
import { useDeleteSubscriptionMutation } from '@/store/features/subscription/subscriptionApi'
import toast from 'react-hot-toast'

export const CellAction = ({ id }: { id: string }) => {
  const [deleteSubscription] = useDeleteSubscriptionMutation({})
  const [open, setOpen] = React.useState(false)
  const { user } = useAuth()

  const [isPopoverOpen, setPopoverOpen] = useState<boolean | any>(false)
  const [isDeleteBlogLoading, setIsDeleteBlogLoading] = useState<boolean>(false)
  const handleDelete = async () => {
    setIsDeleteBlogLoading(true)
    try {
      deleteSubscription(id).then(() => {
        toast.success('Subscription deleted successfully')
        setIsDeleteBlogLoading(false)
      })
    } catch (error) {
      toast.error('Something went wrong')
    }
    setPopoverOpen(false)
  }

  // ============permission===edit=delete===========
  const editPermission = checkAccess('Subscription', 'edit').status
  const deletePermission = checkAccess('Subscription', 'delete').status
  // ============permission===edit=delete===========

  return (
    <div className="flex items-center justify-end gap-3">
      {editPermission && (
        <Link href={adminRoute.subscriptionEdit(id as string)}>
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="hover:from-primary/20 hover:via-primary/20 hover:to-primary/10 bg-linear-to-b text-slate-600 hover:text-slate-900"
            onClick={() => setOpen(true)}
          >
            <Pencil className="size-4" />
          </Button>
        </Link>
      )}
      {deletePermission && (
        <Popover open={isPopoverOpen} onOpenChange={setPopoverOpen}>
          <PopoverTrigger asChild>
            <Button
              size="icon"
              variant="outline"
              className="hover:from-primary/20 hover:via-primary/20 hover:to-primary/10 bg-linear-to-b text-rose-600 hover:text-rose-900"
            >
              <Trash className="size-4" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-72 bg-white" align="start" side="left">
            <>
              <p>Are you sure you want to delete?</p>

              <div className="my-3 flex justify-end gap-3">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setPopoverOpen(false)
                  }}
                >
                  No
                </Button>
                {isDeleteBlogLoading === false ? (
                  <Button size="sm" variant="destructive" onClick={handleDelete}>
                    Yes
                  </Button>
                ) : (
                  <Button size="sm" variant="destructive" disabled>
                    Loading...
                  </Button>
                )}
              </div>
            </>
          </PopoverContent>
        </Popover>
      )}
    </div>
  )
}
