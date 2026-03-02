'use client'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useDebounce } from '@/hooks/useDebounce'
import { cn } from '@/lib/utils'
import { useGetCategoriesQuery } from '@/store/features/category/categoryApi'
import { RouteOff } from 'lucide-react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useCallback, useEffect, useMemo, useState } from 'react'
import ReactSelect from 'react-select'
import locationData from '../../../../../../db/districts-cities-postal.json'

interface SubCategory {
  id: string
  name: string
  featured: boolean
  visible: boolean
  position: number
  createdAt: string
  sellerId: string | null
  parentCategoryId: string
}

interface ParentCategory {
  id: string
  name: string
}

interface Category {
  id: string
  name: string
  featured: boolean
  position: number
  visible: boolean
  createdAt: string
  subCategories: SubCategory[]
  parentCategory: ParentCategory | null
  value?: string
  label?: string
  options?: any[]
  isSubCategory?: boolean
  parentId?: string
  parentName?: string
  isParent?: boolean
}

interface Location {
  value: string
  label: string
  type: 'country' | 'city' | 'district'
}

interface UserFilterProps {
  onQueryChange?: (query: any) => void
  categories?: Category[]
  minRate?: number
  maxRate?: number
  className?: string
}

export function UserFilterCard({ minRate = 0, maxRate = 100000, className }: UserFilterProps) {
  const searchParams = useSearchParams()
  const router = useRouter()
  // const [rateRange, setRateRange] = useState<[number, number]>([minRate, maxRate])
  const [selectedCities, setSelectedCities] = useState<Location[]>([])
  const [selectedDistrict, setSelectedDistrict] = useState<Location | null>(null)
  const [selectedCategories, setSelectedCategories] = useState<Category[]>([])
  const [showFilters, setShowFilters] = useState(true)
  const [cityOptions, setCityOptions] = useState<Location[]>([])

  const districtOptions: Location[] = useMemo(
    () => Object.keys(locationData).map(district => ({ value: district, label: district, type: 'district' })),
    []
  )

  //   const cityOptions: Location[] = []

  //   // Add Nepal districts as city options
  //   Object.keys(locationData).forEach(city => {
  //     cityOptions.push({ value: city, label: city, type: 'city' })
  //   })

  const qParam = searchParams.get('q') || ''
  const [search, setSearch] = useState(qParam)
  const debouncedSearch = useDebounce(search, 500)

  const { data: categories, isLoading } = useGetCategoriesQuery({})

  // Format categories for ReactSelect - handle hierarchical structure
  const formatCategoriesForSelect = useCallback((categories: any) => {
    return categories?.map((cat: any) => {
      // Base option
      const option = {
        ...cat,
        value: cat.id,
        label: cat.name
      }

      // If it has subcategories, add them as options
      if (cat.subCategories && cat.subCategories.length > 0) {
        option.options = cat.subCategories.map((subCat: any) => ({
          ...subCat,
          value: subCat.id,
          label: subCat.name,
          isSubCategory: true,
          parentId: cat.id,
          parentName: cat.name
        }))
      }

      return option
    })
  }, [])

  // Group categories by parent/child relationship
  const categoryOptions = useMemo(() => {
    const parentCategories = categories?.filter((cat: any) => cat.parentCategory === null)
    return formatCategoriesForSelect(parentCategories)
  }, [categories, formatCategoriesForSelect])
  // Create location options

  useEffect(() => {
    const qParam = searchParams.get('q') || ''
    const districtParams = searchParams.get('district')
    const cityParams = searchParams.getAll('city')
    const categoryParams = searchParams.getAll('category')
    // const min = Number.parseInt(searchParams.get('minRate') || `${minRate}`)
    // const max = Number.parseInt(searchParams.get('maxRate') || `${maxRate}`)

    if (qParam !== search) {
      setSearch(qParam)
    }

    if (districtParams) {
      const found = districtOptions.find(dist => dist.value === districtParams)
      if (found && (!selectedDistrict || found.value !== selectedDistrict.value)) {
        setSelectedDistrict(found as Location)
      }
      setCityOptions(
        (Object.entries(locationData).find(([district]) => district === districtParams) as any)?.[1]?.map?.((city: any) => ({
          value: city.city,
          label: city.city,
          type: 'city'
        })) || []
      )
    } else {
      if (selectedDistrict) setSelectedDistrict(null)
      if (cityOptions.length > 0) setCityOptions([])
    }

    if (cityParams.length > 0) {
      const options: Location[] = []
      cityParams.forEach(cityParam => {
        cityParam.split(',').forEach(item => {
          const val = item.trim()
          if (val) options.push({ value: val, label: val, type: 'city' })
        })
      })

      if (JSON.stringify(options) !== JSON.stringify(selectedCities)) {
        setSelectedCities(options)
      }
    } else {
      if (selectedCities.length > 0) setSelectedCities([])
    }

    // if (min || max) {
    //   setRateRange([min, max])
    // }

    if (categoryParams.length === 0) {
      if (selectedCategories.length > 0) setSelectedCategories([])
    }
  }, [searchParams, districtOptions])

  useEffect(() => {
    const categoryParams = searchParams.getAll('category')
    if (categoryParams.length > 0) {
      const flatOptions: any[] = []
      categoryOptions?.forEach((cat: any) => {
        if (categoryParams.includes(cat.value)) {
          flatOptions.push({ ...cat, isParent: true })
        }
        if (cat.options) {
          cat.options.forEach((subCat: any) => {
            if (categoryParams.includes(subCat.value)) {
              flatOptions.push(subCat)
            }
          })
        }
      })
      setSelectedCategories(flatOptions)
    } else {
      setSelectedCategories([])
    }
  }, [isLoading])

  const updateUrlQuery = () => {
    const isValid = isValidFilters()

    const params = new URLSearchParams()
    if (debouncedSearch) params.set('q', debouncedSearch)
    if (selectedDistrict) params.set('district', selectedDistrict.value)
    else params.delete('district')
    selectedCities.forEach(loc => params.append('city', loc.value))
    selectedCategories.forEach(cat => {
      if (cat.value) {
        params.append('category', cat.value)
      }
    })
    // if (rateRange[0] !== minRate) params.set('minRate', `${rateRange[0]}`)
    // if (rateRange[1] !== maxRate) params.set('maxRate', `${rateRange[1]}`)

    params.set('filter', isValid ? 'y' : 'n')
    router.replace(`?${params.toString()}`)
  }

  const isValidFilters = () => {
    return debouncedSearch != ''
      ? true
      : false || selectedDistrict
        ? true
        : false || selectedCities.length > 0
          ? true
          : false || selectedCategories.length > 0
            ? true
            : false
  }

  useEffect(() => {
    updateUrlQuery()
  }, [
    debouncedSearch,
    // rateRange,
    selectedDistrict,
    selectedCities,
    selectedCategories
  ])

  const handleDistrictChange = (selected: any) => {
    setSelectedDistrict(selected)
    setSelectedCities([])
  }

  const handleCityChange = (selected: any) => {
    setSelectedCities(selected || [])
  }

  const handleCategoryChange = (selected: any) => {
    // Handle both individual categories and grouped options
    const flattenedSelection: any = []

    if (selected) {
      selected.forEach((item: any) => {
        // If it's a parent category with subcategories that were selected
        if (item.options) {
          // Add the parent category itself
          flattenedSelection.push({
            id: item.id,
            value: item.value,
            label: item.label,
            isParent: true
          })
        } else {
          // It's either a parent without subcategories or a subcategory
          flattenedSelection.push(item)
        }
      })
    }

    setSelectedCategories(flattenedSelection || [])
  }

  //   const handleRateChange = (values: number[]) => {
  //     setRateRange([values[0], values[1]])
  //   }

  const resetFilters = () => {
    setSearch('')
    // setRateRange([minRate, maxRate])
    setSelectedDistrict(null)
    setSelectedCities([])
    setSelectedCategories([])
    router.replace('')
  }

  //   const activeFilterCount =
  //     (nameFilter ? 1 : 0) + selectedCities.length + selectedCategories.length + (rateRange[0] > minRate || rateRange[1] < maxRate ? 1 : 0)

  return (
    <Card className={cn('border-none shadow-none', className)}>
      <CardHeader className="p-0 px-2 pb-3">
        <div className="flex items-center justify-between">
          <CardTitle>User Filters</CardTitle>
          <Button variant="ghost" className="p-2 text-gray-400 hover:bg-gray-100" onClick={resetFilters}>
            <RouteOff />
          </Button>
        </div>
        <CardDescription>Find users based on specific criteria</CardDescription>
      </CardHeader>

      {showFilters && (
        <CardContent className="space-y-4 p-0 px-2 pb-4">
          {/* Name filter */}
          <div className="space-y-2">
            <Label htmlFor="name-filter">Name</Label>
            <Input
              className="mt-1"
              id="name-filter"
              placeholder="Filter by name..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          {/* District filter with ReactSelect */}
          <div className="space-y-2">
            <Label htmlFor="district-select">District</Label>
            <ReactSelect
              id="district-select"
              className="react-select-container"
              classNamePrefix="react-select"
              isClearable
              options={districtOptions}
              value={selectedDistrict}
              onChange={handleDistrictChange}
              placeholder="Select district..."
              noOptionsMessage={() => 'No districts available'}
              styles={{
                control: base => ({
                  ...base,
                  minHeight: '40px',
                  marginTop: '4px',
                  borderRadius: '8px',
                  borderColor: '#e2e8f0',
                  '&:hover': {
                    borderColor: '#cbd5e1'
                  }
                }),
                placeholder: base => ({
                  ...base,
                  fontSize: '14px'
                }),
                menu: base => ({
                  ...base,
                  zIndex: 50
                })
              }}
            />
          </div>

          {/* City filter with ReactSelect */}
          <div className="space-y-2">
            <Label htmlFor="city-select">City</Label>
            <ReactSelect
              id="city-select"
              className="react-select-container"
              classNamePrefix="react-select"
              options={cityOptions}
              isMulti
              isDisabled={!selectedDistrict}
              value={selectedCities}
              onChange={handleCityChange}
              placeholder="Select cities..."
              noOptionsMessage={() => 'No cities available'}
              styles={{
                control: base => ({
                  ...base,
                  minHeight: '40px',
                  marginTop: '4px',
                  borderRadius: '8px',
                  borderColor: '#e2e8f0',
                  '&:hover': {
                    borderColor: '#cbd5e1'
                  }
                }),
                placeholder: base => ({
                  ...base,
                  fontSize: '14px'
                }),
                menu: base => ({
                  ...base,
                  zIndex: 50
                })
              }}
            />
          </div>

          {/* Rate range filter */}
          {/* <div className="space-y-3">
            <Label className="block">Rate Range</Label>
            <DualRangeSlider
              value={rateRange}
              min={minRate}
              max={maxRate}
              step={(maxRate - minRate) / 100}
              onValueChange={handleRateChange}
            />
            <div className="text-muted-foreground flex justify-between text-sm">
              <span>NRP {rateRange[0].toLocaleString()}</span>
              <span>NRP {rateRange[1].toLocaleString()}</span>
            </div>
          </div> */}

          {/* Categories filter with ReactSelect */}
          {categoryOptions?.length > 0 && (
            <div className="space-y-2">
              <Label htmlFor="category-select">Categories</Label>
              <ReactSelect
                id="category-select"
                className="react-select-container"
                classNamePrefix="react-select "
                options={categoryOptions}
                isMulti
                value={selectedCategories}
                onChange={handleCategoryChange}
                placeholder="Select categories..."
                noOptionsMessage={() => 'No categories available'}
                formatGroupLabel={data => (
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{data.label}</span>
                    {data.options && (
                      <span className="rounded-full bg-gray-200 px-2 py-0.5 text-xs text-gray-700">{data.options.length}</span>
                    )}
                  </div>
                )}
                styles={{
                  control: base => ({
                    ...base,
                    minHeight: '40px',
                    marginTop: '4px',
                    borderRadius: '8px',
                    borderColor: '#e2e8f0',
                    '&:hover': {
                      borderColor: '#cbd5e1'
                    }
                  }),
                  placeholder: base => ({
                    ...base,
                    fontSize: '14px'
                  }),
                  menu: base => ({
                    position: 'relative',
                    top: '100%',
                    width: '100%',
                    zIndex: 50,
                    backgroundColor: 'hsl(0, 0%, 100%)',
                    borderRadius: '4px',
                    boxShadow: '0 0 0 1px hsla(0, 0%, 0%, 0.1), 0 4px 11px hsla(0, 0%, 0%, 0.1)',
                    marginBottom: '8px',
                    marginTop: '8px',
                    boxSizing: 'border-box'
                  }),
                  groupHeading: base => ({
                    ...base,
                    fontWeight: 600,
                    fontSize: '0.875rem',
                    color: '#4b5563',
                    paddingLeft: '12px'
                  }),
                  option: (base, state) => ({
                    ...base,
                    paddingLeft: state.data.isSubCategory ? '24px' : '12px',
                    backgroundColor: state.isSelected ? '#e2e8f0' : state.isFocused ? '#f1f5f9' : base.backgroundColor
                  })
                }}
              />
            </div>
          )}
        </CardContent>
      )}
    </Card>
  )
}
