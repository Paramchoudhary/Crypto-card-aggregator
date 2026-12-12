import type { CryptoCard, RegionCode, RewardPlan } from '@/lib/types';
import { formatMoney, formatPct } from '@/lib/format';
import { countryByCode } from '@/lib/data/countries';

const REGION_NAMES: Record<RegionCode, string> = {
  GLOBAL: 'worldwide',
  US: 'the US',
  CA: 'Canada',
  UK: 'the UK',
  EEA: 'the EEA',
  CH: 'Switzerland',
  LATAM: 'Latin America',
  APAC: 'Asia-Pacific',
  MENA: 'the Middle East',
  AFRICA: 'Africa',
  OCEANIA: 'Oceania',
};

export const placeName = (code: string) => REGION_NAMES[code as RegionCode] ?? countryByCode.get(code)?.name ?? code;

const listNames = (codes: string[]) => {
  const names = codes.map(placeName);
  return names.length <= 2 ? names.join(' and ') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
};

const usd = (n: number) => formatMoney(n, 'USD', 0);

/** Plain-English description of a plan's reward bands, e.g. "3% on the first $2,000, then 1%". */
export function describeBands(plan: RewardPlan): string {
  const bands = plan.bands;
  let text: string;
  if (bands.every((b) => b.rate === 0)) text = 'No rewards';
  else if (bands.length === 1) text = `${formatPct(bands[0].rate)} on everything`;
  else if (plan.wholeSpendTiers) {
    text = bands
      .map((b, i) =>
        b.upTo == null ? `${formatPct(b.rate)} above ${usd(bands[i - 1]?.upTo ?? 0)}` : `${formatPct(b.rate)} up to ${usd(b.upTo)}`,
      )
      .join(', ');
    text += ' of monthly spend (rate applies to all of it)';
  } else {
    text = bands
      .map((b, i) => {
        if (i === 0) return `${formatPct(b.rate)} on the first ${usd(b.upTo ?? 0)}`;
        if (b.upTo == null) return b.rate === 0 ? 'nothing after' : `${formatPct(b.rate)} after`;
        return `${formatPct(b.rate)} up to ${usd(b.upTo)}`;
      })
      .join(', then ');
    text += ' a month';
  }
  if (plan.monthlyCapUsd != null) text += ` · capped at ${usd(plan.monthlyCapUsd)}/month`;
  return text;
}

/** Who can use a plan, e.g. "Only for residents of the EEA". */
export function planScope(plan: RewardPlan): string | null {
  if (plan.onlyIn) return `Only for residents of ${listNames(plan.onlyIn)}`;
  if (plan.notIn) return `Not for residents of ${listNames(plan.notIn)}`;
  return null;
}

export const hasNoAnnualFee = (card: CryptoCard) => /^free/i.test(card.annualFee);
export const hasZeroFx = (card: CryptoCard) => card.fxFeePct === 0;
export const paysCashback = (card: CryptoCard) => (card.cashbackMax ?? 0) > 0;
export const isCreditLike = (card: CryptoCard) => card.type === 'Credit' || card.type === 'Secured Credit';
export const isLowKyc = (card: CryptoCard) => card.kyc !== 'Required';
export const needsStaking = (card: CryptoCard) =>
  Boolean(card.stakingRequired && /^yes/i.test(card.stakingRequired));

export const custodyLabel = (card: CryptoCard) => (card.custody === 'Self-Custody' ? 'Self-custody' : 'Custodial');
export const kycLabel = (card: CryptoCard) =>
  card.kyc === 'None' ? 'No KYC' : card.kyc === 'Light' ? 'Light KYC' : 'Full KYC';

export const cashbackLabel = (card: CryptoCard) =>
  card.cashbackMax ? `Up to ${formatPct(card.cashbackMax)}` : card.rewardSummary.includes('soon') ? 'Coming soon' : 'None';

export const fxLabel = (card: CryptoCard) => (card.fxFeePct == null ? 'Varies' : formatPct(card.fxFeePct));

export function feeShort(card: CryptoCard) {
  if (hasNoAnnualFee(card)) return 'Free';
  const amount = card.annualFee.match(/(?:[$€£]|AUD\s?)[\d,.]+/);
  return amount ? `From ${amount[0]}` : 'Varies';
}

export function featureTags(card: CryptoCard): string[] {
  const tags: string[] = [];
  tags.push(card.custody === 'Self-Custody' ? 'Self-custody' : 'Custodial');
  if (card.kyc !== 'Required') tags.push(kycLabel(card));
  if (isCreditLike(card)) tags.push(card.type);
  if (card.metal) tags.push('Metal');
  if (card.virtualOnly) tags.push('Virtual only');
  if (card.mobilePay) tags.push('Apple/Google Pay');
  if (card.rewards?.assetType === 'stablecoin') tags.push('Stablecoin rewards');
  if (card.rewards?.assetType === 'bitcoin') tags.push('BTC rewards');
  return tags;
}

export function pros(card: CryptoCard): string[] {
  const list: string[] = [];
  if ((card.cashbackMax ?? 0) >= 2) list.push(`Up to ${formatPct(card.cashbackMax!)} back${card.rewards ? ` in ${card.rewards.asset}` : ''}`);
  if (hasNoAnnualFee(card)) list.push('No annual fee on the base plan');
  if (hasZeroFx(card)) list.push('No foreign exchange fee');
  if (card.custody === 'Self-Custody') list.push('Self-custody: you keep your keys until you spend');
  if (card.kyc === 'None') list.push('No identity verification needed');
  else if (card.kyc === 'Light') list.push('Light KYC sign-up');
  if (isCreditLike(card)) list.push('Spend on credit without selling your crypto');
  if (card.metal) list.push('Metal card option');
  if (card.availability.regions.includes('GLOBAL') || (card.availability.countryCount ?? 0) >= 100)
    list.push(`Wide coverage${card.availability.countryCount ? ` (${card.availability.countryCount}+ countries)` : ''}`);
  if (card.mobilePay) list.push('Apple Pay / Google Pay support');
  return list.slice(0, 6);
}

export function cons(card: CryptoCard): string[] {
  const list: string[] = [];
  if (card.status === 'invite' || card.status === 'waitlist') list.push('Invite or waitlist required');
  if (card.status === 'paused') list.push('New sign-ups are paused');
  if (card.spendFeePct) list.push(`${formatPct(card.spendFeePct)} fee on every purchase or top-up`);
  if (!paysCashback(card)) list.push('No cashback programme');
  if (card.rewards?.assetType === 'token') list.push(`Rewards paid in ${card.rewards.asset}, a volatile token`);
  if (card.rewards?.assetType === 'points') list.push('Rewards can only be used inside the issuer’s ecosystem');
  if ((card.fxFeePct ?? 0) >= 1.5) list.push(`${formatPct(card.fxFeePct!)} fee on foreign-currency spending`);
  if (needsStaking(card)) list.push('Best rates require staking or holding a token');
  const cap = card.rewards?.plans.find((p) => p.monthlyCapUsd != null && p.annualFeeUsd === 0 && !p.requiresLockup)?.monthlyCapUsd;
  if (cap) list.push(`Free-tier cashback capped at ${formatMoney(cap, 'USD', 0)}/month`);
  if (card.custody === 'Custodial') list.push('Custodial: the issuer holds your funds');
  if (!hasNoAnnualFee(card)) list.push('Upfront or annual card fee');
  if (card.virtualOnly) list.push('Virtual card only');
  if (card.availability.regions.length === 1 && card.availability.regions[0] !== 'GLOBAL')
    list.push(`Only available in ${card.regionsText}`);
  return list.slice(0, 6);
}

export interface Faq {
  q: string;
  a: string;
}

export function cardFaqs(card: CryptoCard): Faq[] {
  const india =
    card.availability.india === 'yes'
      ? `Yes. The ${card.name} accepts users in India.`
      : card.availability.india === 'no'
        ? `No. The ${card.name} is not available to residents of India. Available regions: ${card.regionsText}.`
        : `${card.issuer} does not clearly list India. Coverage: ${card.regionsText}. Check eligibility in the app before applying.`;
  return [
    {
      q: `How much cashback does the ${card.name} pay?`,
      a: card.cashbackMax
        ? `${card.rewardSummary}.${card.rewards?.notes?.length ? ` ${card.rewards.notes.join(' ')}` : ''}`
        : `The ${card.name} does not pay fixed cashback.${card.rewardSummary === 'No cashback' ? '' : ` ${card.rewardSummary}.`}`,
    },
    {
      q: `What fees does the ${card.name} charge?`,
      a: `Card fees: ${card.annualFee}.${card.spendFeePct ? ` Every purchase or top-up costs about ${formatPct(card.spendFeePct)}.` : ''} Foreign exchange: ${card.fxFee}. ATM: ${card.atm}.`,
    },
    { q: `Is the ${card.name} available in India?`, a: india },
    {
      q: `Is the ${card.name} self-custodial?`,
      a:
        card.custody === 'Self-Custody'
          ? `Yes. Funds stay in a wallet you control until the moment you pay.`
          : `No. ${card.issuer} holds your funds in a custodial account, so you rely on the company to keep them safe.`,
    },
    {
      q: `Do I need KYC for the ${card.name}?`,
      a:
        card.kyc === 'None'
          ? 'No identity verification is required to get the card.'
          : card.kyc === 'Light'
            ? 'Only light verification is needed (typically email and phone, sometimes basic ID).'
            : 'Yes. Full identity verification (government ID and usually proof of address) is required.',
    },
  ];
}
