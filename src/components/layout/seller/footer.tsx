import { Icons } from '@/components/custom/icons'
import { SocialShareModal } from '@/components/shared/SocialShareModal'
import fetchData from '@/lib/fetch'
import { getCookie } from '@/lib/seterAndGeterCookies'
import { MessageCircle, Phone, Share } from 'lucide-react'
import { cookies } from 'next/headers'
import Link from 'next/link'
import AppLogo from '../app-logo'
import AppLinksCta from '../client/_component/image/app-links-cta'

export default async function SellerFooter() {
  const cookieStore = await cookies()
  const getCookieFingerprint = await getCookie('fingerprint')

  const settingsData: any = await fetchData('/settings/public', {
    exHeader: {
      cookie: cookieStore.toString(),
      fingerprint: getCookieFingerprint
    }
  })

  const { instagramUrl, facebookUrl, twitterUrl } = settingsData.data || {}

  return (
    <footer
      className="relative isolate w-full overflow-hidden pb-16 text-white lg:pb-0"
      style={{
        background: 'linear-gradient(90deg, var(--secondary) 0%, var(--primary) 100%)'
      }}
    >
      {/* Decorative Backgrounds */}
      <div
        className="absolute -top-[40%] left-[30%] z-[-1] h-[350px] w-[356px] rounded-full opacity-15"
        style={{ background: 'linear-gradient(90deg, var(--primary) 0%, var(--secondary) 100%)' }}
      />
      <div
        className="absolute -bottom-[80%] -left-[5%] z-[-1] h-[533px] w-[550px] rounded-full opacity-35"
        style={{ background: 'linear-gradient(90deg, var(--primary) 0%, var(--secondary) 100%)' }}
      />
      <div
        className="absolute -top-[40%] -right-[10%] z-[-1] h-[533px] w-[550px] rounded-full opacity-35"
        style={{ background: 'linear-gradient(90deg, var(--primary) 0%, var(--secondary) 100%)' }}
      />

      <div className="relative z-50 mx-auto max-w-(--breakpoint-xl) px-4 py-12 sm:px-6 lg:px-0">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-4">
          {/* Brand Section */}
          <div>
            <AppLogo white />
            <p className="mt-3 mb-6 max-w-xs text-sm text-teal-100">Yaha Chha – Connecting Clients & Freelancers Across Nepal</p>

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
            <ul className="space-y-3 text-teal-100">
              <li>
                <Link href="/seller/settings?active=notifications" className="transition-colors hover:text-white">
                  Notifications
                </Link>
              </li>
              <li>
                <Link href="/seller/settings?active=device-login" className="transition-colors hover:text-white">
                  Device Login
                </Link>
              </li>
              <li>
                <Link href="/seller/settings?active=subscriptions-plan" className="transition-colors hover:text-white">
                  Subscription Plan
                </Link>
              </li>
              <li>
                <Link href="/seller/settings?active=transactions" className="transition-colors hover:text-white">
                  Transactions
                </Link>
              </li>
            </ul>
          </div>

          {/* Services */}
          <div>
            <h3 className="mb-6 text-lg font-semibold">Company</h3>
            <ul className="space-y-3 text-teal-100">
              <li>
                <Link href="/about-us" className="transition-colors hover:text-white">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact-us" className="transition-colors hover:text-white">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="/contact-us" className="transition-colors hover:text-white">
                  Help & Support
                </Link>
              </li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h3 className="mb-6 text-lg font-semibold">Legal</h3>
            <ul className="space-y-3 text-teal-100">
              <li>
                <Link href="/terms-and-conditions" className="transition-colors hover:text-white">
                  Terms & Conditions
                </Link>
              </li>
              <li>
                <Link href="/privacy-policy" className="transition-colors hover:text-white">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/refund-policy" className="transition-colors hover:text-white">
                  Refund Policy
                </Link>
              </li>
            </ul>
            <div className="mt-3">
              <h3 className="mb-2 text-lg font-semibold">Payment Partner</h3>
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
        </div>

        {/* Bottom Section */}
        <div className="mt-12 border-t border-teal-500 pt-6">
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
