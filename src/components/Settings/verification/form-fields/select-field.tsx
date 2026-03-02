'use client'

import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { forwardRef } from 'react'

interface SelectFieldProps {
  label: string
  disabled?: boolean
  placeholder?: string
  options: { value: string; label: string }[]
  error?: string
  required?: boolean
  value?: string
  onValueChange?: (value: string) => void
}

export const SelectField = forwardRef<HTMLButtonElement, SelectFieldProps>(
  ({ label, placeholder, options, error, required, value, onValueChange, disabled }, ref) => {
    return (
      <div className="space-y-2">
        <Label className="text-sm font-medium">
          {label}
          {required && <span className="ml-1 text-red-500">*</span>}
        </Label>
        <div className="pt-1">
          <Select disabled={disabled} value={value} onValueChange={onValueChange}>
            <SelectTrigger ref={ref} className={error ? 'border-red-500' : ''}>
              <SelectValue placeholder={placeholder} />
            </SelectTrigger>
            <SelectContent>
              {options.map(option => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        {error && <p className="text-sm text-red-500">{error}</p>}
      </div>
    )
  }
)

SelectField.displayName = 'SelectField'
