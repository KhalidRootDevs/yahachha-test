'use client'

import Loading from '@/app/(admin)/admin/users/loading'
import { Input } from '@/components/ui/input'
import { useGetSingleProjectWithProposalQuery } from '@/store/features/project/projectApi'

import { useSocketNotificationAndSound } from '@/utils/socket-info/socket-notification-and-sound'
import debounce from 'lodash.debounce'
import { useCallback, useEffect, useState } from 'react'
import { TalentCard } from '../../job-post/_components/TalentCard'
import PaginationControl from '@/components/custom/Pagination'

interface Talent {
  id: string
  profileImage: string
  name: string
  country: string
  title: string
  isTopRated: boolean
  totalEarnings: string
  totalHours: number
  skills: { name: string; key: string }[]
  hourlyRate: string
  description: string
}

interface TalentListProps {
  talents: Talent[]
}

type JobPostDetailsHomeProps = {
  ProjectId: string
}

export default function ReviewProposals({ ProjectId }: JobPostDetailsHomeProps) {
  const [reviewProposal, setReviewProposal] = useState<'allProposal' | 'shortListed'>('allProposal')
  const [searchTerm, setSearchTerm] = useState('')
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('')
  const [currentPageAllProposals, setCurrentPageAllProposals] = useState(1)
  const [currentPageShortList, setCurrentPagShortList] = useState(1)

  // Debounce search term
  const debounceSearch = useCallback(
    debounce((term: string) => {
      setDebouncedSearchTerm(term)
    }, 500),
    []
  )

  useEffect(() => {
    debounceSearch(searchTerm)
    return () => debounceSearch.cancel()
  }, [searchTerm, debounceSearch])

  const {
    data: allProposal,
    isLoading: allProposalLoading,
    refetch: allProposalRefetch
  } = useGetSingleProjectWithProposalQuery(
    {
      projectId: ProjectId,
      page: currentPageAllProposals,
      limit: 10,
      shortlist: 'false',
      search: debouncedSearchTerm
    },
    { skip: !ProjectId }
  )
  // ==========notifimation get then refetch data=======
  useSocketNotificationAndSound(allProposalRefetch)
  // ==========notifimation get then refetch data=======

  const {
    data: shortlistedData,
    isLoading: shortlistedLoading,
    refetch: shortListRefetch
  } = useGetSingleProjectWithProposalQuery(
    {
      projectId: ProjectId,
      page: currentPageShortList,
      limit: 10,
      shortlist: 'true',
      search: debouncedSearchTerm
    },
    { skip: !ProjectId }
  )

  function dataRefetch() {
    allProposalRefetch()
    shortListRefetch()
  }

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value)
  }

  const handlePageChangeAllProposals = (page: number) => {
    setCurrentPageAllProposals(page)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handlePageChangeShortList = (page: number) => {
    setCurrentPagShortList(page)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  if (allProposalLoading || shortlistedLoading) {
    return <Loading />
  }
  return (
    <div className="my-10 rounded-lg bg-white p-4">
      <div className="my-5">
        <div className="my-5">
          <div className="flex space-x-8">
            <button
              onClick={() => setReviewProposal('allProposal')}
              className={`border-b pb-2 text-sm font-medium min-[350px]:text-base ${
                reviewProposal === 'allProposal' ? 'border-primary text-primary border-b-2' : 'border-gray-300 text-gray-400'
              }`}
            >
              All Proposals ({allProposal?.totalDocs ?? 0})
            </button>
            <button
              onClick={() => setReviewProposal('shortListed')}
              className={`border-b pb-2 text-sm font-medium min-[350px]:text-base ${
                reviewProposal === 'shortListed' ? 'border-primary text-primary border-b-2' : 'border-gray-300 text-gray-400'
              }`}
            >
              Short Listed ({shortlistedData?.totalDocs ?? 0})
            </button>
          </div>
        </div>
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="relative w-full sm:w-72">
            <Input
              value={searchTerm}
              onChange={handleSearchChange}
              placeholder="Search by name"
              className="focus:border-primary focus:ring-primary w-full rounded-lg border border-gray-300 bg-white py-3 pr-4 pl-10 text-sm transition focus:ring-1"
            />
            <svg
              className="pointer-events-none absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2 text-gray-400"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="8" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35" />
            </svg>
          </div>
        </div>
      </div>
      <div className="w-full">
        <div className="hidden w-full grid-cols-4 rounded-none lg:grid">
          <div></div>
          <div className="py-4 text-start">Stats</div>
          <div className="py-4 text-start">Qualifications</div>
          <div className="py-4 text-start">Details</div>
        </div>

        <div>
          {/* Render shortlisted data if there are shortlisted proposals */}
          {reviewProposal === 'shortListed' && (
            <div>
              {shortlistedData?.docs?.length > 0 ? (
                <>
                  {shortlistedData?.docs?.map((proposal: any, index: number) => (
                    <TalentCard key={index} isShortListed={true} proposal={proposal} />
                  ))}
                  {(shortlistedData.hasNextPage || shortlistedData.hasPrevPage) && (
                    <PaginationControl
                      currentPage={shortlistedData.page}
                      totalPages={shortlistedData.totalPages}
                      hasNextPage={shortlistedData.hasNextPage}
                      hasPrevPage={shortlistedData.hasPrevPage}
                      onPageChange={handlePageChangeShortList}
                    />
                  )}
                </>
              ) : (
                <div className="flex flex-col items-center justify-center rounded-md border p-4 py-4 text-center text-gray-500 shadow">
                  <img src="/images/hire-empty.png" alt="No shortlisted proposals" className="mb-4 h-auto w-auto object-contain" />
                  <p className="font-medium sm:text-lg">
                    {debouncedSearchTerm ? 'No matching shortlisted proposals found' : 'No shortlisted proposals yet'}
                  </p>
                  <p className="sm:text-sm">
                    {debouncedSearchTerm
                      ? 'Try a different search term'
                      : 'You can shortlist proposals to easily manage your top candidates.'}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Render all proposals */}
          {reviewProposal === 'allProposal' && (
            <>
              {allProposal?.totalDocs === 0 ? (
                <div className="flex h-68 flex-col items-center justify-center text-center">
                  <div className="flex flex-col items-center justify-center">
                    <img
                      src={'/images/proposal-not-found.png'}
                      alt="image"
                      className="my-2 hidden h-[200px] w-[300px] object-contain md:block"
                    />
                    <p className="text-xl font-medium text-[#3F3F46]">
                      {debouncedSearchTerm ? 'No matching proposals found' : 'No qualified proposal yet'}
                    </p>
                    <p className="text-sm font-normal text-[#3F3F46]">
                      {debouncedSearchTerm
                        ? 'Try a different search term'
                        : "Get more proposals faster by inviting top talent before they're booked."}
                    </p>
                  </div>
                </div>
              ) : (
                <>
                  {allProposal?.docs?.map((proposal: any, index: number) => (
                    <div key={index}>
                      <TalentCard proposal={proposal} />
                    </div>
                  ))}
                  {(allProposal.hasNextPage || allProposal.hasPrevPage) && (
                    <PaginationControl
                      currentPage={allProposal.page}
                      totalPages={allProposal.totalPages}
                      hasNextPage={allProposal.hasNextPage}
                      hasPrevPage={allProposal.hasPrevPage}
                      onPageChange={handlePageChangeAllProposals}
                    />
                  )}
                </>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
