'use client'

import { UserFilterCard } from '@/app/(seller)/seller/talent/components/user-filter-card'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { SlidersHorizontal } from 'lucide-react'

interface FilterSearchModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onApplyFilters?: (filters: FilterValues) => void
}

export interface FilterValues {
  sortBy: string
  location: string
  category: string
  subCategory: string
  isHourly: boolean
  priceRange: [number, number]
  selectedDates: string[]
}

export function FilterSearchModal({ open, onOpenChange }: FilterSearchModalProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="z-50 h-full w-96 p-4 md:p-6">
        <SheetHeader className="flex flex-row items-center justify-between px-3">
          <SheetTitle className="flex items-center gap-2 text-xl font-semibold">
            Filter search
            <SlidersHorizontal className="h-5 w-5" />
          </SheetTitle>
        </SheetHeader>
        <div className="mt-10">
          <UserFilterCard />
        </div>
      </SheetContent>
    </Sheet>
  )
}
