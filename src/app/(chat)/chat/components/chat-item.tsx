'use client'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'
import type { IChat } from '@/types'
import { buildImagePath } from '@/utils/buildImagePath'
import { formatDistanceToNow } from 'date-fns'
import { BriefcaseIcon, Paperclip } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useSelector } from 'react-redux'

interface ChatItemProps {
  chat: IChat
  isSelected: boolean
  onClick: () => void
}

export default function ChatItem({ chat, isSelected, onClick }: ChatItemProps) {
  const title = chat?.connection?.project?.title || 'Unknown Chat'
  const currentUser = useSelector((state: any) => state.auth.user)
  // Normalize other members as an array
  const otherMembers = Array.isArray(chat.members)
    ? chat.members.filter((member: any) => member.id !== currentUser?.userId)
    : chat.creator
      ? [chat.creator]
      : []

  const isUnseen =
    chat.lastMessage &&
    !isSelected &&
    !chat.seens?.some((user: any) => user.id === currentUser?.userId) &&
    chat.lastMessage?.authorId !== currentUser?.userId

  const timestamp = chat.lastMessage?.createdAt ? formatDistanceToNow(new Date(chat.lastMessage.createdAt), { addSuffix: true }) : ''

  const [isTruncated, setIsTruncated] = useState(false)
  const titleRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const checkTruncation = () => {
      if (titleRef.current) {
        setIsTruncated(titleRef.current.scrollWidth > titleRef.current.clientWidth)
      }
    }

    checkTruncation()
    window.addEventListener('resize', checkTruncation)

    return () => {
      window.removeEventListener('resize', checkTruncation)
    }
  }, [title])

  const renderAvatars = () => {
    if (otherMembers.length === 1) {
      const user = otherMembers[0]

      return (
        <Avatar className="h-10 w-10">
          <AvatarImage src={user?.avatar ? buildImagePath(user.avatar) : '/images/avatar.png'} alt={user?.name || 'User'} />
          <AvatarFallback>{user?.name?.charAt(0).toUpperCase() || 'U'}</AvatarFallback>
        </Avatar>
      )
    } else if (otherMembers.length > 1) {
      return (
        <div className="relative h-10 w-10">
          {otherMembers.slice(0, 2).map((user, index) => (
            <Avatar
              key={user.id}
              className={`border-background absolute h-5 w-5 border-2 object-cover ${
                index === 0 ? 'top-0 left-0 z-10' : 'right-0 bottom-0 z-20'
              }`}
            >
              <AvatarImage src={buildImagePath(user?.avatar || '') || '/images/avatar.png'} alt={user?.name || 'User'} />
              <AvatarFallback>{user?.name?.charAt(0).toUpperCase() || 'U'}</AvatarFallback>
            </Avatar>
          ))}
        </div>
      )
    }
    return null
  }

  const displayName =
    otherMembers.length === 1 ? otherMembers[0]?.name || 'Unknown User' : otherMembers.map((u: any) => u.name).join(', ') || 'Group Chat'
  return (
    <div
      className={`flex cursor-pointer items-center gap-3 rounded-md p-3 transition-colors ${isSelected ? 'bg-primary/40' : 'hover:bg-primary/50'}`}
      onClick={onClick}
    >
      {renderAvatars()}
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between">
          <h3 className={`truncate font-medium ${isUnseen ? 'font-semibold' : ''}`} title={displayName}>
            {displayName}
          </h3>
          <span className="text-muted-foreground ml-2 text-xs whitespace-nowrap">{timestamp}</span>
        </div>
        {chat && (
          <p className={`truncate text-sm ${isUnseen ? 'text-foreground font-medium' : 'text-muted-foreground'}`}>
            {chat.lastMessage?.message?.trim() && !chat?.lastMessage?.attachments?.length ? (
              chat.lastMessage.message
            ) : chat?.lastMessage?.attachments?.length ? (
              <span className="flex items-center gap-1">
                <Paperclip size={16} />
                Attachment
              </span>
            ) : (
              <></>
            )}
          </p>
        )}
        {chat?.connection?.project?.title && (
          <div className="mt-1">
            <TooltipProvider delayDuration={300}>
              <Tooltip open={isTruncated ? undefined : false}>
                <TooltipTrigger asChild>
                  <Badge
                    variant="outline"
                    className={cn(
                      'bg-primary/5 text-primary hover:bg-primary/10 inline-flex max-w-full cursor-pointer items-center gap-1 px-2 py-1 text-xs font-medium transition-colors',
                      isSelected && 'text-black'
                    )}
                    onClick={onClick}
                  >
                    <BriefcaseIcon className="h-3 w-3" />
                    <span ref={titleRef} className="truncate">
                      {title}
                    </span>
                  </Badge>
                </TooltipTrigger>
                <TooltipContent side="top" align="center">
                  {title}
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        )}
      </div>
      {isUnseen && <div className="bg-primary h-2.5 w-2.5 shrink-0 rounded-full"></div>}
    </div>
  )
}
