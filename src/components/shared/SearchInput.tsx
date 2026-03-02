import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import { SearchIcon, XIcon } from 'lucide-react'
import { Button } from '../ui/button'

interface IProps {
  className?: string
  placeholder: string
  value: string
  setValue: React.Dispatch<React.SetStateAction<string>>
}

export default function SearchInput({ placeholder, className, value, setValue }: IProps) {
  return (
    <div className={cn('relative w-full', className)}>
      <SearchIcon className="text-muted-foreground absolute top-1/2 left-3 z-10 h-4 w-4 -translate-y-1/2" />
      <Input type="search" placeholder={placeholder} value={value} onChange={e => setValue(e.target.value)} className="bg-white pl-10" />
      {value && (
        <Button
          variant="ghost"
          size="sm"
          className="absolute top-1/2 right-1 z-10 h-7 w-7 -translate-y-1/2 p-0 transition-colors hover:bg-gray-100"
          onClick={() => setValue('')}
        >
          <XIcon className="h-3 w-3" />
        </Button>
      )}
    </div>
  )
}
