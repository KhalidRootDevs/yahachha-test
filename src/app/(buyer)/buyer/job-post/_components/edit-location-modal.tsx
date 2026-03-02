import Modal from '@/components/custom/modal'
import { Button } from '@/components/ui/button'
import { useCallback, useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { MapComponent } from '../../job-post-create/map-components/map'
import { MapProvider } from '../../job-post-create/map-components/map-provider'

interface EditDetailsModalProps {
  isOpen: boolean
  onClose: () => void
  currentDetails?: string
  onSave?: any
  location: {
    place: string
    lat: number
    lng: number
    city: string
    country: string
  }
}

const EditLocationModal = ({ isOpen, onClose, location, onSave }: EditDetailsModalProps) => {
  const [invalidLocation, setInvalidLocation] = useState(false)
  const [newLocation, setNewLocation] = useState(location)

  useEffect(() => {
    if (isOpen && location) {
      setNewLocation(location)
    }
  }, [isOpen, location])

  const handleSave = () => {
    if (!invalidLocation) {
      onSave(newLocation)
    } else {
      toast.error('Please enter a valid location')
    }
  }

  const handleLocationChange = useCallback((locationData: any) => {
    setInvalidLocation(false)
    setNewLocation(prev => ({
      ...prev,
      place: locationData?.place ?? prev.place,
      lat: locationData?.lat ?? prev.lat,
      lng: locationData?.lng ?? prev.lng,
      city: locationData?.state?.city ?? prev.city,
      country: locationData?.state?.country ?? prev.country
    }))
  }, [])
  return (
    <Modal isOpen={isOpen} onClose={() => {}} header="Edit Experience" hideCloseBtn={true}>
      <div className="space-y-4 p-4">
        {/* Map */}
        <MapProvider>
          <MapComponent
            showMap={true}
            place={location?.place}
            lat={location?.lat}
            lng={location?.lng}
            getValue={handleLocationChange}
            inModalView={true}
            setInvalidLocation={setInvalidLocation}
          />
        </MapProvider>

        {/* action buttons */}
        <div className="flex justify-end gap-2 pt-4">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSave}>Save</Button>
        </div>
      </div>
    </Modal>
  )
}

export default EditLocationModal
