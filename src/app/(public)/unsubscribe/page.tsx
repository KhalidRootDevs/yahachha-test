import UnsubscribedPage from './component/unsubscribed'

interface UnsubscribePageProps {
  searchParams: { token?: string }
}

export default async function Page(props: any) {
  const { token } = await props.searchParams
  return <UnsubscribedPage token={token} />
}
