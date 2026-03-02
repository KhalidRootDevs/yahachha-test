'use client'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { useAddContactMutation } from '@/store/features/contact/contactApi'
import { useGetSettingsPublicQuery } from '@/store/features/settings/settingsApi'
import { zodResolver } from '@hookform/resolvers/zod'
import { Facebook, Instagram, Mail, Phone } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useForm } from 'react-hook-form'
import { toast } from 'react-hot-toast'
import * as z from 'zod'
import ContactRightSideContent from './contact-right-side-content'

const contactFormSchema = z.object({
  firstName: z
    .string()
    .min(2, { message: 'First Name must be at least 2 characters' })
    .max(50, { message: 'First Name  cannot exceed 50 characters' })
    .refine(val => /^[a-zA-Z\u0900-\u0965\u0970-\u097F\s]*$/.test(val), {
      message: 'First Name should only contain letters and single spaces'
    })
    .refine(val => !/\s{3,}/.test(val), {
      message: 'First Name should not contain multiple consecutive spaces'
    }),
  lastName: z
    .string()
    .min(2, { message: 'Last Name must be at least 2 characters' })
    .max(50, { message: 'Last Name cannot exceed 50 characters' })
    .refine(val => /^[a-zA-Z\u0900-\u0965\u0970-\u097F\s]*$/.test(val), {
      message: 'Last Name should only contain letters and single spaces'
    })
    .refine(val => !/\s{3,}/.test(val), {
      message: 'Last Name should not contain multiple consecutive spaces'
    }),
  email: z.string().email('Invalid email address'),
  message: z
    .string()
    .min(20, 'Message must be at least 20 characters')
    .refine(val => /^[a-zA-Z0-9\u0900-\u097F &@#\-_*:.\n\r]+$/.test(val), {
      message: 'Message should only contain letters, numbers, and certain special characters like & @ # - _ *'
    })
})

type ContactFormSchema = z.infer<typeof contactFormSchema>

export default function ContactForm() {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset
  } = useForm<ContactFormSchema>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      message: ''
    }
  })

  const [createContact, { isLoading }] = useAddContactMutation()
  const { data: settingData, isLoading: isSettingsLoading } = useGetSettingsPublicQuery({})
  const { instagramUrl, linkedinUrl, facebookUrl, twitterUrl, supportMail, telegramUrl } = settingData || {}

  const onSubmit = async (data: ContactFormSchema) => {
    try {
      await createContact(data).unwrap()
      toast.success("Message has been sent to our team. We'll review it and get back to you shortly.")
      reset()
    } catch (error) {
      console.error(error)
      toast.error('Message sending failed')
    }
  }

  return (
    <div className="mx-auto my-8 w-full max-w-7xl px-4 md:my-8 lg:my-10 2xl:my-16 2xl:px-0">
      <div className="grid grid-cols-1 gap-6 sm:gap-8 lg:grid-cols-2">
        {/* Left side - Contact Form */}
        <div className="h-fit rounded-xl border border-gray-100 bg-white p-4 shadow-sm sm:p-6 md:p-8">
          <h1 className="mb-3 text-2xl font-bold sm:mb-4 sm:text-3xl md:mb-6 md:text-4xl">Get in Touch</h1>
          <p className="mb-5 text-sm text-gray-600 sm:mb-6 sm:text-base md:mb-8">
            We'd love to hear from you! Whether you have questions, need support or want to learn more about our services our team is here
            to help you.
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 sm:space-y-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <label htmlFor="firstName" className="block text-sm font-medium text-gray-700">
                  First name
                </label>
                <Input id="firstName" placeholder="John" {...register('firstName')} className="bg-gray-50" />
                {errors.firstName && <p className="text-sm text-red-500">{errors.firstName.message}</p>}
              </div>

              <div className="space-y-2">
                <label htmlFor="lastName" className="block text-sm font-medium text-gray-700">
                  Last name
                </label>
                <Input id="lastName" placeholder="Doe" {...register('lastName')} className="bg-gray-50" />
                {errors.lastName && <p className="text-sm text-red-500">{errors.lastName.message}</p>}
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                Email address
              </label>
              <Input id="email" type="email" placeholder="john@example.com" {...register('email')} className="bg-gray-50" />
              {errors.email && <p className="text-sm text-red-500">{errors.email.message}</p>}
            </div>
            {/* <div className="space-y-2">
              <label htmlFor="problem" className="block text-sm font-medium text-gray-700">
                What kind of problem are you facing?
              </label>
              <Select onValueChange={handleSelectChange} value={formData.problem}>
                <SelectTrigger className="bg-gray-50">
                  <SelectValue placeholder="Select an option" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="technical">Technical Issue</SelectItem>
                  <SelectItem value="billing">Billing Question</SelectItem>
                  <SelectItem value="account">Account Support</SelectItem>
                  <SelectItem value="feature">Feature Request</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div> */}

            <div className="space-y-2">
              <label htmlFor="message" className="block text-sm font-medium text-gray-700">
                Message
              </label>
              <Textarea
                id="message"
                placeholder="Write here..."
                {...register('message')}
                className="max-h-[150px] min-h-[120px] resize-none bg-gray-50 sm:min-h-[150px]"
              />
              {errors.message && <p className="text-sm text-red-500">{errors.message.message}</p>}
            </div>

            <Button type="submit" className="w-full py-4 text-white sm:py-5" disabled={isLoading}>
              {isLoading ? 'Sending...' : 'Send message'}
            </Button>
          </form>
        </div>

        {/* Right side - Image and Contact Options */}
        <div className="hidden space-y-4 sm:space-y-6">
          <div className="relative h-[250px] overflow-hidden rounded-xl sm:h-[300px] md:h-[350px] lg:h-[400px] xl:h-[500px]">
            <div className="h-full">
              <Image
                src="/images/contactUs.webp"
                alt="Customer support representative"
                width={400}
                height={500}
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Chat with us */}
            <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm sm:p-6">
              <h3 className="mb-3 text-lg font-bold sm:mb-4 sm:text-xl"> Email Contacts</h3>
              <div className="space-y-3 sm:space-y-4">
                <Link
                  href={'mailto:finance@yahachha.com'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-sm sm:gap-3 sm:text-base"
                >
                  <Mail size={18} className="shrink-0 text-gray-700" />
                  <span>Finance Queries</span>
                </Link>
                <Link
                  href={'mailto:csd@yahachha.com'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-sm sm:gap-3 sm:text-base"
                >
                  <Mail size={18} className="shrink-0 text-gray-700" />
                  <span>Customer Support</span>
                </Link>

                <Link
                  href={'mailto:dispute@yahachha.com'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-sm sm:gap-3 sm:text-base"
                >
                  <Mail size={18} className="shrink-0 text-gray-700" />
                  <span>Dispute Resolution</span>
                </Link>
                <Link
                  href={'mailto:kyc@yahachha.com'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-sm sm:gap-3 sm:text-base"
                >
                  <Mail size={18} className="shrink-0 text-gray-700" />
                  <span>KYC Verification</span>
                </Link>
              </div>
            </div>

            {/* Phone and Messaging */}
            <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm sm:p-6">
              <h3 className="mb-3 text-lg font-bold sm:mb-4 sm:text-xl">Phone & Messaging</h3>
              <ul className="space-y-3 sm:space-y-4">
                <Link
                  href="tel:+97723591379"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-sm sm:gap-3 sm:text-base"
                >
                  <Phone size={18} className="shrink-0 text-gray-700" />
                  <span>Customer Support Phone</span>
                </Link>
                <Link
                  href="https://wa.me/9779852646696"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-sm sm:gap-3 sm:text-base"
                >
                  <Phone size={18} className="shrink-0 text-gray-700" />
                  <span>Chat on WhatsApp</span>
                </Link>
              </ul>
            </div>

            {/* Social Links */}
            <div className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm sm:p-6">
              <h3 className="mb-3 text-lg font-bold sm:mb-4 sm:text-xl">Social Media</h3>
              <ul className="space-y-3 sm:space-y-4">
                {facebookUrl && (
                  <Link
                    href={facebookUrl || 'https://www.facebook.com/yahachha0'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-sm sm:gap-3 sm:text-base"
                  >
                    <Facebook size={18} className="shrink-0 text-gray-700" />
                    <span>Facebook</span>
                  </Link>
                )}
                {instagramUrl && (
                  <Link
                    href={instagramUrl || 'https://www.instagram.com/yahachha0'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-sm sm:gap-3 sm:text-base"
                  >
                    <Instagram size={18} className="shrink-0 text-gray-700" />
                    <span>Instagram</span>
                  </Link>
                )}
                <Link
                  href={'https://www.tiktok.com/@yahachha'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-sm sm:gap-3 sm:text-base"
                >
                  <svg
                    className="size-4 shrink-0 text-gray-700"
                    xmlns="http://www.w3.org/2000/svg"
                    width="21"
                    height="20"
                    viewBox="0 0 21 20"
                    fill="none"
                  >
                    <path
                      d="M7.51409 20C5.88568 20 4.34989 19.5355 3.07276 18.6566C2.83341 18.4918 2.60563 18.314 2.39072 18.1242C0.899939 16.807 0.149741 15.0527 0.278633 13.1844C0.376067 11.7723 1.01223 10.4109 2.07089 9.35117C3.47298 7.94766 5.40593 7.17461 7.51453 7.17461C7.87674 7.17461 8.24244 7.19883 8.60247 7.24648L9.16173 7.3207V11.7578L8.30055 11.5035C8.05039 11.4294 7.78855 11.3917 7.52501 11.3918C6.85827 11.3918 6.2339 11.6254 5.76683 12.0492C5.30195 12.4711 5.05159 13.0289 5.0612 13.6207C5.07387 14.3836 5.52347 15.075 6.26362 15.4711C6.60442 15.6531 6.9924 15.7598 7.38651 15.7793C7.6976 15.7945 8.00476 15.7582 8.30012 15.6711C9.30985 15.373 9.98839 14.5355 9.98839 13.5875L9.99276 8.98594V0H14.736L14.7417 0.580469C14.7443 0.843359 14.7745 1.10625 14.8313 1.36094C15.0541 2.3625 15.6824 3.25508 16.6004 3.87383C17.4152 4.42344 18.3878 4.71367 19.412 4.71367C19.436 4.71367 19.436 4.71367 19.6549 4.72734L20.2644 4.76562V8.94531L20.0459 8.94492H19.3866C18.1235 8.94492 16.9399 8.72969 15.7667 8.28711C15.4172 8.15508 15.0768 8.0043 14.7482 7.83594L14.7631 13.6098C14.7552 15.3176 14.0002 16.9195 12.6375 18.1238C11.5316 19.1008 10.1361 19.725 8.6016 19.9281C8.24156 19.976 7.87808 20 7.51409 20ZM7.51409 8.34648C5.78431 8.34648 4.19828 8.98047 3.04829 10.1316C2.18493 10.9961 1.66587 12.1059 1.58635 13.2562C1.48148 14.7816 2.09405 16.2145 3.31176 17.2902C3.48784 17.4457 3.67615 17.593 3.87189 17.7277C4.91789 18.4477 6.17754 18.8281 7.51409 18.8281C7.81382 18.8281 8.11486 18.8082 8.40979 18.7691C9.66682 18.6027 10.8102 18.0914 11.7164 17.2906C12.8297 16.307 13.4462 14.9996 13.4528 13.609L13.4322 5.54688L14.4909 6.27695C15.0391 6.65465 15.6394 6.96764 16.277 7.2082C17.1496 7.5375 18.0291 7.72031 18.9532 7.76367V5.87109C17.8111 5.79453 16.7323 5.43164 15.8108 4.81016C14.6355 4.01797 13.8311 2.87422 13.5454 1.59023C13.5148 1.45234 13.4899 1.31289 13.4715 1.17227H11.3031V8.98633L11.2987 13.5879C11.2987 15.0422 10.2588 16.3266 8.71083 16.7836C8.25948 16.9168 7.78979 16.9723 7.31442 16.9492C6.70884 16.9195 6.11288 16.7559 5.59032 16.4766C4.45737 15.8707 3.76922 14.8094 3.74999 13.6379C3.73514 12.7301 4.11919 11.8738 4.83225 11.2266C5.5475 10.5773 6.50349 10.2199 7.52414 10.2199C7.63337 10.2199 7.74173 10.2242 7.85009 10.2324V8.35469C7.73823 8.34922 7.62594 8.34648 7.51409 8.34648Z"
                      fill="black"
                    />
                  </svg>
                  <span>Tiktok</span>
                </Link>
              </ul>
            </div>
          </div>
        </div>
        <ContactRightSideContent instagramUrl={instagramUrl} facebookUrl={facebookUrl} />
      </div>
    </div>
  )
}
