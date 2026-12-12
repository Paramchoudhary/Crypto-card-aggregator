import type { Country, CryptoCard, RewardPlan } from '@/lib/types';

export interface CalcOptions {
  monthlySpendUsd: number;
  spendCurrency: string;
  includePaidPlans: boolean;
  includeLockups: boolean;
  includeInvite: boolean;
  country?: Country;
}

export interface PlanResult {
  plan: RewardPlan;
  monthlyRewardUsd: number;
  monthlyFxCostUsd: number;
  monthlySpendFeeUsd: number;
  annualFeeUsd: number;
  netAnnualUsd: number;
  grossAnnualUsd: number;
  effectiveRatePct: number;
  capped: boolean;
  fxApplied: boolean;
  fxPct: number;
  spendFeePct: number;
  feeWaived: boolean;
}

export interface CardResult extends PlanResult {
  card: CryptoCard;
  otherPlans: PlanResult[];
}

export function rewardForSpend(plan: RewardPlan, monthlySpendUsd: number) {
  let reward = 0;
  if (plan.wholeSpendTiers) {
    const band = plan.bands.find((b) => b.upTo == null || monthlySpendUsd <= b.upTo) ?? plan.bands[plan.bands.length - 1];
    reward = band ? (monthlySpendUsd * band.rate) / 100 : 0;
  } else {
    let floor = 0;
    for (const band of plan.bands) {
      const ceiling = band.upTo ?? Number.POSITIVE_INFINITY;
      const portion = Math.max(0, Math.min(monthlySpendUsd, ceiling) - floor);
      reward += (portion * band.rate) / 100;
      floor = ceiling;
      if (monthlySpendUsd <= ceiling) break;
    }
  }
  const capped = plan.monthlyCapUsd != null && reward > plan.monthlyCapUsd;
  return { reward: capped ? plan.monthlyCapUsd! : reward, capped };
}

export function evaluatePlan(card: CryptoCard, plan: RewardPlan, options: CalcOptions): PlanResult {
  const spend = Math.max(0, options.monthlySpendUsd);
  const { reward, capped } = rewardForSpend(plan, spend);
  const fxPct = plan.fxFeePct ?? card.fxFeePct ?? 0;
  const fxApplied = fxPct > 0 && !card.baseCurrencies.includes(options.spendCurrency);
  const monthlyFxCostUsd = fxApplied ? (spend * fxPct) / 100 : 0;
  const spendFeePct = plan.spendFeePct ?? card.spendFeePct ?? 0;
  const monthlySpendFeeUsd = (spend * spendFeePct) / 100;
  const feeWaived = plan.feeWaiverMonthlySpendUsd != null && spend >= plan.feeWaiverMonthlySpendUsd;
  const annualFeeUsd = feeWaived ? 0 : plan.annualFeeUsd;
  const grossAnnualUsd = reward * 12;
  const netAnnualUsd = grossAnnualUsd - monthlyFxCostUsd * 12 - monthlySpendFeeUsd * 12 - annualFeeUsd;
  const annualSpend = spend * 12;
  return {
    plan,
    monthlyRewardUsd: reward,
    monthlyFxCostUsd,
    monthlySpendFeeUsd,
    annualFeeUsd,
    grossAnnualUsd,
    netAnnualUsd,
    effectiveRatePct: annualSpend > 0 ? (netAnnualUsd / annualSpend) * 100 : 0,
    capped,
    fxApplied,
    fxPct,
    spendFeePct,
    feeWaived,
  };
}

const inPlaces = (codes: string[], country: Country) =>
  codes.some((code) => code === country.code || (country.regions as string[]).includes(code));

/** Without a country, only plans that are not limited to specific countries apply. */
export const planAppliesIn = (plan: RewardPlan, country?: Country) =>
  country
    ? (!plan.onlyIn || inPlaces(plan.onlyIn, country)) && (!plan.notIn || !inPlaces(plan.notIn, country))
    : !plan.onlyIn;

const planAllowed = (plan: RewardPlan, options: CalcOptions) =>
  (options.includePaidPlans || plan.annualFeeUsd === 0) &&
  (options.includeLockups || !plan.requiresLockup) &&
  (options.includeInvite || !plan.invite) &&
  options.monthlySpendUsd >= (plan.minMonthlySpendUsd ?? 0) &&
  planAppliesIn(plan, options.country);

export function evaluateCard(card: CryptoCard, options: CalcOptions): CardResult | null {
  if (!card.rewards) return null;
  const results = card.rewards.plans
    .filter((plan) => planAllowed(plan, options))
    .map((plan) => evaluatePlan(card, plan, options))
    .sort((a, b) => b.netAnnualUsd - a.netAnnualUsd);
  if (results.length === 0) return null;
  const [best, ...otherPlans] = results;
  return { ...best, card, otherPlans };
}

export function rankCards(cards: CryptoCard[], options: CalcOptions) {
  return cards
    .map((card) => evaluateCard(card, options))
    .filter((r): r is CardResult => r !== null)
    .sort((a, b) => b.netAnnualUsd - a.netAnnualUsd || (b.card.cashbackMax ?? 0) - (a.card.cashbackMax ?? 0));
}

export const DEFAULT_CALC: CalcOptions = {
  monthlySpendUsd: 1500,
  spendCurrency: 'USD',
  includePaidPlans: true,
  includeLockups: false,
  includeInvite: false,
};
