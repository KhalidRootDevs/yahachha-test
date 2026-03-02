'use client'

import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useAuth } from '@/hooks/use-auth'
import { cn } from '@/lib/utils'
import { Search as SearchIcon } from 'lucide-react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { KeyboardEvent, useCallback, useEffect, useState } from 'react'

const searchMapper = {
  seller: {
    job: {
      key: 'search',
      path: '/seller/find-work'
    },
    talent: {
      key: 'q',
      path: '/seller/talent'
    }
  },
  buyer: {
    job: {
      key: 'q',
      path: '/buyer/job-post'
    },
    talent: {
      key: 'q',
      path: '/buyer/talent'
    }
  }
}

export default function Search() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const pathname = usePathname()
  const { user } = useAuth()
  const role = (user?.user?.role?.name || 'buyer') as 'seller' | 'buyer'
  const [filter, setFilter] = useState<'job' | 'talent'>('job')

  // Sync filter with path
  useEffect(() => {
    if (pathname.includes('/talent')) {
      setFilter('talent')
    } else if (pathname.includes('/find-work') || pathname.includes('/job-post')) {
      setFilter('job')
    }
  }, [pathname])

  const spSearch = searchParams.get(searchMapper[role][filter].key) || ''
  const [searchQuery, setSearchQuery] = useState('')
  // const [searchQuery, setSearchQuery] = useState(spSearch)
  // Sync searchQuery with spSearch
  // useEffect(() => {
  //   setSearchQuery(spSearch)
  // }, [spSearch])

  const handleSearch = useCallback(() => {
    const trimmed = searchQuery.trim() || ''

    const next = new URLSearchParams(searchParams.toString())
    next.set(searchMapper[role][filter].key, trimmed)
    const url = `${searchMapper[role][filter].path}?${next.toString()}`
    router.push(url)
    setSearchQuery('')
  }, [searchQuery, filter, role, router])

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSearch()
    }
  }

  const showSearchIcon = searchQuery?.trim().length >= 3

  return (
    <div className="hidden w-77 items-center md:flex">
      <div className="relative z-10 flex w-full items-center">
        {/* Search Input */}
        <Input
          placeholder="Search"
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          className="max-w-52 rounded-l-lg rounded-r-none pr-20"
        />

        {/* Overlay area for select and icon */}
        <div className="absolute top-0 right-0 z-20 h-full w-25">
          {/* Search Button/Icon */}
          <button
            onClick={handleSearch}
            type="button"
            className={cn(
              'bg-muted absolute inset-0 z-5 flex items-center justify-center rounded-r-lg text-white transition-all duration-300 ease-in-out',
              showSearchIcon
                ? 'pointer-events-auto translate-y-0 scale-100 opacity-100'
                : 'pointer-events-none translate-y-1 scale-95 opacity-0'
            )}
            aria-label="Submit search"
          >
            <SearchIcon size={18} />
          </button>

          {/* Filter Dropdown */}
          <div className="absolute inset-0">
            <Select value={filter} onValueChange={value => setFilter(value as 'job' | 'talent')}>
              <SelectTrigger
                className={cn(
                  'bg-background h-full w-full rounded-l-none rounded-r-lg border border-l px-3 py-2 text-sm transition-all duration-300 ease-in-out focus:outline-none',
                  !showSearchIcon
                    ? 'pointer-events-auto translate-y-0 scale-100 opacity-100'
                    : 'pointer-events-none translate-y-1 scale-95 opacity-0'
                )}
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="job">Job</SelectItem>
                <SelectItem value="talent">Talent</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>
    </div>
  )
}
