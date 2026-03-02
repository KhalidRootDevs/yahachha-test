import React from 'react'

export default function layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen bg-[url('/images/ellipse.svg')] bg-cover bg-top bg-no-repeat">
      <div className="absolute inset-0 z-20 h-full w-full bg-[url('/images/buyer-jobpost-homepage.webp')] bg-contain bg-top bg-no-repeat opacity-50"></div>
      <div className="relative z-30">{children}</div>
    </div>
  )
}
