import { Icons } from '@/components/custom/icons'
import { SocialShareModal } from '@/components/shared/SocialShareModal'
import fetchData from '@/lib/fetch'
import { getCookie } from '@/lib/seterAndGeterCookies'
import { IAllCategory } from '@/types'
import { MessageCircle, Phone, Share } from 'lucide-react'
import { cookies } from 'next/headers'
import Link from 'next/link'
import AppLogo from '../app-logo'
import AppLinksCta from './_component/image/app-links-cta'

export default async function ClientFooter() {
  // Settings
  const cookieStore = await cookies()
  const getCookieFingerprint = await getCookie('fingerprint')

  const settingsData: any = await fetchData('/settings/public', {
    exHeader: {
      cookie: cookieStore.toString(),
      fingerprint: getCookieFingerprint
    }
  })
  const { instagramUrl, facebookUrl, twitterUrl } = settingsData.data || {}

  // Services
  const { data } = await fetchData(`/category?where={"featured": "true"}`, {
    method: 'GET',
    tags: ['categories']
  })
  const categories = data as IAllCategory[]

  return (
    <footer
      className="relative isolate w-full overflow-hidden pb-16 text-white lg:pb-0"
      style={{
        background: 'linear-gradient(90deg, var(--secondary) 0%, var(--primary) 100%)'
      }}
    >
      {/* Decorative Backgrounds */}
      <div
        className="absolute -top-[40%] left-[30%] z-[-1] h-87.5 w-89 rounded-full opacity-15"
        style={{ background: 'linear-gradient(90deg, var(--primary) 0%, var(--secondary) 100%)' }}
      />
      <div
        className="absolute -bottom-[80%] -left-[5%] z-[-1] h-133.25 w-137.5 rounded-full opacity-35"
        style={{ background: 'linear-gradient(90deg, var(--primary) 0%, var(--secondary) 100%)' }}
      />
      <div
        className="absolute -top-[40%] -right-[10%] z-[-1] h-133.25 w-137.5 rounded-full opacity-35"
        style={{ background: 'linear-gradient(90deg, var(--primary) 0%, var(--secondary) 100%)' }}
      />

      <div className="relative z-10 mx-auto max-w-(--breakpoint-xl) px-4 py-12 2xl:px-0">
        <div className={`grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-${categories.length > 0 ? '5' : '4'}`}>
          {/* Brand Section */}
          <div>
            <AppLogo white />
            <p className="mt-3 mb-6 max-w-xs text-sm text-teal-100">Yaha Chha - Connecting Clients & Freelancers Across Nepal</p>

            {/* Customer Support */}
            <div className="mb-6">
              <h3 className="mb-3 text-lg font-semibold">Customer Support</h3>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link
                    href="tel:+97723591379"
                    aria-label="Call Customer Support"
                    className="flex items-center gap-2 text-teal-100 transition hover:text-white"
                  >
                    <Phone size={18} className="text-teal-300" />
                    <span>+977 23591379</span>
                  </Link>
                </li>
                <li>
                  <Link
                    href="https://wa.me/9779852646696"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Chat on WhatsApp"
                    className="flex items-center gap-2 text-teal-100 transition hover:text-white"
                  >
                    <MessageCircle size={18} className="text-teal-300" />
                    <span>WhatsApp Support</span>
                  </Link>
                </li>
              </ul>
            </div>

            {/* Social Links */}
            <div className="flex flex-wrap gap-3">
              <Link
                href={facebookUrl || '#'}
                aria-label="Facebook"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-primary/50 hover:bg-primary rounded-full p-2.5 transition"
              >
                <Icons.facebook className="h-5 w-5" />
              </Link>
              <Link
                href={instagramUrl || '#'}
                aria-label="Instagram"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-primary/50 hover:bg-primary rounded-full p-2.5 transition"
              >
                <Icons.instagram className="h-5 w-5" />
              </Link>
              <Link
                href={twitterUrl || '#'}
                aria-label="TicTok"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-primary/50 hover:bg-primary rounded-full p-2.5 transition"
              >
                <Icons.tiktok className="h-5 w-5" />
              </Link>
              <SocialShareModal
                customTrigger={
                  <button aria-label="Share Website" className="bg-primary/50 hover:bg-primary rounded-full p-2.5 transition">
                    <Share className="h-5 w-5" />
                  </button>
                }
              />
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="mb-6 text-lg font-semibold">Quick Links</h3>
            <ul className="space-y-3 text-sm text-teal-100">
              <li>
                <Link href="/services" className="hover:text-white">
                  Services
                </Link>
              </li>
              <li>
                <Link href="/about-us" className="hover:text-white">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact-us" className="hover:text-white">
                  Contact Us
                </Link>
              </li>
              <li className="flex gap-1">
                <Link href="/auth/register" className="hover:text-white">
                  Register
                </Link>
                <span>/</span>
                <Link href="/auth/login" className="hover:text-white">
                  Login
                </Link>
              </li>
            </ul>
          </div>

          {/* Services */}
          {categories.length > 0 && (
            <div>
              <h3 className="mb-6 text-lg font-semibold">Services</h3>
              <ul className="space-y-3 text-sm text-teal-100">
                {categories.slice(0, 6).map(category => (
                  <li key={category.id}>
                    <Link href={`/services#${category.id}`} className="hover:text-white">
                      {category.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Company */}
          <div>
            <h3 className="mb-6 text-lg font-semibold">Company</h3>
            <ul className="space-y-3 text-sm text-teal-100">
              <li>
                <Link href="/contact-us" className="hover:text-white">
                  Help & Support
                </Link>
              </li>
              <li>
                <Link href="/terms-and-conditions" className="hover:text-white">
                  Terms & Conditions
                </Link>
              </li>
              <li>
                <Link href="/privacy-policy" className="hover:text-white">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/refund-policy" className="hover:text-white">
                  Refund Policy
                </Link>
              </li>
            </ul>
          </div>

          {/* Payment Partner */}
          <div>
            <h3 className="mb-6 text-lg font-semibold">Payment Partner</h3>
            <div className="flex items-center gap-4">
              <Link href="https://khalti.com/" target="_blank" rel="noopener noreferrer">
                <img
                  src="/payment-image/khalti.png"
                  alt="Khalti Payment Partner"
                  loading="lazy"
                  className="h-10 rounded bg-white object-contain p-1"
                />
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="mt-12 border-t border-teal-500 pt-8">
          <div className="flex flex-col items-center justify-between gap-6 text-center text-sm text-teal-100 sm:flex-row sm:text-left">
            <p>&copy; {new Date().getFullYear()} YAHACHHA. All Rights Reserved.</p>
            <p>
              Powered by{' '}
              <Link href="#" className="font-medium text-teal-200 hover:text-white">
                Root Devs Software Development Pvt Ltd
              </Link>
            </p>
            <AppLinksCta buttonClassName="px-3 py-2 text-xs sm:px-4 sm:py-2.5 sm:text-sm" />
          </div>
        </div>
      </div>
    </footer>
  )
}
