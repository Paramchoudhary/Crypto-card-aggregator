import type { Metadata, Viewport } from 'next';
import { GeistSans } from 'geist/font/sans';
import { GeistMono } from 'geist/font/mono';
import './globals.css';
import { Header } from '@/components/site/Header';
import { Footer } from '@/components/site/Footer';
import { Analytics } from '@/components/site/Analytics';
import { ConsentBanner } from '@/components/site/ConsentBanner';
import { JsonLd } from '@/components/site/JsonLd';
import { FlagEmojiPolyfill } from '@/components/site/FlagEmojiPolyfill';
import { CompareProvider } from '@/components/compare/CompareProvider';
import { CompareTray } from '@/components/compare/CompareTray';
import { cards } from '@/lib/data/cards';
import { absoluteUrl, site } from '@/lib/site';
import { RSS_ALTERNATE } from '@/lib/seo';

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: '%s | CryptoAgg' },
  description: site.description,
  applicationName: site.name,
  alternates: { types: RSS_ALTERNATE },
  authors: [{ name: 'CryptoAgg', url: site.url }],
  keywords: [
    'crypto card',
    'best crypto card',
    'crypto debit card',
    'crypto credit card',
    'crypto cashback card',
    'bitcoin card',
    'stablecoin card',
    'USDC card',
    'self-custody card',
    'no KYC crypto card',
    'crypto card comparison',
  ],
  openGraph: {
    type: 'website',
    siteName: site.name,
    url: site.url,
    title: site.title,
    description: site.description,
    locale: 'en_US',
  },
  twitter: { card: 'summary_large_image', title: site.title, description: site.description },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 },
  },
  category: 'finance',
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: '#060708',
  colorScheme: 'dark',
};

const organizationLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${site.url}/#organization`,
      name: site.name,
      url: site.url,
      logo: absoluteUrl('/brand/logo-512.png'),
      description: site.description,
    },
    {
      '@type': 'WebSite',
      '@id': `${site.url}/#website`,
      url: site.url,
      name: site.name,
      inLanguage: 'en',
      publisher: { '@id': `${site.url}/#organization` },
      potentialAction: {
        '@type': 'SearchAction',
        target: { '@type': 'EntryPoint', urlTemplate: `${site.url}/cards?q={search_term_string}` },
        'query-input': 'required name=search_term_string',
      },
    },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const compareCards = cards.map(({ id, name, logo }) => ({ id, name, logo }));
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body className="min-h-dvh overflow-x-clip font-sans">
        <link rel="alternate" type="application/rss+xml" title="CryptoAgg card updates" href="/updates/feed.xml" />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-accent focus:px-4 focus:py-2 focus:text-accent-ink"
        >
          Skip to content
        </a>
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
          <div className="absolute -top-[30rem] left-1/2 h-[48rem] w-[90rem] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(255,255,255,0.045),transparent)]" />
        </div>
        <CompareProvider cards={compareCards}>
          <Header />
          <main id="main">{children}</main>
          <Footer />
          <CompareTray />
        </CompareProvider>
        <ConsentBanner />
        <JsonLd data={organizationLd} />
        <Analytics />
        <FlagEmojiPolyfill />
      </body>
    </html>
  );
}
