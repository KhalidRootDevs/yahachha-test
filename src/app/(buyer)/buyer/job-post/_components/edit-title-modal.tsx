'use client'

import Modal from '@/components/custom/modal'
import { JOB } from '@/components/forms/constants'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useEffect, useState } from 'react'

interface EditTitleModalProps {
  isOpen: boolean
  onClose: () => void
  currentTitle: string
  onSave: (title: string) => void
}

export default function EditTitleModal({ isOpen, onClose, currentTitle, onSave }: EditTitleModalProps) {
  const [title, setTitle] = useState(currentTitle || '')
  const [error, setError] = useState<string>('')

  // Update local state when currentTitle prop changes
  useEffect(() => {
    setTitle(currentTitle || '')
  }, [currentTitle])

  const validateTitle = (value: string) => {
    const trimmedTitle = value.trim()
    if (trimmedTitle.length === 0) {
      setError('Title is required.')
      return false
    } else if (trimmedTitle.length < JOB.TITLE.MIN) {
      setError(`Title must be at least ${JOB.TITLE.MIN} characters.`)
      return false
    } else if (trimmedTitle.length > JOB.TITLE.MAX) {
      setError(`Title must be less than ${JOB.TITLE.MAX} characters.`)
      return false
    } else {
      setError('')
      return true
    }
  }
  const handleChange = (e: any) => {
    const value = e.target.value
    setTitle(value)
    validateTitle(value)
  }
  const handleSave = () => {
    const isValid = validateTitle(title)
    const trimmedTitle = title.trim()

    if (!isValid) return

    // Save only if valid
    onSave(trimmedTitle)
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} header="Change Job Title">
      <div className="space-y-4 p-4">
        <div className="space-y-2">
          <Label htmlFor="job-title">What is your job title?</Label>
          <Input id="job-title" required value={title} onChange={handleChange} placeholder="Enter project title" />
          {error && <p style={{ color: 'red' }}>{error}</p>}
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
