'use client'

import Modal from '@/components/custom/modal'
import { JOB } from '@/components/forms/constants'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useEffect, useState } from 'react'

interface EditDetailsModalProps {
  isOpen: boolean
  onClose: () => void
  currentDetails: string
  onSave: (details: string) => void
}

export default function EditDetailsModal({ isOpen, onClose, currentDetails, onSave }: EditDetailsModalProps) {
  const [details, setDetails] = useState(currentDetails || '')

  // Update local state when currentDetails prop changes
  useEffect(() => {
    setDetails(currentDetails || '')
  }, [currentDetails])

  const handleSave = () => {
    // If details is undefined or null, use empty string
    // This allows intentionally clearing the description if needed
    onSave(details ?? '')
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} header="Edit Job Description">
      <div className="space-y-4 p-4">
        <div className="space-y-2">
          <Label htmlFor="job-description">Job Description</Label>
          <Textarea
            id="job-description"
            value={details}
            onChange={e => setDetails(e.target.value)}
            placeholder="Describe your project"
            rows={8}
            minLength={JOB.DESCRIPTION.MIN}
            maxLength={JOB.DESCRIPTION.MAX}
          />
          <div className="text-muted-foreground text-sm">
            {details.length} / {JOB.DESCRIPTION.MAX} characters
          </div>
          {details.length > 0 && details.length < JOB.DESCRIPTION.MIN && (
            <div className="text-destructive text-sm">Description must be at least {JOB.DESCRIPTION.MIN} characters.</div>
          )}
          {details.length > JOB.DESCRIPTION.MAX && (
            <div className="text-destructive text-sm">Description must be at most {JOB.DESCRIPTION.MAX} characters.</div>
          )}
        </div>
        <div className="flex justify-end gap-2 pt-4">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button disabled={details.length < JOB.DESCRIPTION.MIN} onClick={handleSave}>
            Save
          </Button>
        </div>
      </div>
    </Modal>
  )
}
