import { cookies } from 'next/headers'
import HirePostHome from './find-work/components/HirePostHome'
import fetchData from '@/lib/fetch'
import { getCookie } from '@/lib/seterAndGeterCookies'

export default async function page() {
  const cookieStore = await cookies()
  const getCookieFingerprint = await getCookie('fingerprint')

  const getCategoryData: any = await fetchData(`/category?pagenet=false}`, {
    exHeader: {
      cookie: cookieStore.toString(),
      fingerprint: getCookieFingerprint
    }
  })
  const userLatLong = await getCookie('userLocation')
  return <HirePostHome userLatLong={userLatLong} categories={getCategoryData.data} />
}
