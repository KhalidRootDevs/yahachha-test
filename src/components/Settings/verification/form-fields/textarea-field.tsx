import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import type React from 'react'
import { forwardRef } from 'react'

interface TextAreaFieldProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string
  error?: string
  icon?: React.ReactNode
}

export const TextAreaField = forwardRef<HTMLTextAreaElement, TextAreaFieldProps>(({ label, error, icon, className, ...props }, ref) => {
  return (
    <div className="space-y-2">
      <Label htmlFor={props.id || props.name} className="text-sm font-medium">
        {label}
        {props.required && <span className="ml-1 text-red-500">*</span>}
      </Label>
      <div className="relative pt-1">
        {icon && <div className="absolute top-3 left-3">{icon}</div>}
        <Textarea ref={ref} className={cn(icon && 'pl-10', error && 'border-red-500 focus-visible:ring-red-500', className)} {...props} />
      </div>
      {error && <p className="text-sm text-red-500">{error}</p>}
    </div>
  )
})

TextAreaField.displayName = 'TextAreaField'
