// import SellerProfileHome from '@/app/(seller)/seller/profile/_components/SellerProfileHome'

import SellerProfileHome from '@/app/(seller)/seller/profile/_components/SellerProfileHome'

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  return (
    <div className="mx-auto min-h-screen max-w-7xl px-4">
      <SellerProfileHome id={id} />
    </div>
  )
}
