'use client'

import type React from 'react'

import { extractCity, extractCountry, googleLocationInformation } from '@/lib/googleInformation'
import { Autocomplete, GoogleMap, Marker } from '@react-google-maps/api'
import { LocateFixed, MapPin } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
// import { google } from 'google-maps'

const defaultMapContainerStyle = {
  width: '100%',
  height: '400px',
  borderRadius: '15px'
}

const defaultMapCenter = {
  lat: 27.7103145,
  lng: 85.3221634
}

const defaultMapZoom = 15

const defaultMapOptions = {
  zoomControl: true,
  tilt: 0,
  gestureHandling: 'auto' as const
}

interface StateInfoProps {
  city?: string
  country?: string
  fullInformarion?: any // full google location information
}

interface MapComponentProps {
  lat?: number
  lng?: number
  place?: string
  getValue?: (data: { place: string; lat: number; lng: number; state?: StateInfoProps; fullInformarion?: any }) => void
  showMap?: boolean
  setError?: any
  inModalView?: boolean
  setInvalidLocation?: any
  lableShow?: boolean
}

const MapComponent = ({
  lat,
  lng,
  place,
  getValue,
  showMap,
  setError,
  inModalView,
  setInvalidLocation,
  lableShow = true
}: MapComponentProps) => {
  const [selectedPosition, setSelectedPosition] = useState<google.maps.LatLngLiteral | null>(null)
  const [search, setSearch] = useState<string>('')
  const [placeName, setPlaceName] = useState<string>('')
  const [stateInfo, setStateInfo] = useState<StateInfoProps>()
  const [mapOpen, setMapOpen] = useState(showMap ? true : false)
  const [isValidPlace, setIsValidPlace] = useState(false)
  const mapRef = useRef<google.maps.Map | null>(null)
  const autocompleteRef = useRef<google.maps.places.Autocomplete | null>(null)

  // Initialize with provided values
  useEffect(() => {
    if (lat && lng && place) {
      setSelectedPosition({ lat, lng })
      setSearch(place)
      setPlaceName(place)
      setIsValidPlace(true)
    }
  }, [lat, lng, place])

  // Update parent component when location changes
  useEffect(() => {
    if (selectedPosition?.lat && selectedPosition?.lng && placeName && isValidPlace) {
      getValue?.({
        place: placeName,
        lat: selectedPosition.lat,
        lng: selectedPosition.lng,
        state: stateInfo && (stateInfo.city || stateInfo.country) ? stateInfo : undefined,
        fullInformarion: stateInfo?.fullInformarion
      })
    }
  }, [selectedPosition, placeName, stateInfo, isValidPlace, getValue])

  // Handle map click
  const handleMapClick = (e: google.maps.MapMouseEvent) => {
    if (!e.latLng) return

    const lat = e.latLng.lat()
    const lng = e.latLng.lng()
    const location = { lat, lng }

    setSelectedPosition(location)
    reverseGeocode(lat, lng)
  }

  // Reverse geocode to get address from lat/lng
  const reverseGeocode = (lat: number, lng: number) => {
    const geocoder = new google.maps.Geocoder()
    const latlng = { lat, lng }

    geocoder.geocode({ location: latlng }, (results, status) => {
      if (status === 'OK' && results && results.length > 0) {
        const city = extractCity(results)
        const country = extractCountry(results)
        const locationInformation = googleLocationInformation(results)

        setStateInfo({ city, country, fullInformarion: locationInformation })
        setPlaceName(results[0].formatted_address)
        setSearch(results[0].formatted_address || 'Unknown place')
        setIsValidPlace(true)
      } else {
        setPlaceName('Unknown location')
        setSearch('Unknown place')
        setIsValidPlace(false)
      }
    })
  }

  // Handle Autocomplete place selection
  const handlePlaceChanged = () => {
    if (!autocompleteRef.current) return

    const place = autocompleteRef.current.getPlace()

    if (!place.geometry || !place.geometry.location) {
      setIsValidPlace(false)
      return
    }

    const city = extractCity(place)
    const country = extractCountry(place)
    const locationInformation = googleLocationInformation(place)
    setStateInfo({ city, country, fullInformarion: locationInformation })

    const location = {
      lat: place.geometry.location.lat(),
      lng: place.geometry.location.lng()
    }

    setSelectedPosition(location)
    setPlaceName(place.formatted_address || 'Unknown place')
    setSearch(place.formatted_address || 'Unknown place')
    setIsValidPlace(true)

    if (mapRef.current) {
      mapRef.current.panTo(location)
    }
  }

  // Handle manual input change
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setSearch(value)
    if (place?.length && value !== place) {
      if (!inModalView) {
        setError('place', {
          type: 'manual',
          message: 'Location is invalid. Please enter a valid location.'
        })
      } else {
        setInvalidLocation(true)
      }
    }

    if (value.length === 0) {
      setStateInfo({ city: '', country: '' })
      setPlaceName('')
      setSelectedPosition(null)
      setIsValidPlace(false)
      getValue?.({
        place: '',
        lat: 0, // or undefined, depending on your schema
        lng: 0, // or undefined, depending on your schema
        state: { city: '', country: '' }
      })
    }
  }

  return (
    <div className="space-y-4">
      {/* Search Box */}
      <div className="space-y-2">
        {lableShow ? (
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-gray-500" />
            <label className="text-sm font-medium">
              Location <span className="font-medium text-red-600">*</span>
            </label>
          </div>
        ) : (
          <></>
        )}

        <Autocomplete
          onLoad={(autocomplete: google.maps.places.Autocomplete) => {
            autocompleteRef.current = autocomplete
          }}
          onPlaceChanged={handlePlaceChanged}
          restrictions={{ country: 'np' }} // only nepal locatio search
        >
          <div className="flex w-full items-center gap-2 rounded-md border border-gray-200 shadow-sm">
            <input
              type="text"
              value={search}
              onChange={handleInputChange}
              placeholder="Search for a location..."
              className="focus:ring-primary h-full flex-1 rounded-l-md border-0 px-3 py-2 outline-none focus:ring-2 focus:ring-offset-1"
            />
            <button
              type="button"
              onClick={() => setMapOpen(!mapOpen)}
              className={`flex h-full items-center justify-center rounded-r-md px-3 py-2 text-white transition-colors min-[450px]:px-4 ${
                mapOpen ? 'bg-gray-600' : 'bg-primary hover:bg-primary/90'
              }`}
            >
              <LocateFixed className="mr-1 h-4 w-4" />
              <span className="hidden min-[450px]:inline">{mapOpen ? 'Hide Map' : 'Show Map'}</span>
            </button>
          </div>
        </Autocomplete>

        {/* Location validation indicator */}
        {search && !isValidPlace && (
          <p className="flex items-center gap-1 text-sm text-amber-600">
            <MapPin className="h-3 w-3" />
            {/* Please select a location from the dropdown suggestions */}
            Please select a valid location
          </p>
        )}
      </div>

      {/* Map */}
      {mapOpen && (
        <div className="overflow-hidden rounded-lg border border-gray-200">
          <GoogleMap
            mapContainerStyle={defaultMapContainerStyle}
            center={selectedPosition || defaultMapCenter}
            zoom={defaultMapZoom}
            options={defaultMapOptions}
            onLoad={(map: google.maps.Map) => {
              mapRef.current = map
            }}
            onClick={handleMapClick}
          >
            {selectedPosition && <Marker position={selectedPosition} />}
          </GoogleMap>
        </div>
      )}
    </div>
  )
}

export { MapComponent }
