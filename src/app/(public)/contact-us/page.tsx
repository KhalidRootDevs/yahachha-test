import { Metadata } from 'next'
import ContactForm from './_components/ContactForm'

export const metadata: Metadata = {
  title: 'Contact Us | Yaha Chha - 24/7 Support in Nepal',
  description: 'Get in touch with Yaha Chha support team. We are here to help freelancers and clients across Nepal with any queries.',
  alternates: {
    canonical: 'https://www.yahachha.com/contact-us'
  }
}

export default function page() {
  return <ContactForm />
}
