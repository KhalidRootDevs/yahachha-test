import JobPostDetailsHome from '../components/JobPostDetailsHome'

export default async function page({ params }: { params: Promise<{ id: string }> }) {
  const id = (await params).id
  return <JobPostDetailsHome id={id} />
}
