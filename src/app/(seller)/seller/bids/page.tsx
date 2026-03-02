import type { Metadata } from 'next'
import BidPointsCards from './_components/BidPointsCards'

export const metadata: Metadata = {
  title: 'Purchase Bid Points',
  description: 'Purchase bid points to participate in auctions and place bids on items.'
}

export default function BidPointsPage() {
  return (
    <div className="mx-auto max-w-7xl py-3 pb-10">
      <BidPointsCards />
    </div>
  )
}
