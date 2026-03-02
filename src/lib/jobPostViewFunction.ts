import { useDeleteProjectMutation, useUpdateProjectMutation } from '@/store/features/project/projectApi'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import toast from 'react-hot-toast'

export const useProjectActions = () => {
  const { push } = useRouter()
  const [deletePost] = useDeleteProjectMutation()
  const [updatePost] = useUpdateProjectMutation()
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)

  const handleActionClick = async (e: React.MouseEvent, action: string, id: string, redirect?: string) => {
    e.preventDefault()
    e.stopPropagation()

    try {
      switch (action) {
        case 'edit':
          push(`/buyer/edit-job-post/${id}`)
          break

        case 'delete':
          await deletePost(id)
            .unwrap()
            .then(res => {
              push(`edit-job-post?t=all`)
              toast.success(res?.message || 'Project deleted successfully')
            })
          break

        case 'publish':
          await updatePost({ id, data: { status: 'pending_verification' } })
            .unwrap()
            .then(res => {
              push(`/buyer/job-post?t=all-job&ac=publish`)
              toast.success(res?.message || 'Published successfully')
            })
          break

        case 'draft':
          await updatePost({ id, data: { published: false } })
            .unwrap()
            .then(res => {
              push(`/buyer/job-post?t=all-job&ac=draft`)
              toast.success(res?.message || 'Moved to draft successfully')
            })
          break

        // case 'unpublished':
        //   await updatePost({ id, data: { status: 'unpublished' } })
        //     .unwrap()
        //     .then(res => {
        //       push(`/buyer/job-post?t=all-job&ac=unpublished`)
        //       toast.success(res?.message || 'Job unpublished successfully')
        //     })
        //   break

        default:
          break
      }
    } catch (error: any) {
      toast.error(error?.data?.message || 'Something went wrong')
    }
  }

  const handleDelete = () => {
    setIsDeleteDialogOpen(true)
  }

  const confirmDelete = async (id: string) => {
    try {
      await deletePost(id).unwrap()
      toast.success('Project deleted successfully')
      setIsDeleteDialogOpen(false)
    } catch (error: any) {
      toast.error(error?.data?.message || 'Failed to delete project')
    }
  }

  return {
    handleActionClick,
    handleDelete,
    confirmDelete,
    isDeleteDialogOpen,
    setIsDeleteDialogOpen
  }
}
