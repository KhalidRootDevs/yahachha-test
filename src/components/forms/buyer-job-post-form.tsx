'use client'

import type React from 'react'
// import { MapComponent } from '@/app/(buyer)/buyer/job-post-create/map-components/map'
import { MapComponent } from '@/app/(buyer)/buyer/job-post-create/map-components/map'
import { MapProvider } from '@/app/(buyer)/buyer/job-post-create/map-components/map-provider'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command'
import { Label } from '@/components/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { ScrollArea } from '@/components/ui/scroll-area'
import { GetSettings } from '@/lib/getSettingsData'
import { cn, formatPriceWithUs } from '@/lib/utils'
import { type FormData, stepSchemas } from '@/schemas/multi-step-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Check, ChevronDown, Info, Tags, X } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useState } from 'react'
import { FormProvider, type SubmitHandler, useForm } from 'react-hook-form'
import InputField from '../custom/input'
import { JOB } from './constants'

interface BuyerJobPostProps {
  category: Array<{
    id: string
    name: string
    subCategories: Array<{
      id: string
      name: string
    }>
  }>
}

export default function BuyerJobPost({ category }: BuyerJobPostProps) {
  const minJobPrice = Number(GetSettings('amountMin') || JOB.PRICE.MIN)
  const maxJobPrice = Number(GetSettings('amountMax') || JOB.PRICE.MAX)

  const [submitLoading, setSubmitLoading] = useState(false)
  const [currentStep, setCurrentStep] = useState(1)
  const [previousStep, setPreviousStep] = useState(0)
  const { push } = useRouter()

  // Category and subcategory selection states
  const [categoryOpen, setCategoryOpen] = useState(false)
  const [subcategoryOpen, setSubcategoryOpen] = useState(false)
  const [availableSubcategories, setAvailableSubcategories] = useState<any[]>([])
  // Form setup with proper validation
  const methods = useForm<FormData>({
    //@ts-ignore
    resolver: zodResolver(stepSchemas[currentStep]),
    defaultValues: {
      title: '',
      categoryId: { value: '', label: '' },
      budget: '',
      subCategories: [],
      description: '',
      paymentType: 'hourly',
      minAmount: 0,
      maxAmount: 0,
      fixedAmount: 0,
      expertise: undefined,
      lat: undefined,
      lng: undefined,
      place: '',
      city: '',
      country: ''
    },
    mode: 'onChange'
  })

  const {
    handleSubmit,
    trigger,
    watch,
    getValues,
    setValue,
    setError,
    clearErrors,
    formState: { errors, isValid }
  } = methods

  // Watch form values
  const paymentType = watch('paymentType')
  const categoryData = watch('categoryId')
  const subCategories = watch('subCategories') || []
  const minAmount = watch('minAmount')
  const maxAmount = watch('maxAmount')
  const fixedAmount = watch('fixedAmount')
  const place = watch('place')
  const lat = watch('lat')
  const lng = watch('lng')

  // Update available subcategories when selected category changes
  useEffect(() => {
    if (categoryData?.value && category) {
      const selectedCategory = category.find((c: any) => c.id === categoryData.value)
      setAvailableSubcategories(selectedCategory?.subCategories || [])
    } else {
      setAvailableSubcategories([])
    }
  }, [categoryData, category])

  // Validate numeric input
  const validateNumericInput = useCallback((value: string | number): boolean => {
    if (value === undefined || value === null) return false
    const stringValue = String(value).trim()
    const numericRegex = /^[0-9]+(\.[0-9]{1,2})?$/
    return numericRegex.test(stringValue) && Number(stringValue) > 0
  }, [])

  // Validate current step
  const validateCurrentStep = useCallback(async (): Promise<boolean> => {
    //@ts-ignore
    const fields = Object.keys(stepSchemas[currentStep].shape)
    const isStepValid = await trigger(fields as any)

    let customValidationPassed = true

    // Step 1: Category and subcategory validation
    if (currentStep === 1) {
      if (!categoryData?.value) {
        setError('categoryId', { type: 'manual', message: 'Category is required' })
        customValidationPassed = false
      }

      if (!subCategories || subCategories.length === 0) {
        setError('subCategories', { type: 'manual', message: 'At least one skill is required' })
        customValidationPassed = false
      }
    }

    // Step 2: Location validation
    if (currentStep === 2) {
      if (!place || !lat || !lng) {
        setError('place', {
          type: 'manual',
          message: 'Location is required. Please select a location.'
        })
        customValidationPassed = false
      }
    }

    // Step 3: Payment validation
    if (currentStep === 3) {
      if (paymentType === 'hourly') {
        if (Number(minAmount) > maxJobPrice) {
          setError('minAmount', {
            type: 'manual',
            message: `Amount must not exceed ${formatPriceWithUs(maxJobPrice)}`
          })
          customValidationPassed = false
        }
        if (!validateNumericInput(minAmount) || Number(minAmount) < minJobPrice) {
          setError('minAmount', {
            type: 'manual',
            message: `Minimum amount must be at least ${formatPriceWithUs(minJobPrice)}`
          })
          customValidationPassed = false
        }

        if (!validateNumericInput(maxAmount) || Number(maxAmount) < minJobPrice) {
          setError('maxAmount', {
            type: 'manual',
            message: `Maximum amount must be at least ${formatPriceWithUs(minJobPrice)}`
          })
          customValidationPassed = false
        }
        if (Number(maxAmount) > maxJobPrice) {
          setError('maxAmount', {
            type: 'manual',
            message: `Amount must not exceed ${formatPriceWithUs(maxJobPrice)}`
          })
          customValidationPassed = false
        }
        if (Number(maxAmount) <= Number(minAmount)) {
          setError('maxAmount', {
            type: 'manual',
            message: 'Maximum rate must be greater than minimum rate'
          })
          customValidationPassed = false
        }

        if (Number(minAmount) >= Number(maxAmount)) {
          setError('maxAmount', {
            type: 'manual',
            message: 'Maximum rate must be greater than minimum rate'
          })
          customValidationPassed = false
        }

        setValue('fixedAmount', 0)
      } else if (paymentType === 'fixed') {
        if (!validateNumericInput(fixedAmount) || fixedAmount < minJobPrice) {
          setError('fixedAmount', {
            type: 'manual',
            message: `Fixed amount must be at least ${formatPriceWithUs(minJobPrice)}`
          })
          customValidationPassed = false
        } else if (fixedAmount > maxJobPrice) {
          setError('fixedAmount', {
            type: 'manual',
            message: `Fixed amount must not exceed ${formatPriceWithUs(maxJobPrice)}`
          })
          customValidationPassed = false
        }

        setValue('minAmount', 0)
        setValue('maxAmount', 0)
      }
    }

    return isStepValid && customValidationPassed
  }, [
    currentStep,
    categoryData,
    subCategories,
    place,
    lat,
    lng,
    paymentType,
    minAmount,
    maxAmount,
    fixedAmount,
    trigger,
    setError,
    validateNumericInput
  ])

  // Navigation functions
  const prev = useCallback(() => {
    if (currentStep > 1) {
      setPreviousStep(currentStep)
      setCurrentStep(step => step - 1)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }, [currentStep])

  const next = useCallback(
    async (e: React.MouseEvent<HTMLButtonElement>) => {
      e.preventDefault()
      e.stopPropagation()

      // location change  error==>
      if (currentStep == 2 && errors?.place) return

      const isValid = await validateCurrentStep()

      if (isValid) {
        if (currentStep < steps.length) {
          setPreviousStep(currentStep)
          window.scrollTo({ top: 0, behavior: 'smooth' })
          setCurrentStep(step => step + 1)
        }
      } else {
        // Scroll to first error
        const firstError = document.querySelector('[data-error="true"]')
        if (firstError) {
          firstError.scrollIntoView({ behavior: 'smooth', block: 'center' })
        }
      }
    },
    [currentStep, validateCurrentStep, errors?.place]
  )

  // Category selection handlers
  const handleCategorySelect = useCallback(
    (categoryId: string, categoryName: string) => {
      setValue('categoryId', { value: categoryId, label: categoryName })
      setValue('subCategories', [])
      setCategoryOpen(false)
      clearErrors('categoryId')
    },
    [setValue, clearErrors]
  )

  const handleSubcategorySelect = useCallback(
    (subcategoryId: string, subcategoryName: string) => {
      const currentSubcategories = [...subCategories]
      const isSelected = currentSubcategories.some(s => s.value === subcategoryId)

      if (isSelected) {
        setValue(
          'subCategories',
          currentSubcategories.filter(s => s.value !== subcategoryId)
        )
      } else {
        setValue('subCategories', [...currentSubcategories, { value: subcategoryId, label: subcategoryName }])
      }

      clearErrors('subCategories')
    },
    [subCategories, setValue, clearErrors]
  )

  const removeSubcategory = useCallback(
    (subcategoryId: string) => {
      const updatedSubcategories = subCategories.filter(s => s.value !== subcategoryId)
      setValue('subCategories', updatedSubcategories)

      if (updatedSubcategories.length === 0) {
        setError('subCategories', { type: 'manual', message: 'At least one skill is required' })
      }
    },
    [subCategories, setValue, setError]
  )

  const clearCategory = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation()
      setValue('categoryId', { value: '', label: '' })
      setValue('subCategories', [])
    },
    [setValue]
  )
  // Location handler
  const handleLocationChange = useCallback(
    (locationData: { place: string; lat: number; lng: number; state?: { city?: string; country?: string } }) => {
      setValue('place', locationData.place)
      setValue('lat', locationData.lat)
      setValue('lng', locationData.lng)
      if (locationData.state?.city) {
        setValue('city', locationData.state?.city || '')
      }
      if (locationData.state?.country) {
        setValue('country', locationData.state?.country || '')
      }
      clearErrors('place')
    },
    [setValue, clearErrors]
  )

  // Form submission
  const onSubmit: SubmitHandler<FormData> = async data => {
    setSubmitLoading(true)

    // Debug: show all form values
    const jobDetailsData = getValues()
    try {
      // Final validation
      const isValid = await validateCurrentStep()
      if (!isValid) {
        setSubmitLoading(false)
        return
      }

      // Prepare budget string
      if (paymentType === 'hourly') {
        jobDetailsData.budget = `${jobDetailsData.minAmount} - ${jobDetailsData.maxAmount} per hour`
      } else {
        jobDetailsData.budget = `Fixed price: ${jobDetailsData.fixedAmount}`
      }
      // Save to localStorage and redirect
      localStorage.setItem('jobDetails', JSON.stringify(jobDetailsData))
      setTimeout(() => {
        push('/buyer/job-details')
      }, 2000)
    } catch (error) {
      console.error('Error saving job details:', error)
      setSubmitLoading(false)
    }
  }

  const categories = category?.map((item: any) => ({
    value: item.id,
    label: item.name
  }))

  const expertLabels = [
    { value: 'entry', label: 'Entry' },
    { value: 'intermediate', label: 'Intermediate' },
    { value: 'expert', label: 'Expert' }
  ]

  return (
    <div className="mx-auto mt-2 flex w-full max-w-7xl flex-col justify-between gap-10 p-4 lg:mt-10 lg:flex-row lg:gap-28">
      {/* Step Indicator */}
      <nav className="flex min-w-full space-x-4 lg:min-w-lg">
        <div>
          <div className="my-3">
            {steps.map(s => (
              <div key={s.id}>
                {currentStep === s.id && <h1 className="my-2 text-3xl md:text-5xl">{s.title}</h1>}
                {currentStep === s.id && s.des && <p className="mt-2 text-base text-gray-600">{s.des}</p>}
                {currentStep === s.id && s.sub && <p className="mt-4 text-sm">{s.sub}</p>}
              </div>
            ))}
          </div>
          <div className="my-7 flex items-end gap-2 gap-y-8">
            {steps.map(step => (
              <div key={step.id}>
                {currentStep === step.id && (
                  <h1 className="my-2 text-sm font-semibold text-[#3F3F46]">
                    Step {step.id} of {steps.length}
                  </h1>
                )}
                <div
                  className={cn(
                    'flex h-1 w-16 items-center justify-center rounded-full border-2 text-sm font-medium min-[350px]:w-20 sm:w-24',
                    currentStep === step.id
                      ? 'border-primary bg-primary text-white'
                      : currentStep > step.id
                        ? 'border-primary text-primary bg-sky-100'
                        : 'border-gray-200 bg-gray-100 text-gray-500'
                  )}
                />
              </div>
            ))}
          </div>
        </div>
      </nav>

      {/* Form Content */}
      <FormProvider {...methods}>
        <form onSubmit={handleSubmit(onSubmit)} className="w-full">
          {/* Step 1: Title and Category */}
          {currentStep === 1 && (
            <div className="space-y-6">
              <InputField
                name="title"
                type="text"
                label="Write a title for your job post"
                placeholder="Enter job title"
                className="bg-transparent shadow-none"
                required
                helperText="A clear title helps attract the right talent"
                errorMessage={errors.title?.message?.toString()}
              />

              {/* Category Selector */}
              <div className="space-y-2" data-error={!!errors.categoryId}>
                <label className="text-sm leading-none font-medium peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                  Job Category <span className="text-destructive">*</span>
                </label>
                <Popover open={categoryOpen} onOpenChange={setCategoryOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      role="combobox"
                      aria-expanded={categoryOpen}
                      className="w-full justify-between bg-transparent"
                    >
                      <span className="truncate">{categoryData?.label || 'Select a category'}</span>
                      <div className="flex items-center">
                        {categoryData?.value && (
                          <Button variant="ghost" size="icon" className="mr-1 h-4 w-4 hover:bg-transparent" onClick={clearCategory}>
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
                            {categories?.map((cat: any) => (
                              <CommandItem
                                key={cat.value}
                                value={cat.label}
                                onSelect={() => handleCategorySelect(cat.value, cat.label)}
                                className="cursor-pointer"
                              >
                                <Check
                                  className={cn(
                                    'mr-2 h-4 w-4 text-inherit',
                                    categoryData?.value === cat.value ? 'opacity-100' : 'opacity-0'
                                  )}
                                />
                                {cat.label}
                              </CommandItem>
                            ))}
                          </ScrollArea>
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
                {errors.categoryId && <p className="text-destructive text-sm font-medium">{errors.categoryId.message?.toString()}</p>}
              </div>

              {/* Subcategory Selector */}
              {categoryData?.value && (
                <div className="space-y-2" data-error={!!errors.subCategories}>
                  <div className="flex items-center justify-between">
                    <label className="text-sm leading-none font-medium peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                      Skills <span className="text-destructive">*</span>
                    </label>
                    <span className="text-muted-foreground text-xs">{subCategories.length} selected</span>
                  </div>

                  {/* Selected subcategories */}
                  {subCategories.length > 0 && (
                    <div className="mb-2 flex flex-wrap gap-2">
                      {subCategories.map(subcategory => (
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

                  <Popover open={subcategoryOpen} onOpenChange={setSubcategoryOpen}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        role="combobox"
                        aria-expanded={subcategoryOpen}
                        className="w-full justify-between bg-transparent"
                      >
                        <span className="truncate">
                          {subCategories.length === 0 ? 'Select skills' : `${subCategories.length} skills selected`}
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
                                    className="cursor-pointer [&_svg:not([class*='text-'])]:text-black"
                                  >
                                    <Check
                                      className={cn(
                                        'mr-2 h-4 w-4 text-inherit',
                                        subCategories.some(s => s.value === subcategory.id) ? 'opacity-100' : 'opacity-0'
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
                  {errors.subCategories && (
                    <p className="text-destructive text-sm font-medium">{errors.subCategories.message?.toString()}</p>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Step 2: Description and Location */}
          {currentStep === 2 && (
            <div className="space-y-4">
              <InputField
                textAreaRows={8}
                name="description"
                type="textarea"
                label="Job Description"
                placeholder="Describe your job"
                required
                helperText="Provide details about your job requirements, goals, and expectations"
                errorMessage={errors.description?.message?.toString()}
                minLength={JOB.DESCRIPTION.MIN}
                maxLength={JOB.DESCRIPTION.MAX}
              />

              <div className="space-y-2" data-error={!!errors.place}>
                <MapProvider>
                  <MapComponent setError={setError} place={place} lat={lat} lng={lng} getValue={handleLocationChange} />
                </MapProvider>
                {errors.place && <p className="text-destructive text-sm font-medium">{errors.place.message?.toString()}</p>}
                {/* {!place && (
                  <div className="text-destructive flex items-center gap-2 text-sm font-medium">
                    <MapPin className="h-4 w-4" />
                    <span>Location is required. Please select a location.</span>
                  </div>
                )} */}
              </div>
            </div>
          )}

          {/* Step 3: Budget */}
          {currentStep === 3 && (
            <div className="space-y-6">
              {/* Budget Information */}
              <div className="mb-6 rounded-md border border-blue-200 bg-blue-50 p-4">
                <div className="flex items-start gap-3">
                  <Info className="mt-0.5 h-5 w-5 text-blue-600" />
                  <div>
                    <h4 className="mb-1 text-sm font-medium text-blue-800">Budget Requirements</h4>
                    <ul className="list-disc space-y-1 pl-4 text-xs text-blue-700">
                      <li>Select either price range or fixed rate payment method</li>
                      <li>All monetary values must be greater than {formatPriceWithUs(minJobPrice)}</li>
                      <li>For price ranges, maximum must be greater than minimum</li>
                      <li>Only numbers and decimal points are allowed in rate fields</li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* Payment Type Selection */}
              <div className="space-y-2">
                <Label className="text-base font-medium">Select budget type</Label>
                <p className="mb-2 text-sm text-gray-500">Choose how you want to pay for this project</p>
                <RadioGroup
                  value={paymentType}
                  onValueChange={value => {
                    setValue('paymentType', value as 'hourly' | 'fixed')
                    clearErrors(['minAmount', 'maxAmount', 'fixedAmount'])
                  }}
                  className="grid grid-cols-1 gap-5 md:grid-cols-2"
                >
                  <div className="relative">
                    <div className="absolute top-4 right-4">
                      <RadioGroupItem value="hourly" id="hourly" className="h-5 w-5" />
                    </div>
                    <Label
                      htmlFor="hourly"
                      className={cn(
                        'flex h-full w-full cursor-pointer flex-col rounded-lg bg-white p-4',
                        paymentType === 'hourly' ? 'ring-primary ring-2' : 'ring-muted ring-1'
                      )}
                    >
                      <div className="flex items-center justify-between">
                        <Tags />
                      </div>
                      <h2 className="py-5">Price Range</h2>
                    </Label>
                  </div>
                  <div className="relative">
                    <div className="absolute top-4 right-4">
                      <RadioGroupItem value="fixed" id="fixed" className="h-5 w-5" />
                    </div>
                    <Label
                      htmlFor="fixed"
                      className={cn(
                        'flex h-full w-full cursor-pointer flex-col rounded-lg bg-white p-4',
                        paymentType === 'fixed' ? 'ring-primary ring-2' : 'ring-muted ring-1'
                      )}
                    >
                      <div className="flex items-center justify-between">
                        <svg width="36" height="36" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path
                            d="M10.4805 5.55027C14.676 10.1921 21.5951 0.173828 25.6892 3.80958C28.045 5.90156 27.3002 10.5206 24.242 13.53"
                            stroke="#023D54"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                          />
                          <path
                            d="M20.6836 20.9759C20.7103 20.4742 20.8511 19.556 20.0881 18.8584M20.0881 18.8584C19.852 18.6424 19.5292 18.4475 19.0898 18.2927C17.5172 17.7385 15.5855 19.5935 16.952 21.2917C17.6866 22.2046 18.2528 22.4852 18.1996 23.5219C18.1621 24.251 17.4457 25.0129 16.5017 25.303C15.6817 25.5551 14.777 25.2214 14.2048 24.5819C13.5062 23.8013 13.5767 23.0654 13.5707 22.7446M20.0881 18.8584L20.9492 17.9971M14.2671 24.6793L13.4492 25.4971"
                            stroke="#023D54"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                          <path
                            d="M27.4089 9.94946C28.7971 10.2161 29.1085 11.0928 29.523 13.5254C29.8963 15.7163 30.001 18.3455 30.001 19.4646C29.9629 19.8771 29.7937 20.262 29.523 20.576C26.6203 23.6181 20.8596 29.3628 17.9521 32.2166C16.8111 33.2352 15.0895 33.2573 13.8786 32.3222C11.3989 30.0917 9.01642 27.5703 6.68251 25.2936C5.74489 24.086 5.76686 22.3692 6.7885 21.2315C9.86431 18.0407 15.43 12.5789 18.5719 9.56163C18.8869 9.29171 19.2729 9.12287 19.6864 9.08496C20.3914 9.08478 21.6007 9.17954 22.7788 9.24783"
                            stroke="#023D54"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                          />
                        </svg>
                      </div>
                      <h2 className="py-5">Fixed Price</h2>
                    </Label>
                  </div>
                </RadioGroup>
              </div>

              {/* Hourly Rate Fields */}
              {paymentType === 'hourly' && (
                <div className="mt-6 space-y-4">
                  <div className="flex flex-col items-start gap-5 md:flex-row">
                    <div className="flex w-full flex-col md:w-auto" data-error={!!errors.minAmount}>
                      <InputField
                        name="minAmount"
                        type="text"
                        transform={value => value.replace(/[^0-9]/g, '')}
                        label="Minimum amount"
                        placeholder="Enter Minimum amount"
                        className="max-w-full lg:max-w-50"
                        required={paymentType === 'hourly'}
                        helperText={`Minimum amount (must be ≥ ${formatPriceWithUs(minJobPrice)})`}
                        errorMessage={errors.minAmount?.message?.toString()}
                      />
                    </div>
                    <div className="mt-4 flex w-full flex-col md:mt-0 md:w-auto" data-error={!!errors.maxAmount}>
                      <InputField
                        name="maxAmount"
                        type="text"
                        transform={value => value.replace(/[^0-9]/g, '')}
                        label="Maximum amount"
                        placeholder="Enter Maximum amount"
                        required={paymentType === 'hourly'}
                        className="max-w-full lg:max-w-50"
                        helperText={`Maximum amount (must be > minimum)`}
                        errorMessage={errors.maxAmount?.message?.toString()}
                      />
                    </div>
                  </div>
                  <div className="mt-2 rounded-md border border-gray-200 bg-gray-50 p-3">
                    <p className="text-sm text-gray-600">
                      <span className="font-medium">Tip:</span> Set a clear price range to attract qualified freelancers.
                    </p>
                  </div>
                </div>
              )}

              {/* Fixed Rate Fields */}
              {paymentType === 'fixed' && (
                <div className="space-y-4">
                  <p className="text-muted-foreground text-sm">
                    Set a price for the project and pay at the end, or divide into milestones.
                  </p>
                  <div className="mt-8 space-y-2" data-error={!!errors.fixedAmount}>
                    <Label className="text-base">What is the best cost estimate for your project?</Label>
                    <div className="flex items-start gap-2 pt-2">
                      <InputField
                        name="fixedAmount"
                        type="text"
                        transform={value => value.replace(/[^0-9]/g, '')}
                        placeholder="Enter Fixed Amount"
                        className="max-w-50"
                        required={paymentType === 'fixed'}
                        helperText={`Total budget (must be at least ${formatPriceWithUs(minJobPrice)})`}
                        errorMessage={errors.fixedAmount?.message?.toString()}
                      />
                      <span className="mt-2 text-[#3F3F46]">NPR</span>
                    </div>
                  </div>
                  <div className="mt-2 rounded-md border border-gray-200 bg-gray-50 p-3">
                    <p className="text-sm text-gray-600">
                      <span className="font-medium">Tip:</span> Consider the total scope, complexity, and time required.
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Step 4: Experience Level */}
          {currentStep === 4 && (
            <div className="space-y-4">
              <div className="grid gap-2">
                <h1 className="font-semibold">What level of experience will you need?</h1>
                <p className="text-xs text-[#A1A1AA]">This won't restrict proposals, but helps match expertise to your budget</p>
                <RadioGroup
                  value={watch('expertise')}
                  onValueChange={value => {
                    ;(setValue('expertise', value as 'entry' | 'intermediate' | 'expert'), clearErrors('expertise'))
                  }}
                  className="mt-5 flex flex-col space-y-3"
                >
                  {expertLabels.map(level => (
                    <Label htmlFor={`expert-${level.value}`} key={level.value} className="flex items-start space-y-0 space-x-3">
                      <RadioGroupItem value={level.value} id={`expert-${level.value}`} className="mt-1" />
                      <div className="grid gap-1.5">
                        <p className="font-medium">{level.label}</p>
                        <p className="text-muted-foreground text-sm">
                          {level.value === 'entry' && 'Perfect for simple tasks and getting started.'}
                          {level.value === 'intermediate' && 'Ideal for more complex projects requiring some experience.'}
                          {level.value === 'expert' && 'For specialized work requiring advanced knowledge and skills.'}
                        </p>
                      </div>
                    </Label>
                  ))}
                </RadioGroup>
              </div>
              {errors.expertise && <p className="text-destructive mt-0.5 text-sm font-medium">Please select an experience level.</p>}
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="mt-10 flex justify-between">
            <Button type="button" onClick={prev} disabled={currentStep === 1} variant="outline">
              Previous
            </Button>
            {currentStep < steps.length ? (
              <div className="flex items-center gap-2">
                <Link href="/buyer" className="cursor-pointer text-xs text-[#A1A1AA] hover:text-gray-600">
                  Cancel
                </Link>
                <Button type="button" onClick={next} className="rounded-sm px-8 py-4">
                  Next
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link href="/buyer" className="cursor-pointer text-xs text-[#A1A1AA] hover:text-gray-600">
                  Cancel
                </Link>
                <Button type="submit" disabled={submitLoading} className="rounded-sm px-8 py-4">
                  {submitLoading ? 'Submitting...' : 'Submit'}
                </Button>
              </div>
            )}
          </div>
        </form>
      </FormProvider>
    </div>
  )
}

const steps = [
  {
    id: 1,
    title: "Let's Start with a Strong Title...",
    des: '',
    sub: 'Follow these 4 simple steps to find and hire the right talent.'
  },
  {
    id: 2,
    title: 'Provide a Brief Job Description',
    des: 'Include job details and location',
    sub: 'Location must be selected'
  },
  {
    id: 3,
    title: 'Set Your Budget to Find the Right Talent for Your Project',
    des: 'Choose either hourly or fixed rate payment',
    sub: 'All rates must be greater than zero to proceed'
  },
  {
    id: 4,
    title: 'Set the Required Experience Level',
    des: '',
    sub: ''
  }
]
