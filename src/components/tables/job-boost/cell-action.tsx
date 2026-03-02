'use client'

import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { adminRoute } from '@/routes/routes'
import { Eye, MoreHorizontal } from 'lucide-react'
import { useRouter } from 'next/navigation'

interface CellActionProps {
  data: any
}

export default function CellAction({ data }: CellActionProps) {
  const router = useRouter()

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 w-8 p-0 hover:bg-gray-200">
            <span className="sr-only">Open menu</span>
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end" className="w-48">
          <DropdownMenuLabel className="text-muted-foreground text-center">Actions</DropdownMenuLabel>

          <div className="space-y-1.5 px-2 pb-2">
            {/* View */}
            <DropdownMenuItem
              onClick={() => router.push(adminRoute.allJobDetails(data?.project?.id))}
              className="bg-muted hover:bg-accent hover:text-primary cursor-pointer gap-2 rounded-md text-white transition-colors"
            >
              <Eye className="h-4 w-4 text-white" />
              View Details
            </DropdownMenuItem>
          </div>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  )
}
