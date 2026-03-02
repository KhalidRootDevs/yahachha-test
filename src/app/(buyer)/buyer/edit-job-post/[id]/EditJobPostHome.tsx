'use client'
import { useGetSingleProjectQuery } from '@/store/features/project/projectApi'
import JobDetails from '../../job-post/_components/JobDetails'

export default function EditJobPostHome({ id }: { id: string }) {
  const { data: projectData, isLoading } = useGetSingleProjectQuery(id, { skip: !id })

  return (
    <div>
      <JobDetails editData={projectData} />
    </div>
  )
}
