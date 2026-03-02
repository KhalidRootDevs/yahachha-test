'use client'

import { cn } from '@/lib/utils'
import { format, isValid, parseISO } from 'date-fns'
import { CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button } from './ui/button'
import { Calendar } from './ui/calendar'
import { Label } from './ui/label'
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select'

type InputCalendarProps = {
  value: Date | string | null
  onChange: (date: Date | null) => void
  label?: string
  name?: string
  error?: string
  required?: boolean
  disabled?: boolean | ((date: Date) => boolean)
  placeholder?: string
}

const CustomCalendarInputWithYears = ({
  value,
  onChange,
  label,
  name,
  error,
  required,
  disabled,
  placeholder = 'Select date'
}: InputCalendarProps) => {
  const [open, setOpen] = useState(false)
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)

  // Convert incoming value to Date if string
  useEffect(() => {
    if (typeof value === 'string') {
      const parsed = parseISO(value)
      if (isValid(parsed)) {
        setSelectedDate(parsed)
      }
    } else if (value instanceof Date) {
      setSelectedDate(value)
    } else {
      setSelectedDate(null)
    }
  }, [value])

  const handleSelect = (date: Date | undefined) => {
    if (!date) return
    setSelectedDate(date)
    onChange(date)
    setOpen(false)
  }

  const isInputDisabled = typeof disabled === 'boolean' ? disabled : false

  const getDisabledDate = (date: Date): boolean => {
    if (typeof disabled === 'function') return disabled(date)
    return false
  }

  return (
    <div className="space-y-2">
      {label && (
        <Label htmlFor={name} className="text-sm font-medium">
          {label}
          {required && <span className="ml-1 text-red-500">*</span>}
        </Label>
      )}

      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            type="button"
            onClick={() => !isInputDisabled && setOpen(true)}
            className={cn(
              'focus-visible:ring-ring relative flex h-9 w-full items-center rounded-md border bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:ring-1 focus-visible:outline-none',
              isInputDisabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer',
              error ? 'border-red-500' : 'border-input'
            )}
            disabled={isInputDisabled}
          >
            <CalendarIcon className="mr-2 h-4 w-4" />
            {selectedDate ? format(selectedDate, 'PPP') : placeholder}
          </button>
        </PopoverTrigger>

        <PopoverContent className="w-auto p-0" align="start">
          <CustomCalendar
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

      {error && <p className="text-sm text-red-500">{error}</p>}
    </div>
  )
}

export default CustomCalendarInputWithYears

// Custom calendar component
interface CalendarProps {
  selected?: Date
  onSelect?: (date: Date | undefined) => void
  fromYear?: number
  toYear?: number
  className?: string
  classNames?: Record<string, string>
  disabled?: boolean | ((date: Date) => boolean)
}

function CustomCalendar({ selected, onSelect, fromYear = 1900, toYear = 2100, className, classNames, disabled, ...props }: CalendarProps) {
  const [displayMonth, setDisplayMonth] = useState<Date>(() => {
    return selected ?? new Date()
  })

  const years = Array.from({ length: toYear - fromYear + 1 }, (_, i) => fromYear + i)
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

  const handleMonthChange = (monthName: string) => {
    const monthIndex = months.indexOf(monthName)
    setDisplayMonth(new Date(displayMonth.getFullYear(), monthIndex, 1))
  }

  const handleYearChange = (year: string) => {
    setDisplayMonth(new Date(parseInt(year), displayMonth.getMonth(), 1))
  }

  return (
    <div className={cn('p-3', className)}>
      <div className="mb-4 flex items-center justify-between">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setDisplayMonth(prev => new Date(prev.getFullYear(), prev.getMonth() - 1, 1))}
          className="h-7 w-7 p-0"
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>

        <div className="flex items-center gap-2">
          <Select value={months[displayMonth.getMonth()]} onValueChange={handleMonthChange}>
            <SelectTrigger className="h-8 w-[110px] text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {months.map(month => (
                <SelectItem key={month} value={month}>
                  {month}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={displayMonth.getFullYear().toString()} onValueChange={handleYearChange}>
            <SelectTrigger className="h-8 w-[80px] text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="max-h-[200px]">
              {years.map(year => (
                <SelectItem key={year} value={year.toString()}>
                  {year}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => setDisplayMonth(prev => new Date(prev.getFullYear(), prev.getMonth() + 1, 1))}
          className="h-7 w-7 p-0"
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      <Calendar
        mode="single"
        selected={selected}
        onSelect={onSelect}
        month={displayMonth}
        onMonthChange={setDisplayMonth}
        showOutsideDays
        fixedWeeks
        disabled={disabled}
        classNames={{
          nav: 'hidden',
          caption: 'hidden',
          ...classNames
        }}
        {...props}
      />
    </div>
  )
}

export function customFormatDateToLocalISO(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}
