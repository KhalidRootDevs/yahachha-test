import { Icons } from '@/components/custom/icons'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { cn } from '@/lib/utils'
import { DndContext, DragEndEvent, closestCenter } from '@dnd-kit/core'
import { SortableContext, arrayMove, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { ColumnDef, Row, flexRender, getCoreRowModel, useReactTable } from '@tanstack/react-table'
import { SearchIcon, XIcon } from 'lucide-react'
import { createContext, memo, useMemo } from 'react'
import DragHandler from './drag-handler'

interface DataWithId {
  id?: string
}

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData>[]
  data: TData[]
  page: number // 1-based page number
  pageSize: number
  totalItems: number
  totalPages: number
  onPageChange: (page: number) => void
  onPageSizeChange: (pageSize: number) => void
  onSearchChange?: (value: string) => void
  searchValue?: string
  searchPlaceholder?: string
  isLoading?: boolean
  emptyMessage?: string
  showPagination?: boolean
  enableDrag?: boolean
  onDragEnd?: (newList: TData[]) => void
  refetch: () => void
}

const pageSizeOptions = process.env.NODE_ENV === 'development' ? [1, 2, 3, 10, 20, 50, 100, 200] : [10, 20, 50, 100, 200]

export const RefetchContext = createContext(() => {})

export default function DataTable<TData extends DataWithId, TValue>(props: DataTableProps<TData, TValue>) {
  const {
    columns,
    data = [],
    page, // 1-based
    pageSize,
    onPageChange,
    onPageSizeChange,
    onSearchChange,
    searchValue = '',
    searchPlaceholder = 'Search...',
    isLoading = false,
    emptyMessage = 'No results found.',
    onDragEnd,
    totalItems = 0,
    totalPages = 1,
    enableDrag = false,
    showPagination = true,
    refetch
  } = props

  const canPreviousPage = page > 1
  const canNextPage = page < totalPages

  const handleFirstPage = () => onPageChange(1)
  const handlePreviousPage = () => onPageChange(page - 1)
  const handleNextPage = () => onPageChange(page + 1)
  const handleLastPage = () => onPageChange(totalPages)

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event

    if (active.id !== over?.id) {
      const oldIndex = data.findIndex(item => item.id === active?.id)
      const newIndex = data.findIndex(item => item.id === over?.id)

      const updatedList = arrayMove(data, oldIndex, newIndex)
      onDragEnd?.(updatedList)
    }
  }

  const table = useReactTable({
    columns: enableDrag
      ? [
          ...columns,
          {
            id: 'drag',
            cell: ({ row }) => <DragHandler id={row.original.id as string} />
          }
        ]
      : columns,
    data,
    getCoreRowModel: getCoreRowModel()
  })

  // Memoized DraggableRow to prevent unnecessary re-renders
  const DraggableRow = memo(function DraggableRow({ row }: { row: Row<TData> }) {
    const { setNodeRef, transform, transition } = useSortable({ id: row.original.id as string })
    const style = { transform: CSS.Transform.toString(transform), transition }

    return (
      <TableRow ref={setNodeRef} style={style} className="hover:bg-gray-50">
        {row.getVisibleCells().map(cell => (
          <TableCell key={cell.id} className="whitespace-nowrap">
            {flexRender(cell.column.columnDef.cell, cell.getContext())}
          </TableCell>
        ))}
      </TableRow>
    )
  })

  // Memoize the list of draggable item IDs
  const draggableItemIds = useMemo(() => data.map(item => item.id as string), [data])

  return (
    <div className="space-y-4 rounded-lg border bg-white p-3 sm:p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex-1">
          {searchValue !== undefined && onSearchChange && (
            <div className={cn('relative w-full bg-white sm:max-w-md')}>
              <SearchIcon className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
              <Input
                type="search"
                placeholder={searchPlaceholder}
                value={searchValue}
                onChange={e => onSearchChange(e.target.value)}
                className="pl-10"
              />
              {searchValue && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="absolute top-1/2 right-1 h-7 w-7 -translate-y-1/2 p-0 transition-colors hover:bg-gray-100"
                  onClick={() => onSearchChange('')}
                >
                  <XIcon className="h-3 w-3" />
                </Button>
              )}
            </div>
          )}
        </div>
        <span className="text-muted-foreground rounded-lg border bg-white px-4 py-2 text-center text-sm sm:px-7 sm:py-1">
          Total: {totalItems}
        </span>
      </div>

      <RefetchContext.Provider value={refetch}>
        {isLoading ? (
          <Table className="overflow-x:auto data-table">
            <TableHeader className="">
              {table?.getHeaderGroups()?.map(headerGroup => (
                <TableRow className="bg-gray-50 hover:bg-gray-50" key={headerGroup.id}>
                  {headerGroup.headers.map(header => (
                    <TableHead key={header.id}>
                      {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>

            <TableBody className="**:data-[slot=table-cell]:first:w-8">
              {Array.from({ length: pageSize }).map((_, rowIndex) => (
                <TableRow key={`skeleton-row-${rowIndex}`} className="h-12 hover:bg-gray-50">
                  {table
                    .getAllColumns()
                    .filter(column => column.getIsVisible?.())
                    .map(col => (
                      <TableCell key={`skeleton-cell-${rowIndex}-${col.id}`}>
                        <Skeleton className="h-4 w-30" />
                      </TableCell>
                    ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={draggableItemIds} strategy={verticalListSortingStrategy}>
              <Table className="overflow-x:auto data-table">
                <TableHeader className="">
                  {table?.getHeaderGroups()?.map(headerGroup => (
                    <TableRow className="bg-gray-50 hover:bg-gray-50" key={headerGroup.id}>
                      {headerGroup.headers.map(header => {
                        return (
                          <TableHead key={header.id}>
                            {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                          </TableHead>
                        )
                      })}
                    </TableRow>
                  ))}
                </TableHeader>

                <TableBody className="**:data-[slot=table-cell]:first:w-8">
                  {table?.getRowModel()?.rows?.length ? (
                    table.getRowModel().rows.map(row => <DraggableRow key={row.id} row={row} />)
                  ) : (
                    <TableRow className="hover:bg-transparent">
                      <TableCell colSpan={columns.length} className="text-muted-foreground h-40 text-center">
                        {emptyMessage}
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </SortableContext>
          </DndContext>
        )}
      </RefetchContext.Provider>

      {showPagination && (
        <div className="flex flex-col gap-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center justify-center space-x-2 sm:justify-start">
            <p className="text-sm font-medium whitespace-nowrap">Rows per page</p>
            <select
              value={`${pageSize}`}
              onChange={e => {
                onPageSizeChange(Number(e.target.value))
                onPageChange(1) // Reset to first page when changing page size
              }}
              className="h-8 w-17.5 rounded-md border bg-transparent px-2 py-1"
            >
              {pageSizeOptions.map(pageSize => (
                <option key={pageSize} value={pageSize}>
                  {pageSize}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col items-center gap-2 sm:flex-row">
            <div className="text-sm font-medium whitespace-nowrap">
              Page {page} of {totalPages}
            </div>
            <div className="flex items-center space-x-2">
              <Button variant="outline" className="hidden h-8 w-8 p-0 sm:flex" onClick={handleFirstPage} disabled={!canPreviousPage}>
                <Icons.chevronsLeft className="h-4 w-4" aria-hidden="true" />
              </Button>

              <Button variant="outline" className="h-8 w-8 p-0" onClick={handlePreviousPage} disabled={!canPreviousPage}>
                <Icons.chevronLeft className="h-4 w-4" aria-hidden="true" />
              </Button>

              <Button variant="outline" className="h-8 w-8 p-0" onClick={handleNextPage} disabled={!canNextPage}>
                <Icons.chevronRight className="h-4 w-4" aria-hidden="true" />
              </Button>

              <Button
                aria-label="Go to last page"
                variant="outline"
                className="hidden h-8 w-8 p-0 sm:flex"
                onClick={handleLastPage}
                disabled={!canNextPage}
              >
                <Icons.chevronsRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
