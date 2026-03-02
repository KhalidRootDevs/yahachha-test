'use client'

import { Label } from '@/components/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { format, isValid } from 'date-fns'
import { Calendar as CalendarIcon } from 'lucide-react'
import { useEffect, useState } from 'react'
import { DateOfBirthCalendar } from './custom-calender'

type InputCalendarProps = {
  value: Date | string | null
  onChange: (date: Date | null) => void
  label?: string
  name?: string
  error?: string
  required?: boolean
  disabled?: boolean | ((date: Date) => boolean)
}

export function formatDateToLocalISO(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function parseLocalISO(dateString: string): Date | null {
  if (!dateString) return null
  const [year, month, day] = dateString.split('-').map(Number)
  if (isNaN(year) || isNaN(month) || isNaN(day)) return null
  return new Date(year, month - 1, day)
}

export const InputCalendar = ({ value, onChange, label, name, error, required, disabled }: InputCalendarProps) => {
  const [open, setOpen] = useState(false)
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)

  // Convert incoming value to Date if string
  useEffect(() => {
    if (typeof value === 'string') {
      const parsed = parseLocalISO(value)
      if (parsed && isValid(parsed)) {
        setSelectedDate(parsed)
      }
    } else if (value instanceof Date) {
      setSelectedDate(value)
    } else {
      setSelectedDate(null)
    }
  }, [value])

  const handleSelect = (date: Date | undefined) => {
    if (date) {
      setSelectedDate(date)
      onChange(date)
      setOpen(false)
    }
  }

  // Check if the entire input is disabled
  const isInputDisabled = typeof disabled === 'boolean' ? disabled : false

  // Create disabled function for calendar
  const getDisabledDate = (date: Date): boolean => {
    if (typeof disabled === 'function') {
      return disabled(date)
    }
    return false
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <div className="space-y-2">
          {label && (
            <Label htmlFor={name} className="text-sm font-medium">
              {label}
              {required && <span className="ml-1 text-red-500">*</span>}
            </Label>
          )}
          <div onClick={() => !isInputDisabled && setOpen(true)} className="mt-1">
            <div
              className={`file:text-foreground placeholder:text-muted-foreground focus-visible:ring-ring relative flex h-9 w-full items-center rounded-md border bg-transparent px-3 py-1 pt-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium focus-visible:ring-1 focus-visible:outline-none ${
                isInputDisabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'
              } ${error ? 'border-red-500' : 'border-input'}`}
              role="button"
              tabIndex={isInputDisabled ? -1 : 0}
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {selectedDate ? format(selectedDate, 'PPP') : 'Select date'}
            </div>
          </div>
          {error && <p className="text-sm text-red-500">{error}</p>}
        </div>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <DateOfBirthCalendar
          selected={selectedDate ?? undefined}
          onSelect={handleSelect}
          fromYear={1900}
          toYear={2100}
          disabled={getDisabledDate}
          classNames={{
            day_selected: 'bg-teal-500 text-primary-foreground hover:bg-teal-500 hover:text-primary-foreground',
            day_today: selectedDate ? 'bg-gray-100 text-gray-900' : 'bg-teal-100 text-teal-900',
            day_range_middle: 'bg-teal-100 text-teal-900',
            day_range_end: 'bg-teal-500 text-primary-foreground',
            day_range_start: 'bg-teal-500 text-primary-foreground'
          }}
        />
      </PopoverContent>
    </Popover>
  )
}

InputCalendar.displayName = 'InputCalendar'
