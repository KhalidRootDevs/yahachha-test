import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'
import type React from 'react'
import { forwardRef } from 'react'

interface InputFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string
  error?: string
  icon?: React.ReactNode
}

export const InputField = forwardRef<HTMLInputElement, InputFieldProps>(({ label, error, icon, className, ...props }, ref) => {
  return (
    <div className="space-y-2">
      <Label htmlFor={props.id || props.name} className="text-sm font-medium">
        {label}
        {props.required && <span className="ml-1 text-red-500">*</span>}
      </Label>
      <div className="relative pt-1">
        {icon && <div className="absolute top-1/2 left-3 z-10 -translate-y-1/2 transform">{icon}</div>}
        <Input
          ref={ref}
          className={cn('placeholder:text-sm', icon && 'pl-10', error && 'border-red-500 focus:border-red-500', className)}
          {...props}
        />
      </div>
      {error && <p className="text-sm text-red-500">{error}</p>}
    </div>
  )
})

InputField.displayName = 'InputField'
