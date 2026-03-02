'use client'

import { MapComponent } from '@/app/(buyer)/buyer/job-post-create/map-components/map'
import { MapProvider } from '@/app/(buyer)/buyer/job-post-create/map-components/map-provider'
import { userInformationSchema } from '@/schemas'
import { RootState } from '@/store'
import { useUpdateOwnProfileMutation } from '@/store/features/user/userApi'
import { zodResolver } from '@hookform/resolvers/zod'
import { useCallback, useEffect, useState } from 'react'
import { FormProvider, useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { useSelector } from 'react-redux'
import InputField from '../custom/input'
import { Button } from '../ui/button'

export default function UserInformationForm() {
  const [invalidLocation, setInvalidLocation] = useState(false)
  const [updateOwnProfile, { isLoading }] = useUpdateOwnProfileMutation()
  const { user }: any = useSelector((state: RootState) => state?.auth)
  const form = useForm({
    resolver: zodResolver(userInformationSchema),
    defaultValues: {
      name: '',
      country: '',
      addressLine1: '',
      addressLine2: '',
      city: '',
      postal: '',
      lat: '',
      lng: ''
    }
  })
  const {
    formState: { errors }
  } = form

  useEffect(() => {
    if (user) {
      form.reset({
        name: user?.user?.name || '',
        country: user?.user?.address?.country || '',
        addressLine1: user?.user?.address?.addressLine1 || '',
        addressLine2: user?.user?.address?.addressLine2 || '',
        city: user?.user?.address?.city || '',
        lat: user?.user?.lat?.toString() || '',
        lng: user?.user?.lng?.toString() || '',
        postal: user?.user?.address?.postal?.toString() || ''
      })
    }
  }, [user, form])

  const handleLocationChange = useCallback((locationData: any) => {
    setInvalidLocation(false)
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

      // Set values using React Hook Form
      Object.entries(locationValues).forEach(([key, value]) => {
        form.setValue(key as 'name' | 'country' | 'addressLine1' | 'addressLine2' | 'city' | 'postal' | 'lat' | 'lng', value)
      })
    }
  }, [])

  const onSubmit = async (data: any) => {
    const toastId = toast.loading('Uploading Information...')
    const sendDataFormate = {
      name: data.name,
      lat: data?.lat || '',
      lng: data?.lng || '',
      address: {
        country: data.country ?? 'Nepal',
        // country: 'Nepal',
        city: data.city,
        postal: Number(data.postal),
        addressLine1: data.addressLine1,
        addressLine2: data.addressLine2
      }
      //   aboutMe: 'abfbafbsfb'
    }
    try {
      updateOwnProfile(sendDataFormate)
        .unwrap()
        .then(() => {
          toast.success('Profile Information has been updated successfully!', { id: toastId })
        })
        .catch((error: any) => {
          toast.error(`Upload failed: ${error.message}`, { id: toastId })
        })
    } catch (error: any) {
      toast.error(`Upload failed: ${error.message}`, { id: toastId })
    }
  }

  return (
    <FormProvider {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <div className="mx-auto w-full space-y-6">
          <InputField
            type="text"
            name="name"
            label="Name"
            placeholder="Enter Your Name"
            errorMessage={form.formState.errors?.name?.message}
          />

          {/* Map */}
          <MapProvider>
            <MapComponent
              showMap={false}
              place={form.watch('addressLine1') || form.watch('city')}
              lat={Number(form.watch('lat'))}
              lng={Number(form.watch('lng'))}
              getValue={handleLocationChange}
              inModalView={true}
              setInvalidLocation={setInvalidLocation}
              lableShow={false}
            />
          </MapProvider>

          {errors.addressLine1?.message && <p className="-mt-4 pl-1 text-sm text-red-500">{errors.addressLine1.message}</p>}

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2"></div>
          <div className="flex justify-end">
            <Button type="submit" className="" disabled={isLoading || invalidLocation} isLoading={isLoading}>
              Save
            </Button>
          </div>
        </div>
      </form>
    </FormProvider>
  )
}
