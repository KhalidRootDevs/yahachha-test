'use client'

import type React from 'react'

import { Autocomplete } from '@react-google-maps/api'
import { Locate, Search } from 'lucide-react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useMemo, useRef, useState } from 'react'

import { DualRangeSlider } from '@/components/shared/DualRangeSlider'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { extractCity, extractCountry } from '@/lib/googleInformation'
import ReactSelect from 'react-select'

const libraries: 'places'[] = ['places']

interface QueryObject {
  page: number
  sortBy: string
  where: {
    published: boolean
    AND: any[]
  }
}

interface FilterState {
  search: string
  sortBy: string
  category: string
  subCategories: string[]
  location: string
  city?: string
  country?: string
  minPrice: number
  maxPrice: number
  page: number
}

export default function SearchFilter({
  categories,
  onQueryChange,
  className
}: {
  categories: any
  onQueryChange?: any
  className?: string
}) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const autocompleteRef = useRef<google.maps.places.Autocomplete | null>(null)

  const [queryEnable, setQueryEnable] = useState(true)
  const [filters, setFilters] = useState<FilterState>({
    search: searchParams.get('search') || searchParams.get('q') || '',
    sortBy: searchParams.get('sortBy') || '',
    category: searchParams.get('category') || '',
    subCategories: (() => {
      const subCategoriesParam = searchParams.get('subCategories')
      return subCategoriesParam ? subCategoriesParam.split(',') : []
    })(),
    location: searchParams.get('location') || '',
    city: searchParams.get('city') || '',
    country: searchParams.get('country') || '',
    minPrice: Number.parseInt(searchParams.get('minPrice') || '1'),
    maxPrice: Number.parseInt(searchParams.get('maxPrice') || '100000'),
    page: 1
  })
  const [locationInput, setLocationInput] = useState(filters.location)

  const [priceRange, setPriceRange] = useState([filters.minPrice, filters.maxPrice])
  const generateQuery = (): QueryObject => {
    const query: QueryObject = {
      page: filters.page,
      sortBy: filters.sortBy,
      where: {
        published: true,
        AND: []
      }
    }

    const and = query.where.AND

    if (filters.search?.trim()) {
      and.push({
        OR: [
          { title: { contains: filters.search, mode: 'insensitive' } },
          { description: { contains: filters.search, mode: 'insensitive' } }
        ]
      })
    }

    and.push({
      OR: [
        { AND: [{ fixedAmount: { gte: filters.minPrice } }, { fixedAmount: { lte: filters.maxPrice } }] },
        { AND: [{ minAmount: { gte: filters.minPrice } }, { maxAmount: { lte: filters.maxPrice } }] }
      ]
    })

    if (filters.category) {
      and.push({ categoryId: { in: [filters.category] } })
    }

    if (filters.subCategories.length) {
      and.push({
        subCategories: {
          some: { id: { in: filters.subCategories } }
        }
      })
    }

    if (filters.location?.trim()) {
      and.push({
        OR: [
          { city: { contains: filters.city || filters.country, mode: 'insensitive' } },
          ...(filters.city === '' ? [{ country: { contains: filters.country, mode: 'insensitive' } }] : [])
        ]
      })
    }

    return query
  }

  const sortOptions = [
    { value: 'postedAt:desc', label: 'Newest First' },
    { value: 'postedAt:asc', label: 'Oldest First' },
    { value: 'effectivePrice:asc', label: 'Price: Low to High' },
    { value: 'effectivePrice:desc', label: 'Price: High to Low' },
    { value: 'proposalCount:desc', label: 'Most Popular' },
    { value: 'buyer_rating:desc', label: 'Highest Rated' }
  ]

  useEffect(() => {
    // const cachedLocation = JSON.parse(localStorage.getItem('userLocation') || 'null')
    // setFilters(prev => ({ ...prev, location: cachedLocation?.locationName, city: cachedLocation?.locationName, country: cachedLocation?.country }))
    // setLocationInput(cachedLocation?.locationName)
  }, [])

  useEffect(() => {
    if (queryEnable) {
      const searchQurye: string = searchParams.get('search') || searchParams.get('q') || ''
      setFilters((prev: FilterState) => ({ ...prev, search: searchQurye }))
      setQueryEnable(false)
    }
  }, [searchParams])

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (filters.minPrice < filters.maxPrice) {
        applyFilters()
        if (onQueryChange) {
          const query = generateQuery()
          onQueryChange?.(query)
        }
      }
    }, 500) // Debounce for 500ms

    return () => clearTimeout(timeoutId)
  }, [filters])

  const applyFilters = () => {
    const params = new URLSearchParams()
    const isValidFilters = () => {
      const searchCondition = filters.search !== ''
      const categoryCondition = filters.category !== ''
      const subCategoriesCondition = filters.subCategories.length > 0
      const minPriceCondition = filters.minPrice !== 1
      const maxPriceCondition = filters.maxPrice !== 100000
      const sortBy = filters.sortBy !== ''
      const location = filters.location !== ''

      // Return true if all conditions are met, otherwise false
      return searchCondition || categoryCondition || subCategoriesCondition || minPriceCondition || maxPriceCondition || sortBy || location
    }
    const isValid = isValidFilters()

    // Object.entries(filters).forEach(([key, value]) => {
    //   if (value && value !== '' && value !== 0) {
    //     if (isValid || filters.location != undefined) {
    //       params.set('filter', isValid ? 'y' : 'n')
    //     }
    //     params.set(key, value.toString())

    //   }
    // })
    Object.entries(filters).forEach(([key, value]) => {
      // Skip falsy or empty values (but allow boolean false if needed)
      if (value !== undefined && value !== '' && value !== 0 && value !== null) {
        // Optional logging

        // Optional: Add filter param based on some validation
        if (typeof isValid !== 'undefined' || filters.location !== undefined) {
          params.set('filter', isValid ? 'y' : 'n')
        }

        // Set param
        params.set(key, value.toString())
      }
    })

    const newUrl = params.toString() ? `?${params.toString()}` : window.location.pathname
    router.push(newUrl, { scroll: false })
  }

  const updateFilters = (key: keyof FilterState, value: string | number) => {
    setFilters(prev => ({ ...prev, [key]: value }))
  }

  const handleLocationChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    updateFilters('location', e.target.value)
  }

  const handlePlaceChanged = () => {
    if (autocompleteRef.current) {
      const place = autocompleteRef.current.getPlace()
      const city = extractCity(place)
      const country = extractCountry(place)
      if (place.formatted_address) {
        const formattedAddress = place.formatted_address
        setLocationInput(formattedAddress)
        updateFilters('location', formattedAddress)
        updateFilters('city', city)
        updateFilters('country', country)
      }
    }
  }

  const handlePriceRangeChange = (value: number[]) => {
    setPriceRange(value)
    setFilters(prev => ({ ...prev, minPrice: value[0], maxPrice: value[1] }))
  }

  const clearFilters = () => {
    const resetFilters = {
      search: '',
      sortBy: '',
      category: '',
      subCategories: [],
      location: '',
      minPrice: 1,
      maxPrice: 100000,
      page: 1
    }
    setLocationInput('')
    setFilters(resetFilters)
    setPriceRange([1, 100000])
    router.push(window.location.pathname)
  }

  const getCurrentLocation = () => {
    // const cachedLocation = JSON.parse(localStorage.getItem('userLocation') || 'null')
    // const locationName = cachedLocation?.locationName || ''
    // updateFilters('location', locationName)
    // updateFilters('C', locationName)
    // setLocationInput(locationName)
  }

  const selectedCategoryData = useMemo(() => {
    return categories?.find((cat: any) => cat.id === filters.category)
  }, [categories])
  const subCategoryOptions = useMemo(() => {
    return (
      selectedCategoryData?.subCategories?.map((sub: any) => ({
        value: sub.id,
        label: sub.name
      })) || []
    )
  }, [selectedCategoryData])
  const selectedSubCategoryOptions = subCategoryOptions.filter((opt: any) => filters.subCategories.includes(opt.value))

  const handleSubCategoryChange = (selectedOptions: any[] | null) => {
    const values = selectedOptions ? selectedOptions.map(option => option.value) : []
    setFilters(prev => ({ ...prev, subCategories: values }))
  }
  const locationChange = (value: string) => {
    setLocationInput(value)
    if (value.trim() === '' && filters.location !== '') {
      updateFilters('location', '')
      updateFilters('city', '')
      updateFilters('country', '')
    }
  }

  return (
    <div className={`mx-auto w-full max-w-md space-y-6 p-6 lg:mt-5 ${className}`}>
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-gray-900">Personalize Your Feed</h2>
        <Button variant="ghost" size="sm" className="hover:bg-gray-100" onClick={clearFilters}>
          Clear All
        </Button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 transform text-gray-400" />
        <Input
          placeholder="Search..."
          value={filters.search}
          onChange={e => updateFilters('search', e.target.value)}
          className="pl-10"
          autoComplete="off"
          autoCorrect="off"
          spellCheck="false"
        />
      </div>

      {/* Sort By */}
      <div className="space-y-2">
        <Label className="text-sm font-medium text-gray-700">Sort By</Label>
        <Select value={filters.sortBy} onValueChange={value => updateFilters('sortBy', value)}>
          <SelectTrigger>
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            {sortOptions.map(option => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Category */}
      <div className="space-y-2">
        <Label className="text-sm font-medium text-gray-700">Category</Label>
        <Select value={filters.category} onValueChange={value => updateFilters('category', value)}>
          <SelectTrigger>
            <SelectValue placeholder="Select a category" />
          </SelectTrigger>
          <SelectContent>
            {categories?.map((category: any) => (
              <SelectItem key={category.id} value={category.id}>
                {category.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      {subCategoryOptions.length > 0 && (
        <div>
          <h3 className="mb-1 text-sm">Subcategory</h3>
          <ReactSelect
            className="react-select-container"
            classNamePrefix="react-select"
            options={subCategoryOptions}
            isMulti
            value={selectedSubCategoryOptions}
            //@ts-ignore
            onChange={handleSubCategoryChange}
            placeholder="Select subcategories..."
            noOptionsMessage={() => 'No subcategories available'}
            styles={{
              control: base => ({
                ...base,
                minHeight: '40px',
                borderColor: '#e2e8f0',
                '&:hover': {
                  borderColor: '#cbd5e1'
                },
                borderRadius: 'calc(var(--radius) - 2px)'
              }),
              menu: base => ({
                ...base,
                zIndex: 50
              })
            }}
          />
        </div>
      )}

      {/* Location Input with Google Places Autocomplete */}
      <Autocomplete
        onLoad={(autocomplete: google.maps.places.Autocomplete) => {
          autocompleteRef.current = autocomplete
        }}
        onPlaceChanged={handlePlaceChanged}
        options={{
          fields: ['address_components', 'geometry', 'formatted_address'],
          types: ['(regions)'],
          componentRestrictions: { country: 'np' }
        }}
      >
        <div className="relative">
          <h3 className="mb-1 text-sm">Location</h3>
          <Input
            placeholder="Location"
            className="pr-10"
            value={locationInput}
            onChange={e => locationChange(e.target.value)} // Only update local state
            autoComplete="off"
            autoCorrect="off"
            spellCheck="false"
          />
          <button
            type="button"
            onClick={getCurrentLocation}
            className="absolute inset-y-0 right-2 flex items-center pt-6 transition-colors hover:text-teal-600"
            title="Use current location"
          >
            <Locate className="h-5 w-5 text-gray-400" />
          </button>
        </div>
      </Autocomplete>

      {/* Price Range */}
      <div className="space-y-4">
        <Label className="text-sm font-medium text-gray-700">Price Range</Label>
        <div className="px-2">
          <DualRangeSlider value={priceRange} min={1} max={100000} step={1000} onValueChange={handlePriceRangeChange} className="my-4" />
        </div>
        <div className="flex gap-4">
          <div className="flex-1">
            <Label className="text-xs text-gray-500">Min Price</Label>
            <Input
              type="number"
              value={filters.minPrice}
              onChange={e => {
                const value = Number.parseInt(e.target.value) || 1
                updateFilters('minPrice', value)
                setPriceRange([value, priceRange[1]])
              }}
              min={1}
              max={filters.maxPrice - 1}
            />

            {filters.minPrice >= filters.maxPrice && (
              <div className="mt-1 text-[10px] text-red-500">Min Price must be less than Max Price.</div>
            )}
          </div>
          <div className="flex-1">
            <Label className="text-xs text-gray-500">Max Price</Label>
            <Input
              type="number"
              value={filters.maxPrice}
              onChange={e => {
                const value = Number.parseInt(e.target.value)
                updateFilters('maxPrice', value)
                setPriceRange([priceRange[0], value])
              }}
              min={filters.minPrice + 1}
              max={100000}
            />
            {filters.minPrice >= filters.maxPrice && (
              <div className="mt-1 text-[10px] text-red-500">Minimum price must be less than maximum price.</div>
            )}
          </div>
        </div>
      </div>

      {/* Active Filters Indicator */}
      {(filters.search ||
        filters.sortBy ||
        filters.category ||
        filters.subCategories ||
        filters.location ||
        filters.minPrice !== 1 ||
        filters.maxPrice !== 100000) && (
        <div className="rounded bg-teal-50 p-2 text-xs text-teal-600">Filters applied - Results update automatically</div>
      )}
    </div>
  )
}
