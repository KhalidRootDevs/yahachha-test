'use client'

import { Button } from '@/components/ui/button'
import { Sheet, SheetClose, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'

import getUserLocationInfo, { extractCity } from '@/lib/googleInformation'
import { IuserLocationTypeLocal } from '@/types'
import { ArrowLeft, SlidersHorizontal } from 'lucide-react'
import { useEffect, useState } from 'react'
import Sellers from './Sellers'
import { UserFilterCard } from './user-filter-card'

export default function TalentHome({ viewerRole, userLatLong }: { viewerRole: string; userLatLong: IuserLocationTypeLocal | null }) {
  const [currentQuery, setCurrentQuery] = useState<any>({})

  useEffect(() => {
    const cachedLocation = localStorage.getItem('userLocation')
    if (cachedLocation) {
      try {
        const location = JSON.parse(cachedLocation)
        getUserLocationInfo(Number(location.latitude), Number(location.longitude)).then(results => {
          if (results) {
            const locationName = extractCity(results)
            setCurrentQuery((prev: any) => ({
              ...prev,
              location: locationName
            }))
          } else {
            console.error('No location information found.')
          }
        })
      } catch (e) {
        console.error('Failed to parse cached location', e)
      }
    }
  }, [])

  return (
    <div className="w-full sm:mt-5">
      <div className="grid min-h-screen grid-cols-12 gap-4 sm:px-4 xl:px-0">
        {/* Desktop Sidebar */}
        <div className="col-span-12 hidden lg:col-span-4 lg:block xl:col-span-3">
          <div className="sticky top-20">
            <UserFilterCard onQueryChange={setCurrentQuery} className="px-3 pb-3" />
          </div>
        </div>

        {/* Main Content Area */}
        <div className="hide-scrollbar col-span-12 overflow-y-scroll lg:col-span-8 xl:col-span-9">
          {/* Mobile Filter Button */}
          <div className="sticky top-0 z-10 mt-4 mb-4 block bg-transparent py-2 backdrop-blur-sm lg:hidden">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" className="flex w-full items-center justify-between">
                  <span className="font-medium">Personalize Your Feed</span>
                  <SlidersHorizontal className="h-4 w-4" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="z-50 w-[85%] max-w-md overflow-y-auto p-0 sm:w-[350px]">
                <SheetHeader className="mb-4 px-5 py-4">
                  <SheetTitle className="flex items-center justify-between">
                    <span>Filters</span>
                    <SheetClose asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <ArrowLeft className="h-4 w-4" />
                        <span className="sr-only">Close</span>
                      </Button>
                    </SheetClose>
                  </SheetTitle>
                </SheetHeader>
                <div className="pb-safe">
                  <UserFilterCard onQueryChange={setCurrentQuery} className="px-3 pt-5" />
                </div>
              </SheetContent>
            </Sheet>
          </div>
          {/* Freelancer Cards Grid */}
          <Sellers viewerRole={viewerRole} userLatLong={userLatLong} />
        </div>
      </div>
    </div>
  )
}
