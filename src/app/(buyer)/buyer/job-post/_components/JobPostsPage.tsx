'use client'

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useAppSelector } from '@/hooks/use-store'

import BannerSection from '@/components/shared/banner/BannerSection'
import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useMemo } from 'react'
import ClosedJobs from './allJob/ClosedJobs'
import Draft from './allJob/Draft'
import PublishedJob from './allJob/PublishedJob'
import UnpublishedJob from './allJob/UnpublishedJob'
import AllContractData from './contracts/AllContractData'

type PageTabs = 'all-job' | 'all-contract'
type JobView = 'publish' | 'draft' | 'closed' | 'unpublished'
type ContractView = 'pending' | 'active' | 'complete' | 'awaiting_payment'

// Default values for each tab
const DEFAULT_SUB_TABS = {
  'all-job': 'publish' as JobView,
  'all-contract': 'active' as ContractView
} as const

export default function JobPostsPage() {
  const { user } = useAppSelector(state => state.auth)
  const router = useRouter()
  const searchParams = useSearchParams()

  // URL is the single source of truth
  const urlTab = searchParams.get('t') as PageTabs
  const urlSubTab = searchParams.get('ac')

  // Derive current state from URL with fallbacks
  const currentTab: PageTabs = useMemo(() => {
    return ['all-job', 'all-contract'].includes(urlTab) ? urlTab : 'all-job'
  }, [urlTab])

  const currentSubTab = useMemo(() => {
    if (currentTab === 'all-job') {
      const validJobViews = ['publish', 'draft', 'closed', 'unpublished']
      return validJobViews.includes(urlSubTab || '') ? (urlSubTab as JobView) : DEFAULT_SUB_TABS['all-job']
    } else {
      const validContractViews = ['pending', 'active', 'complete', 'awaiting_payment']
      return validContractViews.includes(urlSubTab || '') ? (urlSubTab as ContractView) : DEFAULT_SUB_TABS['all-contract']
    }
  }, [currentTab, urlSubTab])

  // Initialize URL if not set correctly
  useEffect(() => {
    const needsInitialization = !urlTab || !urlSubTab || currentTab !== urlTab || currentSubTab !== urlSubTab

    if (needsInitialization) {
      const defaultSubTab = DEFAULT_SUB_TABS[currentTab]
      router.replace(`?t=${currentTab}&ac=${currentSubTab || defaultSubTab}`, { scroll: false })
    }
  }, [currentTab, currentSubTab, urlTab, urlSubTab, router])

  // Navigation handlers - always update URL immediately
  const handleTabChange = (newTab: PageTabs) => {
    const defaultSubTab = DEFAULT_SUB_TABS[newTab]
    router.push(`?t=${newTab}&ac=${defaultSubTab}`, { scroll: false })
  }

  const handleSubTabChange = (newSubTab: JobView | ContractView) => {
    router.push(`?t=${currentTab}&ac=${newSubTab}`, { scroll: false })
  }

  const tabButtonClass = (active: boolean) =>
    `border-b pb-2 font-medium transition-colors ${
      active ? 'border-primary text-primary border-b-2' : 'border-gray-300 text-gray-400 hover:text-gray-600'
    }`

  return (
    <div className="min-h-screen">
      <div className="mx-auto max-w-7xl py-6">
        <BannerSection userType="buyer" />
      </div>
      <div className="mx-auto max-w-7xl px-4 py-6 md:px-6">
        <Tabs value={currentTab} className="hide-scrollbar mb-6 overflow-x-auto">
          <TabsList className="h-auto gap-3 bg-transparent p-0">
            <TabsTrigger
              onClick={() => handleTabChange('all-job')}
              value="all-job"
              className="data-[state=active]:bg-primary rounded-sm px-4 py-1 transition-colors data-[state=active]:text-white data-[state=inactive]:bg-white data-[state=inactive]:text-gray-400"
            >
              All job posts
            </TabsTrigger>
            <TabsTrigger
              onClick={() => handleTabChange('all-contract')}
              value="all-contract"
              className="data-[state=active]:bg-primary rounded-sm px-4 py-1 transition-colors data-[state=active]:text-white data-[state=inactive]:bg-white data-[state=inactive]:text-gray-400"
            >
              All contracts
            </TabsTrigger>
          </TabsList>

          {/* JOB POSTS TAB */}
          <TabsContent value="all-job">
            <div className="mt-6 space-y-6">
              <h1 className="text-2xl font-semibold">All job posts</h1>
              <div className="flex space-x-8">
                <button onClick={() => handleSubTabChange('publish')} className={tabButtonClass(currentSubTab === 'publish')}>
                  Published Job
                </button>
                <button onClick={() => handleSubTabChange('draft')} className={tabButtonClass(currentSubTab === 'draft')}>
                  Draft
                </button>
                <button onClick={() => handleSubTabChange('closed')} className={tabButtonClass(currentSubTab === 'closed')}>
                  Closed Projects
                </button>
                <button onClick={() => handleSubTabChange('unpublished')} className={tabButtonClass(currentSubTab === 'unpublished')}>
                  Unpublished Job
                </button>
              </div>

              <div>
                {currentSubTab === 'publish' && <PublishedJob userId={user?.id || ''} />}
                {currentSubTab === 'draft' && <Draft userId={user?.id || ''} />}
                {currentSubTab === 'closed' && <ClosedJobs userId={user?.id || ''} />}
                {currentSubTab === 'unpublished' && <UnpublishedJob userId={user?.id || ''} />}
              </div>
            </div>
          </TabsContent>

          {/* CONTRACTS TAB */}
          <TabsContent value="all-contract">
            <div className="mt-6">
              <h1 className="text-2xl font-semibold">All Contracts</h1>
              <div className="mt-6 flex space-x-2 text-xs min-[350px]:space-x-4 min-[350px]:text-sm min-[400px]:text-base sm:space-x-8">
                <button onClick={() => handleSubTabChange('pending')} className={tabButtonClass(currentSubTab === 'pending')}>
                  Pending
                </button>
                <button
                  onClick={() => handleSubTabChange('awaiting_payment')}
                  className={tabButtonClass(currentSubTab === 'awaiting_payment')}
                >
                  Awaiting Payment
                </button>
                <button onClick={() => handleSubTabChange('active')} className={tabButtonClass(currentSubTab === 'active')}>
                  Active
                </button>
                <button onClick={() => handleSubTabChange('complete')} className={tabButtonClass(currentSubTab === 'complete')}>
                  Complete
                </button>
              </div>

              <div className="mt-4">
                {currentSubTab === 'pending' && <AllContractData status="pending" />}
                {currentSubTab === 'awaiting_payment' && <AllContractData status="accepted" />}
                {currentSubTab === 'active' && <AllContractData status="active" />}
                {currentSubTab === 'complete' && <AllContractData status="ended" />}
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
