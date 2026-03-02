import UnsubscribedPage from '@/app/(public)/unsubscribe/component/unsubscribed'
import React from 'react'
interface UnsubscribePageProps {
  searchParams: { token?: string }
}
export default async function Page(props: any) {
  const { token } = await props.searchParams
  return <UnsubscribedPage token={token} />
}
