'use client'

import { Card } from '@/components/ui/card'

export default function SellerDashboard() {
  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold">Seller Dashboard</h1>

      <div className="grid gap-6 md:grid-cols-4">
        <Card className="p-6">
          <h3 className="mb-2 text-lg font-medium">Active Orders</h3>
          <p className="text-3xl font-bold">8</p>
        </Card>
        <Card className="p-6">
          <h3 className="mb-2 text-lg font-medium">Completed Orders</h3>
          <p className="text-3xl font-bold">124</p>
        </Card>
        <Card className="p-6">
          <h3 className="mb-2 text-lg font-medium">Total Earnings</h3>
          <p className="text-3xl font-bold">NPR 26,145</p>
        </Card>
        <Card className="p-6">
          <h3 className="mb-2 text-lg font-medium">Response Rate</h3>
          <p className="text-3xl font-bold">98%</p>
        </Card>
      </div>
    </div>
  )
}
