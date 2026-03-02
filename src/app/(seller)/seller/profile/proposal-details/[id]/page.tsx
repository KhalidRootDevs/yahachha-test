import ProposalDetailsHome from '../_components/ProposalDetailsHome'

export default async function ContractDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return (
    <div className="">
      <ProposalDetailsHome id={id} />
    </div>
  )
}
