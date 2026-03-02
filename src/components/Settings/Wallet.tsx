'use client'

import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useAuth } from '@/hooks/use-auth'
import { availableMonths, availableYears, currentMonth, currentYear } from '@/lib/utils'
import { useGetTransactionsQuery } from '@/store/features/transaction/transactionApi'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import CustomModal from '../custom/CustomModal'
import DataTable from '../tables/data-table'
import { Card, CardContent } from '../ui/card'
import WithdrawMoney from './WithdrawMoney'

export default function Wallet() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const spPage = Number(searchParams.get('page')) || 1
  const spPageSize = Number(searchParams.get('pageSize')) || 10
  const spMonth = searchParams.get('month') || currentMonth
  const spYear = Number(searchParams.get('year')) || currentYear
  const spTab = searchParams.get('selectedTab') || 'All'

  const [soon, setSoon] = useState(false)
  const [page, setPage] = useState(spPage)
  const [pageSize, setPageSize] = useState(spPageSize)
  const [month, setMonth] = useState(spMonth)
  const [year, setYear] = useState(spYear)
  const [selectedTab, setSelectedTab] = useState(spTab)

  const { user } = useAuth()
  const userRole = user?.user?.role?.name
  const availableBalance = userRole == 'buyer' ? user?.accountBalance : user?.availableAmount

  const {
    data: transaction,
    isLoading,
    isFetching,
    refetch
  } = useGetTransactionsQuery({
    month: `${year}-${month}`,
    type: selectedTab.toLowerCase(),
    page,
    limit: pageSize
  })

  // Automatically select the latest available month if the currently selected month is not present in the available months
  useEffect(() => {
    const months = availableMonths(Number(year))
    if (!months.some(m => m.value === String(month))) {
      setMonth(months[months.length - 1].value)
    }
  }, [year])

  useEffect(() => {
    // Write current local states to URL search params (without scrolling)
    const next = new URLSearchParams(searchParams.toString())
    next.set('active', 'transactions') // Maintains the correct tab state in URL for the parent Settings component
    next.set('page', String(page))
    next.set('pageSize', String(pageSize))
    next.set('month', String(month))
    next.set('year', String(year))
    next.set('selectedTab', String(selectedTab))

    if (next.toString() !== searchParams.toString()) {
      router.replace(`${pathname}?${next.toString()}`, { scroll: false })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, pageSize, month, year, selectedTab, searchParams])

  useEffect(() => {
    setPage(1)
  }, [selectedTab, month, year])

  return (
    <Card className="py-2 md:py-4 lg:py-6">
      <CardContent className="space-y-2 rounded-lg bg-white p-2 sm:p-5">
        <div className="max-w-container_reaper mx-auto p-1">
          <div className="flex flex-col justify-between px-4 sm:flex-row sm:items-center sm:px-0">
            <div>
              <p className="text-xs font-bold">Current balance</p>
              <h2 className="text-2xl font-bold">
                <span className="text-xs">NPR</span> {availableBalance || 0}
              </h2>
            </div>
          </div>

          <div className="my-3 flex items-center gap-4">
            <Select value={month} onValueChange={setMonth}>
              <SelectTrigger className="border-primary-150 max-w-[120px] border p-5">
                <SelectValue placeholder="January" />
              </SelectTrigger>
              <SelectContent className="bg-white">
                <SelectGroup>
                  <SelectLabel>Month</SelectLabel>
                  {availableMonths(Number(year))?.map(month => (
                    <SelectItem key={month.value} value={month.value}>
                      {month.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>

            <Select value={String(year)} onValueChange={value => setYear(Number(value))}>
              <SelectTrigger className="border-primary-150 max-w-[120px] border p-5">
                <SelectValue placeholder="2024" />
              </SelectTrigger>
              <SelectContent className="bg-white">
                <SelectGroup>
                  <SelectLabel>Year</SelectLabel>
                  {availableYears.map(year => (
                    <SelectItem key={year} value={String(year)}>
                      {year}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <Tabs value={selectedTab} className="mx-auto w-full max-w-7xl" onValueChange={setSelectedTab}>
            <TabsList className="mb-4 w-full justify-around bg-gray-300 sm:w-[538px]">
              <TabsTrigger className="w-full" value="All">
                All
              </TabsTrigger>
              <TabsTrigger className="w-full" value="Debit">
                Debit
              </TabsTrigger>
              <TabsTrigger className="w-full" value="Credit">
                Credit
              </TabsTrigger>
            </TabsList>

            {/* TAB CONTENT: Tab Content is same for all tabs */}
            <DataTable
              page={page}
              pageSize={pageSize}
              onPageChange={setPage}
              onPageSizeChange={setPageSize}
              data={transaction?.docs || []}
              columns={columns}
              isLoading={isFetching || isLoading}
              totalItems={transaction?.totalDocs || 0}
              totalPages={transaction?.totalPages || 1}
              refetch={refetch}
            />
          </Tabs>
          <CustomModal
            open={soon}
            title="Withdraw Money
"
            setOpen={setSoon}
          >
            <WithdrawMoney setOpenModal={setSoon} />
          </CustomModal>
        </div>
      </CardContent>
    </Card>
  )
}
// Table columns
const columns = [
  {
    accessorKey: 'createdAt',
    header: 'Date',
    cell: ({ row }: any) => <div className="capitalize">{formatDate(row.getValue('createdAt'))}</div>
  },
  {
    accessorKey: 'type',
    header: 'Status',
    cell: ({ row }: any) => <div className="capitalize">{row.getValue('type')}</div>
  },
  {
    accessorKey: 'amount',
    header: 'Amount',
    cell: ({ row }: any) => <div className="capitalize">{row.getValue('amount')}</div>
  }
]

// date formatting function
const formatDate = (dateString: string) => {
  const date = new Date(dateString)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0') // months are zero-indexed
  const day = String(date.getDate()).padStart(2, '0')

  const formattedDate = `${year}-${month}-${day}`
  return formattedDate
}
