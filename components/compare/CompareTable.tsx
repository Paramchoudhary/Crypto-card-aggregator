import Link from 'next/link';
import type { ReactNode } from 'react';
import { Check, Minus } from 'lucide-react';
import type { CryptoCard } from '@/lib/types';
import { DEFAULT_CALC, evaluateCard } from '@/lib/rewards';
import { custodyLabel, feeShort, fxLabel, kycLabel } from '@/lib/derive';
import { formatMoney, formatPct } from '@/lib/format';
import { cn } from '@/lib/cn';
import { CardArt } from '@/components/cards/CardArt';
import { GetCardButton } from '@/components/cards/GetCardButton';

export const COMPARE_SPENDS = [500, 1500, 5000];

export const netAt = (card: CryptoCard, monthlySpendUsd: number) =>
  evaluateCard(card, { ...DEFAULT_CALC, monthlySpendUsd })?.netAnnualUsd ?? null;

type Row = {
  label: string;
  values: ReactNode[];
  /** Index of the best value, highlighted in the table. */
  best?: number[];
};

const bestIndexes = (nums: (number | null)[], prefer: 'high' | 'low') => {
  const valid = nums.filter((n): n is number => n != null);
  if (valid.length < 2) return [];
  const target = prefer === 'high' ? Math.max(...valid) : Math.min(...valid);
  if (valid.every((n) => n === target)) return [];
  return nums.flatMap((n, i) => (n === target ? [i] : []));
};

const yesNo = (v: boolean) =>
  v ? <Check className="size-4 text-good" aria-label="Yes" /> : <Minus className="size-4 text-zinc-600" aria-label="No" />;

export function CompareTable({ cards, placement = 'compare' }: { cards: CryptoCard[]; placement?: string }) {
  const earnings = COMPARE_SPENDS.map((spend) => cards.map((c) => netAt(c, spend)));
  const fx = cards.map((c) => c.fxFeePct);
  const cashback = cards.map((c) => c.cashbackMax);

  const rows: Row[] = [
    ...COMPARE_SPENDS.map((spend, i) => ({
      label: `Net per year at ${formatMoney(spend, 'USD', 0)}/mo`,
      values: earnings[i].map((v) =>
        v == null ? <span className="text-zinc-500">Not modelled</span> : <span className={cn('font-mono', v < 0 && 'text-bad')}>{formatMoney(v, 'USD', 0)}</span>,
      ),
      best: bestIndexes(earnings[i], 'high'),
    })),
    {
      label: 'Headline cashback',
      values: cashback.map((v) => <span className="font-mono">{v ? `Up to ${formatPct(v)}` : 'None'}</span>),
      best: bestIndexes(cashback, 'high'),
    },
    { label: 'Rewards', values: cards.map((c) => c.rewardSummary) },
    { label: 'Paid in', values: cards.map((c) => c.rewards?.asset ?? '—') },
    { label: 'Card fees', values: cards.map((c) => c.annualFee) },
    {
      label: 'FX fee',
      values: cards.map((c) => (
        <>
          <span className="font-mono">{fxLabel(c)}</span>
          <span className="mt-1 block text-xs text-muted">{c.fxFee}</span>
        </>
      )),
      best: bestIndexes(fx, 'low'),
    },
    { label: 'Fee on every purchase', values: cards.map((c) => (c.spendFeePct ? <span className="font-mono text-bad">{formatPct(c.spendFeePct)}</span> : 'None')) },
    { label: 'ATM', values: cards.map((c) => c.atm) },
    { label: 'Card type', values: cards.map((c) => `${c.type} · ${c.network}`) },
    { label: 'Custody', values: cards.map((c) => custodyLabel(c)) },
    { label: 'KYC', values: cards.map((c) => kycLabel(c)) },
    { label: 'Metal card', values: cards.map((c) => yesNo(c.metal)) },
    { label: 'Apple / Google Pay', values: cards.map((c) => yesNo(c.mobilePay)) },
    { label: 'Physical card', values: cards.map((c) => yesNo(!c.virtualOnly)) },
    { label: 'Where it works', values: cards.map((c) => c.regionsText) },
    {
      label: 'India',
      values: cards.map((c) =>
        c.availability.india === 'yes' ? <span className="text-good">Available</span> : c.availability.india === 'no' ? 'Not available' : <span className="text-warn">Not confirmed</span>,
      ),
    },
    { label: 'Sign-up bonus', values: cards.map((c) => c.signupBonus ?? '—') },
    { label: 'Fund it with', values: cards.map((c) => c.supportedAssets) },
  ];

  return (
    <div className="no-scrollbar relative overflow-x-auto rounded-2xl border border-line bg-surface/60">
      <table className="w-full min-w-[640px] border-collapse text-left text-sm">
        <caption className="sr-only">Side-by-side comparison of {cards.map((c) => c.name).join(', ')}</caption>
        <thead>
          <tr className="border-b border-line">
            <th scope="col" className="sticky left-0 z-10 w-44 bg-surface p-4 align-bottom text-xs font-medium uppercase tracking-wider text-muted">
              Card
            </th>
            {cards.map((card) => (
              <th key={card.id} scope="col" className="min-w-[200px] p-4 align-top font-normal">
                <Link href={`/cards/${card.id}`} className="block max-w-[220px]">
                  <CardArt card={card} />
                </Link>
                <Link href={`/cards/${card.id}`} className="mt-3 block font-semibold text-white decoration-white/30 underline-offset-4 hover:underline">
                  {card.name}
                </Link>
                <GetCardButton cardId={card.id} cardName={card.name} placement={placement} size="sm" className="mt-3 w-full" />
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.map((row) => (
            <tr key={row.label}>
              <th scope="row" className="sticky left-0 z-10 bg-surface p-4 align-top text-xs font-medium uppercase tracking-wider text-muted">
                {row.label}
              </th>
              {row.values.map((value, i) => (
                <td
                  key={cards[i].id}
                  className={cn('p-4 align-top leading-6 text-zinc-300', row.best?.includes(i) && 'bg-accent/[0.06] font-semibold text-white')}
                >
                  {value}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
