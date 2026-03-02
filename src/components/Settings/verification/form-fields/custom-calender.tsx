'use client'

import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar' // Your existing calendar component
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { cn } from '@/lib/utils'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import * as React from 'react'

interface DateOfBirthCalendarProps {
  selected?: Date
  onSelect?: (date: Date | undefined) => void
  fromYear?: number
  toYear?: number
  className?: string
  classNames?: Record<string, string>
  disabled?: boolean | ((date: Date) => boolean)
}

export function DateOfBirthCalendar({
  selected,
  onSelect,
  fromYear = 1900,
  toYear = 2100,
  className,
  classNames,
  disabled,
  ...props
}: DateOfBirthCalendarProps) {
  // State to track the current month being displayed
  const [displayMonth, setDisplayMonth] = React.useState<Date>(() => {
    return selected ?? new Date()
  })

  // Generate years array
  const years = Array.from({ length: toYear - fromYear + 1 }, (_, i) => fromYear + i)

  // Months array
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

  // Handle month change
  const handleMonthChange = (newMonth: string) => {
    const monthIndex = months.indexOf(newMonth)
    const newDate = new Date(displayMonth.getFullYear(), monthIndex, 1)
    setDisplayMonth(newDate)
  }

  // Handle year change
  const handleYearChange = (newYear: string) => {
    const newDate = new Date(parseInt(newYear), displayMonth.getMonth(), 1)
    setDisplayMonth(newDate)
  }

  // Handle navigation
  const handlePreviousMonth = () => {
    setDisplayMonth(prev => new Date(prev.getFullYear(), prev.getMonth() - 1, 1))
  }

  const handleNextMonth = () => {
    setDisplayMonth(prev => new Date(prev.getFullYear(), prev.getMonth() + 1, 1))
  }

  return (
    <div className={cn('p-3', className)}>
      {/* Custom Header with Year/Month Selection */}
      <div className="mb-4 flex items-center justify-between">
        <Button variant="outline" size="sm" onClick={handlePreviousMonth} className="h-7 w-7 p-0">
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

        <Button variant="outline" size="sm" onClick={handleNextMonth} className="h-7 w-7 p-0">
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      {/* Use your existing Calendar component */}
      <Calendar
        mode="single"
        selected={selected}
        onSelect={onSelect}
        month={displayMonth}
        onMonthChange={setDisplayMonth}
        showOutsideDays={true}
        fixedWeeks={true}
        disabled={disabled}
        defaultMonth={selected ? new Date(selected) : new Date()}
        key={selected ? selected.toString() : 'no-date'}
        classNames={{
          // Hide the default navigation since we have our custom one
          nav: 'hidden',
          caption: 'hidden',
          // Apply custom styles while preserving existing ones
          ...classNames
        }}
        {...props}
      />
    </div>
  )
}
