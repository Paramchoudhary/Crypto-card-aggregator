import type { CryptoCard, RewardPlan } from '@/lib/types';

export interface CalcOptions {
  monthlySpendUsd: number;
  spendCurrency: string;
  includePaidPlans: boolean;
  includeLockups: boolean;
  includeInvite: boolean;
}

export interface PlanResult {
  plan: RewardPlan;
  monthlyRewardUsd: number;
  monthlyFxCostUsd: number;
  annualFeeUsd: number;
  netAnnualUsd: number;
  grossAnnualUsd: number;
  effectiveRatePct: number;
  capped: boolean;
  fxApplied: boolean;
  fxPct: number;
  feeWaived: boolean;
}

export interface CardResult extends PlanResult {
  card: CryptoCard;
  otherPlans: PlanResult[];
}

export function rewardForSpend(plan: RewardPlan, monthlySpendUsd: number) {
  let reward = 0;
  let floor = 0;
  for (const band of plan.bands) {
    const ceiling = band.upTo ?? Number.POSITIVE_INFINITY;
    const portion = Math.max(0, Math.min(monthlySpendUsd, ceiling) - floor);
    reward += (portion * band.rate) / 100;
    floor = ceiling;
    if (monthlySpendUsd <= ceiling) break;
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
  const feeWaived = plan.feeWaiverMonthlySpendUsd != null && spend >= plan.feeWaiverMonthlySpendUsd;
  const annualFeeUsd = feeWaived ? 0 : plan.annualFeeUsd;
  const grossAnnualUsd = reward * 12;
  const netAnnualUsd = grossAnnualUsd - monthlyFxCostUsd * 12 - annualFeeUsd;
  const annualSpend = spend * 12;
  return {
    plan,
    monthlyRewardUsd: reward,
    monthlyFxCostUsd,
    annualFeeUsd,
    grossAnnualUsd,
    netAnnualUsd,
    effectiveRatePct: annualSpend > 0 ? (netAnnualUsd / annualSpend) * 100 : 0,
    capped,
    fxApplied,
    fxPct,
    feeWaived,
  };
}

const planAllowed = (plan: RewardPlan, options: CalcOptions) =>
  (options.includePaidPlans || plan.annualFeeUsd === 0) &&
  (options.includeLockups || !plan.requiresLockup) &&
  (options.includeInvite || !plan.invite);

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
    .sort((a, b) => b.netAnnualUsd - a.netAnnualUsd);
}

export const DEFAULT_CALC: CalcOptions = {
  monthlySpendUsd: 1500,
  spendCurrency: 'USD',
  includePaidPlans: true,
  includeLockups: false,
  includeInvite: false,
};
