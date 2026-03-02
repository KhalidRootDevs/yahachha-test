'use client'

import { checkAccess } from '@/app/(admin)/permission/permission'
import AlertModal from '@/components/custom/alert-modal'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { useAppDispatch, useAppSelector } from '@/hooks/use-store'
import { useDeleteCategoryMutation } from '@/store/features/category/categoryApi'
import { closeDropdown, openDropdown, selectOpenDropdownId } from '@/store/features/dropdowns/dropdownSlice'
import { ICategory } from '@/types'
import { tagRevalidate } from '@/utils/revalidateActions'
import { Edit, MoreHorizontal, Trash2 } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'
import toast from 'react-hot-toast'

interface CellActionProps {
  id: string
  category: ICategory
}

export default function CellAction({ id, category }: CellActionProps) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [deleteCategory] = useDeleteCategoryMutation()
  const dispatch = useAppDispatch()
  const openDropdownId = useAppSelector(selectOpenDropdownId)
  const onDelete = async () => {
    try {
      setLoading(true)
      await deleteCategory(id).unwrap()
      toast.success('Category deleted successfully')
      await tagRevalidate('categories')
      setOpen(false)
    } catch (error) {
      toast.error((error as any)?.data?.message || 'Failed to delete category')
    } finally {
      setLoading(false)
    }
  }

  // ============permission===edit=delete===========
  const editPermission = checkAccess('Category', 'edit').status
  const deletePermission = checkAccess('Category', 'delete').status
  // ============permission===edit=delete===========

  return editPermission || deletePermission ? (
    <div className="flex justify-end">
      <DropdownMenu open={openDropdownId === id} onOpenChange={() => dispatch(closeDropdown())}>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 w-8 p-0 hover:bg-gray-200" onClick={() => dispatch(openDropdown(id))}>
            <span className="sr-only">Open menu</span>
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>Actions</DropdownMenuLabel>
          <DropdownMenuSeparator />
          {editPermission && (
            <Link href={`/admin/categories/update/${id}`}>
              <DropdownMenuItem>
                <Edit className="mr-2 h-4 w-4" />
                Edit
              </DropdownMenuItem>
            </Link>
          )}

          {deletePermission && (
            <DropdownMenuItem onClick={() => setOpen(true)} className="text-destructive focus:text-destructive focus:bg-destructive/10">
              <Trash2 className="mr-2 h-4 w-4" />
              Delete
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
      <AlertModal
        isOpen={open}
        onClose={() => setOpen(false)}
        onConfirm={onDelete}
        loading={loading}
        title={'Delete Category'}
        confirmLabel={'Confirm Delete'}
        cancelLabel="Cancel"
        description={
          <Card className="border-0 shadow-none">
            <CardContent className="space-y-4 p-0 text-sm">
              <p className="text-destructive font-medium">
                Are you sure you want to delete {category?.name ? <span className="font-bold">{category.name}</span> : 'this category'}?
              </p>
              <p className="text-muted-foreground text-sm">This action cannot be undone.</p>
            </CardContent>
          </Card>
        }
      />
    </div>
  ) : (
    <small className="text-muted-foreground w-7 text-xs">You do not have permission</small>
  )
}
