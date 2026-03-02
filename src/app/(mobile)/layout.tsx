import { ReactNode } from 'react'
import Head from 'next/head'

export default function MobileLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Head>
        <meta name="robots" content="noindex, nofollow" />
      </Head>
      <main>{children}</main>
    </>
  )
}
