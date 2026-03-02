'use client'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { zodResolver } from '@hookform/resolvers/zod'
import { ChevronLeft, ChevronRight, Loader2 } from 'lucide-react'
import React, { SetStateAction, useState } from 'react'
import { FormProvider, useForm } from 'react-hook-form'

import { CompleteVerificationFormValues, completeVerificationSchema } from '@/schemas/validation-schemas'
import toast from 'react-hot-toast'

import { RootState } from '@/store'
import { useAddKycMutation, useDraftKycMutation } from '@/store/features/kyc-validation/kycApi'
import { useRouter } from 'next/navigation'
import { useSelector } from 'react-redux'
import { AddressSection } from './verification/seller/address-section'
import { BankDetailsSection } from './verification/seller/bank-details-section'
import { BusinessInfoSection } from './verification/seller/business-info-section'
import { DocumentImagesSection } from './verification/seller/document-images-section'
import { PersonalInfoSection } from './verification/seller/personal-info-section'
import { PhoneVerificationSection } from './verification/seller/phone-verification-section'
import { SocialMediaSection } from './verification/seller/social-media-section'
import { VerificationTypeSection } from './verification/seller/verification-type-section'

// Update the steps array to be dynamic based on verification type
const getSteps = (verificationType: 'individual' | 'business' | undefined) => {
  const baseSteps = [{ id: 1, title: 'Verification Type', component: VerificationTypeSection }]

  if (verificationType === 'individual') {
    return [
      ...baseSteps,
      { id: 2, title: 'Personal Information', component: PersonalInfoSection },
      { id: 3, title: 'Document Images', component: DocumentImagesSection },
      { id: 4, title: 'Address Details', component: AddressSection },
      { id: 5, title: 'Bank Details', component: BankDetailsSection },
      { id: 6, title: 'Social Media', component: SocialMediaSection },
      { id: 7, title: 'Phone Verification', component: PhoneVerificationSection }
    ]
  } else if (verificationType === 'business') {
    return [
      ...baseSteps,
      { id: 2, title: 'Business Information', component: BusinessInfoSection },
      { id: 3, title: 'Address Details', component: AddressSection },
      { id: 4, title: 'Bank Details', component: BankDetailsSection },
      { id: 5, title: 'Social Media', component: SocialMediaSection },
      { id: 6, title: 'Phone Verification', component: PhoneVerificationSection }
    ]
  }

  return baseSteps
}

type Props = {
  isEditing: boolean
  formData?: CompleteVerificationFormValues
  setShowForm: React.Dispatch<SetStateAction<boolean>>
  setIsEditing: React.Dispatch<SetStateAction<boolean>>
  hasVerificationType: boolean
  currentStep: number
  setCurrentStep: React.Dispatch<SetStateAction<number>>
}
// Update the component to use dynamic steps
export default function VerificationSellerForm({
  formData,
  setShowForm,
  isEditing,
  setIsEditing,
  hasVerificationType,
  currentStep,
  setCurrentStep
}: Props) {
  // const [currentStep, setCurrentStep] = useState(1)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { user }: any = useSelector((state: RootState) => state?.auth)
  const { replace } = useRouter()
  const [updateDraft, { isLoading }] = useDraftKycMutation()
  const [addKyc] = useAddKycMutation()
  const methods = useForm<CompleteVerificationFormValues>({
    resolver: zodResolver(completeVerificationSchema),
    defaultValues: {
      verificationType: formData?.verificationType || undefined,
      // Individual fields
      documentType: formData?.documentType || '',
      name: formData?.name || '',
      dateOfBirth: (formData?.dateOfBirth as string)?.slice(0, 10) || '',
      gender: formData?.gender || undefined,
      documentationNumber: formData?.documentationNumber || '',
      panVatNumber: formData?.panVatNumber || '',
      issuedDate: (formData?.issuedDate as string)?.slice(0, 10) || '',
      issuedBy: (formData?.issuedBy as string)?.slice(0, 10) || '',
      frontImage: formData?.frontImage || [],
      backImage: formData?.backImage || [],
      selfieImage: formData?.selfieImage || [],
      panVatCertificate: formData?.panVatCertificate || [],
      // Business fields
      businessName: formData?.businessName || '',
      companyRegistrationNumber: formData?.companyRegistrationNumber || '',
      businessPanVatNumber: formData?.businessPanVatNumber || '',
      businessType: formData?.businessType || '',
      authorizedPersonName: formData?.authorizedPersonName || '',
      authorizedPersonIdType: formData?.authorizedPersonIdType || '',
      companyRegCertificate: formData?.companyRegCertificate || [],
      businessPanVatCertificate: formData?.businessPanVatCertificate || [],
      representativeIdFront: formData?.representativeIdFront || [],
      representativeIdBack: formData?.representativeIdBack || [],
      companyBoardMinute: formData?.companyBoardMinute || [],
      // Common fields
      tempProvinceId: (formData?.tempProvinceId as string) || '',
      tempDistrictId: formData?.tempDistrictId || '',
      tempMunicipalityId: formData?.tempMunicipalityId || '',
      tempWardNo: formData?.tempWardNo || '',
      tempHouseNo: formData?.tempHouseNo || '',
      tempNearbyLandmark: formData?.tempNearbyLandmark || '',
      sameAsTemp: formData?.sameAsTemp || false,
      permProvinceId: formData?.permProvinceId || '',
      permDistrictId: formData?.permDistrictId || '',
      permMunicipalityId: formData?.permMunicipalityId || '',
      permWardNo: formData?.permWardNo || '',
      permHouseNo: formData?.permHouseNo || '',
      permNearbyLandmark: formData?.permNearbyLandmark || '',
      bankName: formData?.bankName || '',
      branchName: formData?.branchName || '',
      accountHolderName: formData?.accountHolderName || '',
      accountNumber: formData?.accountNumber || '',
      linkedin: formData?.linkedin || '',
      facebook: formData?.facebook || '',
      instagram: formData?.instagram || '',
      twitter: formData?.twitter || '',
      portfolio: formData?.portfolio || ''
    },
    mode: 'onChange'
  })

  const {
    handleSubmit,
    trigger,
    watch,
    getValues,
    setValue,
    formState: { errors }
  } = methods

  const verificationType = watch('verificationType')
  const sameAsTemp = watch('sameAsTemp')
  const panVatInputNumber = watch('panVatNumber')
  const tempHouseInput = watch('tempHouseNo')
  const tempNearByInput = watch('tempNearbyLandmark')
  const permHouseInput = watch('permHouseNo')
  const permNearByInput = watch('permNearbyLandmark')

  const steps = getSteps(verificationType)
  const progress = (currentStep / steps.length) * 100

  //   return true
  // }
  const validateCurrentStep = async () => {
    const commonAddressFields = [
      'tempProvinceId',
      'tempDistrictId',
      'tempMunicipalityId',
      'tempWardNo'
    ] as (keyof CompleteVerificationFormValues)[]

    const permAddressFields = [
      'permProvinceId',
      'permDistrictId',
      'permMunicipalityId',
      'permWardNo'
    ] as (keyof CompleteVerificationFormValues)[]

    let fieldsToValidate: (keyof CompleteVerificationFormValues)[] = []

    if (verificationType === 'individual') {
      switch (currentStep) {
        case 1:
          fieldsToValidate = ['verificationType']
          break
        case 2:
          fieldsToValidate = [
            'documentType',
            'name',
            'dateOfBirth',
            'gender',
            'documentationNumber',
            'panVatNumber',
            'issuedDate',
            'issuedBy',
            'panVatCertificate'
          ]
          break
        case 3:
          fieldsToValidate = ['frontImage', 'selfieImage', 'backImage']
          break
        case 4:
          fieldsToValidate = sameAsTemp ? commonAddressFields : [...commonAddressFields, ...permAddressFields]
          break
        case 5:
          fieldsToValidate = ['bankName', 'branchName', 'accountHolderName', 'accountNumber']
          break
      }
    } else if (verificationType === 'business') {
      switch (currentStep) {
        case 1:
          fieldsToValidate = ['verificationType']
          break
        case 2:
          fieldsToValidate = [
            'businessName',
            'companyRegistrationNumber',
            'businessPanVatNumber',
            'businessType',
            'authorizedPersonName',
            'authorizedPersonIdType',
            'companyRegCertificate',
            'businessPanVatCertificate',
            'representativeIdFront',
            'representativeIdBack',
            'companyBoardMinute'
          ]
          break
        case 3:
          fieldsToValidate = sameAsTemp ? commonAddressFields : [...commonAddressFields, ...permAddressFields]
          break
        case 4:
          fieldsToValidate = ['bankName', 'branchName', 'accountHolderName', 'accountNumber']
          break
      }
    }

    if (fieldsToValidate.length > 0) {
      const isValid = await trigger(fieldsToValidate)
      return isValid
    }

    return true
  }

  function deepRemoveNullUndefined<T extends object>(obj: T): Partial<T> {
    return Object.fromEntries(
      Object.entries(obj)
        .filter(([_, value]) => value !== null && value !== undefined && value !== '' && !(Array.isArray(value) && value.length === 0))
        .map(([key, value]) => [key, typeof value === 'object' && !Array.isArray(value) ? deepRemoveNullUndefined(value) : value])
    ) as Partial<T>
  }

  const nextStep = async () => {
    toast.dismiss() // Dismiss all existing toasts
    const isValid = await validateCurrentStep()
    if (isValid && currentStep < steps.length) {
      const formData = new FormData()
      const stepData = getValues()

      const isAllSocialEmpty =
        !stepData.linkedin?.trim() &&
        !stepData.facebook?.trim() &&
        !stepData.instagram?.trim() &&
        !stepData.twitter?.trim() &&
        !stepData.portfolio?.trim()

      if (verificationType === 'business' && Number(currentStep) === 5) {
        if (isAllSocialEmpty) {
          toast.dismiss()
          return toast.error('At least one social media endorsement is mandatory.')
        }
        if (errors?.linkedin || errors?.facebook || errors?.instagram || errors?.twitter || errors?.portfolio) {
          return
        }
      }
      if (verificationType === 'individual' && Number(currentStep) === 6) {
        if (isAllSocialEmpty) {
          return toast.error('At least one social media endorsement is mandatory.')
        }
        if (errors?.linkedin || errors?.facebook || errors?.instagram || errors?.twitter || errors?.portfolio) {
          return
        }
      }

      const filterData = deepRemoveNullUndefined(stepData)
      // Add all text fields
      Object.entries(filterData).forEach(([key, value]) => {
        if (
          key !== 'frontImage' &&
          key !== 'backImage' &&
          key !== 'selfieImage' &&
          key !== 'companyRegCertificate' &&
          key !== 'panVatCertificate' &&
          key !== 'businessPanVatCertificate' &&
          key !== 'representativeIdFront' &&
          key !== 'representativeIdBack' &&
          key !== 'companyBoardMinute'
        ) {
          formData.append(key, String(value))
        }
      })

      // Add files
      if (filterData.frontImage && filterData.frontImage.length > 0 && typeof filterData.frontImage !== 'string') {
        formData.append('frontImage', filterData.frontImage[0])
      }
      if (filterData.backImage && filterData.backImage.length > 0 && typeof filterData.backImage !== 'string') {
        formData.append('backImage', filterData.backImage[0])
      }
      if (filterData.selfieImage && filterData.selfieImage.length > 0 && typeof filterData.selfieImage !== 'string') {
        formData.append('selfieImage', filterData.selfieImage[0])
      }
      if (
        filterData.companyRegCertificate &&
        filterData.companyRegCertificate.length > 0 &&
        typeof filterData.companyRegCertificate !== 'string'
      ) {
        formData.append('companyRegCertificate', filterData.companyRegCertificate[0])
      }
      if (filterData.panVatCertificate && filterData.panVatCertificate.length > 0 && typeof filterData.panVatCertificate !== 'string') {
        formData.append('panVatCertificate', filterData.panVatCertificate[0])
      }
      if (
        filterData.representativeIdFront &&
        filterData.representativeIdFront.length > 0 &&
        typeof filterData.representativeIdFront !== 'string'
      ) {
        formData.append('representativeIdFront', filterData.representativeIdFront[0])
      }
      if (
        filterData.representativeIdBack &&
        filterData.representativeIdBack.length > 0 &&
        typeof filterData.representativeIdBack !== 'string'
      ) {
        formData.append('representativeIdBack', filterData.representativeIdBack[0])
      }
      if (filterData.companyBoardMinute && filterData.companyBoardMinute.length > 0 && typeof filterData.companyBoardMinute !== 'string') {
        formData.append('companyBoardMinute', filterData.companyBoardMinute[0])
      }
      // business pan image==>
      if (
        filterData.businessPanVatCertificate &&
        filterData.businessPanVatCertificate.length > 0 &&
        typeof filterData.businessPanVatCertificate !== 'string'
      ) {
        formData.append('businessPanVatCertificate', filterData.businessPanVatCertificate[0])
      }

      try {
        if (!panVatInputNumber) {
          formData.append('panVatNumber', '')
          formData.append('panVatCertificate', '')
        }

        if (!tempHouseInput) {
          formData.append('tempHouseNo', '')
        }
        if (!tempNearByInput) {
          formData.append('tempNearbyLandmark', '')
        }
        if (!permHouseInput) {
          formData.append('permHouseNo', '')
        }
        if (!permNearByInput) {
          formData.append('permNearbyLandmark', '')
        }
        const res = await updateDraft(formData).unwrap()
        if (res.frontImage || res.companyRegCertificate) {
          setValue('frontImage', res.frontImage)
          setValue('backImage', res.backImage)
          setValue('selfieImage', res.selfieImage)
          setValue('companyRegCertificate', res.companyRegCertificate)
          setValue('panVatCertificate', res.panVatCertificate)
          setValue('businessPanVatCertificate', res.businessPanVatCertificate)
          setValue('representativeIdFront', res.representativeIdFront)
          setValue('representativeIdBack', res.representativeIdBack)
          setValue('companyBoardMinute', res.companyBoardMinute)
        }
        window.scrollTo({ top: 0, behavior: 'smooth' })
        setCurrentStep(currentStep + 1)
      } catch (error) {
        toast.error((error as any)?.data?.message)
      }
    } else if (!isValid) {
      toast.error('Please fill in all required fields before proceeding')
    }
  }

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
      if (currentStep - 1 === 1 && verificationType) {
        setIsEditing(false)
        setShowForm(false)
      }
    }
  }

  const onSubmit = async (data: CompleteVerificationFormValues) => {
    const filterData = deepRemoveNullUndefined(data)
    setIsSubmitting(true)
    try {
      toast.dismiss() // Dismiss all existing toasts

      // Simulate API call
      await addKyc(filterData).unwrap()
      toast.success('Verification submitted successfully! Please wait for approval', {
        duration: 2000
      })
      setCurrentStep(1)
      setShowForm(false)
      setIsEditing(false)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (error) {
      toast.error('Failed to submit form. Please try again.')
      console.error('Submission error:', error)
    } finally {
      setIsSubmitting(false)
      setIsEditing(false)
    }
  }

  const CurrentStepComponent = steps[currentStep - 1]?.component

  const handleShowForm = () => {
    setShowForm(false)
    setIsEditing(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  return (
    <div className="h-fit bg-gray-50 py-8">
      <div className="mx-auto max-w-4xl px-4">
        <Card>
          <CardContent className="p-8">
            {/* Progress Bar */}
            <div className="mb-8">
              <div className="mb-2 flex items-center justify-between">
                <h1 className="text-xl font-bold sm:text-2xl">Verification Form</h1>
                <span className="hidden text-sm text-gray-600 min-[350px]:block">
                  Step {currentStep} of {steps.length}
                </span>
                <span className="min-[350px]:hidden">
                  {currentStep}/{steps.length}
                </span>
              </div>
              <Progress value={progress} className="h-2" />
              <p className="mt-2 text-sm text-gray-600">{steps[currentStep - 1]?.title}</p>
            </div>

            <FormProvider {...methods}>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
                {/* Current Step Content */}
                <CurrentStepComponent />

                {/* Navigation Buttons */}
                <div className="flex justify-between gap-1 border-t pt-6">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={prevStep}
                    disabled={currentStep === 1 || (hasVerificationType && currentStep === 2)}
                    className="flex items-center gap-2 bg-transparent"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Previous
                  </Button>

                  {currentStep === steps.length && (
                    <Button
                      disabled={!user?.user?.phoneVerified || isSubmitting}
                      type="submit"
                      className="flex items-center gap-2 bg-green-600 hover:bg-green-700"
                    >
                      {isSubmitting ? 'Submitting...' : 'Submit'}
                    </Button>
                  )}

                  {currentStep !== steps.length && (
                    <Button disabled={isLoading} type="button" onClick={nextStep} className="flex items-center gap-1">
                      {isLoading ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Saving...
                        </>
                      ) : (
                        <>
                          Next
                          <ChevronRight className="h-4 w-4" />
                        </>
                      )}
                    </Button>
                  )}
                </div>
              </form>
            </FormProvider>
          </CardContent>
        </Card>
      </div>

      {/* Back to Preview button */}
      {isEditing && (
        <div className="mt-5 px-4">
          <div className="cursor-pointer font-semibold text-[#023D54] underline hover:no-underline" onClick={handleShowForm}>
            No, don’t want to edit now.
          </div>
        </div>
      )}
    </div>
  )
}
