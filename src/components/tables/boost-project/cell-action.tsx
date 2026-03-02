'use client'

import { checkAccess } from '@/app/(admin)/permission/permission'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { cn } from '@/lib/utils'
import { useSuspendBoostProjectMutation } from '@/store/features/boostProject/boostProjectApi'
import { useState } from 'react'
import toast from 'react-hot-toast'

export const BoostProjectCellAction = ({ id, status }: { id: string; status: string }) => {
  const [suspendBoostProject] = useSuspendBoostProjectMutation()
  const [isPopoverOpen, setPopoverOpen] = useState<boolean | any>(false)
  const [isSuspendJObLoading, setIsSuspendJobLoading] = useState<boolean>(false)

  const handleDelete = async () => {
    setIsSuspendJobLoading(true)
    try {
      suspendBoostProject(id).then(() => {
        toast.success('Job Suspend successfully')
        setIsSuspendJobLoading(false)
      })
    } catch (error) {
      toast.error('Something went wrong')
    }
    setPopoverOpen(false)
  }

  // ============permission===============
  const jobSuspendPermission = checkAccess('Boost Project', 'approve').status
  // ============permission===============

  return (
    <div className="flex items-center justify-end gap-3">
      {jobSuspendPermission &&
        (status === 'suspended' ? (
          <button className="cursor-not-allowed rounded bg-gray-400 px-4 py-2 font-semibold text-white" disabled>
            🛑 Boost Suspended
          </button>
        ) : (
          <Popover open={isPopoverOpen} onOpenChange={setPopoverOpen}>
            <PopoverTrigger asChild>
              <button
                className={cn(
                  'rounded bg-red-600 px-4 py-2 font-semibold text-white hover:bg-red-700',
                  status === 'completed' && 'cursor-not-allowed bg-gray-400 hover:bg-gray-400'
                )}
                disabled={status === 'completed'}
              >
                🛑 Boost Suspend
              </button>
            </PopoverTrigger>
            <PopoverContent className="w-72 bg-white" align="start" side="left">
              <>
                <p>Are you sure you want to Suspend?</p>

                <div className="my-3 flex justify-end gap-3">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setPopoverOpen(false)
                    }}
                  >
                    No
                  </Button>
                  {isSuspendJObLoading === false ? (
                    <Button size="sm" variant="destructive" onClick={handleDelete}>
                      Yes
                    </Button>
                  ) : (
                    <Button size="sm" variant="destructive" disabled>
                      Loading...
                    </Button>
                  )}
                </div>
              </>
            </PopoverContent>
          </Popover>
        ))}
    </div>
  )
}
