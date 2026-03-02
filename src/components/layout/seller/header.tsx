'use client'

import { sellerNavLinks } from '@/routes'
import Header from '../header'

export default function SellerHeader() {
  return <Header links={sellerNavLinks} showSearch />
}
