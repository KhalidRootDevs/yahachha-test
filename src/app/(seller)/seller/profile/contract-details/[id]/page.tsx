import ContractDetailsHome from '../_components/ContractDetailsHome'

export default async function ContractDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return (
    <div className="px-2 py-4 lg:px-4 lg:py-8">
      <ContractDetailsHome id={id} />
    </div>
  )
}
