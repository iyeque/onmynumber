import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { RegisterSW } from '@/components/pwa/RegisterSW';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://onmynumber.com'),
  title: {
    default: 'OnMyNumber — Type the number on the building',
    template: '%s | OnMyNumber',
  },
  description: 'Find real available rentals in any UAE building. Type the building number, Makani, or phone number to see verified listings direct from property managers.',
  keywords: ['UAE rentals', 'building search', 'property finder', 'Abu Dhabi apartments', 'Dubai rentals', 'direct from owner'],
  authors: [{ name: 'OnMyNumber' }],
  creator: 'OnMyNumber',
  publisher: 'OnMyNumber',
  robots: 'index, follow',
  openGraph: {
    type: 'website',
    locale: 'en_AE',
    url: 'https://onmynumber.com',
    siteName: 'OnMyNumber',
    title: 'OnMyNumber — Type the number on the building',
    description: 'Find real available rentals in any UAE building. Direct from property managers.',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'OnMyNumber - Building-centric rental search',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'OnMyNumber — Type the number on the building',
    description: 'Find real available rentals in any UAE building.',
    images: ['/og-image.png'],
  },
  verification: {
    google: 'google-site-verification-code',
  },
};

export const viewport: Viewport = {
  themeColor: '#0A7A42',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} antialiased`}>
      <head>
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#0A7A42" />
        <link rel="apple-touch-icon" href="/icon-192.png" />
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" href="/icon-192.png" sizes="192x192" type="image/png" />
        <link rel="icon" href="/icon-512.png" sizes="512x512" type="image/png" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="OnMyNumber" />
      </head>
      <body className="min-h-screen bg-white text-gray-900 font-sans">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 z-50 px-4 py-2 bg-primary-800 text-white rounded-lg"
        >
          Skip to main content
        </a>
        <Header />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <Footer />
        <RegisterSW />
      </body>
    </html>
  );
}