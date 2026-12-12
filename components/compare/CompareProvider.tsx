'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { track } from '@/lib/analytics';

export const MAX_COMPARE = 4;
const STORAGE_KEY = 'cryptoagg.compare.v1';

export interface CompareCardLite {
  id: string;
  name: string;
  logo: string;
}

interface CompareContextValue {
  ids: string[];
  cards: Map<string, CompareCardLite>;
  has: (id: string) => boolean;
  toggle: (id: string) => void;
  remove: (id: string) => void;
  set: (ids: string[]) => void;
  clear: () => void;
  isFull: boolean;
}

const CompareContext = createContext<CompareContextValue | null>(null);

export function CompareProvider({ children, cards }: { children: ReactNode; cards: CompareCardLite[] }) {
  const [ids, setIds] = useState<string[]>([]);
  const cardMap = useMemo(() => new Map(cards.map((c) => [c.id, c])), [cards]);

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
      if (Array.isArray(stored)) setIds(stored.filter((id): id is string => typeof id === 'string' && cardMap.has(id)).slice(0, MAX_COMPARE));
    } catch {
      // ignore corrupted storage
    }
  }, [cardMap]);

  const persist = useCallback((next: string[]) => {
    setIds(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // storage may be unavailable (private mode)
    }
  }, []);

  const toggle = useCallback(
    (id: string) => {
      if (ids.includes(id)) {
        persist(ids.filter((x) => x !== id));
      } else if (ids.length < MAX_COMPARE) {
        persist([...ids, id]);
        track('compare_add', { card_id: id, count: ids.length + 1 });
      }
    },
    [ids, persist],
  );

  const value = useMemo<CompareContextValue>(
    () => ({
      ids,
      cards: cardMap,
      has: (id) => ids.includes(id),
      toggle,
      remove: (id) => persist(ids.filter((x) => x !== id)),
      set: (next) => persist([...new Set(next)].filter((id) => cardMap.has(id)).slice(0, MAX_COMPARE)),
      clear: () => persist([]),
      isFull: ids.length >= MAX_COMPARE,
    }),
    [ids, cardMap, toggle, persist],
  );

  return <CompareContext.Provider value={value}>{children}</CompareContext.Provider>;
}

export function useCompare() {
  const ctx = useContext(CompareContext);
  if (!ctx) throw new Error('useCompare must be used inside CompareProvider');
  return ctx;
}
