'use client'

import { Sheet, SheetClose, SheetContent, SheetFooter, SheetTrigger } from '@/components/ui/sheet'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { AnimatePresence, motion } from 'framer-motion'
import { Clock8, GalleryVerticalEnd, SlidersHorizontal, SwatchBook, X } from 'lucide-react'
import { useState } from 'react'
import SearchFilter from '../../components/search-filter'
import AllPost from './AllPost'
import BestMatches from './BestMatches'
import MostRecent from './MostRecent'

export default function Jobs({ currentQuery, categories, setCurrentQuery, userLatLong }: any) {
  const [activeTab, setActiveTab] = useState('all') // Simplified state
  const tabConfig = [
    {
      value: 'all',
      label: 'All',
      icon: GalleryVerticalEnd,
      gradient: 'from-[#023D54] to-[#02958A]'
    },
    {
      value: 'best-matches',
      label: 'Best Matches',
      icon: SwatchBook,
      gradient: 'from-[#02958A] to-[#96DDA5]'
    },
    {
      value: 'most-recent',
      label: 'Most Recent',
      icon: Clock8,
      gradient: 'from-[#96DDA5] to-[#023D54]'
    }
  ]

  const activeTabIndex = tabConfig.findIndex(tab => tab.value === activeTab)
  const activeTabConfig = tabConfig[activeTabIndex]

  return (
    <div className="my-4 min-h-screen">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <div className="mx-1 my-1 flex items-center gap-1">
          <div className="block lg:hidden">
            {/* mobile responsive filter sheet::start */}
            <Sheet>
              <SheetTrigger asChild>
                <div className="flex w-25 cursor-pointer items-center justify-center rounded-lg bg-[#DEE4E6]">
                  <h6 className="flex items-center gap-2 py-1 text-sm font-bold text-gray-600">
                    <SlidersHorizontal size={14} /> Filter
                  </h6>
                </div>
              </SheetTrigger>
              <SheetContent side={'left'} className="z-50 w-[80%] overflow-visible overflow-y-auto bg-white p-0 sm:h-screen">
                {/* <SideMenu className={`mb-0`} /> */}
                <div className="relative pt-4 pr-2">
                  <div className="absolute top-3 right-2 z-10 rounded-sm bg-gray-200 p-1">
                    <SheetClose asChild>
                      <X className="size-4 cursor-pointer" />
                    </SheetClose>
                  </div>
                  <SearchFilter categories={categories} onQueryChange={setCurrentQuery} className="mt-0" />
                </div>
                <SheetFooter>
                  <SheetClose asChild></SheetClose>
                </SheetFooter>
              </SheetContent>
            </Sheet>
            {/* mobile responsive filter sheet::end */}
          </div>
          <div className="flex justify-center">
            <p className={`w-30 rounded-md bg-[#DEE4E6] px-2 py-1 text-center text-sm font-bold text-gray-600 sm:hidden`}>
              {activeTab === 'all' ? 'All' : activeTab === 'best-matches' ? 'Best Matches' : 'Most Recent'}
            </p>
          </div>
        </div>

        <TabsList className="relative grid w-full grid-cols-3 content-center gap-2 rounded-2xl border border-gray-200/50 shadow-lg backdrop-blur-sm">
          <motion.div
            className={`absolute inset-y-1 rounded-xl bg-linear-to-r ${activeTabConfig.gradient} shadow-lg`}
            layoutId="activeTab"
            initial={false}
            animate={{
              x: `${activeTabIndex * 100}%`,
              width: `${100 / 3.05}%`
            }}
            transition={{
              type: 'spring',
              stiffness: 500,
              damping: 30
            }}
            style={{
              left: '0.125rem',
              right: '0.125rem',
              width: 'calc(33.333% - 0.25rem)'
            }}
          />

          {tabConfig.map((tab, index) => {
            const Icon = tab.icon
            const isActive = activeTab === tab.value

            return (
              <TabsTrigger
                key={index}
                value={tab.value}
                className="relative z-10 flex items-center justify-center gap-2 rounded-xl px-4 text-sm font-medium transition-all duration-300 data-[state=active]:bg-transparent data-[state=active]:text-white data-[state=active]:shadow-none"
              >
                <motion.div
                  className="flex items-center gap-2"
                  animate={{
                    scale: isActive ? 1.05 : 1
                  }}
                  transition={{
                    type: 'spring',
                    stiffness: 400,
                    damping: 25
                  }}
                >
                  <Icon className={`h-4 w-4 transition-colors duration-200 ${isActive ? 'text-white' : 'text-gray-500'}`} />
                  <span
                    className={`${isActive ? 'text-white' : 'text-gray-600'} hidden whitespace-nowrap transition-colors duration-200 sm:inline`}
                  >
                    {tab.label}
                  </span>
                </motion.div>
              </TabsTrigger>
            )
          })}
        </TabsList>

        <div className="mt-5 overflow-hidden px-2 sm:px-0">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{
                type: 'spring',
                stiffness: 400,
                damping: 25,
                duration: 0.3
              }}
            >
              {activeTab === 'all' && <AllPost currentQuery={currentQuery} activeTab={activeTab} userLatLong={userLatLong} />}
              {activeTab === 'best-matches' && <BestMatches currentQuery={currentQuery} activeTab={activeTab} userLatLong={userLatLong} />}
              {activeTab === 'most-recent' && <MostRecent currentQuery={currentQuery} activeTab={activeTab} userLatLong={userLatLong} />}
            </motion.div>
          </AnimatePresence>
        </div>
      </Tabs>
    </div>
  )
}
