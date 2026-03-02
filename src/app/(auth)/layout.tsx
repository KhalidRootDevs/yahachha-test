import BackButton from './_components/back-button'

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-screen items-center justify-center bg-[url('/images/loginbg.webp')] bg-cover bg-no-repeat">
      <BackButton />
      <div className="absolute inset-0 z-10 h-full w-full bg-black opacity-45"></div>
      <main className="relative z-50 container mx-auto px-4 py-8">{children}</main>
    </div>
  )
}
