import { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'YAHA CHHA',
    short_name: 'YAHA CHHA',
    description: 'YAHA CHHA – Nepal Freelancing Platform for Online Jobs, Skills & Remote Work',
    start_url: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#02958a',
    orientation: 'portrait',
    icons: [
      {
        src: '/favicon.ico',
        sizes: '48x48 72x72 96x96 128x128 256x256',
        type: 'image/x-icon'
      }
    ]
  }
}
