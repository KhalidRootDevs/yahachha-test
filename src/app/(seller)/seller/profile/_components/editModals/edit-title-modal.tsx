'use client'

import Modal from '@/components/custom/modal'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useUpdateSellerMutation } from '@/store/features/seller/sellerApi'
import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'

interface EditTitleModalProps {
  isOpen: boolean
  onClose: () => void
  currentTitle: string
  // onSave: (title: string) => void
}

export default function EditTitleModal({ isOpen, onClose, currentTitle }: EditTitleModalProps) {
  const [title, setTitle] = useState(currentTitle || '')
  const [updateSeller] = useUpdateSellerMutation()
  useEffect(() => {
    if (currentTitle) {
      setTitle(currentTitle)
    }
  }, [currentTitle])
  const handleSave = async () => {
    if (title.length > 100) {
      toast.error('Title cannot exceed 100 characters')
      return
    }
    const res = await updateSeller({ title: title }).unwrap()
    if (res) {
      toast.success('Title has been updated successfully')
    } else {
      // If the API doesn't return the expected data structure
      toast.success('Title processed')
    }
    onClose()
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} header="Edit Title">
      <div className="space-y-4 p-4">
        <div className="space-y-2">
          <Label htmlFor="job-title">Your Title</Label>
          <Input
            id="job-title"
            value={title}
            onChange={e => {
              // Replace multiple spaces with a single space and trim
              const inputValue = e.target.value.replace(/\s+/g, ' ').trimStart()
              if (inputValue.length <= 100) {
                setTitle(inputValue)
              }
            }}
            placeholder="Enter Professional Title"
          />
          {title.length > 100 && <p className="text-sm text-red-500">Title cannot exceed 100 characters</p>}
          <p className="text-sm text-gray-500">{title.length}/100</p>
        </div>
        <div className="flex justify-end gap-2 pt-4">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSave}>Save</Button>
        </div>
      </div>
    </Modal>
  )
}
