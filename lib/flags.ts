const REGIONAL_INDICATOR_A = 0x1f1e6;

/** Flag emoji for an ISO 3166-1 alpha-2 country code, e.g. "IN" -> 🇮🇳. */
export function flagEmoji(code: string) {
  return String.fromCodePoint(...[...code.toUpperCase()].map((ch) => REGIONAL_INDICATOR_A + ch.charCodeAt(0) - 65));
}

export const FLAG_FONT_FAMILY = 'Twemoji Country Flags';
export const FLAG_FONT_URL = '/fonts/twemoji-country-flags-0.1.10.woff2';
