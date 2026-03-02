import SubmitProposalHome from '../../components/SubmitProposalHome'

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const id = (await params).id
  return <SubmitProposalHome id={id} />
}
