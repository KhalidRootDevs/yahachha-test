import Error from '@/components/error/Error'
import fetchData from '@/lib/fetch'
import { getCookie } from '@/lib/seterAndGeterCookies'
import { cookies } from 'next/headers'

export default async function PrivacyPolicyPage() {
  const cookieStore = await cookies()
  const getCookieFingerprint = await getCookie('fingerprint')

  try {
    const settingsData: any = await fetchData('/settings/public', {
      exHeader: {
        cookie: cookieStore.toString(),
        fingerprint: getCookieFingerprint
      }
    })

    if (settingsData?.data?.privacyPolicy) {
      return (
        <div className="container mx-auto max-w-7xl px-4 py-6 md:px-0">
          {settingsData.data?.privacyPolicy && (
            <div className="html-view" dangerouslySetInnerHTML={{ __html: settingsData.data?.privacyPolicy }} />
          )}
        </div>
      )
    } else {
      return <Error />
    }
  } catch (err) {
    console.error('Error', err)
  }
}
