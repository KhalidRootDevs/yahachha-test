'use client'

import Modal from '@/components/custom/modal'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { setCredentials } from '@/store/features/auth/authSlice'
import { useUpdateOwnProfileMutation } from '@/store/features/user/userApi'
import { useState } from 'react'
import toast from 'react-hot-toast'
import { useDispatch } from 'react-redux'

interface EditTitleModalProps {
  isOpen: boolean
  onClose: () => void
  currentName: string
  onSave: (title: string) => void
}

export default function EditNameModal({ isOpen, onClose, currentName, onSave }: EditTitleModalProps) {
  const [name, setName] = useState(currentName ? currentName : '')
  const [error, setError] = useState('')
  const [updateUser] = useUpdateOwnProfileMutation()
  const dispatch = useDispatch()

  const handleSave = async () => {
    const toastId = 'edit-name-error'
    if (error) {
      toast.error(error, { id: toastId })
      return
    }
    const res = await updateUser({ name: name }).unwrap()
    if (res && res.user.name) {
      dispatch(setCredentials({ user: res }))
      toast.success('Name has been updated successfully')
    } else {
      // If the API doesn't return the expected data structure
      toast.success('Name processed')
    }
    onClose()
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} header="Edit Name">
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="name">Your name</Label>
          <Input
            id="name"
            defaultValue={currentName || ''}
            onChange={e => {
              const value = e.target.value
              if (value.length < 2) {
                setError('Name must be at least 2 characters')
              } else if (value.length > 30) {
                setError('Name cannot exceed 30 characters')
              } else if (!/^[a-zA-Z\u0900-\u0965\u0970-\u097F\s]*$/.test(value)) {
                setError('Name should only contain letters and single spaces')
              } else if (/\s{3,}/.test(value)) {
                setError('Name should not contain multiple consecutive spaces')
              } else {
                setError('')
                setName(value)
              }
            }}
            placeholder="Enter project title"
          />
          {error && <p className="text-sm text-red-500">{error}</p>}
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
