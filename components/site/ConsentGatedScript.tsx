'use client';

import Script from 'next/script';
import { useEffect, useState } from 'react';
import { CONSENT_EVENT, CONSENT_REGIONS, readConsent, type ConsentChoice } from '@/lib/consent';
import { useVisitorCountry } from '@/lib/useVisitorCountry';

/** Loads a third-party analytics script only when the visitor's analytics choice allows it. */
export function ConsentGatedScript({ src, data }: { src: string; data?: Record<string, string> }) {
  const country = useVisitorCountry();
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    const choice = readConsent();
    if (choice) {
      setAllowed(choice === 'granted');
    } else if (country !== undefined) {
      setAllowed(!country || !CONSENT_REGIONS.includes(country));
    }
    const onChange = (e: Event) => {
      if ((e as CustomEvent<ConsentChoice>).detail === 'granted') setAllowed(true);
    };
    window.addEventListener(CONSENT_EVENT, onChange);
    return () => window.removeEventListener(CONSENT_EVENT, onChange);
  }, [country]);

  if (!allowed) return null;
  const attrs = Object.fromEntries(Object.entries(data ?? {}).map(([k, v]) => [`data-${k}`, v]));
  return <Script src={src} strategy="afterInteractive" {...attrs} />;
}
