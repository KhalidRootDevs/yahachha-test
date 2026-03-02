'use client'

import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Share2 } from 'lucide-react'
import { ReactNode, useState } from 'react'
import { ShareSocial } from 'react-share-social'

interface SocialShareModalProps {
  url?: string
  title?: string
  customTrigger?: ReactNode // Accept a custom button or element
}

export function SocialShareModal({
  url = typeof window !== 'undefined' ? window.location.href : '',
  title = '',
  customTrigger
}: SocialShareModalProps) {
  const [isOpen, setIsOpen] = useState(false)

  const defaultTrigger = (
    <Button
      onClick={() => setIsOpen(true)}
      size="lg"
      className="bg-primary hover:bg-primary/90 h-14 w-14 rounded-full shadow-lg transition-all duration-200 hover:scale-105 hover:shadow-xl"
      aria-label="Share content"
    >
      <Share2 className="h-6 w-6" />
    </Button>
  )

  return (
    <>
      {customTrigger ? (
        <div onClick={() => setIsOpen(true)} className="cursor-pointer">
          {customTrigger}
        </div>
      ) : (
        defaultTrigger
      )}

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="bg-card border-border animate-in slide-in-from-top-4 duration-300 sm:max-w-max">
          <DialogHeader>
            <DialogTitle className="text-card-foreground flex items-center gap-2 text-xl font-semibold">
              <Share2 className="text-primary h-5 w-5" />
              Share this content
            </DialogTitle>
          </DialogHeader>

          <ShareSocial
            url={url}
            title={title}
            socialTypes={[
              'facebook',
              'twitter',
              'linkedin',
              // 'reddit',
              'whatsapp',
              'telegram',
              'email'
            ]}
            style={style}
          />
        </DialogContent>
      </Dialog>
    </>
  )
}

const style = {
  root: {
    padding: '0px',
    paddingTop: '0px',
    paddingBottom: '0px',
    maxWidth: '500px',

    // Media query for screens <= 400px
    '@media (maxWidth: 400px)': {
      maxWidth: '320px'
    }
  },
  copyContainer: {
    display: 'none'
  }
}
