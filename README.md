# YAHA CHHA - Nepal Freelancing Platform

![YAHA CHHA Logo](public/images/logo/logo.webp)

**YAHA CHHA** is Nepal's first comprehensive freelancing and online jobs marketplace, designed to connect Nepali clients with talented Nepali freelancers. Built with modern web technologies, it provides a secure, transparent platform for businesses, startups, and individuals to hire skilled professionals across various domains.

## 🌟 Key Features

### For Clients (Buyers)

- **Job Posting**: Create detailed project requirements with budget and timeline
- **Freelancer Discovery**: Browse verified professionals by category, location, and expertise
- **Secure Payments**: Protected payment system with milestone-based transactions
- **Direct Communication**: Built-in chat system with file sharing capabilities
- **Project Management**: Track project progress and manage contracts
- **KYC Verification**: All users go through identity verification for security

### For Freelancers (Sellers)

- **Profile Management**: Create comprehensive profiles with portfolios and certifications
- **Service Listings**: Showcase skills and services across multiple categories
- **Bidding System**: Submit proposals for relevant projects
- **Subscription Plans**: Premium features including profile boosting and analytics
- **Portfolio Projects**: Showcase completed work and client testimonials
- **Earning Analytics**: Track income and performance metrics

### Platform Features

- **Real-time Chat**: Instant messaging with file attachments
- **Payment Integration**: Support for multiple payment gateways (Khalti, Visa, Cash)
- **Mobile Responsive**: Optimized for all devices
- **SEO Optimized**: Built for search engine visibility
- **Admin Dashboard**: Comprehensive management system
- **Notification System**: Real-time updates and alerts

## 🛠️ Technology Stack

### Frontend

- **Framework**: Next.js 15.2.2 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS 4.0.13
- **UI Components**: Radix UI primitives with custom components
- **State Management**: Redux Toolkit with RTK Query
- **Animations**: Framer Motion
- **Forms**: React Hook Form with Zod validation
- **Real-time**: Socket.io client

### Key Dependencies

- **Authentication**: Firebase Auth, Google OAuth
- **File Handling**: React Dropzone, Image cropping
- **Charts**: Recharts for analytics
- **Rich Text**: Jodit React editor
- **Date Handling**: Date-fns, Moment.js
- **Maps**: Google Maps API
- **Notifications**: React Hot Toast

### Development Tools

- **Package Manager**: pnpm
- **Linting**: ESLint with Next.js config
- **Formatting**: Prettier
- **Type Checking**: TypeScript

## 📁 Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── (admin)/           # Admin dashboard routes
│   ├── (auth)/            # Authentication pages
│   ├── (buyer)/           # Buyer-specific pages
│   ├── (chat)/            # Chat and messaging
│   ├── (mobile)/          # Mobile-optimized pages
│   ├── (public)/          # Public pages (home, about, etc.)
│   ├── (seller)/          # Seller-specific pages
│   ├── api/               # API routes
│   ├── payment/           # Payment processing
│   └── subscription/      # Subscription management
├── components/            # Reusable UI components
│   ├── ui/               # Base UI components (shadcn/ui)
│   ├── forms/            # Form components
│   ├── layout/           # Layout components
│   ├── shared/           # Shared components
│   └── custom/           # Custom business components
├── hooks/                # Custom React hooks
├── lib/                  # Utility libraries
├── providers/            # Context providers
├── routes/               # Route definitions
├── schemas/              # Validation schemas
├── store/                # Redux store configuration
├── types/                # TypeScript type definitions
└── utils/                # Utility functions
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- pnpm (recommended) or npm
- Git

### Installation

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd yahachha-frontend
   ```

2. **Install dependencies**

   ```bash
   pnpm install
   # or
   npm install
   ```

3. **Environment Setup**
   Create a `.env.local` file in the root directory:

   ```env
   NEXT_PUBLIC_SERVER_URL=your_backend_api_url
   NEXT_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_firebase_auth_domain
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_firebase_project_id
   NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_google_maps_api_key
   NEXT_PUBLIC_GOOGLE_RECAPTCHA_SITE_KEY=your_recaptcha_site_key
   ```

4. **Run the development server**

   ```bash
   pnpm dev
   # or
   npm run dev
   ```

5. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 📱 Available Scripts

```bash
# Development
pnpm dev          # Start development server
pnpm build        # Build for production
pnpm start        # Start production server
pnpm lint         # Run ESLint
pnpm format       # Format code with Prettier
```

## 🔐 Authentication & Authorization

The platform supports multiple authentication methods:

- **Email/Password**: Traditional registration and login
- **Google OAuth**: Social authentication
- **Two-Factor Authentication**: OTP verification
- **Role-based Access**: Buyer, Seller, and Admin roles

### User Roles

- **Buyer**: Can post jobs, hire freelancers, manage projects
- **Seller**: Can create profiles, bid on projects, manage services
- **Admin**: Full platform management access

## 💳 Payment Integration

The platform integrates with multiple payment providers:

- **Khalti**: Local Nepali payment gateway
- **Visa/Mastercard**: International card payments
- **Cash Payment**: Offline payment options

Payment features include:

- Milestone-based payments
- Escrow system for security
- Commission management
- Payout system for freelancers

## 💬 Chat System

Real-time messaging features:

- **Instant Messaging**: Socket.io-powered chat
- **File Sharing**: Images, videos, and documents
- **Message Status**: Read receipts and delivery confirmation
- **Mobile Optimized**: Responsive chat interface

## 📊 Admin Dashboard

Comprehensive admin features:

- **User Management**: Manage buyers, sellers, and admins
- **Content Management**: Categories, banners, blogs, FAQs
- **Financial Management**: Payments, subscriptions, commissions
- **Analytics**: Platform usage and performance metrics
- **Support System**: Dispute resolution and customer support

## 🎨 UI/UX Features

- **Modern Design**: Clean, professional interface
- **Responsive Layout**: Mobile-first approach
- **Dark/Light Theme**: Theme switching capability
- **Accessibility**: WCAG compliant components
- **Animations**: Smooth transitions with Framer Motion
- **Loading States**: Skeleton loaders and progress indicators

## 🔍 SEO Optimization

- **Meta Tags**: Comprehensive meta tag implementation
- **Open Graph**: Social media sharing optimization
- **Sitemap**: Automatic sitemap generation
- **Robots.txt**: Search engine crawling directives
- **Structured Data**: Schema markup for better indexing

## 📈 Analytics & Monitoring

- **User Analytics**: Track user behavior and engagement
- **Performance Metrics**: Monitor platform performance
- **Revenue Tracking**: Financial analytics and reporting
- **Error Monitoring**: Comprehensive error tracking

## 🌐 Internationalization

- **Multi-language Support**: Ready for localization
- **Timezone Handling**: Global timezone support
- **Currency Support**: Multiple currency options

## 🔧 Development Guidelines

### Code Style

- Use TypeScript for type safety
- Follow ESLint and Prettier configurations
- Implement proper error handling
- Write reusable components

### Component Structure

- Use functional components with hooks
- Implement proper prop typing
- Follow naming conventions
- Use semantic HTML

### State Management

- Use Redux Toolkit for global state
- Implement RTK Query for API calls
- Use local state for component-specific data

## 📄 License

This project is proprietary software developed for YAHA CHHA platform.

## 🤝 Contributing

For development and contribution guidelines, please contact the development team.

## 📞 Support

- **Customer Support**: csd@yahachha.com, +977 23591379
- **Finance**: finance@yahachha.com, +977 23591378
- **Disputes**: dispute@yahachha.com
- **KYC**: kyc@yahachha.com

## 🌍 About YAHA CHHA

**YAHA CHHA** is Nepal's first homegrown freelancing marketplace, founded in 2024. Our mission is to create local employment opportunities by building a trusted and transparent platform where businesses, startups, and individuals in Nepal can easily hire skilled professionals.

**Company Information:**

- **Founded**: 2024
- **Location**: Arjundhara 11, Mata Mandir Road No. 4, Jhapa, Nepal
- **Industry**: Freelancing Marketplace / Online Job Platform
- **Team Size**: 12-14 employees

---

_Built with ❤️ for Nepal's freelancing community_




