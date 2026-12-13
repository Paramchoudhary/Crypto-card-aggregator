import type { Country, RegionCode } from '@/lib/types';

const EEA: [string, string, string][] = [
  ['AT', 'Austria', 'EUR'],
  ['BE', 'Belgium', 'EUR'],
  ['BG', 'Bulgaria', 'EUR'],
  ['HR', 'Croatia', 'EUR'],
  ['CY', 'Cyprus', 'EUR'],
  ['CZ', 'Czechia', 'CZK'],
  ['DK', 'Denmark', 'DKK'],
  ['EE', 'Estonia', 'EUR'],
  ['FI', 'Finland', 'EUR'],
  ['FR', 'France', 'EUR'],
  ['DE', 'Germany', 'EUR'],
  ['GR', 'Greece', 'EUR'],
  ['HU', 'Hungary', 'HUF'],
  ['IS', 'Iceland', 'ISK'],
  ['IE', 'Ireland', 'EUR'],
  ['IT', 'Italy', 'EUR'],
  ['LV', 'Latvia', 'EUR'],
  ['LI', 'Liechtenstein', 'CHF'],
  ['LT', 'Lithuania', 'EUR'],
  ['LU', 'Luxembourg', 'EUR'],
  ['MT', 'Malta', 'EUR'],
  ['NL', 'Netherlands', 'EUR'],
  ['NO', 'Norway', 'NOK'],
  ['PL', 'Poland', 'PLN'],
  ['PT', 'Portugal', 'EUR'],
  ['RO', 'Romania', 'RON'],
  ['SK', 'Slovakia', 'EUR'],
  ['SI', 'Slovenia', 'EUR'],
  ['ES', 'Spain', 'EUR'],
  ['SE', 'Sweden', 'SEK'],
];

const FEATURED = new Set([
  'IN', 'US', 'GB', 'CA', 'AU', 'NZ', 'DE', 'FR', 'ES', 'IT', 'NL', 'IE', 'PT', 'PL', 'CH',
  'AE', 'SA', 'TR', 'NG', 'ZA', 'KE', 'GH', 'EG', 'BR', 'MX', 'AR', 'CO', 'CL', 'PE',
  'PH', 'ID', 'VN', 'TH', 'MY', 'SG', 'JP', 'KR', 'HK', 'PK', 'BD',
]);

const slugify = (name: string) =>
  name
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

const make = (code: string, name: string, currency: string, regions: RegionCode[], slug?: string): Country => ({
  code,
  name,
  currency,
  regions,
  slug: slug ?? slugify(name),
  featured: FEATURED.has(code),
});

export const countries: Country[] = [
  make('IN', 'India', 'INR', ['APAC']),
  make('US', 'United States', 'USD', ['US'], 'usa'),
  make('GB', 'United Kingdom', 'GBP', ['UK'], 'uk'),
  make('CA', 'Canada', 'CAD', ['CA']),
  make('AU', 'Australia', 'AUD', ['OCEANIA']),
  make('NZ', 'New Zealand', 'NZD', ['OCEANIA']),
  make('CH', 'Switzerland', 'CHF', ['CH']),
  ...EEA.map(([code, name, currency]) => make(code, name, currency, ['EEA'])),
  make('UA', 'Ukraine', 'UAH', []),
  make('GE', 'Georgia', 'GEL', []),
  make('RS', 'Serbia', 'RSD', []),
  make('AE', 'United Arab Emirates', 'AED', ['MENA'], 'uae'),
  make('SA', 'Saudi Arabia', 'SAR', ['MENA']),
  make('QA', 'Qatar', 'QAR', ['MENA']),
  make('KW', 'Kuwait', 'KWD', ['MENA']),
  make('BH', 'Bahrain', 'BHD', ['MENA']),
  make('OM', 'Oman', 'OMR', ['MENA']),
  make('JO', 'Jordan', 'JOD', ['MENA']),
  make('IL', 'Israel', 'ILS', ['MENA']),
  make('TR', 'Turkey', 'TRY', ['MENA']),
  make('EG', 'Egypt', 'EGP', ['MENA', 'AFRICA']),
  make('MA', 'Morocco', 'MAD', ['MENA', 'AFRICA']),
  make('NG', 'Nigeria', 'NGN', ['AFRICA']),
  make('ZA', 'South Africa', 'ZAR', ['AFRICA']),
  make('KE', 'Kenya', 'KES', ['AFRICA']),
  make('GH', 'Ghana', 'GHS', ['AFRICA']),
  make('UG', 'Uganda', 'UGX', ['AFRICA']),
  make('TZ', 'Tanzania', 'TZS', ['AFRICA']),
  make('BR', 'Brazil', 'BRL', ['LATAM']),
  make('MX', 'Mexico', 'MXN', ['LATAM']),
  make('AR', 'Argentina', 'ARS', ['LATAM']),
  make('CO', 'Colombia', 'COP', ['LATAM']),
  make('CL', 'Chile', 'CLP', ['LATAM']),
  make('PE', 'Peru', 'PEN', ['LATAM']),
  make('UY', 'Uruguay', 'UYU', ['LATAM']),
  make('EC', 'Ecuador', 'USD', ['LATAM']),
  make('CR', 'Costa Rica', 'CRC', ['LATAM']),
  make('PA', 'Panama', 'USD', ['LATAM']),
  make('DO', 'Dominican Republic', 'DOP', ['LATAM']),
  make('GT', 'Guatemala', 'GTQ', ['LATAM']),
  make('PH', 'Philippines', 'PHP', ['APAC']),
  make('ID', 'Indonesia', 'IDR', ['APAC']),
  make('VN', 'Vietnam', 'VND', ['APAC']),
  make('TH', 'Thailand', 'THB', ['APAC']),
  make('MY', 'Malaysia', 'MYR', ['APAC']),
  make('SG', 'Singapore', 'SGD', ['APAC']),
  make('HK', 'Hong Kong', 'HKD', ['APAC']),
  make('TW', 'Taiwan', 'TWD', ['APAC']),
  make('JP', 'Japan', 'JPY', ['APAC']),
  make('KR', 'South Korea', 'KRW', ['APAC']),
  make('PK', 'Pakistan', 'PKR', ['APAC']),
  make('BD', 'Bangladesh', 'BDT', ['APAC']),
  make('LK', 'Sri Lanka', 'LKR', ['APAC']),
  make('NP', 'Nepal', 'NPR', ['APAC']),
  make('KZ', 'Kazakhstan', 'KZT', ['APAC']),
].sort((a, b) => a.name.localeCompare(b.name));

export const countryByCode = new Map(countries.map((c) => [c.code, c]));
export const countryBySlug = new Map(countries.map((c) => [c.slug, c]));
export const featuredCountries = countries.filter((c) => c.featured);

export const getCountry = (code?: string | null) => (code ? countryByCode.get(code.toUpperCase()) : undefined);

/** Spending currencies offered in the calculator, most common first. */
export const spendCurrencies = [
  'USD', 'EUR', 'GBP', 'INR', 'CAD', 'AUD', 'CHF', 'AED', 'SGD', 'BRL', 'MXN', 'ARS', 'COP',
  'NGN', 'ZAR', 'KES', 'PHP', 'IDR', 'VND', 'THB', 'MYR', 'JPY', 'KRW', 'HKD', 'TRY', 'PKR',
  'SAR', 'EGP', 'PLN', 'SEK', 'NOK', 'DKK', 'CZK', 'HUF', 'RON', 'NZD',
];
