import InProgressHome from '../_components/InProgressHome'

export default async function ContractDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return <InProgressHome id={id} />
}
