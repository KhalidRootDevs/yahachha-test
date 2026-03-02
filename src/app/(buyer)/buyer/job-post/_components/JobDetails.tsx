'use client'

import VerificationMessage from '@/app/(auth)/verification/VerificationMessage'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { buyerRoutes } from '@/routes/routes'
import { RootState } from '@/store'
import { useAddProjectMutation, useUpdateProjectMutation } from '@/store/features/project/projectApi'
import { SquarePen } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { useSelector } from 'react-redux'
import EditBudgetModal from './edit-budget-modal'
import EditCategoryModal from './edit-category-modal'
import EditDetailsModal from './edit-details-modal'
import EditLocationModal from './edit-location-modal'
import EditProfessionalsModal from './edit-professionals-modal'
import EditTitleModal from './edit-title-modal'

export default function JobDetails({ editData }: any) {
  const [verificationModal, setVerificationModal] = useState(false)
  const { user }: any = useSelector((state: RootState) => state?.auth)
  const [draftLoading, setDraftLoading] = useState(false)
  const [jobData, setJobData] = useState<any>({})
  const router = useRouter()
  // State for modal visibility
  const [activeModal, setActiveModal] = useState<string | null>(null)
  const [createProject, { isLoading, isError }] = useAddProjectMutation()
  const [updateProject, { isLoading: updateLoading, isError: updateError }] = useUpdateProjectMutation()

  // Transform editData to match the expected format for the form
  const transformEditData = (data: any) => {
    if (!data) return {}

    const transformed = { ...data }

    // Transform category to categoryId format
    if (data.category) {
      transformed.categoryId = {
        label: data.category.name,
        value: data.category.id
      }
    }

    // Transform subCategories to the expected format
    if (data.subCategories && Array.isArray(data.subCategories)) {
      transformed.subCategories = data.subCategories.map((subCat: any) => ({
        label: subCat.name,
        value: subCat.id
      }))
    }

    // Transform budget fields
    if (data.paymentType === 'fixed' && data.fixedAmount) {
      transformed.budget = `Fixed: ${data.fixedAmount || 0}`
    } else if (data.paymentType === 'hourly' && data.minAmount && data.maxAmount) {
      transformed.budget = `Range: ${data.minAmount} - ${data.maxAmount}`
    }

    return transformed
  }

  // Load data from localStorage on component mount
  useEffect(() => {
    if (editData) {
      // Transform the editData to match the expected format
      const transformedData = transformEditData(editData)
      setJobData(transformedData)

      // Clear any existing draft data to prevent conflicts
      secureLocalStorageClear('jobDetails')
    } else {
      // Otherwise load from localStorage if available
      try {
        const savedData = localStorage.getItem('jobDetails')
        if (savedData) {
          setJobData(JSON.parse(savedData))
        }
      } catch (error) {
        console.error('Error loading data from localStorage:', error)
        // If there's an error parsing the data, clear it to prevent future errors
        secureLocalStorageClear('jobDetails')
      }
    }
  }, [editData])
  // Save data to localStorage whenever it changes
  useEffect(() => {
    if (jobData?.title) {
      try {
        localStorage.setItem('jobDetails', JSON.stringify(jobData))
      } catch (error) {
        console.error('Error saving to localStorage:', error)
      }
    }
  }, [jobData])

  const normalizeData = (sendData: any) => {
    // Normalize categoryId
    if (sendData.categoryId && sendData.categoryId.value) {
      sendData.categoryId = sendData.categoryId.value
    }

    // Normalize subCategories to an array of values (IDs)
    if (sendData.subCategories && Array.isArray(sendData.subCategories)) {
      sendData.subCategories = sendData.subCategories.map((subCategory: { value: string }) => subCategory.value)
    }

    return sendData
  }

  const handleEdit = (section: string) => {
    setActiveModal(section)
  }

  const handleCloseModal = () => {
    setActiveModal(null)
  }

  const handleUpdateData = (data: any, section?: string, subSection?: any, subData?: any) => {
    if (section === 'location') {
      setJobData((prev: any) => ({
        ...prev,
        place: data.place,
        lat: data.lat,
        lng: data.lng,
        city: data.city,
        country: data.country
      }))
    } else if (section) {
      setJobData((prev: any) => ({
        ...prev,
        [section]: data,
        [subSection]: subData
      }))
    } else {
      setJobData((prev: any) => ({
        ...prev,
        ...data
      }))
    }

    handleCloseModal()
  }

  // Securely clear localStorage data
  const secureLocalStorageClear = (key: string) => {
    try {
      // Check if the key exists before attempting to remove
      if (localStorage.getItem(key)) {
        // Overwrite the data with an empty object before removing
        // This is a security measure to ensure data isn't recoverable
        localStorage.setItem(key, JSON.stringify({}))
        // Now remove the item
        localStorage.removeItem(key)
        return true
      }
      return false
    } catch (error) {
      console.error(`Error securely clearing localStorage (${key}):`, error)
      return false
    }
  }

  const handleSaveDraft = async () => {
    try {
      const isDraftEditMode = editData?.status == 'draft'

      // save as draft==>
      if (!isDraftEditMode) {
        const sendData = { ...jobData }
        delete sendData.budget
        setDraftLoading(true)
        // Transform the data back to the format expected by the API
        if (sendData.categoryId) {
          sendData.categoryId = sendData.categoryId.value
        }

        if (sendData.subCategories && Array.isArray(sendData.subCategories)) {
          sendData.subCategories = sendData.subCategories.map((subCategory: { value: string }) => subCategory.value)
        }

        sendData.published = false

        await createProject(sendData)
          .unwrap()
          .then(res => {
            if (res?.id) {
              setDraftLoading(false)
              router.push('/buyer/job-post')
              toast.success('Draft Created Successfully', {
                duration: 2000
              })
            } else {
              setDraftLoading(false)
              toast.error('Something went wrong! Please try again')
            }
          })
          .catch(error => {
            setDraftLoading(false)
            console.error('Error creating draft:', error)
            toast.error('Failed to save draft. Please try again.')
          })
      }
      // update draft
      else {
        // const sendData = { ...jobData, status: 'draft' }
        const sendData = normalizeData({ ...jobData, status: 'draft' })
        delete sendData.budget
        delete sendData.published

        // Create an object with only the changed fields
        const changedFields: Record<string, any> = {}
        const transformedOriginal = transformEditData(editData)
        // Compare each field in jobData with the transformed original data
        Object.keys(sendData).forEach(key => {
          if (key === 'categoryId' || key === 'subCategories') {
            // Compare values directly, not the entire object
            if (JSON.stringify(sendData[key]) !== JSON.stringify(transformedOriginal[key]?.value || transformedOriginal[key])) {
              changedFields[key] = sendData[key]
            }
          } else if (sendData[key] !== undefined && JSON.stringify(sendData[key]) !== JSON.stringify(transformedOriginal[key])) {
            changedFields[key] = sendData[key]
          }
        })

        // Handle special fields
        if (sendData.categoryId !== editData.category?.id) {
          changedFields.categoryId = sendData.categoryId
        }

        // Handle subCategories changes
        const originalSubCatIds = (editData.subCategories || []).map((sc: any) => sc.id)
        const newSubCatIds = sendData.subCategories || []

        if (JSON.stringify(originalSubCatIds.sort()) !== JSON.stringify(newSubCatIds.sort())) {
          changedFields.subCategories = sendData.subCategories
        }

        // Handle budget changes
        if (sendData.paymentType !== editData.paymentType) {
          changedFields.paymentType = sendData.paymentType
        }

        if (sendData.fixedAmount !== editData.fixedAmount) {
          changedFields.fixedAmount = Number(sendData.fixedAmount || 0)
        }

        if (sendData.minAmount !== editData.minAmount) {
          changedFields.minAmount = Number(sendData.minAmount > 0 ? sendData.minAmount : 0)
        }

        if (sendData.maxAmount !== editData.maxAmount) {
          changedFields.maxAmount = Number(sendData.maxAmount > 0 ? sendData.maxAmount : 0)
          changedFields.minAmount = Number(sendData.minAmount > 0 ? sendData.minAmount : 0)
        }

        // Only proceed if there are changes to update
        if (Object.keys(changedFields).length === 0) {
          toast.error('No changes detected')
          return
        }

        // Call the update API with only the changed fields
        await updateProject({ id: editData.id, data: changedFields })
          .unwrap()
          .then(res => {
            if (res?.id) {
              // Securely clear localStorage after successful update
              secureLocalStorageClear('jobDetails')
              router.push('/buyer/job-post')
              toast.success('Draft Updated successfully')
            } else {
              toast.error('Something went wrong! Please try again')
            }
          })
          .catch(error => {
            console.error('Update error:', error)
            toast.error('Update failed. Please try again.')
          })
      }
    } catch (error) {
      setDraftLoading(false)
      console.error('Unexpected error saving draft:', error)
      toast.error('An unexpected error occurred. Please try again.')
    }
  }

  const handlePublish = async () => {
    if (!user?.verified && !user?.user?.phoneVerified) {
      setVerificationModal(true)
      return
    }
    try {
      // Create a copy of the job data
      const sendData = { ...jobData, status: 'pending_verification' }
      // Remove budget as it's handled separately
      delete sendData.budget
      delete sendData.published

      // Format category and subcategories data for API
      if (sendData.categoryId) {
        sendData.categoryId = sendData.categoryId.value
      }

      if (sendData.subCategories && Array.isArray(sendData.subCategories)) {
        sendData.subCategories = sendData.subCategories.map((subCategory: { value: string }) => subCategory.value)
      }

      // For updates, only include fields that have been modified
      if (editData) {
        // Create an object with only the changed fields
        const changedFields: Record<string, any> = {}
        const transformedOriginal = transformEditData(editData)
        // Compare each field in jobData with the transformed original data
        Object.keys(sendData).forEach(key => {
          // Skip comparison for transformed fields (we'll handle them separately)
          if (key === 'categoryId' || key === 'subCategories' || key === 'budget') {
            return
          }

          // Only include the field if it exists in jobData and is different from editData
          if (sendData[key] !== undefined && JSON.stringify(sendData[key]) !== JSON.stringify(transformedOriginal[key])) {
            changedFields[key] = sendData[key]
          }
        })

        // Handle special fields
        if (sendData.categoryId !== editData.category?.id) {
          changedFields.categoryId = sendData.categoryId
        }

        // Handle subCategories changes
        const originalSubCatIds = (editData.subCategories || []).map((sc: any) => sc.id)
        const newSubCatIds = sendData.subCategories || []

        if (JSON.stringify(originalSubCatIds.sort()) !== JSON.stringify(newSubCatIds.sort())) {
          changedFields.subCategories = sendData.subCategories
        }

        // Handle budget changes
        if (sendData.paymentType !== editData.paymentType) {
          changedFields.paymentType = sendData.paymentType
        }

        if (sendData.fixedAmount !== editData.fixedAmount) {
          changedFields.fixedAmount = Number(sendData.fixedAmount || 0)
        }

        if (sendData.minAmount !== editData.minAmount) {
          changedFields.minAmount = Number(sendData.minAmount > 0 ? sendData.minAmount : 0)
        }

        if (sendData.maxAmount !== editData.maxAmount) {
          changedFields.maxAmount = Number(sendData.maxAmount > 0 ? sendData.maxAmount : 0)
          changedFields.minAmount = Number(sendData.minAmount > 0 ? sendData.minAmount : 0)
        }

        // Only proceed if there are changes to update
        if (Object.keys(changedFields).length === 0) {
          toast.error('No changes detected')
          return
        }

        // Call the update API with only the changed fields

        await updateProject({ id: editData.id, data: changedFields })
          .unwrap()
          .then(res => {
            if (res?.id) {
              // Securely clear localStorage after successful update
              secureLocalStorageClear('jobDetails')
              router.push('/buyer/job-post')
              toast.success('Update successful')
            } else {
              toast.error('Something went wrong! Please try again')
            }
          })
          .catch(error => {
            console.error('Update error:', error)
            toast.error('Update failed. Please try again.')
          })
      } else {
        // For new projects, send all data
        await createProject({
          ...sendData,
          fixedAmount: sendData?.fixedAmount > 0 ? sendData?.fixedAmount : sendData?.fixedAmount === '' ? 0 : sendData?.fixedAmount,
          minAmount: sendData.minAmount > 0 ? sendData.minAmount : 0,
          maxAmount: sendData.maxAmount > 0 ? sendData.maxAmount : 0
        })
          .unwrap()
          .then(res => {
            if (res?.id) {
              // Securely clear localStorage after successful creation
              secureLocalStorageClear('jobDetails')
              router.push('/buyer/job-post')
              toast.success('Job Created successfully !', {
                duration: 2000
              })
            } else {
              toast.error('Something went wrong! Please try again')
            }
          })
          .catch(error => {
            console.error('Creation error:', error)
            toast.error(`Couldn't create the job, try again later.`)
          })
      }
    } catch (error) {
      console.error('Unexpected error:', error)
      toast.error('An unexpected error occurred. Please try again.')
    }
  }

  // previous location=>
  const previousLocation = {
    place: jobData?.place,
    lat: jobData?.lat,
    lng: jobData?.lng,
    city: jobData?.city,
    country: jobData?.country
  }
  return (
    <Card className="w-full border-0 bg-transparent shadow-none sm:mt-10 sm:px-4">
      <CardHeader className="flex-col items-center justify-between gap-4 space-y-0 sm:my-4 sm:flex sm:flex-row">
        <CardTitle className="text-lg font-semibold lg:text-2xl">Job Details</CardTitle>
        <div className="flex gap-3">
          <button
            onClick={() => {
              if (editData?.status == 'published') {
                router.push(buyerRoutes.jobPost())
              } else {
                handleSaveDraft()
                router.push(buyerRoutes.jobPost())
              }
            }}
            // href={buyerRoutes.jobPost()}
            className="group inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm font-medium text-gray-600 transition-all duration-200 hover:bg-gray-100 hover:text-gray-900"
          >
            <svg
              className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-1"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back
          </button>
          {(editData?.status === 'draft' || !editData) && (
            <Button variant="outline" onClick={handleSaveDraft} disabled={draftLoading || updateLoading}>
              Save Draft
            </Button>
          )}
          <Button onClick={handlePublish} isLoading={isLoading || updateLoading} disabled={isLoading || updateLoading}>
            {editData && editData?.status != 'draft' ? 'Update' : 'Publish Now'}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="px-- space-y-6">
        {/* Job Title */}
        <div className="flex items-start justify-between">
          <h2 className="text-lg font-medium">{jobData.title || 'Add a job title'}</h2>
          <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-transparent" onClick={() => handleEdit('title')}>
            <SquarePen className="h-4 w-4" />
          </Button>
        </div>

        {/* Details */}
        <div className="flex items-start justify-between border-t pt-4">
          <div className="space-y-1">
            <p className="font-medium">{jobData.description ? 'Job Description' : 'Add job description'}</p>
            {jobData.description ? (
              <p className="text-sm wrap-break-word text-ellipsis whitespace-pre-line">{jobData?.description}</p>
            ) : (
              <>
                <p className="text-muted-foreground text-sm">No description available</p>
                <p className="text-muted-foreground text-xs">Add a description to help professionals understand your job.</p>
              </>
            )}
          </div>
          <Button variant="ghost" size="icon" className="hover:bg-transparent" onClick={() => handleEdit('description')}>
            <SquarePen className="h-4 w-4" />
          </Button>
        </div>
        {/* Location */}
        <div className="flex items-center justify-between border-t pt-4">
          <div className="space-y-1">
            <h3 className="text-base font-semibold">Location</h3>
            <p className="text-sm text-gray-500">
              {jobData.place ? jobData.place : <span className="text-gray-400 italic">No location set</span>}
            </p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 hover:bg-gray-100"
            onClick={() => handleEdit('location')}
            aria-label="Edit location"
          >
            <SquarePen className="h-5 w-5" />
          </Button>
        </div>
        {/* Category */}
        <div className="flex items-start justify-between border-t pt-4">
          <div className="space-y-1">
            <h3 className="font-medium">Category</h3>
            <div className="flex flex-wrap gap-2">
              {jobData?.categoryId ? (
                <Badge key={jobData?.categoryId?.value} variant="default" className="hover:text-white">
                  {jobData?.categoryId?.label}
                </Badge>
              ) : (
                <p className="text-muted-foreground text-sm">No categories selected</p>
              )}
            </div>
          </div>
          <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-transparent" onClick={() => handleEdit('category')}>
            <SquarePen className="h-4 w-4" />
          </Button>
        </div>

        {/* Skills */}
        <div className="flex items-start justify-between border-t pt-4">
          <div className="space-y-2">
            <h3 className="font-medium">Skills</h3>
            <div className="flex flex-wrap gap-2">
              {jobData.subCategories && jobData.subCategories.length > 0 ? (
                jobData.subCategories.map((skill: { label: string; value: string }, index: number) => (
                  <Badge key={skill.value || index} variant="default" className="hover:text-white">
                    {skill.label}
                  </Badge>
                ))
              ) : (
                <p className="text-muted-foreground text-sm">No skills selected</p>
              )}
            </div>
          </div>
          <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-transparent" onClick={() => handleEdit('category')}>
            <SquarePen className="h-4 w-4" />
          </Button>
        </div>

        {/* Budget */}
        <div className="flex items-center justify-between border-t pt-4">
          <div className="space-y-1">
            <h3 className="font-medium">Budget</h3>
            <p className="text-muted-foreground text-sm">
              {jobData.paymentType === 'fixed' && jobData.fixedAmount
                ? `Fixed: NPR ${jobData.fixedAmount}`
                : jobData.paymentType === 'hourly' && jobData.minAmount && jobData.maxAmount
                  ? `Range: NPR ${jobData.minAmount} - NPR ${jobData.maxAmount}`
                  : 'No budget set'}
            </p>
          </div>
          <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-transparent" onClick={() => handleEdit('budget')}>
            <SquarePen className="h-4 w-4" />
          </Button>
        </div>

        {/* Professional needed */}
        <div className="flex items-center justify-between border-t pt-4">
          <div className="space-y-1">
            <h3 className="font-medium">Professional Experience</h3>
            <p className="text-muted-foreground text-sm capitalize">{jobData?.expertise ? jobData?.expertise : 'Not specified'}</p>
          </div>
          <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-transparent" onClick={() => handleEdit('expertise')}>
            <SquarePen className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>

      {/* Modals */}
      <EditTitleModal
        isOpen={activeModal === 'title'}
        onClose={handleCloseModal}
        currentTitle={jobData.title}
        onSave={title => handleUpdateData(title, 'title')}
      />

      <EditDetailsModal
        isOpen={activeModal === 'description'}
        onClose={handleCloseModal}
        currentDetails={jobData?.description}
        onSave={description => handleUpdateData(description, 'description')}
      />

      <EditCategoryModal
        isOpen={activeModal === 'category'}
        onClose={handleCloseModal}
        currentCategories={jobData}
        onSave={data => handleUpdateData(data.categoryId, 'categoryId', 'subCategories', data.subCategories)}
      />

      <EditBudgetModal
        isOpen={activeModal === 'budget'}
        onClose={handleCloseModal}
        currentBudget={jobData}
        onSave={budget => handleUpdateData(budget)}
      />

      <EditProfessionalsModal
        isOpen={activeModal === 'expertise'}
        onClose={handleCloseModal}
        currentProfessionals={jobData.expertise}
        onSave={professionals => handleUpdateData(professionals, 'expertise')}
      />
      <EditLocationModal
        isOpen={activeModal === 'location'}
        onClose={handleCloseModal}
        location={previousLocation}
        onSave={(location: any) => handleUpdateData(location, 'location')}
      />
      <VerificationMessage open={verificationModal} onClose={() => setVerificationModal(false)} userType={user?.user?.role?.name} />
    </Card>
  )
}
