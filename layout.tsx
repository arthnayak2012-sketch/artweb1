import React from 'react';
import type { Metadata, Viewport } from 'next';
import '../styles/index.css';
import ToastContainer from '@/components/ui/Toast';
import ServerSyncGuard from '@/components/ui/ServerSyncGuard';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#1a56db',
};

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  title: 'ARTH MEDICAL CENTRE - Home Lab Collection Services',
  description: 'Book home lab collection with ARTH MEDICAL CENTRE. Get accurate diagnostic tests done at home with fast reports. Trusted by thousands of patients.',
  alternates: {
    canonical: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
  },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
    title: 'ARTH MEDICAL CENTRE - Diagnostic Lab',
    description: 'Book home lab collection with ARTH MEDICAL CENTRE. Get accurate diagnostic tests done at home with fast reports. Trusted by thousands of patients.',
    images: [
      {
        url: '/assets/images/IMG-20260801-WA0008-1787064900158.jpg',
        width: 1200,
        height: 630,
        alt: 'ARTH Medical Centre automated laboratory in Karwar',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ARTH MEDICAL CENTRE - Diagnostic Lab',
    description: 'Book home lab collection with ARTH MEDICAL CENTRE. Get accurate diagnostic tests done at home with fast reports.',
    images: ['/assets/images/IMG-20260801-WA0008-1787064900158.jpg'],
  },
  icons: {
    icon: [
      { url: '/assets/images/dr.anvith_F-1791558957448.JPG', type: 'image/jpeg' },
      { url: '/favicon.ico', type: 'image/x-icon' },
    ],
    shortcut: '/assets/images/dr.anvith_F-1791558957448.JPG',
    apple: '/assets/images/dr.anvith_F-1791558957448.JPG',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const organizationSchema = {
    '@context': 'https://schema.org',
    '@type': 'MedicalBusiness',
    '@id': process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
    name: 'ARTH Medical Centre',
    description: 'Karwar\'s trusted diagnostic centre since 2012. State-of-the-art automated lab with home blood collection facility.',
    url: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
    telephone: '+917777873333',
    email: 'arthmedicalcentre@gmail.com',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Brahman Galli Road, Near Bus Stand, Brahmangalli',
      addressLocality: 'Karwar',
      addressRegion: 'Karnataka',
      postalCode: '581301',
      addressCountry: 'IN',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: '14.8281',
      longitude: '74.3060',
    },
    image: '/assets/images/IMG-20260801-WA0008-1787064900158.jpg',
    priceRange: '₹40 - ₹4990',
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: '4.4',
      ratingCount: '292',
      bestRating: '5',
      worstRating: '1',
    },
    foundingDate: '2012',
    areaServed: {
      '@type': 'City',
      name: 'Karwar',
    },
    medicalSpecialty: [
      'Pathology',
      'Diagnostic Laboratory',
      'Blood Testing',
    ],
  };

  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="preload"
          as="image"
          href="/_next/image?url=%2Fassets%2Fimages%2FIMG-20260801-WA0008-1787064900158.jpg&w=320&q=80"
          fetchPriority="high"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
</head>
      <body>
        {children}
        <ServerSyncGuard />
        <ToastContainer />
      </body>
    </html>
  );
}
