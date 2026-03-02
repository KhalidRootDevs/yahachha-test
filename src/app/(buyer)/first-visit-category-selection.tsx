'use client'

import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { CardContent } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useAuth } from '@/hooks/use-auth'
import { useInterestsCategoryAddMutation } from '@/store/features/buyer/buyerApi'
import { useGetCategoriesQuery } from '@/store/features/category/categoryApi'
import { useUpdateOwnProfileMutation } from '@/store/features/user/userApi'
import { ICategory } from '@/types'
import { AlertCircle, CheckCircle, X } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import ReactSelect, { components as SelectComponents } from 'react-select'
import { MapComponent } from './buyer/job-post-create/map-components/map'
import { MapProvider } from './buyer/job-post-create/map-components/map-provider'

export default function FirstVisitCategorySelection() {
  const [selectedCategory, setSelectedCategory] = useState<string>('')
  const [selectedSubCategories, setSelectedSubCategories] = useState<string[]>([])
  const [showError, setShowError] = useState(false)
  const [showLocationError, setShowLocationError] = useState(false)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isCompleted, setIsCompleted] = useState(false)
  const [categoriesData, setCategoriesData] = useState<ICategory[]>([])
  const [isCategorySelected, setIsCategorySelected] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [InterestsCategoryAdd] = useInterestsCategoryAddMutation()
  const [updateOwnProfile, { isLoading: isProfileUpdating }] = useUpdateOwnProfileMutation()

  const [invalidLocation, setInvalidLocation] = useState(false)
  const [newLocation, setNewLocation] = useState<{
    country?: string
    city?: string
    postal?: string
    addressLine1?: string
    addressLine2?: string
    lat?: string
    lng?: string
  }>({
    country: '',
    city: '',
    postal: '',
    addressLine1: '',
    addressLine2: '',
    lat: '',
    lng: ''
  })

  const handleLocationChange = useCallback((locationData: any) => {
    const information = locationData?.fullInformarion

    if (information != undefined) {
      const locationValues = {
        country: information?.country || 'Nepal',
        addressLine1: information?.formattedAddress || '',
        addressLine2: user?.user?.address?.addressLine2 || '',
        city: information?.city || '',
        lat: String(information?.location?.lat) || '',
        lng: String(information?.location?.lng) || '',
        postal: information?.postalCode || ''
      }
      setInvalidLocation(false)
      setShowLocationError(false) // Clear location error when valid location is selected
      setNewLocation(locationValues)
    } else {
      setNewLocation({
        country: '',
        city: '',
        postal: '',
        addressLine1: '',
        addressLine2: '',
        lat: '',
        lng: ''
      })
    }
  }, [])

  const {
    data: categoryData,
    isLoading,
    isSuccess,
    isError,
    error
  } = useGetCategoriesQuery({
    page: 1,
    limit: 500
  })
  const { user } = useAuth()

  useEffect(() => {
    if (isSuccess && categoryData?.docs) {
      if (user?.user?.role?.name === 'buyer' && user?.preferredCategories?.length === 0) {
        setCategoriesData(categoryData.docs as [])
        setIsCategorySelected(true)
      }
    }
  }, [isSuccess, categoryData, user])

  const selectedCategoryData = categoriesData.find(cat => cat.id === selectedCategory)
  const hasSubCategories = selectedCategoryData?.subCategories && selectedCategoryData.subCategories.length > 0
  const selectOptions = categoriesData.map(cat => ({
    value: cat.id,
    label: cat.name,
    count: cat.subCategories?.length || 0
  }))

  const handleCategoryChange = (categoryId: string) => {
    setSelectedCategory(categoryId)
    setSelectedSubCategories([])
    setShowError(false)

    const category = categoriesData.find(cat => cat.id === categoryId)
    // If category has no subcategories, open modal
    if (!category?.subCategories || category.subCategories.length === 0) {
      setIsModalOpen(true)
    }
  }

  const handleSubCategoryToggle = (subCategoryId: string) => {
    setSelectedSubCategories(prev => {
      if (prev.includes(subCategoryId)) {
        return prev.filter(id => id !== subCategoryId)
      } else {
        return [...prev, subCategoryId]
      }
    })
    setShowError(false)
  }

  const removeSubCategory = (subCategoryId: string) => {
    setSelectedSubCategories(prev => prev.filter(id => id !== subCategoryId))
  }

  const handleContinue = () => {
    // Clear previous errors
    setShowError(false)
    setShowLocationError(false)

    if (!selectedCategory && (!newLocation.addressLine1 || !newLocation.city || !newLocation.lat || !newLocation.lng)) {
      setShowError(true)
      setInvalidLocation(true)
      setShowLocationError(true)
      return
    }

    if (
      hasSubCategories &&
      selectedSubCategories.length === 0 &&
      (!newLocation.addressLine1 || !newLocation.city || !newLocation.lat || !newLocation.lng)
    ) {
      setShowError(true)
      setInvalidLocation(true)
      setShowLocationError(true)
      return
    }

    if (!selectedCategory) {
      setShowError(true)
      return
    }

    if (hasSubCategories && selectedSubCategories.length === 0) {
      setShowError(true)
      return
    }

    // Check if location is valid
    if (!newLocation.addressLine1 || !newLocation.city || !newLocation.lat || !newLocation.lng) {
      setInvalidLocation(true)
      setShowLocationError(true)
      return
    }

    setIsCompleted(true)
    setIsCategorySelected(false)
    setIsModalOpen(true)
    // Simulate navigation or next step
    // setTimeout(() => {
    //   // Here you would typically navigate to the main app or next onboarding step
    //   toast.success('Welcome! Your preferences have been saved. Redirecting to dashboard...')
    //   setIsCategorySelected(false)
    //   setIsModalOpen(true)
    // }, 2000)
  }

  const handleModalContinue = async () => {
    if (isSubmitting) return // Prevent multiple submissions

    setIsSubmitting(true)

    const userData = {
      lat: newLocation?.lat || '',
      lng: newLocation?.lng || '',
      address: {
        country: newLocation.country ?? 'Nepal',
        city: newLocation.city,
        postal: Number(newLocation.postal),
        addressLine1: newLocation.addressLine1,
        addressLine2: newLocation.addressLine2
      }
    }

    try {
      // First, update the user profile with location data
      await updateOwnProfile(userData).unwrap()

      // Then, add the selected categories
      const categoryResult = await InterestsCategoryAdd([selectedCategory, ...selectedSubCategories]).unwrap()

      if (categoryResult.id) {
        setIsModalOpen(false)
        setIsCompleted(true)
        setIsCategorySelected(false)
        toast.success('Welcome! Your preferences have been saved')
      } else {
        toast.error('Something went wrong! Please try again later')
      }
    } catch (error) {
      console.error('Error in first time setup:', error)
      toast.error('Failed to save your preferences. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const getSelectedSubCategoryNames = () => {
    //@ts-ignore
    return selectedSubCategories.map(id => selectedCategoryData?.subCategories?.find((sub: any) => sub.id === id)?.name).filter(Boolean)
  }

  return (
    <>
      {/* Main Selection Card */}
      <Dialog open={isCategorySelected && !isProfileUpdating && !isSubmitting}>
        <DialogContent
          style={{
            backgroundImage: `
                            radial-gradient(circle at 10% 10%, rgba(210, 241, 174, 0.5) 2%, transparent 30%),
                            radial-gradient(circle at 92% 8%, rgba(20, 149, 138, 0.25) 5%, transparent 25%),
                            radial-gradient(circle at 10% 90%, rgba(210, 250, 170, 0.3) 0%, transparent 30%),
                            radial-gradient(circle at 90% 90%, rgba(20, 149, 138, 0.1) 0%, transparent 20%)
                            `,
            backgroundColor: '#ffffff'
          }}
          className="p-6 sm:max-w-lg"
          hideCloseBtn={true}
        >
          <DialogHeader className="text-center">
            <DialogTitle className="pt-3 text-center text-xl font-bold text-[#023D54] md:pt-5 md:text-2xl">
              Welcome to{' '}
              <span className="font-roboto bg-linear-to-r from-[#02958A] via-[#02958A] to-[#023D54] bg-clip-text text-2xl font-extrabold text-transparent">
                YahaChha!
              </span>
            </DialogTitle>
            <DialogDescription className="mx-auto max-w-100 text-center text-lg font-semibold text-[#606A78]">
              <div className="text-sm text-gray-600">Let's personalize your experience by selecting your favorite service categories</div>
            </DialogDescription>
          </DialogHeader>
          <CardContent className="space-y-2 p-0 sm:p-6">
            <h4 className="pt-4 text-lg font-semibold text-[#02958A] sm:pt-0 md:text-xl">Choose Your Interests</h4>
            {/* Category Dropdown (react-select, Searchable) */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Select Category</label>
              <ReactSelect
                classNamePrefix="react-select"
                options={selectOptions}
                value={selectOptions.find(opt => opt.value === selectedCategory) || null}
                onChange={(opt: any) => {
                  if (opt?.value) handleCategoryChange(opt.value)
                }}
                placeholder="Choose a service category..."
                isClearable={false}
                isSearchable
                components={{
                  Option: (props: any) => {
                    const { data } = props
                    return (
                      <SelectComponents.Option {...props}>
                        <div className="flex w-full items-center gap-2">
                          <span className="text-xs md:text-sm">{data.label}</span>
                          {typeof data.count === 'number' && data.count > 0 && (
                            <Badge variant="secondary" className="ml-auto text-[10px] sm:text-xs">
                              {data.count} options
                            </Badge>
                          )}
                        </div>
                      </SelectComponents.Option>
                    )
                  }
                }}
                styles={{
                  control: (base, state) => ({
                    ...base,
                    minHeight: 40,
                    borderColor: state.isFocused ? '#94a3b8' : '#e5e7eb',
                    boxShadow: 'none',
                    '&:hover': { borderColor: '#94a3b8' },
                    borderRadius: 'calc(var(--radius) - 2px)'
                  }),
                  valueContainer: base => ({ ...base, paddingBlock: 2 }),
                  menu: base => ({ ...base, zIndex: 50 }),
                  option: (base, state) => ({
                    ...base,
                    backgroundColor: state.isSelected ? 'rgba(2,149,138,0.08)' : state.isFocused ? 'rgba(2,149,138,0.06)' : 'transparent',
                    color: '#0f172a'
                  })
                }}
              />
            </div>

            {/* SubCategory Multi-Select - Only show if category has subcategories */}
            {hasSubCategories && (
              <div className="animate-in slide-in-from-top-2 space-y-3 pt-2 duration-300">
                <label className="text-sm font-medium text-gray-700">
                  Select Specializations
                  <span className="ml-1 text-xs text-gray-500">(Choose multiple)</span>
                </label>

                {/* Selected subcategories display */}
                {selectedSubCategories.length > 0 && (
                  <div className="flex flex-wrap gap-2 rounded-md border border-black/10 p-2 shadow-sm">
                    {getSelectedSubCategoryNames().map((name, index) => (
                      <Badge
                        key={selectedSubCategories[index]}
                        variant="secondary"
                        className="flex items-center gap-1 bg-[#02958A26] text-[#02958A] hover:bg-[#02958A40]"
                      >
                        {name}
                        <button
                          onClick={() => removeSubCategory(selectedSubCategories[index])}
                          className="ml-1 rounded-full p-0.5 hover:bg-[#02958A40]"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                )}

                {/* Checkbox list for subcategories */}
                <div className="max-h-40 space-y-3 overflow-y-auto rounded-md border bg-gray-50 p-3">
                  {selectedCategoryData?.subCategories?.map((subCategory: any) => (
                    <div key={subCategory.id} className="flex items-center space-x-2">
                      <Checkbox
                        className="rounded"
                        id={subCategory.id}
                        checked={selectedSubCategories.includes(subCategory.id)}
                        onCheckedChange={() => handleSubCategoryToggle(subCategory.id)}
                      />
                      <label
                        htmlFor={subCategory.id}
                        className="cursor-pointer text-sm leading-none font-medium text-[#384254] peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                      >
                        {subCategory.name}
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Category/Subcategory Error Alert */}
            {showError && (
              <Alert variant="destructive" className="animate-in slide-in-from-top-2 duration-300">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  {!selectedCategory
                    ? 'Please select a category to continue.'
                    : hasSubCategories && selectedSubCategories.length === 0
                      ? 'Please select at least one specialization to continue.'
                      : 'Please complete all required fields to continue.'}
                </AlertDescription>
              </Alert>
            )}

            {/* Location Selection - Required */}
            <div className="space-y-2">
              <label className="mb-1 block text-sm font-medium text-gray-700">Select Your Location</label>
              <MapProvider loader={false}>
                <MapComponent
                  lableShow={false}
                  showMap={false}
                  getValue={handleLocationChange}
                  inModalView={true}
                  setInvalidLocation={setInvalidLocation}
                />
              </MapProvider>
            </div>

            {/* Location Error Alert */}
            {showLocationError && (
              <Alert variant="destructive" className="animate-in slide-in-from-top-2 duration-300">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>Please select a valid location to continue.</AlertDescription>
              </Alert>
            )}

            {/* Success State */}
            {isCompleted && (
              <Alert className="animate-in slide-in-from-top-2 border-green-200 bg-green-50 duration-300">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <AlertDescription className="text-green-800">Perfect! Setting up your personalized experience...</AlertDescription>
              </Alert>
            )}

            {/* Continue Button */}
            <Button
              onClick={handleContinue}
              className="bg-primary mt-2 h-10 w-full text-sm font-medium transition-all duration-200 md:mt-5 md:h-12 md:text-base"
              disabled={
                isCompleted ||
                !selectedCategory ||
                (hasSubCategories && selectedSubCategories.length === 0) ||
                !newLocation.addressLine1 ||
                !newLocation.city ||
                !newLocation.lat ||
                !newLocation.lng
              }
            >
              {isCompleted ? (
                <>
                  <CheckCircle className="mr-2 h-4 w-4" />
                  Continue up...
                </>
              ) : (
                'Continue'
              )}
            </Button>
          </CardContent>
        </DialogContent>
      </Dialog>

      {/* Modal for categories without subcategories */}
      <Dialog open={isModalOpen}>
        <DialogContent className="sm:max-w-md" hideCloseBtn={true}>
          <DialogHeader className="text-center">
            <DialogTitle className="text-xl font-semibold text-gray-900">Great Choice! 🎉</DialogTitle>
            <DialogDescription className="mt-2 text-gray-600">
              You've selected <strong>{selectedCategoryData?.name}</strong>. This category offers amazing services that we think you'll
              love!
            </DialogDescription>
          </DialogHeader>
          <div className="mt-4 space-y-4">
            <div className="rounded-lg bg-linear-to-r from-blue-50 to-purple-50 p-4">
              <p className="text-center text-sm text-gray-700">
                We'll show you the best {selectedCategoryData?.name.toLowerCase()} providers and help you find exactly what you're looking
                for.
              </p>
            </div>
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => {
                  ;(setIsModalOpen(false), setIsCompleted(false), setIsCategorySelected(true))
                }}
                className="flex-1"
              >
                Go Back
              </Button>
              <Button onClick={handleModalContinue} className="bg-primary flex-1">
                Let's Go!
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
