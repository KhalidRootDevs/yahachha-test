'use client'

import type React from 'react'

import CustomCalendarInputWithYears from '@/components/custom-calendar-input-with-years'
import InputField from '@/components/custom/input'
import Modal from '@/components/custom/modal'
import DownloadButton from '@/components/shared/DownloadButton'
import { Button } from '@/components/ui/button'
import { Form, FormControl, FormField, FormItem, FormLabel } from '@/components/ui/form'
import { cn } from '@/lib/utils'
import { useCreateCertificationMutation, useUpdateCertificationMutation } from '@/store/features/seller/sellerApi'
import { buildImagePath } from '@/utils/buildImagePath'
import { zodResolver } from '@hookform/resolvers/zod'
import { Download, Eye, FileText, Trash2, Upload } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import * as z from 'zod'

// Schema for a single certificate
const certificateSchema = z.object({
  id: z.string().optional(),
  title: z
    .string()
    .min(2, { message: 'Certificate title must be at least 2 characters' })
    .max(50, { message: 'Certificate title cannot exceed 50 characters' })
    .refine(val => /^[a-zA-Z\u0900-\u0965\u0970-\u097F\s]*$/.test(val), {
      message: 'Certificate title should only contain letters and single spaces'
    })
    .refine(val => !/\s{3,}/.test(val), {
      message: 'Certificate title should not contain multiple consecutive spaces'
    }),
  achievedDate: z.date({ message: 'Achieved date is required' }),
  // Virtual field to track if an image exists
  hasImage: z.boolean()
})

type CertificateFormData = z.infer<typeof certificateSchema>

interface EditCertificateModalProps {
  isOpen: boolean
  onClose: () => void
  certificate?: any // Define a proper type for certificate
  onSuccess?: () => void
  isCreate?: boolean
}

export default function EditCertificateModal({ isOpen, onClose, certificate, onSuccess, isCreate = false }: EditCertificateModalProps) {
  // API mutations
  const [updateCertification] = useUpdateCertificationMutation()
  const [createCertification] = useCreateCertificationMutation()
  // const [date, setDate] = useState<Date | undefined>(new Date())
  const [isLoading, setIsLoading] = useState(false)
  const [certificateImage, setCertificateImage] = useState<{
    id?: string
    file?: File
    url: string
    isS3Url?: boolean
    type?: string
    name?: string
    error?: string | null
  } | null>(null)

  // Helper function to check if a URL is an S3 URL
  const isS3Url = (url: string | undefined): boolean => {
    return typeof url === 'string' && url.includes('https://s3')
  }

  const form = useForm<CertificateFormData>({
    resolver: zodResolver(certificateSchema),
    defaultValues: {
      id: '',
      title: '',
      achievedDate: new Date(),
      hasImage: false
    },
    mode: 'onChange'
  })

  // Load certificate data when editing
  useEffect(() => {
    if (certificate && !isCreate) {
      form.reset({
        id: certificate.id,
        title: certificate.title || '',
        achievedDate: certificate.achievedDate ? new Date(certificate.achievedDate) : new Date(),
        hasImage: !!certificate.image
      })
      // setDate(certificate.achievedDate ? new Date(certificate.achievedDate) : new Date())
      // Load existing image
      if (certificate.image) {
        const imageUrl = typeof certificate.image === 'string' ? certificate.image : certificate.image.url
        const imageId = typeof certificate.image === 'string' ? undefined : certificate.image.id
        const s3Url = isS3Url(imageUrl)

        setCertificateImage({
          id: imageId,
          url: buildImagePath(imageUrl),
          isS3Url: s3Url,
          type: certificate?.imageType
        })
      }
    } else {
      // Reset form for create mode
      form.reset({
        id: '',
        title: '',
        achievedDate: new Date(),
        hasImage: false
      })
      // setDate(new Date()) // Ensure date is reset to current date
      setCertificateImage(null)
    }
  }, [certificate, form, isCreate])

  // Update hasImage field when certificateImage changes
  useEffect(() => {
    form.setValue('hasImage', !!certificateImage)
  }, [certificateImage, form])

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0]

      // Validate file size (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        toast.error('File size exceeds 10MB limit')
        return
      }

      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf']
      if (!allowedTypes.includes(file.type)) {
        toast.error('Only PNG, JPG, JPEG, and PDF files are allowed')
        return
      }

      // Save the file, URL, and MIME type
      setCertificateImage({
        file,
        url: URL.createObjectURL(file),
        type: file.type,
        name: file.name,
        isS3Url: false,
        error: null
      })

      // Update the hasImage field in form
      form.setValue('hasImage', true)
      form.clearErrors('hasImage')
    }
  }

  const onSubmit = async (values: CertificateFormData) => {
    if (certificateImage === null || certificateImage.error == '') {
      setCertificateImage({
        url: '',
        error: 'Certificate image is required'
      })
      return false
    } else {
      try {
        setIsLoading(true)
        const toastId = toast.loading(`${isCreate ? 'Creating' : 'Update'} Certificate, please wait...`)
        const formData = new FormData()
        formData.append('title', values.title)
        // formData.append('achievedDate', values.achievedDate?.toISOString() || '')
        formData.append(
          'achievedDate',
          values.achievedDate instanceof Date ? values.achievedDate.toISOString() : new Date(values.achievedDate).toISOString()
        )

        // Handle image upload
        if (certificateImage?.file) {
          formData.append('image', certificateImage.file)
        } else if (!isCreate && certificateImage && certificateImage.url) {
          // If editing and no new file is uploaded, keep the existing image
          formData.append('image', certificateImage.url)
        }

        // Call the appropriate mutation
        if (isCreate) {
          await createCertification(formData).unwrap()
          form.reset({
            id: '',
            title: '',
            achievedDate: new Date(),
            hasImage: false
          })
          setCertificateImage(null)
          // setDate(new Date())
          toast.success('Certificate created successfully!', {
            id: toastId
          })
        } else {
          await updateCertification({ id: certificate.id, data: formData }).unwrap()
          toast.success('Certificate updated successfully!', {
            id: toastId
          })
        }

        if (onSuccess) {
          onSuccess()
        } else {
          onClose()
        }
      } catch (error) {
        toast.error('Something went wrong')
        console.error(error)
      } finally {
        setIsLoading(false)
      }
    }
  }

  const handleClose = () => {
    if (isCreate) {
      // Reset everything when closing in create mode
      form.reset({
        id: '',
        title: '',
        achievedDate: new Date(),
        hasImage: false
      })
      // setDate(new Date())
      setCertificateImage(null)
    }
    onClose()
  }

  const handleImageCropped = (file: File) => {
    // Send to backend
    const formData = new FormData()
    formData.append('image', file)
    // fetch('/api/upload', { method: 'POST', body: formData })
  }

  return (
    <Modal
      contentClass="hide-scrollbar  max-h-[90vh] overflow-y-scroll"
      isOpen={isOpen}
      onClose={handleClose}
      header={isCreate ? 'Add Certificate' : 'Edit Certificate'}
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 pt-4">
          <div className="bg-te min-h-[50vh] space-y-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Certificate Title</FormLabel>
                  <FormControl>
                    <InputField type="text" {...field} />
                  </FormControl>
                  {/* <FormMessage /> */}
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="achievedDate"
              render={({ field, fieldState }) => {
                return (
                  <CustomCalendarInputWithYears
                    label="Achieved Date"
                    value={field.value || null}
                    onChange={field.onChange}
                    disabled={date => date >= new Date()}
                    error={fieldState.error?.message}
                    required
                  />
                )
              }}
            />

            {/* Image Upload Section */}
            <FormField
              control={form.control}
              name="hasImage"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex flex-col pt-2">
                    <span className="font-medium">
                      Certificate File <span className="text-red-500">*</span>
                    </span>
                    <span className="mt-1 text-sm text-gray-500">
                      Upload a valid certificate in <strong>PNG</strong>, <strong>JPG</strong>, <strong>JPEG</strong>, or{' '}
                      <strong>PDF</strong> format. Maximum file size: <strong>10MB</strong>.
                    </span>
                  </FormLabel>

                  <FormControl>
                    <div className="space-y-2">
                      {/* Image Preview */}
                      {certificateImage?.url ? (
                        <div className="relative w-full">
                          <div className="overflow-hidden rounded-md border border-gray-200 object-contain">
                            {certificateImage?.type === 'application/pdf' ||
                            certificateImage?.type === 'pdf' ||
                            certificateImage?.url?.toLowerCase().endsWith('.pdf') ? (
                              <div className="flex h-64 w-full flex-col items-center justify-center bg-gray-50 p-4">
                                <div className="mb-2 rounded-full bg-red-100 p-3">
                                  <FileText className="h-8 w-8 text-red-500" />
                                </div>
                                <p className="mb-1 font-medium">PDF Document</p>
                                <p className="mb-3 text-sm text-gray-500">{certificateImage?.name || 'Certificate Document'}</p>
                                <div className="flex gap-2">
                                  <a
                                    href={certificateImage.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center rounded-md bg-gray-100 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-200"
                                  >
                                    <Eye className="mr-1.5 h-4 w-4" />
                                    View PDF
                                  </a>
                                  <DownloadButton
                                    onLoadingChange={setIsLoading}
                                    url={certificateImage.url}
                                    name={certificate?.title}
                                    className={`absolute right-4 bottom-4 inline-flex items-center rounded-md bg-white/90 px-3 py-2 text-sm font-medium text-gray-800 shadow-md backdrop-blur-sm transition-colors hover:bg-white ${
                                      isLoading ? 'cursor-not-allowed opacity-70' : ''
                                    }`}
                                  >
                                    <Download className={`mr-2 h-4 w-4 ${isLoading && 'animate-bounce'}`} />
                                    Download
                                  </DownloadButton>
                                </div>
                              </div>
                            ) : (
                              <img
                                src={certificateImage.url || '/placeholder.svg?height=256&width=512&query=certificate'}
                                alt="Certificate"
                                className="h-75 w-full object-contain md:h-125"
                              />
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setCertificateImage({
                                url: '',
                                error: 'Certificate image is required'
                              })
                            }
                            className="absolute top-2 right-2 rounded-full bg-red-500 p-1 text-white opacity-80 hover:opacity-100"
                            aria-label="Delete image"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      ) : (
                        <>
                          <div className="flex w-full items-center justify-center">
                            <label
                              className={cn(
                                'flex h-32 w-full cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed bg-gray-50 hover:bg-gray-100',
                                form.formState.errors.hasImage && 'border-red-500'
                              )}
                            >
                              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                <Upload className={cn('mb-2 h-8 w-8 text-gray-500', form.formState.errors.hasImage && 'text-red-500')} />
                                <p className="mb-2 text-sm text-gray-500">
                                  <span className="font-semibold">Click to upload</span>
                                </p>
                                <p className="text-xs text-gray-500">PNG, JPG, JPEG or PDF (Max 10MB)</p>
                              </div>
                              <input type="file" className="hidden" onChange={handleImageUpload} accept=".png, .jpg, .jpeg, .pdf" />
                            </label>
                          </div>
                          {certificateImage?.error && (
                            <p id="title-error" className="text-destructive text-sm font-medium">
                              {certificateImage?.error || ''}
                            </p>
                          )}
                        </>
                      )}
                    </div>
                  </FormControl>
                  {/* <FormMessage /> */}

                  {/* test */}
                  <div>{/* <CustomImageCropper initialImage={undefined} onImageCropped={handleImageCropped} /> */}</div>
                </FormItem>
              )}
            />
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="ghost" onClick={handleClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? 'Loading...' : isCreate ? 'Create' : 'Update'}
            </Button>
          </div>
        </form>
      </Form>
    </Modal>
  )
}
