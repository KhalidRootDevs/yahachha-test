'use client'

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import CompleatJob from './workHistoryTab/CompleatJob'
import InprogressJob from './workHistoryTab/InprogressJob'
import Invitation from './workHistoryTab/Invitation'
import PendingJobs from './workHistoryTab/PendingJobs'
import Proposals from './workHistoryTab/Proposals'

export default function WorkHistory({ userId, sellerData, isEdit }: { userId?: string; sellerData?: any; isEdit: boolean }) {
  const [activeTab, setActiveTab] = useState<'completed' | 'inprogress' | 'proposals' | 'contracts' | 'invitation'>('completed')
  const {
    pendingContracts = 0,
    pendingProposals = 0,
    endedContracts = 0,
    activeContracts = 0,
    invitations = 0,
    acceptedContracts = 0,
    deadlineExceededContracts = 0
  } = sellerData || {}

  const searchParams = useSearchParams()
  const router = useRouter()
  const targetTab = searchParams.get('t')
  const subTab = searchParams.get('ac')

  // ============set selected tab function start================
  useEffect(() => {
    if (subTab) {
      setActiveTab(subTab as any)
    }
  }, [subTab])
  const updateActiveTab = (tabName: 'completed' | 'inprogress' | 'proposals' | 'contracts' | 'invitation') => {
    setActiveTab(tabName)
    router.push(`?t=${targetTab}&ac=${tabName}`, { scroll: false })
  }
  // =============set selected tab function end=================

  return (
    <div className="">
      <Tabs
        value={activeTab}
        onValueChange={(e: any) => {
          updateActiveTab(e)
          setActiveTab as any
        }}
        className="w-full"
      >
        <div className="bg-primary/10 overflow-x-auto rounded-md">
          <TabsList className="flex h-auto w-full items-center justify-between gap-4 bg-transparent p-0">
            {/* <TabsList className="grid h-auto w-full min-w-2xl grid-cols-2 gap-4 border-b border-gray-200 bg-transparent p-0 md:min-w-4xl md:grid-cols-4"> */}

            {isEdit && (
              <>
                <TabsTrigger
                  value="proposals"
                  className="rounded-none py-2 font-medium data-[state=active]:border-b data-[state=active]:border-gray-800 data-[state=active]:bg-transparent data-[state=active]:shadow-none"
                >
                  My Proposals ({pendingProposals || 0})
                </TabsTrigger>
                <TabsTrigger
                  value="invitation"
                  className="rounded-none py-2 font-medium text-gray-500 data-[state=active]:border-b data-[state=active]:border-gray-800 data-[state=active]:bg-transparent data-[state=active]:shadow-none"
                >
                  Invitations ({invitations || 0})
                </TabsTrigger>

                <TabsTrigger
                  value="contracts"
                  className="rounded-none py-2 font-medium text-gray-500 data-[state=active]:border-b data-[state=active]:border-gray-800 data-[state=active]:bg-transparent data-[state=active]:shadow-none"
                >
                  Contracts ({pendingContracts || 0})
                </TabsTrigger>

                <TabsTrigger
                  value="inprogress"
                  className="rounded-none py-2 font-medium text-gray-500 data-[state=active]:border-b data-[state=active]:border-gray-800 data-[state=active]:bg-transparent data-[state=active]:shadow-none"
                >
                  In Progress Jobs ({Number(activeContracts) + Number(acceptedContracts) + Number(deadlineExceededContracts) || 0})
                </TabsTrigger>
              </>
            )}
            <TabsTrigger
              value="completed"
              className="rounded-none py-2 font-medium data-[state=active]:border-b data-[state=active]:border-gray-800 data-[state=active]:bg-transparent data-[state=active]:shadow-none"
            >
              Completed Jobs ( <span> {endedContracts || 0}</span>)
            </TabsTrigger>
          </TabsList>
        </div>
        <div className="mt-2">
          <TabsContent value="proposals" className="mt-0 min-h-auto space-y-6 md:min-h-[500px]">
            {activeTab === 'proposals' ? <Proposals activeTab={activeTab} userId={userId || ''} /> : <></>}
          </TabsContent>

          <TabsContent value="contracts" className="mt-0 min-h-auto space-y-6 md:min-h-[500px]">
            {activeTab === 'contracts' ? <PendingJobs activeTab={activeTab} /> : <></>}
          </TabsContent>

          <TabsContent value="inprogress" className="mt-0 min-h-auto space-y-6 md:min-h-[500px]">
            {activeTab === 'inprogress' ? <InprogressJob activeTab={activeTab} /> : <></>}
          </TabsContent>

          <TabsContent value="completed" className="mt-0 min-h-auto space-y-6 md:min-h-[500px]">
            {activeTab === 'completed' ? <CompleatJob sellerId={userId} activeTab={activeTab} isEdit={isEdit} /> : <></>}
          </TabsContent>

          <TabsContent value="invitation" className="mt-0 min-h-auto space-y-6 md:min-h-[500px]">
            {activeTab === 'invitation' ? <Invitation activeTab={activeTab} /> : <></>}
          </TabsContent>
        </div>
      </Tabs>
    </div>
  )
}
