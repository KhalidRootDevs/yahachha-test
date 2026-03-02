'use client'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { useUpdatePortfolioMutation } from '@/store/features/portfolio/portfolioApi'
import { buildImagePath } from '@/utils/buildImagePath'
import { Edit, MoreHorizontal, ShieldBan, ShieldCheck, Trash2 } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import toast from 'react-hot-toast'

interface ProjectCardProps {
  item: {
    id: string
    title: string
    description?: string
    cover: string
    categories?: string[]
    visible: boolean
  }
  isEdit?: boolean
  handleOpen: (id: string) => void
  handleDelete: (id: string) => void
  isLoading?: boolean
  index: number
  projectCount: number
  subscriptionCheck?: any
}

export function PortfolioCard({
  item,
  isEdit = false,
  handleOpen,
  handleDelete,
  isLoading = false,
  subscriptionCheck,
  index,
  projectCount
}: ProjectCardProps) {
  const [updateProject] = useUpdatePortfolioMutation()
  const [isHovered, setIsHovered] = useState(false)
  const handleActive = async (id: string, status: boolean) => {
    if (status == true && Number(subscriptionCheck.usageLimits.portfolioProjects) <= projectCount) {
      toast.error('You have reached your project limit. Please upgrade your plan to add more projects.')
      return
    }
    if (id) {
      try {
        const res = await updateProject({ id, data: { visible: status } })

        if (res?.data) {
          toast.success('Project visibility updated successfully:')
        }
      } catch (error: any) {
        toast.error(error.data.massage || 'Failed to update project visibility:')
      }
    }
  }

  return (
    <div className="h-full">
      {item.visible === true ? (
        <Card
          className="flex h-full flex-col overflow-hidden transition-all duration-300 hover:shadow-lg"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          // onClick={() => handleOpen(item.id)}
        >
          <div className="relative aspect-video w-full shrink-0 overflow-hidden">
            <Image
              src={buildImagePath(item.cover) || '/placeholder.svg?height=300&width=500&query=project'}
              alt={item.title}
              fill
              className={`object-cover transition-all duration-500 ${isHovered ? 'scale-105 brightness-90' : 'brightness-100'}`}
            />

            {isHovered && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/30 transition-opacity duration-300">
                <Button
                  variant="secondary"
                  size="sm"
                  className="font-medium"
                  onClick={(e: any) => {
                    e.stopPropagation()
                    handleOpen(item.id)
                  }}
                >
                  View Project
                </Button>
              </div>
            )}

            {isEdit && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute top-2 right-2 h-8 w-8 rounded-full bg-white/80 text-gray-700 backdrop-blur-sm hover:bg-white"
                    onClick={(e: any) => e.stopPropagation()}
                  >
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-[160px]">
                  <DropdownMenuItem asChild>
                    <div onClick={() => handleActive(item.id, item.visible === true ? false : true)} className="flex items-center gap-2">
                      {!item.visible ? <ShieldCheck className="h-4 w-4" /> : <ShieldBan className="h-4 w-4" />}
                      <span>{item.visible ? 'Disable' : 'Active'}</span>
                    </div>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link
                      href={`/seller/profile/create-project?id=${item.id}`}
                      onClick={e => e.stopPropagation()}
                      className="flex items-center gap-2"
                    >
                      <Edit className="h-4 w-4" />
                      <span>Edit</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="flex items-center gap-2 text-red-600 focus:text-red-600"
                    disabled={isLoading}
                    onClick={e => {
                      e.stopPropagation()
                      handleDelete(item.id)
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                    <span>Delete</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>

          <CardContent className="flex flex-1 flex-col p-4 pt-0">
            <h3 className="mb-2 line-clamp-2 font-semibold tracking-tight">{item.title}</h3>
            {item?.description && <p className="text-muted-foreground mb-3 line-clamp-2 text-sm">{item.description}</p>}
            {item?.categories && item.categories.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {item?.categories?.map((cat: any) => (
                  <Badge key={cat?.name} variant="secondary" className="text-xs font-normal">
                    {cat?.name}
                  </Badge>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      ) : (
        <Card className="overflow-hidden opacity-50">
          <div className="relative aspect-video w-full shrink-0 overflow-hidden">
            <Image
              src={buildImagePath(item.cover) || '/placeholder.svg?height=300&width=500&query=project'}
              alt={item.title}
              fill
              className="object-cover"
            />

            {isEdit && (
              <div className="absolute top-2 right-2">
                <Button
                  variant="ghost"
                  size="icon"
                  className="pointer-events-none h-8 w-8 rounded-full bg-white/80 text-gray-700 backdrop-blur-sm"
                >
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </div>
            )}
            {isEdit && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute top-2 right-2 h-8 w-8 rounded-full bg-white/80 text-gray-700 backdrop-blur-sm hover:bg-white"
                    onClick={(e: any) => e.stopPropagation()}
                  >
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-[160px]">
                  <DropdownMenuItem asChild>
                    <div onClick={() => handleActive(item.id, item.visible === true ? false : true)} className="flex items-center gap-2">
                      {!item.visible ? <ShieldCheck className="h-4 w-4" /> : <ShieldBan className="h-4 w-4" />}
                      <span>{item.visible ? 'Disable' : 'Active'}</span>
                    </div>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link
                      href={`/seller/profile/create-project?id=${item.id}`}
                      onClick={e => e.stopPropagation()}
                      className="flex items-center gap-2"
                    >
                      <Edit className="h-4 w-4" />
                      <span>Edit</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="flex items-center gap-2 text-red-600 focus:text-red-600"
                    disabled={isLoading}
                    onClick={e => {
                      e.stopPropagation()
                      handleDelete(item.id)
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                    <span>Delete</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>

          <CardContent className="flex flex-1 flex-col p-4 pt-0">
            <h3 className="mb-2 line-clamp-2 font-semibold tracking-tight">{item.title}</h3>
            {item?.description && <p className="text-muted-foreground mb-3 line-clamp-2 text-sm">{item.description}</p>}
            {item?.categories && item.categories.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {item?.categories?.map((cat: any) => (
                  <Badge key={cat?.name} variant="secondary" className="text-xs font-normal">
                    {cat?.name}
                  </Badge>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
