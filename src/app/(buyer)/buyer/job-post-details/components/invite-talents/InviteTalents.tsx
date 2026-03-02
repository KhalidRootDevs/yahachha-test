'use client'

import { cn } from '@/lib/utils'
import { SlidersHorizontal } from 'lucide-react'
import { useState } from 'react'
// Import the responsive modal
// Import Badge component to avoid errors
import { useAddInvitationMutation } from '@/store/features/invitation/invitationApi'
import { Iconnection } from '@/types'
import { FilterSearchModal } from '../FilterSearchModal'
import InviteTalentSearchComponent from './InviteTalentSearchComponent'
import InviteTalentsComponent from './InviteTalentsComponent'

export default function InviteTalents({
  projectId,
  projectPrice,
  projectType,
  connections,
  projectStatus
}: {
  projectId: string
  projectType: 'hourly' | 'milestoneBased' | 'projectBased'
  projectPrice: string
  connections: Iconnection[]
  projectStatus?: string
}) {
  const [addInvitation] = useAddInvitationMutation()
  // Sample data for demonstration
  const [activeTab, setActiveTab] = useState<'Search Talent' | 'Invited Talents'>('Search Talent')
  const tabItem = ['Search Talent', 'Invited Talents']
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false)

  return (
    <div className="container mx-auto my-5 px-4 sm:px-6">
      <div className="my-5">
        <div className="my-6 flex flex-wrap gap-5 sm:my-10">
          {tabItem.map((tab: any) => (
            <div
              onClick={() => setActiveTab(tab)}
              key={tab}
              className={cn('cursor-pointer text-[#71717A] hover:text-black', {
                'border-b border-black text-black': activeTab === tab
              })}
            >
              <p>{tab}</p>
            </div>
          ))}
        </div>
        {activeTab === 'Search Talent' ? (
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex cursor-pointer items-center justify-center gap-2" onClick={() => setIsFilterModalOpen(true)}>
              <h2 className="text-xl font-bold">Filter search</h2>
              <SlidersHorizontal />
            </div>
          </div>
        ) : (
          <></>
        )}
      </div>

      {activeTab === 'Search Talent' ? (
        <InviteTalentSearchComponent
          projectStatus={projectStatus}
          projectPrice={projectPrice}
          projectType={projectType}
          projectId={projectId || ''}
        />
      ) : (
        <InviteTalentsComponent
          projectStatus={projectStatus}
          projectPrice={projectPrice}
          projectType={projectType}
          projectId={projectId || ''}
        />
      )}

      {/* Filter Search Modal */}
      <FilterSearchModal open={isFilterModalOpen} onOpenChange={setIsFilterModalOpen} />
      {/* hire modal start */}

      {/* hire modal end */}
    </div>
  )
}
