import TalentHome from '@/app/(seller)/seller/talent/components/TalentHome'
import { getCookie } from '@/lib/seterAndGeterCookies'

export default async function page() {
  const userLatLong = await getCookie('userLocation')

  return (
    <div className="mx-auto mb-5 max-w-7xl">
      <TalentHome viewerRole="buyer" userLatLong={userLatLong} />
    </div>
  )
}
