'use client'

import Modal from '@/components/custom/modal'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { useState } from 'react'

interface EditProfessionalsModalProps {
  isOpen: boolean
  onClose: () => void
  currentProfessionals: string
  onSave: (professionals: string) => void
}

export default function EditProfessionalsModal({ isOpen, onClose, currentProfessionals, onSave }: EditProfessionalsModalProps) {
  const [expertLevel, setExpertLevel] = useState(currentProfessionals || 'entry')
  const expertLevels = [
    { value: 'entry', label: 'Entry', description: 'Perfect for simple tasks and getting started.' },
    { value: 'intermediate', label: 'Intermediate', description: 'Ideal for more complex projects requiring some experience.' },
    {
      value: 'expert',
      label: 'Expert',
      description: 'For specialized work requiring advanced knowledge and skills.'
    }
  ]

  const handleSave = () => {
    const selected = expertLevels.find(level => level.value === expertLevel)
    onSave(selected?.value || expertLevel)
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} header="Edit Experience">
      <div className="space-y-4 p-4">
        <div className="space-y-2">
          <h1 className="font-semibold">What level of experience will you need?</h1>
          <p className="text-xs text-[#A1A1AA]">This won't restrict any proposals, but helps match expertise to your budget</p>

          <RadioGroup
            defaultValue={currentProfessionals}
            // value={expertLevel}
            onValueChange={setExpertLevel}
            className="mt-5 flex flex-col space-y-3"
          >
            {expertLevels.map(level => (
              <div key={level.value} className="flex items-start space-y-0 space-x-3">
                <RadioGroupItem value={level.value} id={`expert-${level.value}`} className="mt-1" />
                <div className="grid gap-1.5">
                  <Label htmlFor={`expert-${level.value}`} className="font-medium">
                    {level.label}
                  </Label>
                  <p className="text-muted-foreground text-sm">{level.description}</p>
                </div>
              </div>
            ))}
          </RadioGroup>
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
