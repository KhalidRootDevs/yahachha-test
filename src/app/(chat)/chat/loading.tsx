import LogoLoader from '@/components/custom/loader'

export default function Loading() {
  return (
    <div className="absolute top-0 left-0 flex h-screen w-full items-center justify-center">
      <LogoLoader />
    </div>
  )
}
