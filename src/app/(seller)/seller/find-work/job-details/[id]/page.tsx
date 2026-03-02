import JobDetailsHome from './JobDetailsHome'

export default async function page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  return (
    <div>
      <JobDetailsHome id={id} />
    </div>
  )
}
