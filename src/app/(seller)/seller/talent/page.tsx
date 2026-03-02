import { getCookie } from '@/lib/seterAndGeterCookies'
import TalentHome from './components/TalentHome'

export default async function page() {
  const userLatLong = await getCookie('userLocation')

  return (
    <div className="mb-20 px-2 lg:px-4">
      <TalentHome viewerRole="seller" userLatLong={userLatLong} />
    </div>
  )
}
