//Since the map will be laoded and displayed on client side
'use client'

import LogoLoader from '@/components/custom/loader'
import { Skeleton } from '@/components/ui/skeleton'
import { GetSettings } from '@/lib/getSettingsData'
import { Libraries, useJsApiLoader } from '@react-google-maps/api'
import { ReactNode } from 'react'

// Define a list of libraries to load from the Google Maps API
const libraries = ['places', 'drawing', 'geometry']

// Define a function component called MapProvider that takes a children prop
export function MapProvider({ children, loader = true }: { children: ReactNode; loader?: boolean }) {
  const GOOGLE_MAP_API_KEY = GetSettings('google_map_api_key_web')

  // Load the Google Maps JavaScript API asynchronously
  const { isLoaded: scriptLoaded, loadError } = useJsApiLoader({
    googleMapsApiKey: GOOGLE_MAP_API_KEY as string,
    libraries: libraries as Libraries
  })

  if (loadError) return <p>Encountered error while loading google maps</p>

  if (!scriptLoaded) {
    if (loader) {
      return <LogoLoader />
    } else {
      return (
        <div className="w-full">
          <div className="flex w-full items-center gap-0 rounded-md">
            <Skeleton className="h-10 w-full flex-1 rounded-r-none" />
            <Skeleton className="h-10 w-28 rounded-l-none bg-gray-400" />
          </div>
        </div>
      )
    }
  }

  // Return the children prop wrapped by this MapProvider component
  return children
}
