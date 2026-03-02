'use client'

import { MapComponent } from '@/app/(buyer)/buyer/job-post-create/map-components/map'
import { MapProvider } from '@/app/(buyer)/buyer/job-post-create/map-components/map-provider'
import CustomModal from '@/components/custom/CustomModal'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/hooks/use-auth'
import { setCredentials } from '@/store/features/auth/authSlice'
import { useUpdateAddressMutation, useUpdateOwnProfileMutation } from '@/store/features/user/userApi'
import { XIcon } from 'lucide-react'
import { useCallback, useState } from 'react'
import toast from 'react-hot-toast'
import { useDispatch } from 'react-redux'

interface EditTitleModalProps {
  isOpen: boolean
  onClose: () => void
  currentLocation: any
  onSave?: (title: string) => void
}

export default function EditTimeAndLocationModal({ isOpen, onClose, currentLocation }: EditTitleModalProps) {
  const { user } = useAuth()

  // States for district only
  const [updateAddress, { isLoading: addressLoading }] = useUpdateAddressMutation()
  const [updateUser, { isLoading: userUpdateLoading }] = useUpdateOwnProfileMutation()

  const dispatch = useDispatch()
  const [invalidLocation, setInvalidLocation] = useState(false)
  const [userAddressInfo, setUserAddressInfo] = useState({
    lat: user?.user?.lat,
    lng: user?.user?.lng,
    city: currentLocation?.city,
    country: currentLocation?.country
  })

  const handleLocationChange = useCallback((locationData: any) => {
    setInvalidLocation(false)
    setUserAddressInfo((prev: any) => ({
      ...prev,
      place: locationData?.place ?? prev.place,
      lat: locationData?.lat ?? prev.lat,
      lng: locationData?.lng ?? prev.lng,
      city: locationData?.state?.city ?? prev.city,
      country: locationData?.state?.country ?? prev.country
    }))
  }, [])

  const handleSave = async () => {
    try {
      const userDataUpdate = await updateUser({
        lat: userAddressInfo?.lat,
        lng: userAddressInfo?.lng
      }).unwrap()
      const res = await updateAddress({
        id: currentLocation.id,
        data: {
          city: userAddressInfo?.city,
          country: userAddressInfo?.country
        }
      }).unwrap()

      if (res && res?.user?.name) {
        dispatch(setCredentials({ user: res }))
        toast.success('Location has been updated successfully')
      } else {
        toast.success('Location processed')
      }
      onClose()
    } catch (error) {
      toast.error('Failed to update location')
    }
  }

  return (
    <CustomModal open={isOpen} setOpen={() => {}} title="Edit Location" hideCloseBtn={true}>
      <div className="space-y-4">
        <br />
        <div
          onClick={() => {
            onClose()
          }}
          className="ring-offset-background focus:ring-ring data-[state=open]:bg-accent data-[state=open]:text-muted-foreground absolute top-0 right-0 rounded-xs opacity-70 transition-opacity hover:opacity-100 focus:ring-2 focus:ring-offset-2 focus:outline-hidden disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4"
        >
          <XIcon />
          <span className="sr-only">Close</span>
        </div>
        {/* Map */}
        <MapProvider>
          <MapComponent
            showMap={false}
            place={[userAddressInfo?.city, userAddressInfo?.country].filter(item => !!item).join(', ')}
            lat={userAddressInfo?.lat}
            lng={userAddressInfo?.lng}
            getValue={handleLocationChange}
            inModalView={true}
            setInvalidLocation={setInvalidLocation}
            lableShow={false}
          />
        </MapProvider>

        {/* <div className="space-y-2">
          <Label htmlFor="country">Country</Label>
          <Input id="country" value={country} disabled className="cursor-not-allowed bg-gray-300 text-black" />
          <p className="text-muted-foreground text-xs">Country cannot be changed</p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="district-select">District</Label>
          <Select value={district} onValueChange={setDistrict}>
            <SelectTrigger id="district-select">
              <SelectValue placeholder="Select a district" />
            </SelectTrigger>
            <SelectContent className="max-h-[300px]">
              {districts.map(districtName => (
                <SelectItem key={districtName} value={districtName}>
                  {districtName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div> */}

        <div className="flex justify-end gap-2 pt-4">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={addressLoading || userUpdateLoading || invalidLocation}>
            Save
          </Button>
        </div>
      </div>
    </CustomModal>
  )
}
