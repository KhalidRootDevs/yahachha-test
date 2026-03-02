'use client'

import { Icons } from '@/components/custom/icons'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useAuth } from '@/hooks/use-auth'
import getUserLocationInfo, { extractCity, extractCountry } from '@/lib/googleInformation'
import { Briefcase, Info, Loader2, MapPin, Users } from 'lucide-react'
import { useEffect, useState } from 'react'
import { setCookie } from '../../../lib/seterAndGeterCookies'
// import setCookie from './locationCookies'

export default function GeolocationComponent() {
  const { user } = useAuth()
  const [userLocation, setUserLocation] = useState<{
    latitude: number
    longitude: number
    locationName?: string
  } | null>(null)

  const [locationError, setLocationError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [showBenefitsDialog, setShowBenefitsDialog] = useState(false)
  const [permissionStatus, setPermissionStatus] = useState<'unknown' | 'granted' | 'denied'>('unknown')
  const [showSuccessMessage, setShowSuccessMessage] = useState(false)
  const [userType, setUserType] = useState<'seller' | 'buyer'>(user?.user?.role?.name || 'buyer')

  // Check existing permission status
  async function checkPermission() {
    if (!navigator.permissions) return 'unknown'

    try {
      const status = await navigator.permissions.query({ name: 'geolocation' })
      if (status.state === 'denied') {
        setCookie('userLocation', {})
        localStorage.removeItem('userLocation')
      }
      return status.state === 'granted' ? 'granted' : 'denied'
    } catch (error) {
      console.error('Permission API error:', error)
      return 'unknown'
    }
  }

  // Get user location
  function requestLocation() {
    setIsLoading(true)
    setLocationError(null)

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(showPosition, showError, {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
      })
    } else {
      setLocationError('Geolocation is not supported by your browser.')
      setIsLoading(false)
      setCookie('userLocation', {})
    }
  }

  function showPosition(position: GeolocationPosition) {
    const { latitude, longitude } = position.coords
    setIsLoading(false)
    setPermissionStatus('granted')
    setShowBenefitsDialog(false)
    setShowSuccessMessage(true)
    sessionStorage.setItem('tempPermission', 'granted')

    // Fetch location name from coordinates
    getUserLocationInfo(Number(latitude), Number(longitude)).then(results => {
      if (results) {
        const locationName = extractCity(results)
        const country = extractCountry(results)
        const updatedLocation = { latitude, longitude, locationName, country }

        setUserLocation(updatedLocation)
        localStorage.setItem('userLocation', JSON.stringify(updatedLocation))
        setCookie('userLocation', updatedLocation)
      } else {
        const fallbackLocation = { latitude, longitude }
        setUserLocation(fallbackLocation)
        localStorage.setItem('userLocation', JSON.stringify(fallbackLocation))
        setCookie('userLocation', fallbackLocation)
      }
    })

    // Hide success message after 3 seconds
    setTimeout(() => setShowSuccessMessage(false), 3000)
  }

  function showError(error: GeolocationPositionError) {
    let errorMessage = ''

    switch (error.code) {
      case error.PERMISSION_DENIED:
        errorMessage = 'Location access was denied. You can enable it later in your browser settings.'
        setPermissionStatus('denied')
        break
      case error.POSITION_UNAVAILABLE:
        errorMessage = 'Location information is currently unavailable.'
        break
      case error.TIMEOUT:
        errorMessage = 'The request to get location timed out. Please try again.'
        break
      default:
        errorMessage = 'An unknown error occurred while getting your location.'
        break
    }
    localStorage.removeItem('userLocation')
    setCookie('userLocation', {})
    setLocationError(errorMessage)
    setIsLoading(false)
    setShowBenefitsDialog(false)
  }

  // Handle user agreeing to share location
  const handleAllowLocation = () => {
    requestLocation()
  }

  const handleDismissDialog = () => {
    setShowBenefitsDialog(false)
    localStorage.setItem('locationDialogDismissed', 'true')
  }

  useEffect(() => {
    const initializeLocation = async () => {
      // Check if dialog was previously dismissed
      const dialogDismissed = localStorage.getItem('locationDialogDismissed')

      // Check for cached location
      const cachedLocation = localStorage.getItem('userLocation')
      if (cachedLocation) {
        try {
          const location = JSON.parse(cachedLocation)
          setUserLocation(location)
        } catch (e) {
          console.error('Failed to parse cached location', e)
        }
      }

      // Check permission status
      const status = await checkPermission()
      const tempPermission = sessionStorage.getItem('tempPermission')
      setPermissionStatus(status)

      // Only show dialog if we don't have permission or location and it wasn't dismissed
      if (status !== 'granted' && tempPermission !== 'granted' && !cachedLocation && !dialogDismissed) {
        const count = Number(localStorage.getItem('locationDialogNotNowCount') || '0') + 1
        if (count == 5) {
          // Small delay for better UX
          setTimeout(() => setShowBenefitsDialog(true), 1500)
          localStorage.setItem('locationDialogNotNowCount', '0')
        } else {
          localStorage.setItem('locationDialogNotNowCount', count.toString())
        }
      } else if (status === 'granted' && !cachedLocation) {
        // If permission granted but no location, fetch it
        requestLocation()
      }
      // if (status === 'granted') {
      //   requestLocation()
      // }
    }

    initializeLocation()
  }, [])

  // ⏱️ Live tracking when permission is granted
  useEffect(() => {
    let watchId: number
    const tempPermission = sessionStorage.getItem('tempPermission')

    if (permissionStatus === 'granted' || tempPermission === 'granted') {
      watchId = navigator.geolocation.watchPosition(
        position => {
          const { latitude, longitude } = position.coords
          const newCoords = { latitude, longitude }

          getUserLocationInfo(Number(latitude), Number(longitude)).then(results => {
            const locationName = results ? extractCity(results) : undefined
            const country = extractCountry(results)
            const newLocation = { ...newCoords, locationName, country }

            const prev = localStorage.getItem('userLocation')
            const prevLocation = prev ? JSON.parse(prev) : null

            const changed = !prevLocation || prevLocation.latitude !== latitude || prevLocation.longitude !== longitude

            if (changed) {
              setUserLocation(newLocation)
              localStorage.setItem('userLocation', JSON.stringify(newLocation))
            }
          })
        },
        error => {
          sessionStorage.removeItem('tempPermission')
        },
        {
          enableHighAccuracy: true,
          maximumAge: 0,
          timeout: 10000
        }
      )
    }

    return () => {
      if (watchId) {
        navigator.geolocation.clearWatch(watchId)
      }
    }
  }, [permissionStatus])

  return (
    <div className="mx-auto w-full max-w-4xl">
      {/* Benefits Dialog */}
      <Dialog open={showBenefitsDialog} onOpenChange={setShowBenefitsDialog}>
        <DialogContent
          style={{
            background: `
      radial-gradient(circle at top left, #02958A33 10%, transparent 40%),
      radial-gradient(circle at top right, #023D5433 10%, transparent 40%),
      #FFFFFF
    `
          }}
          className="sm:max-w-md"
        >
          <DialogHeader>
            <DialogTitle className="mt-5 flex items-center justify-center gap-2 text-xl font-bold text-[#023D54] md:text-2xl">
              {/* <MapPin className="h-5 w-5 text-blue-600" /> */}
              {userType === 'seller' ? 'Find Local Opportunities' : 'Discover Local Talent'}
            </DialogTitle>
            <DialogDescription className="pt-1 text-center text-[#606A78]">
              {userType === 'seller'
                ? 'Enable location services to discover the best freelance opportunities near you'
                : 'Enable location services to find skilled professionals in your area'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="grid gap-3">
              {userType === 'seller' ? (
                <>
                  <div
                    className="flex items-center gap-3 rounded-lg border border-[rgba(150,221,165,0.5)] p-3"
                    style={{
                      background: 'linear-gradient(90deg, rgba(255, 255, 255, 0.60) 0%, rgba(184, 221, 179, 0.60) 100%)'
                    }}
                  >
                    <Briefcase className="h-5 w-5 text-[#02958A]" />
                    <div>
                      <p className="text-sm font-medium">Local Projects</p>
                      <p className="text-muted-foreground text-xs">Find clients in your area</p>
                    </div>
                  </div>

                  <div
                    className="flex items-center gap-3 rounded-lg border border-[rgba(150,221,165,0.5)] p-3"
                    style={{
                      background: 'linear-gradient(90deg, rgba(255, 255, 255, 0.60) 0%, rgba(184, 221, 179, 0.60) 100%)'
                    }}
                  >
                    <Users className="h-5 w-5 text-[#02958A]" />
                    <div>
                      <p className="text-sm font-medium">Networking Events</p>
                      <p className="text-muted-foreground text-xs">Connect with local professionals</p>
                    </div>
                  </div>

                  <div
                    className="flex items-center gap-3 rounded-lg border border-[rgba(150,221,165,0.5)] p-3"
                    style={{
                      background: 'linear-gradient(90deg, rgba(255, 255, 255, 0.60) 0%, rgba(184, 221, 179, 0.60) 100%)'
                    }}
                  >
                    <Icons.cash className="h-5 w-5 text-[#02958A]" />
                    <div>
                      <p className="text-sm font-medium">Higher Rates</p>
                      <p className="text-muted-foreground text-xs">Local projects often pay more</p>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div
                    className="flex items-center gap-3 rounded-lg border border-[rgba(150,221,165,0.5)] p-3"
                    style={{
                      background: 'linear-gradient(90deg, rgba(255, 255, 255, 0.60) 0%, rgba(184, 221, 179, 0.60) 100%)'
                    }}
                  >
                    <Users className="h-5 w-5 text-[#02958A]" />
                    <div>
                      <p className="text-sm font-medium">Local Talent</p>
                      <p className="text-muted-foreground text-xs">Find skilled freelancers nearby</p>
                    </div>
                  </div>

                  <div
                    className="flex items-center gap-3 rounded-lg border border-[rgba(150,221,165,0.5)] p-3"
                    style={{
                      background: 'linear-gradient(90deg, rgba(255, 255, 255, 0.60) 0%, rgba(184, 221, 179, 0.60) 100%)'
                    }}
                  >
                    <MapPin className="h-5 w-5 text-[#02958A]" />
                    <div>
                      <p className="text-sm font-medium">Meet in Person</p>
                      <p className="text-muted-foreground text-xs">Option for face-to-face collaboration</p>
                    </div>
                  </div>

                  <div
                    className="flex items-center gap-3 rounded-lg border border-[rgba(150,221,165,0.5)] p-3"
                    style={{
                      background: 'linear-gradient(90deg, rgba(255, 255, 255, 0.60) 0%, rgba(184, 221, 179, 0.60) 100%)'
                    }}
                  >
                    <Icons.cash className="h-5 w-5 text-[#02958A]" />
                    <div>
                      <p className="text-sm font-medium">Support Local</p>
                      <p className="text-muted-foreground text-xs">Help your local economy grow</p>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>

          <DialogFooter>
            <div className="w-full space-y-2">
              <Button onClick={handleAllowLocation} className="w-full" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Getting Location...
                  </>
                ) : (
                  <>
                    <MapPin className="mr-2 h-4 w-4" />
                    Enable Location Services
                  </>
                )}
              </Button>
              <p className="flex gap-1 pt-1 text-sm text-[#023D54]">
                <Info className="h-5 w-5 text-[#02958A]" />{' '}
                <span>We respect your privacy. Your location is only used to show relevant</span>{' '}
                {userType === 'seller' ? 'opportunities' : 'talent'}.
              </p>
              <div className="mt-3 flex w-full gap-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    // Track how many times "Not Now" is clicked
                    const count = Number(localStorage.getItem('locationDialogNotNowCount') || '0') + 1
                    if (count == 5) {
                      localStorage.setItem('locationDialogNotNowCount', '0')
                    } else {
                      localStorage.setItem('locationDialogNotNowCount', count.toString())
                    }
                    setShowBenefitsDialog(false)
                    // If user has clicked "Not Now" 5 times, set a flag to suppress the modal
                  }}
                  className="flex-1"
                >
                  Not Now
                </Button>
                <Button variant="ghost" onClick={handleDismissDialog} className="flex-1 border-2">
                  Don't Show Again
                </Button>
              </div>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Main Content */}
      <div className="grid gap-6"></div>
    </div>
  )
}
