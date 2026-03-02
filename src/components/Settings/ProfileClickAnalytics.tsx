'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useGetProfileBoostAnalyticsQuery } from '@/store/features/seller/sellerApi'
import { format } from 'date-fns'
import { Activity, Calendar, Eye, MousePointer, TrendingDown, TrendingUp } from 'lucide-react'

interface ProfileClickAnalyticsProps {
  userId?: string
  className?: string
}

export default function ProfileClickAnalytics({ userId, className }: ProfileClickAnalyticsProps) {
  const { data: profileBoostData } = useGetProfileBoostAnalyticsQuery({
    date: format(new Date(), 'yyyy-MM-dd')
  })

  // Extract data
  const clickData = profileBoostData?.click
  const viewData = profileBoostData?.view

  // Helper function to render trend indicator
  const renderTrendIndicator = (percentChange: number) => {
    if (percentChange === 0) {
      return (
        <div className="text-muted-foreground flex items-center text-xs">
          <span className="text-lg font-bold text-yellow-500">—</span>
          <span className="ml-1">No change</span>
        </div>
      )
    }

    const isPositive = percentChange > 0
    return (
      <div className="flex items-center text-xs">
        {isPositive ? <TrendingUp className="mr-1 h-3 w-3 text-green-600" /> : <TrendingDown className="mr-1 h-3 w-3 text-red-600" />}
        <span className={isPositive ? 'text-green-600' : 'text-red-600'}>{Math.abs(percentChange).toFixed(1)}%</span>
        <span className="text-muted-foreground ml-1">vs yesterday</span>
      </div>
    )
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Profile Analytics</h2>
          <p className="text-muted-foreground">Track your profile performance over the last {clickData?.duration || 0} days</p>
        </div>
        <div className="text-muted-foreground flex items-center text-sm">
          <Calendar className="mr-2 h-4 w-4" />
          Updated {format(new Date(), 'MMM dd, yyyy')}
        </div>
      </div>

      {/* Main Analytics Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* Total Clicks */}
        <Card className="relative overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-muted-foreground text-sm font-medium">Total Clicks</CardTitle>
            <div className="rounded-full bg-blue-100 p-2">
              <MousePointer className="h-4 w-4 text-blue-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-gray-900">{clickData?.total || 0}</div>
            <div className="mt-2 space-y-1">
              <p className="text-muted-foreground text-xs">{clickData?.avgPerDay?.toFixed(1) || 0} average per day</p>
              {renderTrendIndicator(clickData?.percentChange || 0)}
            </div>
          </CardContent>
        </Card>

        {/* Total Views */}
        <Card className="relative overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-muted-foreground text-sm font-medium">Total Views</CardTitle>
            <div className="rounded-full bg-green-100 p-2">
              <Eye className="h-4 w-4 text-green-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-gray-900">{viewData?.total || 0}</div>
            <div className="mt-2 space-y-1">
              <p className="text-muted-foreground text-xs">{viewData?.avgPerDay?.toFixed(1) || 0} average per day</p>
              {renderTrendIndicator(viewData?.percentChange || 0)}
            </div>
          </CardContent>
        </Card>

        {/* Today's Activity */}
        {/* <Card className="relative overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-muted-foreground text-sm font-medium">Today's Activity</CardTitle>
            <div className="rounded-full bg-purple-100 p-2">
              <Activity className="h-4 w-4 text-purple-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="h-2 w-2 rounded-full bg-blue-500"></div>
                  <span className="text-muted-foreground text-sm">Clicks</span>
                </div>
                <span className="text-lg font-semibold">{clickData?.todayCount || 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="h-2 w-2 rounded-full bg-green-500"></div>
                  <span className="text-muted-foreground text-sm">Views</span>
                </div>
                <span className="text-lg font-semibold">{viewData?.todayCount || 0}</span>
              </div>
            </div>
          </CardContent>
        </Card> */}

        {/* Best Performance */}
        <Card className="relative overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-muted-foreground text-sm font-medium">Best Performance</CardTitle>
            <div className="rounded-full bg-orange-100 p-2">
              <TrendingUp className="h-4 w-4 text-orange-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div>
                <div className="text-lg font-semibold">{clickData?.bestDay?._count || 0} clicks</div>
                <p className="text-muted-foreground text-xs">
                  {clickData?.bestDay?.date ? format(new Date(clickData.bestDay.date), 'MMM dd, yyyy') : 'No data available'}
                </p>
              </div>
              {(clickData?.bestDay?._count || 0) > 0 && (
                <div className="rounded-md bg-orange-50 px-2 py-1">
                  <p className="text-xs text-orange-700">Your best day so far!</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Comparison */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold">Performance Comparison</CardTitle>
          <p className="text-muted-foreground text-sm">Compare today's performance with yesterday's results</p>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 md:grid-cols-2">
            {/* Clicks Comparison */}
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <MousePointer className="h-5 w-5 text-blue-600" />
                <h3 className="font-medium">Click Performance</h3>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-lg border p-3">
                  <div className="text-muted-foreground text-sm">Today</div>
                  <div className="text-2xl font-bold text-blue-600">{clickData?.todayCount || 0}</div>
                </div>
                <div className="rounded-lg border p-3">
                  <div className="text-muted-foreground text-sm">Yesterday</div>
                  <div className="text-2xl font-bold text-gray-600">{clickData?.yesterdayCount || 0}</div>
                </div>
              </div>
              <div className="rounded-md bg-blue-50 p-3">{renderTrendIndicator(clickData?.percentChange || 0)}</div>
            </div>

            {/* Views Comparison */}
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <Eye className="h-5 w-5 text-green-600" />
                <h3 className="font-medium">View Performance</h3>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-lg border p-3">
                  <div className="text-muted-foreground text-sm">Today</div>
                  <div className="text-2xl font-bold text-green-600">{viewData?.todayCount || 0}</div>
                </div>
                <div className="rounded-lg border p-3">
                  <div className="text-muted-foreground text-sm">Yesterday</div>
                  <div className="text-2xl font-bold text-gray-600">{viewData?.yesterdayCount || 0}</div>
                </div>
              </div>
              <div className="rounded-md bg-green-50 p-3">{renderTrendIndicator(viewData?.percentChange || 0)}</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
