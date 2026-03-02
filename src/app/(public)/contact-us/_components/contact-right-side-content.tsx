import Link from 'next/link'
import {
  CustomerIcon,
  DisputeIcon,
  FacebookIcon,
  IllustrationIcon,
  InstagramIcon,
  KycIcon,
  PhoneIcon,
  QueriesIcon,
  TikTokIcon,
  WhatsAppIcon
} from './icons'

const ContactRightSideContent = ({ facebookUrl, instagramUrl }: any) => {
  return (
    <div className="rounded-[10px] bg-white p-4 shadow-[0_0_8px_0_rgba(2,149,138,0.25)] md:p-6">
      {/* Email Contacts */}
      <div className="space-y-3">
        <h2 className="pt-2 text-lg font-semibold text-gray-900">Email Contacts</h2>
        <div className="flex items-center gap-2 text-sm text-[#373737] md:text-base">
          <QueriesIcon />
          <span>Finance Queries : finance@yahachha.com</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-700 md:text-base">
          <CustomerIcon />
          <span>Customer Support : csd@yahachha.com</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-700 md:text-base">
          <DisputeIcon />
          <span>Dispute Resolution : dispute@yahachha.com</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-700 md:text-base">
          <KycIcon />
          <span>KYC Verification : kyc@yahachha.com</span>
        </div>
      </div>

      <hr className="my-4" />

      {/* Phone & Messaging */}
      <div className="space-y-3">
        <h2 className="text-lg font-semibold text-gray-900">Phone & Messaging</h2>
        <div className="flex items-center gap-2 text-sm text-gray-700 md:pt-2 md:text-base">
          <PhoneIcon />

          <Link href="tel:+97723591379" className="hover:underline">
            Customer Support Phone : +977-23591379
          </Link>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-700 md:text-base">
          <WhatsAppIcon />
          <Link href="https://wa.me/9779852646696" target="_blank" rel="noopener noreferrer" className="hover:underline">
            Customer Support: +977-9852646696
          </Link>
        </div>
      </div>

      <hr className="my-4" />

      {/* Socials */}
      <div className="space-y-2">
        <h2 className="text-lg font-semibold text-gray-900">Follow us</h2>
        <div className="space-y-3 text-gray-700">
          <Link
            target="_blank"
            rel="noopener noreferrer"
            href={facebookUrl || 'https://www.facebook.com/yahachha0'}
            className="flex items-center gap-2 hover:text-blue-600"
          >
            <FacebookIcon /> Facebook
          </Link>
          <Link
            target="_blank"
            rel="noopener noreferrer"
            href={instagramUrl || 'https://www.instagram.com/yahachha0'}
            className="flex items-center gap-2 hover:text-blue-600"
          >
            <InstagramIcon /> Instagram
          </Link>

          <Link
            href={'https://www.tiktok.com/@yahachha'}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 hover:text-blue-600"
          >
            <TikTokIcon /> Tiktok
          </Link>
        </div>
      </div>

      {/* Illustration (replace with your image) */}
      <div className="mt-6 flex justify-end">
        <IllustrationIcon />
      </div>
    </div>
  )
}

export default ContactRightSideContent
