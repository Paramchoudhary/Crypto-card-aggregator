'use client';

import { useEffect, useState } from 'react';

const KEY = 'cryptoagg.country';
let pending: Promise<string | null> | null = null;

function fetchCountry(): Promise<string | null> {
  if (!pending) {
    pending = fetch('/api/geo', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { country?: string | null } | null) => {
        const code = d?.country && /^[A-Z]{2}$/.test(d.country) ? d.country : null;
        try {
          sessionStorage.setItem(KEY, code ?? '');
        } catch {
          // storage may be unavailable
        }
        return code;
      })
      .catch(() => null);
  }
  return pending;
}

/** Visitor country from the edge (ISO 3166-1 alpha-2), or null when unknown. `undefined` while loading. */
export function useVisitorCountry() {
  const [country, setCountry] = useState<string | null | undefined>(undefined);

  useEffect(() => {
    let cancelled = false;
    try {
      const cached = sessionStorage.getItem(KEY);
      if (cached !== null) {
        setCountry(cached || null);
        return;
      }
    } catch {
      // fall through to network
    }
    fetchCountry().then((c) => {
      if (!cancelled) setCountry(c);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return country;
}
