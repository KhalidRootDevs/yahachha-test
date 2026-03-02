'use state'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { BuyerVerificationFormValues, buyerVerificationSchema } from '@/schemas/buyer-verification-schema'

import { RootState } from '@/store'
import { useAddKycMutation, useDraftKycMutation } from '@/store/features/kyc-validation/kycApi'
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowRight, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react'
import { SetStateAction, useCallback, useState } from 'react'
import { FormProvider, useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { useSelector } from 'react-redux'
import BuyerAddressDetails from './verification/buyer/buyer-address-details'
import BuyerBankDetails from './verification/buyer/buyer-bank-details'
import BuyerPhoneVerification from './verification/buyer/buyer-phone-verification'
import BuyerProfileInformation from './verification/buyer/buyer-profile-information'
import BuyerVerificationType from './verification/buyer/buyer-verification-type'

function sanitizeBio(str: string) {
  return str
    .replace(/\r\n/g, '\n') // Convert Windows CRLF to Unix LF
    .replace(/\r/g, '\n') // Convert any remaining CR to LF
    .replace(/\n{3,}/g, '\n\n') // Replace 3+ consecutive newlines with max 2
    .trim() // Trim leading/trailing whitespace and newlines
}
const VerificationBuyerForm = ({
  formData,
  setShowForm,
  setIsEditing,
  isEditing,
  step,
  hasVerificationType,
  setStep
}: {
  formData?: BuyerVerificationFormValues
  isEditing: boolean
  step: number
  hasVerificationType: boolean
  setStep: React.Dispatch<SetStateAction<number>>
  setIsEditing: React.Dispatch<SetStateAction<boolean>>
  setShowForm: React.Dispatch<SetStateAction<boolean>>
}) => {
  const [progress, setProgress] = useState(20)

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [addKyc] = useAddKycMutation()
  const [updateDraft, { isLoading }] = useDraftKycMutation()
  const { user }: any = useSelector((state: RootState) => state?.auth)

  const form = useForm<BuyerVerificationFormValues>({
    resolver: zodResolver(buyerVerificationSchema),
    mode: 'onChange',
    defaultValues: {
      verificationType: formData?.verificationType || undefined,
      avatar: formData?.avatar || '',
      name: formData?.name || '',
      gender: formData?.gender || '',
      bio: formData?.bio || '',
      businessName: formData?.businessName || '',
      businessType: formData?.businessType || '',
      companyDescription: formData?.companyDescription || '',

      //@ts-ignore
      tempProvinceId: (formData?.tempProvinceId as string) || '',
      //@ts-ignore
      tempDistrictId: formData?.tempDistrictId || '',
      //@ts-ignore
      tempMunicipalityId: formData?.tempMunicipalityId || '',

      tempWardNo: formData?.tempWardNo || '',
      tempHouseNo: formData?.tempHouseNo || '',
      tempNearbyLandmark: formData?.tempNearbyLandmark || '',
      sameAsTemp: formData?.sameAsTemp || false,

      //@ts-ignore
      permProvinceId: formData?.permProvinceId || '',
      //@ts-ignore
      permDistrictId: formData?.permDistrictId || '',
      //@ts-ignore
      permMunicipalityId: formData?.permMunicipalityId || '',

      permWardNo: formData?.permWardNo || '',
      permHouseNo: formData?.permHouseNo || '',
      permNearbyLandmark: formData?.permNearbyLandmark || '',
      bankName: formData?.bankName || '',
      branchName: formData?.branchName || '',
      accountHolderName: formData?.accountHolderName || '',
      accountNumber: formData?.accountNumber || ''
    }
  })
  const { handleSubmit, trigger, watch, getValues, setValue } = form
  const bio = watch('bio')
  const companyDescription = watch('companyDescription')
  const type = watch('verificationType')

  // handlers:
  const validateCurrentStep = async () => {
    const fieldsToValidate: Record<number, (keyof BuyerVerificationFormValues)[]> = {
      1: ['verificationType'],
      2:
        type === 'individual'
          ? (['name', 'gender', 'avatar'] as Array<keyof BuyerVerificationFormValues>).concat(
              bio?.trim() ? ['bio' as keyof BuyerVerificationFormValues] : []
            )
          : (['businessName', 'businessType', 'avatar'] as Array<keyof BuyerVerificationFormValues>).concat(
              companyDescription?.trim() ? ['companyDescription' as keyof BuyerVerificationFormValues] : []
            ),
      3: [
        'tempProvinceId',
        'tempDistrictId',
        'tempMunicipalityId',
        'tempWardNo',
        'permProvinceId',
        'permDistrictId',
        'permMunicipalityId',
        'permWardNo'
      ],
      4: ['bankName', 'branchName', 'accountHolderName', 'accountNumber']
    }

    const fields = fieldsToValidate[step] as (keyof BuyerVerificationFormValues)[]

    if (!fields || fields.length === 0) return true

    const valid = await trigger(fields as any)
    return valid
  }

  // draft submission:
  const handleNextStep = async () => {
    const isValid = await validateCurrentStep()
    if (!isValid) return

    if (step < 5) {
      const values = getValues()
      const formData = new FormData()

      for (const [key, value] of Object.entries(values)) {
        let processedValue = value

        if (typeof value === 'string' && key === 'bio') {
          processedValue = sanitizeBio(value)
        }

        if (key === 'avatar' && value instanceof File) {
          formData.append('avatar', value)
        } else if (processedValue !== null && processedValue !== undefined && processedValue !== '') {
          formData.append(key, String(processedValue))
        }
      }

      try {
        const res = await updateDraft(formData).unwrap()
        if (res) {
          setValue('avatar', res.avatar)
          setStep(prev => prev + 1)
          setProgress(prev => prev + 20)
          window.scrollTo({ top: 0, behavior: 'smooth' })
        } else {
          toast.error('Failed to save draft. Please try again.')
        }
      } catch (error) {
        toast.error((error as any)?.data?.message)
      }
    }
  }

  const handlePreviousStep = useCallback(() => {
    if (step > 1) {
      setStep(prev => prev - 1)
      setProgress(prev => prev - 20)
      if (step - 1 === 1 && type) {
        setIsEditing(false)
        setShowForm(false)
      }
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }, [step, setStep, setProgress])

  // step rendering:
  const renderStep = useCallback(() => {
    switch (step) {
      case 1:
        return <BuyerVerificationType />
      case 2:
        return <BuyerProfileInformation />
      case 3:
        return <BuyerAddressDetails />
      case 4:
        return <BuyerBankDetails />
      case 5:
        return <BuyerPhoneVerification />
      default:
        return <BuyerVerificationType />
    }
  }, [step])

  // final submission:
  const onSubmit = async (data: any) => {
    try {
      setIsSubmitting(true)
      if (data) {
        const formData = new FormData()
        // Conditional fields
        const verificationType = data?.verificationType
        formData.append('verificationType', verificationType)

        if (verificationType === 'individual') {
          formData.append('name', data?.name || '')
          formData.append('gender', data?.gender || '')
          formData.append('bio', data?.bio || '')
        } else {
          formData.append('businessName', data?.businessName || '')
          formData.append('businessType', data?.businessType || '')
          formData.append('companyDescription', data?.companyDescription || '')
        }

        // Address fields
        const addressFields = [
          'tempProvinceId',
          'tempDistrictId',
          'tempMunicipalityId',
          'tempWardNo',
          'tempHouseNo',
          'tempNearbyLandmark',
          'permProvinceId',
          'permDistrictId',
          'permMunicipalityId',
          'permWardNo',
          'permHouseNo',
          'permNearbyLandmark'
        ]
        addressFields.forEach(field => formData.append(field, data?.[field] || ''))

        // Bank fields
        const bankFields = ['bankName', 'branchName', 'accountHolderName', 'accountNumber']
        bankFields.forEach(field => formData.append(field, data?.[field] || ''))

        // Boolean field
        formData.append('sameAsTemp', data?.sameAsTemp ? 'true' : 'false')

        // Append avatar only if it's a File (not a string)
        if (data?.avatar && typeof data.avatar !== 'string') {
          formData.append('avatar', data.avatar)
        }
        const res = await addKyc(formData).unwrap()
        if (res) {
          setStep(1)
          setProgress(20)
          setShowForm(false)
          window.scrollTo({ top: 0, behavior: 'smooth' })
          setIsSubmitting(false)
          toast.success('Verification submitted successfully! Please wait for approval.', {
            duration: 2000
          })
          setIsEditing(false)
        }
      }
    } catch (err) {
      setIsSubmitting(false)
      toast.error((err as any)?.data?.message || 'Failed to submit verification. Please try again.')
    }
  }

  const handleShowForm = () => {
    setShowForm(false)
    setIsEditing(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  return (
    <div className="px-4 md:px-0">
      <div>
        {/* title */}
        <div className="flex w-full items-center justify-between">
          <h4 className="text-xl font-semibold md:text-2xl">Profile Verification</h4>

          {/* step count */}
          <div className="text-sm">Step {step} of 5</div>
        </div>

        {/* stepper */}
        <div className="mt-1 md:mt-3">
          <Progress value={progress} className="w-full" />
        </div>

        {/* form */}
        <div className="mt-5 space-y-4">
          <FormProvider {...form}>
            <form onSubmit={handleSubmit(onSubmit)}>
              {renderStep()}

              {/* buttons wrapper */}
              <div className="mt-5 flex w-full items-center justify-between">
                <Button
                  className="flex items-center gap-1"
                  type="button"
                  onClick={handlePreviousStep}
                  disabled={step === 1 || (hasVerificationType && step == 2)}
                  variant="outline"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous
                </Button>

                {
                  step === 5 && (
                    <Button disabled={!user?.user?.phoneVerified || isSubmitting} type="submit">
                      {isSubmitting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Submitting...
                        </>
                      ) : (
                        <>
                          Submit
                          <ArrowRight className="h-4 w-4" />
                        </>
                      )}
                    </Button>
                  )
                  // <Button type="submit">Submit</Button>
                }
                {step !== 5 && (
                  <Button disabled={isLoading} type="button" onClick={handleNextStep} className="flex items-center gap-1">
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
        </div>
      </div>
      {/* Back to Preview button */}
      {isEditing && (
        <div className="mt-5">
          <div className="cursor-pointer font-semibold text-[#023D54] underline hover:no-underline" onClick={handleShowForm}>
            No, don’t want to edit now.
          </div>
        </div>
      )}
    </div>
  )
}

export default VerificationBuyerForm
