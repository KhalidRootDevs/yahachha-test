'use client'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { BuyerVerificationFormValues } from '@/schemas/buyer-verification-schema'
import { RootState } from '@/store'
import { buildImagePath } from '@/utils/buildImagePath'
import { useEffect, useRef, useState } from 'react'
import { useFormContext } from 'react-hook-form'
import { useSelector } from 'react-redux'

const BuyerPhotoUploadContainer = () => {
  const { user }: any = useSelector((state: RootState) => state?.auth?.user)

  const inputRef = useRef<HTMLInputElement | null>(null)
  const {
    setValue,
    watch,
    formState: { errors }
  } = useFormContext<BuyerVerificationFormValues>()
  const avatar = watch('avatar')

  const [previewUrl, setPreviewUrl] = useState<string | null>(null)

  useEffect(() => {
    if (!avatar) {
      setPreviewUrl(null)
    } else if (typeof avatar === 'string') {
      const updatedAvatarUrl = avatar?.startsWith('http') ? avatar : buildImagePath(avatar || '')
      setPreviewUrl(updatedAvatarUrl)
    } else if (avatar instanceof File) {
      setPreviewUrl(URL.createObjectURL(avatar))
    }
  }, [avatar])

  const handleTriggerInput = () => {
    inputRef.current?.click()
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const imageUrl = URL.createObjectURL(file)
      setPreviewUrl(imageUrl)
      setValue('avatar', file, { shouldValidate: true })

      // Allow same file re-upload
      e.target.value = ''
    }
  }

  const handleDelete = () => {
    setPreviewUrl(null)
    setValue('avatar', null, { shouldValidate: true })

    if (inputRef.current) {
      inputRef.current.value = ''
    }
  }

  return (
    <div className="mb-4 flex flex-col items-center md:flex-row">
      <Avatar className="h-24 w-24 rounded-xl border border-gray-300">
        <AvatarImage src={previewUrl || ''} alt="Profile" />
        <AvatarFallback className="rounded-xl text-white">{user?.name?.charAt?.(0).toUpperCase()}</AvatarFallback>
      </Avatar>

      <div className="mt-4 flex flex-col items-center gap-3 space-x-2 sm:ml-4 md:mt-0 md:flex-row md:gap-0">
        <input type="file" accept="image/*" ref={inputRef} onChange={handleFileChange} className="hidden" />

        <Button
          type="button"
          onClick={handleTriggerInput}
          variant="outline"
          className="border-primary-500 text-primary-500 flex items-center justify-center bg-transparent"
        >
          <svg width={19} height={19} className="mr-2" viewBox="0 0 19 19" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M12.8133 4.7L9.61328 1.5M9.61328 1.5L6.41328 4.7M9.61328 1.5V7.9M4.81328 14.3H4.82128M8.01328 14.3H8.02128M3.21328 11.1H16.0133C16.8969 11.1 17.6133 11.8163 17.6133 12.7V15.9C17.6133 16.7837 16.8969 17.5 16.0133 17.5H3.21328C2.32963 17.5 1.61328 16.7837 1.61328 15.9V12.7C1.61328 11.8163 2.32963 11.1 3.21328 11.1Z"
              stroke="#1DBF73"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          {`Upload ${user?.avatar ? 'New' : 'Your'} Picture`}
        </Button>

        {previewUrl && (
          <Button
            type="button"
            onClick={handleDelete}
            variant="outline"
            className="group flex items-center justify-center border-gray-300 bg-transparent text-black"
          >
            <svg width={19} height={21} className="mr-2" viewBox="0 0 19 21" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path
                className="group-hover:stroke-white"
                d="M1.61328 5.16663H3.39106H17.6133"
                stroke="black"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                className="group-hover:stroke-white"
                d="M15.8356 5.16664V17.6111C15.8356 18.0826 15.6483 18.5348 15.3149 18.8682C14.9815 19.2016 14.5293 19.3889 14.0578 19.3889H5.16889C4.6974 19.3889 4.24521 19.2016 3.91181 18.8682C3.57841 18.5348 3.39111 18.0826 3.39111 17.6111V5.16664M6.05778 5.16664V3.38886C6.05778 2.91737 6.24508 2.46518 6.57848 2.13178C6.91188 1.79838 7.36406 1.61108 7.83556 1.61108H11.3911C11.8626 1.61108 12.3148 1.79838 12.6482 2.13178C12.9816 2.46518 13.1689 2.91737 13.1689 3.38886V5.16664"
                stroke="black"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                className="group-hover:stroke-white"
                d="M7.83545 9.61108V14.9444"
                stroke="black"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                className="group-hover:stroke-white"
                d="M11.3911 9.61108V14.9444"
                stroke="black"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Delete
          </Button>
        )}
      </div>

      {errors.avatar && <p className="mt-1 ml-4 text-sm text-red-500">{errors.avatar.message}</p>}
    </div>
  )
}

export default BuyerPhotoUploadContainer
