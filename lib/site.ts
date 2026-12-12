export const site = {
  name: 'CryptoAgg',
  url: 'https://www.cryptoagg.io',
  title: 'CryptoAgg: Compare the Best Crypto Cards of 2026',
  tagline: 'Find the crypto card that actually pays you the most.',
  description:
    'Compare every live crypto debit and credit card by real cashback after caps and fees, country availability, custody and KYC. Independent, verified monthly, with a calculator and shutdown alerts.',
  gaId: 'G-BKHTMWDGGF',
  locale: 'en',
  newsletterEndpoint: process.env.NEXT_PUBLIC_NEWSLETTER_ENDPOINT || '',
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL || '',
} as const;

export const absoluteUrl = (path = '/') => new URL(path, site.url).toString();

export const RISK_WARNING =
  'Crypto products are unregulated in many countries and can be highly risky. There may be no regulatory recourse for any loss from such transactions. Nothing on this site is financial advice.';
