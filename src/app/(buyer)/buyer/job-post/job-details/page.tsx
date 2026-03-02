'use client'
import JobDetails from '../_components/JobDetails'

export default function page() {
  // const jobDetails = typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('jobDetails') || '{}') : {}
  return (
    <div className="mx-auto max-w-7xl">
      <JobDetails />
    </div>
  )
}
