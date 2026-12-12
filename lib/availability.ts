import type { Country, CryptoCard, RegionCode } from '@/lib/types';

export type AvailabilityLevel = 'confirmed' | 'likely' | 'unavailable';

const SINGLE_COUNTRY_REGION: Partial<Record<RegionCode, string>> = { US: 'US', CA: 'CA', UK: 'GB', CH: 'CH' };

export function availabilityIn(card: CryptoCard, country: Country): AvailabilityLevel {
  const { availability } = card;
  if (availability.excluded?.includes(country.code)) return 'unavailable';
  if (availability.excludedRegions?.some((r) => country.regions.includes(r))) return 'unavailable';
  if (country.code === 'IN') {
    if (availability.india === 'yes') return 'confirmed';
    if (availability.india === 'no') return 'unavailable';
  }
  if (availability.confirmed?.includes(country.code)) return 'confirmed';

  for (const region of availability.regions) {
    if (SINGLE_COUNTRY_REGION[region] === country.code) return 'confirmed';
    if (region === 'EEA' && country.regions.includes('EEA')) return 'confirmed';
  }
  if (availability.exhaustive) return 'unavailable';
  if (availability.regions.some((r) => country.regions.includes(r))) return 'likely';
  if (availability.regions.includes('GLOBAL')) return 'likely';
  return 'unavailable';
}

export const isAvailableIn = (card: CryptoCard, country?: Country) =>
  !country || availabilityIn(card, country) !== 'unavailable';

export const availabilityLabel: Record<AvailabilityLevel, string> = {
  confirmed: 'Available',
  likely: 'Likely available',
  unavailable: 'Not available',
};
