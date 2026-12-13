import type { UpdateEntry } from '@/lib/types';
import { countries } from '@/lib/data/countries';

export const updates: UpdateEntry[] = [
  {
    date: '2026-12-12',
    kind: 'site',
    title: 'New CryptoAgg: calculator, card pages and country guides',
    body: `Every card now has its own page with fees, pros and cons, and availability. The new calculator ranks cards by what you would actually earn after caps, FX fees, per-purchase fees and annual fees, and there are guides for ${countries.length} countries.`,
  },
  {
    date: '2026-12-12',
    kind: 'new',
    title: 'Added 10 more cards',
    body: 'OKX Card, Kraken Card, Coinbase One Card, Phantom Card, Hyperbeat Pay, Avalanche Card, Kolo, Xapo Bank, Send and Gate Card are now listed, ranked and compared.',
    cardIds: ['okx-card', 'kraken-card', 'coinbase-one-card', 'phantom-card', 'hyperbeat-card', 'avalanche-card', 'kolo-card', 'xapo-bank-card', 'send-card', 'gate-card'],
  },
  {
    date: '2026-12-12',
    kind: 'change',
    title: 'Corrections from our December review',
    body: 'Crypto.com’s free Basic card no longer earns rewards. KAST Points ended on 30 November; the free tier now pays 1.5% on the first $2,000. Deblock’s free plan pays no cashback. Ethena Pay is live in 31 US states. Solid is closed to new US customers. Bybit only rewards crypto-funded purchases. Kripicard requires ID verification and charges 4% + $1 per top-up.',
    cardIds: ['cdc-visa', 'kast-card', 'deblock-card', 'ethena-pay', 'solid-card', 'bybit-card', 'kripicard'],
  },
  {
    date: '2026-12-12',
    kind: 'site',
    title: 'Calculator now counts per-purchase fees and regional plans',
    body: 'Fees charged on every purchase or top-up (such as Ledger’s 2% and Kripicard’s 4%) are now subtracted, and plans that only apply in some countries (OKX in the EEA, Binance in Brazil) are picked automatically when you choose where you live.',
  },
  {
    date: '2026-12-12',
    kind: 'change',
    title: 'Bitrefill Card now pays 1% back',
    body: '1% on purchases plus 1% on crypto deposits, credited as Bitrefill store credit. No FX fee and no monthly fee.',
    cardIds: ['bitrefill-card'],
  },
  {
    date: '2026-12-12',
    kind: 'change',
    title: 'Brighty relaunched as a virtual-only Mastercard',
    body: 'Brighty moved to BTY Digital AG. Legacy Visa cards are frozen and customers need to re-apply. Cashback is 0.5% in USDC, capped at $20 a month on the free plan.',
    cardIds: ['brighty-card'],
  },
  {
    date: '2026-12-12',
    kind: 'closure',
    title: 'Removed closed programmes',
    body: 'BitPay, Cypher, Ready, Gnosis Pay, Plutus, Fiat24 and its white-label cards (SafePal, imToken, TokenPocket, UR, SavePay) are no longer open to new applicants and have moved to the graveyard.',
  },
  {
    date: '2026-12-12',
    kind: 'new',
    title: 'Added 7 new cards',
    body: 'Ethena Pay, Solid, Jupiter, Tangem Pay, Plasma One, Exa and SolCard are now listed and compared.',
    cardIds: ['ethena-pay', 'solid-card', 'jupiter-card', 'tangem-pay', 'plasma-one', 'exa-card', 'solcard'],
  },
  {
    date: '2026-12-09',
    kind: 'change',
    title: 'Fold restores its 0.25% base bitcoin reward',
    body: 'Fold+ membership is gone. The debit card earns 0.25% in BTC again, with boosted rates tied to your Fold Reserve balance.',
    cardIds: ['fold-card'],
  },
  {
    date: '2026-12-01',
    kind: 'closure',
    title: 'VaultLeap closed; Based paused sign-ups',
    body: 'VaultLeap shut its cards and app on 1 December. Based paused new card sign-ups. Emoney is winding down its wallet and card.',
  },
  {
    date: '2026-11-18',
    kind: 'closure',
    title: 'MEXC ends its cards',
    body: 'MEXC discontinued its APAC card on 11 November and its Global card on 18 November, citing changes at its card issuer.',
  },
  {
    date: '2026-10-15',
    kind: 'change',
    title: 'Venmo Credit Card switches to daily rewards',
    body: 'Cards approved after 24 September 2026 earn 1% on everything, 3% on dining and entertainment, and an extra 1% when you split a purchase.',
    cardIds: ['venmo-card'],
  },
  {
    date: '2026-09-21',
    kind: 'closure',
    title: 'Gnosis Pay card ends on 20 December 2026',
    body: 'New sign-ups closed on 30 September. Existing Gnosis Pay cards and the web app stop working at 23:59 UTC on 20 December 2026. Move your funds before then.',
  },
];

export const updatesSorted = [...updates].sort((a, b) => b.date.localeCompare(a.date));
