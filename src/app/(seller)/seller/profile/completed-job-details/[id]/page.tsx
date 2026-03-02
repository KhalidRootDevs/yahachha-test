import CompleteJobDetails from '../_components/CompleteJobDetails'

export default async function page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <CompleteJobDetails id={id} />
}
