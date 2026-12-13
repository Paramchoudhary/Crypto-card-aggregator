/** Countries where analytics stay off until the visitor opts in (EEA, UK and Switzerland). */
export const CONSENT_REGIONS = [
  'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IS', 'IE', 'IT', 'LV', 'LI', 'LT', 'LU',
  'MT', 'NL', 'NO', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE', 'GB', 'CH',
];

export const CONSENT_KEY = 'cryptoagg.consent';
export const CONSENT_EVENT = 'cryptoagg:consent';
export type ConsentChoice = 'granted' | 'denied';

export function readConsent(): ConsentChoice | null {
  try {
    const value = localStorage.getItem(CONSENT_KEY);
    return value === 'granted' || value === 'denied' ? value : null;
  } catch {
    return null;
  }
}

export function saveConsent(value: ConsentChoice) {
  try {
    localStorage.setItem(CONSENT_KEY, value);
  } catch {
    // storage may be unavailable (private mode)
  }
  window.gtag?.('consent', 'update', { analytics_storage: value });
  window.dispatchEvent(new CustomEvent<ConsentChoice>(CONSENT_EVENT, { detail: value }));
}
