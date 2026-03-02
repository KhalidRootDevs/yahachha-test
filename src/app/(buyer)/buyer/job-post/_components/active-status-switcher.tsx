'use client'

import { Switch } from '@/components/ui/switch'
import { cn } from '@/lib/utils'
import { useUpdateProjectMutation } from '@/store/features/project/projectApi'
import { SunIcon } from 'lucide-react'
import { useState } from 'react'
import toast from 'react-hot-toast'

export default function ActiveStatusSwitcher({ id, status }: { id: string, status: 'pending_verification' | 'denied' | 'draft' | 'published' | 'ongoing' | 'completed' | 'active' | 'ended' | 'deleted' | 'unpublished' }) {
  const [active, setActive] = useState(status === 'published')
  const [updateProject] = useUpdateProjectMutation()

  const handleToggle = async (checked: boolean) => {
    // Optimistically update the UI
    setActive(checked)

    try {
      await updateProject({
        id,
        data: { status: checked ? 'published' : 'unpublished' }
      }).unwrap()
      
      toast.success(`Project ${checked ? 'activated' : 'deactivated'} successfully`)
    } catch (error) {
      // Revert on error
      setActive(!checked)
      toast.error('Failed to update project status')
      console.error('Failed to update project:', error)
    }
  }

  return (
    <label
      className={cn(
        'flex w-fit items-center justify-start text-sm text-gray-700 select-none md:justify-start md:text-base',
        active && 'text-[#193CB8]'
      )}
      onClick={e => e.stopPropagation()}
      htmlFor={`active-status-${id}`}
    >
      <SunIcon className="mr-2.5 h-5 w-5" />
      <span className="mr-4.5">Active</span>
      <Switch
        id={`active-status-${id}`}
        checked={active}
        onCheckedChange={handleToggle}
        className={cn(active && 'data-[state=checked]:bg-[#193CB8]')}
      />
    </label>
  )
}
