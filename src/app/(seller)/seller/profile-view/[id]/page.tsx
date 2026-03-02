import SellerProfileHome from '../../profile/_components/SellerProfileHome'

interface ProfilePageProps {
  params: { id: string }
}
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  return (
    <div className="mx-auto min-h-screen max-w-7xl px-4">
      <SellerProfileHome id={id} />
    </div>
  )
}
