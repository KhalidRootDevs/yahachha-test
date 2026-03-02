'use client'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { ScrollArea } from '@/components/ui/scroll-area'
import { cn } from '@/lib/utils'
import { useGetCategoriesQuery } from '@/store/features/category/categoryApi'
import { Check, ChevronDown, X } from 'lucide-react'
import { useEffect, useState } from 'react'

interface EditCategoryModalProps {
  isOpen: boolean
  onClose: () => void
  currentCategories: any
  onSave: (data: { categoryId: any; subCategories: any }) => void
}

export default function EditCategoryModal({ isOpen, onClose, currentCategories, onSave }: EditCategoryModalProps) {
  const { data: categoriesData, isLoading } = useGetCategoriesQuery({})
  const [selectedCategory, setSelectedCategory] = useState<{ value: string; label: string } | null>(null)
  const [selectedSubcategories, setSelectedSubcategories] = useState<{ value: string; label: string }[]>([])
  const [categoryOpen, setCategoryOpen] = useState(false)
  const [subcategoryOpen, setSubcategoryOpen] = useState(false)
  const [availableSubcategories, setAvailableSubcategories] = useState<any[]>([])

  // Initialize with current values when modal opens
  useEffect(() => {
    if (isOpen && currentCategories) {
      if (currentCategories.categoryId) {
        setSelectedCategory(currentCategories.categoryId)
      } else {
        setSelectedCategory(null)
      }

      if (currentCategories.subCategories && Array.isArray(currentCategories.subCategories)) {
        setSelectedSubcategories(currentCategories.subCategories)
      } else {
        setSelectedSubcategories([])
      }
    }
  }, [isOpen, currentCategories])

  // Update available subcategories when selected category changes
  useEffect(() => {
    if (selectedCategory && categoriesData) {
      const category = categoriesData.find((c: any) => c.id === selectedCategory.value)
      setAvailableSubcategories(category?.subCategories || [])
    } else {
      setAvailableSubcategories([])
    }
  }, [selectedCategory, categoriesData])

  const handleSave = () => {
    onSave({
      categoryId: selectedCategory,
      subCategories: selectedSubcategories
    })
  }

  // Handle category selection
  const handleCategorySelect = (categoryId: string, categoryName: string) => {
    // If selecting the same category, do nothing
    if (selectedCategory?.value === categoryId) {
      setCategoryOpen(false)
      return
    }

    // When changing category, clear selected subcategories
    setSelectedCategory({ value: categoryId, label: categoryName })
    setSelectedSubcategories([])
    setCategoryOpen(false)
  }

  // Handle subcategory selection
  const handleSubcategorySelect = (subcategoryId: string, subcategoryName: string) => {
    // Check if already selected
    const isSelected = selectedSubcategories.some(s => s.value === subcategoryId)

    if (isSelected) {
      // Remove if already selected
      setSelectedSubcategories(selectedSubcategories.filter(s => s.value !== subcategoryId))
    } else {
      // Add the subcategory (no maximum limit)
      setSelectedSubcategories([...selectedSubcategories, { value: subcategoryId, label: subcategoryName }])
    }
  }

  // Remove a subcategory
  const removeSubcategory = (subcategoryId: string) => {
    setSelectedSubcategories(selectedSubcategories.filter(s => s.value !== subcategoryId))
  }

  // Clear category selection
  const clearCategory = () => {
    setSelectedCategory(null)
    setSelectedSubcategories([])
  }

  return (
    <Dialog open={isOpen} onOpenChange={open => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edit Category & Skills</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          {/* Category Selector */}
          <div className="space-y-2">
            <label className="text-sm leading-none font-medium peer-disabled:cursor-not-allowed peer-disabled:opacity-70">Category</label>

            <Popover open={categoryOpen} onOpenChange={setCategoryOpen}>
              <PopoverTrigger asChild>
                <Button variant="outline" role="combobox" aria-expanded={categoryOpen} className="w-full justify-between">
                  <span className="truncate">{selectedCategory ? selectedCategory.label : 'Select a category'}</span>
                  <div className="flex items-center">
                    {selectedCategory && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="mr-1 h-4 w-4 hover:bg-transparent"
                        onClick={(e: any) => {
                          e.stopPropagation()
                          clearCategory()
                        }}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    )}
                    <ChevronDown className="h-4 w-4 opacity-50" />
                  </div>
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-(--radix-popover-trigger-width) p-0">
                <Command>
                  <CommandInput placeholder="Search categories..." />
                  <CommandList>
                    <CommandEmpty>No category found.</CommandEmpty>
                    <CommandGroup>
                      <ScrollArea className="h-50">
                        {isLoading ? (
                          <p className="text-muted-foreground py-6 text-center text-sm">Loading categories...</p>
                        ) : (
                          categoriesData?.map((category: any) => (
                            <CommandItem
                              key={category.id}
                              value={category.name}
                              onSelect={() => handleCategorySelect(category.id, category.name)}
                              className="cursor-pointer"
                            >
                              <Check
                                className={cn(
                                  'mr-2 h-4 w-4 text-inherit',
                                  selectedCategory?.value === category.id ? 'opacity-100' : 'opacity-0'
                                )}
                              />
                              {category.name}
                            </CommandItem>
                          ))
                        )}
                      </ScrollArea>
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
          </div>

          {/* Subcategory Selector - Only show if a category is selected */}
          {selectedCategory && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm leading-none font-medium peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                  Skills <span className="text-destructive">*</span>
                </label>
                <span className="text-muted-foreground text-xs">{selectedSubcategories.length} selected</span>
              </div>

              {/* Display selected subcategories */}
              {selectedSubcategories.length > 0 && (
                <div className="mb-2 flex flex-wrap gap-2">
                  {selectedSubcategories.map(subcategory => (
                    <Badge key={subcategory.value} variant="secondary" className="pl-2">
                      {subcategory.label}
                      <Button
                        variant="ghost"
                        size="icon"
                        className="ml-1 h-4 w-4 hover:bg-transparent"
                        onClick={() => removeSubcategory(subcategory.value)}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </Badge>
                  ))}
                </div>
              )}

              {/* Subcategory dropdown */}
              <Popover open={subcategoryOpen} onOpenChange={setSubcategoryOpen}>
                <PopoverTrigger asChild>
                  <Button variant="outline" role="combobox" aria-expanded={subcategoryOpen} className="w-full justify-between">
                    <span className="truncate">
                      {selectedSubcategories.length === 0 ? 'Select skills' : `${selectedSubcategories.length} skills selected`}
                    </span>
                    <ChevronDown className="h-4 w-4 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-(--radix-popover-trigger-width) p-0">
                  <Command>
                    <CommandInput placeholder="Search skills..." />
                    <CommandList>
                      <CommandEmpty>No skills found.</CommandEmpty>
                      <CommandGroup>
                        {availableSubcategories.length === 0 ? (
                          <p className="text-muted-foreground py-6 text-center text-sm">No skills available for this category.</p>
                        ) : (
                          <ScrollArea className="h-50">
                            {availableSubcategories.map((subcategory: any) => (
                              <CommandItem
                                key={subcategory.id}
                                value={subcategory.name}
                                onSelect={() => handleSubcategorySelect(subcategory.id, subcategory.name)}
                                className="cursor-pointer"
                              >
                                <Check
                                  className={cn(
                                    'mr-2 h-4 w-4 text-inherit',
                                    selectedSubcategories.some(s => s.value === subcategory.id) ? 'opacity-100' : 'opacity-0'
                                  )}
                                />
                                {subcategory.name}
                              </CommandItem>
                            ))}
                          </ScrollArea>
                        )}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
            </div>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={!selectedCategory || selectedSubcategories.length === 0}>
            Save Changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
