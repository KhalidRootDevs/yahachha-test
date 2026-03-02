import fetchData from '@/lib/fetch'
import BuyerDashboard from './component/BuyerDashboard'
import { cookies } from 'next/headers'
import { getCookie } from '@/lib/seterAndGeterCookies'

export default async function Page() {
  let bannerMe: any = null

  try {
    const cookieStore = await cookies()
    const getCookieFingerprint = await getCookie('fingerprint')

    const response: any = await fetchData(`/banner/me`, {
      exHeader: {
        cookie: cookieStore?.toString() ?? '',
        fingerprint: getCookieFingerprint
      }
    })

    // Ensure API returned properly
    if (response && response.data) {
      bannerMe = response.data
    } else {
      console.warn('Banner data is missing:', response)
    }
  } catch (error) {
    console.error('Failed to fetch banner:', error)
  }

  return (
    <div className="mx-auto max-w-7xl px-2 lg:px-0">
      <BuyerDashboard baner={bannerMe} />
    </div>
  )
}
