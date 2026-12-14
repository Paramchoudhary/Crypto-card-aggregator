'use client';

import { useEffect } from 'react';
import { polyfillCountryFlagEmojis } from 'country-flag-emoji-polyfill';
import { FLAG_FONT_FAMILY, FLAG_FONT_URL } from '@/lib/flags';

/**
 * Chrome and Edge on Windows draw flag emoji as two letters. This registers a flag-only
 * webfont on those browsers; everywhere else it does nothing and the font is never fetched.
 */
export function FlagEmojiPolyfill() {
  useEffect(() => {
    polyfillCountryFlagEmojis(FLAG_FONT_FAMILY, FLAG_FONT_URL);
  }, []);
  return null;
}
