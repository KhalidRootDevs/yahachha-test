'use client'

import Modal from '@/components/custom/modal'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { useUpdateSellerMutation } from '@/store/features/seller/sellerApi'
import { useState } from 'react'
import toast from 'react-hot-toast'

interface EditTitleModalProps {
  isOpen: boolean
  onClose: () => void
  currentDes: string
  // onSave: (title: string) => void
}

export default function EditDescriptionModal({ isOpen, onClose, currentDes }: EditTitleModalProps) {
  const [description, setDescription] = useState(currentDes || '')
  const [updateSeller] = useUpdateSellerMutation()
  const [error, setError] = useState('')
  const handleSave = async () => {
    if (error) {
      return
    }
    updateSeller({ description: description })
      .unwrap()
      .then(res => {
        if (res?.id) {
          toast.success('Description uploaded successfully')
        } else {
          // If the API doesn't return the expected data structure
          toast.error('Failed to update description')
        }
        onClose()
      })
      .catch(() => {
        toast.error('Failed to update description')
      })
  }

  return (
    <Modal contentClass="min-w-full lg:min-w-[700px] p-4 " isOpen={isOpen} onClose={onClose} header="Edit Description">
      <div className="mt-2 space-y-4">
        <div className="space-y-3">
          <Label htmlFor="job-description ">Your Description</Label>
          <textarea
            id="job-description"
            defaultValue={currentDes}
            onChange={e => {
              if (e.target.value.length <= 600) {
                setDescription(e.target.value)
                setError('')
              } else {
                setError('Description cannot exceed 600 characters')
              }
            }}
            placeholder="Enter Description"
            className="w-full rounded-md border border-gray-300 p-2"
            rows={6}
          />
          <p className="text-xs text-red-500">{error}</p>
        </div>
        <div className="flex justify-end gap-2 pt-4">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button disabled={!!error} onClick={handleSave}>
            Save
          </Button>
        </div>
      </div>
    </Modal>
  )
}
