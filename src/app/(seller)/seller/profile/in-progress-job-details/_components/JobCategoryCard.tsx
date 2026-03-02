'use client'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { CardContent, CardTitle } from '@/components/ui/card'
import { ChevronDown, ChevronUp, Tag } from 'lucide-react'
import { useState } from 'react'
export default function JobCategoryCard({ categoryInfo }: { categoryInfo: { category: string; subCategories: string[] } }) {
  const [isExpanded, setIsExpanded] = useState(false)
  const maxVisibleSubcategories = 3

  const hasSubcategories = categoryInfo.subCategories && categoryInfo.subCategories.length > 0
  const visibleSubcategories = isExpanded ? categoryInfo.subCategories : categoryInfo.subCategories?.slice(0, maxVisibleSubcategories) || []
  const hasMoreSubcategories = categoryInfo.subCategories && categoryInfo.subCategories.length > maxVisibleSubcategories

  return (
    <CardContent className="m-0 space-y-4 p-0">
      <CardTitle className="flex items-center gap-2 text-lg">Job Category Information</CardTitle>
      {/* Main Category */}
      <div className="flex items-center justify-between rounded-lg bg-blue-50 p-3">
        <div className="flex items-center gap-2">
          <Tag className="h-4 w-4 text-blue-600" />
          <span className="text-sm font-medium text-gray-700">Category</span>
        </div>
        <Badge variant="secondary" className="bg-blue-100 text-blue-800 hover:bg-blue-200">
          {categoryInfo.category}
        </Badge>
      </div>

      {/* Subcategories */}
      {hasSubcategories ? (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Tag className="h-4 w-4 text-green-600" />
            <span className="text-sm font-medium text-gray-700">Subcategories ({categoryInfo.subCategories.length})</span>
          </div>

          <div className="space-y-2 pl-6">
            {visibleSubcategories.map((name: string, idx: number) => (
              <div key={idx} className="bg-primary/10 hover:bg-primary/30 flex items-center gap-2 rounded-md p-2 transition-colors">
                <div className="bg-primary h-1.5 w-1.5 rounded-full" />
                <span className="text-sm text-gray-800">{name}</span>
              </div>
            ))}

            {hasMoreSubcategories && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsExpanded(!isExpanded)}
                className="text-primary hover:bg-primary/50 hover:text-primary/70 mt-2"
              >
                {isExpanded ? (
                  <>
                    <ChevronUp className="mr-1 h-4 w-4" />
                    Show Less
                  </>
                ) : (
                  <>
                    <ChevronDown className="mr-1 h-4 w-4" />
                    Show {categoryInfo.subCategories.length - maxVisibleSubcategories} More
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      ) : (
        <div className="rounded-lg bg-gray-50 p-3 text-center">
          <span className="text-sm text-gray-500">No subcategories available</span>
        </div>
      )}
    </CardContent>
  )
}
