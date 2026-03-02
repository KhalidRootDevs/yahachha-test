import Error from '@/components/error/Error'
import BuyerJobPost from '@/components/forms/buyer-job-post-form'
import fetchData from '@/lib/fetch'
import { getCookie } from '@/lib/seterAndGeterCookies'
import { cookies } from 'next/headers'

export default async function page() {
  try {
    const cookieStore = await cookies()
    const getCookieFingerprint = await getCookie('fingerprint')

    const jsonResponse: any = await fetchData(`/category?{ where: JSON.stringify({ parentCategory: null }) }`, {
      exHeader: {
        cookie: cookieStore.toString(),
        fingerprint: getCookieFingerprint
      }
    })
    if (jsonResponse.status_code === 200) {
      return <BuyerJobPost category={jsonResponse.data || []} />
    } else {
      return <Error />
    }
  } catch (error) {
    console.error('Error fetching user data:', error)
    return <Error />
  }
}
