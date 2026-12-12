export type CardType = 'Debit' | 'Prepaid' | 'Credit' | 'Secured Credit';
export type Network = 'Visa' | 'Mastercard' | 'Visa/Mastercard' | 'American Express';
export type Custody = 'Custodial' | 'Self-Custody';
export type Kyc = 'Required' | 'Light' | 'None';

/**
 * live     – anyone eligible can sign up today
 * invite   – needs an invite, code or waitlist approval
 * waitlist – announced but not issuing yet
 * paused   – new sign-ups paused (existing cards still work)
 * closing  – shutdown announced, avoid
 */
export type CardStatus = 'live' | 'invite' | 'waitlist' | 'paused' | 'closing';

export type RewardAssetType = 'stablecoin' | 'bitcoin' | 'token' | 'fiat' | 'points' | 'none';

export type RegionCode =
  | 'GLOBAL'
  | 'US'
  | 'CA'
  | 'UK'
  | 'EEA'
  | 'CH'
  | 'LATAM'
  | 'APAC'
  | 'MENA'
  | 'AFRICA'
  | 'OCEANIA';

export type Tri = 'yes' | 'no' | 'unknown';

/** Cumulative monthly spend band. `upTo` is the cumulative USD ceiling of the band, null = unlimited. */
export interface RewardBand {
  upTo: number | null;
  rate: number;
}

export interface RewardPlan {
  name: string;
  annualFeeUsd: number;
  /** Fee is waived in any month where spend reaches this amount (USD). */
  feeWaiverMonthlySpendUsd?: number;
  /** Anything beyond a fee that is needed to unlock the plan, e.g. staking or holding a token. */
  requires?: string;
  /** Plan needs staking, a minimum balance, trading volume or VIP status. */
  requiresLockup?: boolean;
  invite?: boolean;
  /** Plan only applies to residents of these region codes or ISO countries. */
  onlyIn?: string[];
  /** Plan doesn't apply to residents of these region codes or ISO countries. */
  notIn?: string[];
  bands: RewardBand[];
  /** The rate of the band your total monthly spend lands in applies to all of it. */
  wholeSpendTiers?: boolean;
  /** Plan only applies in months where spend reaches this amount (USD). */
  minMonthlySpendUsd?: number;
  monthlyCapUsd?: number;
  /** Overrides the card-level FX fee for this plan. */
  fxFeePct?: number;
  /** Overrides the card-level fee charged on every purchase or top-up. */
  spendFeePct?: number;
  note?: string;
}

export interface RewardModel {
  /** What the reward is paid in, e.g. "USDC", "ETHFI", "BTC". */
  asset: string;
  assetType: RewardAssetType;
  plans: RewardPlan[];
  notes?: string[];
}

export interface Availability {
  regions: RegionCode[];
  /** ISO 3166-1 alpha-2 codes where the card is explicitly unavailable. */
  excluded?: string[];
  /** Whole regions where the card is unavailable, even if it is otherwise global. */
  excludedRegions?: RegionCode[];
  /** ISO 3166-1 alpha-2 codes the issuer explicitly lists as supported. */
  confirmed?: string[];
  /** The issuer publishes a full country list: anything not confirmed (or in a US/UK/CA/CH/EEA region) is unavailable. */
  exhaustive?: boolean;
  countryCount?: number;
  /** India is the largest audience of this site, so it is tracked explicitly. */
  india: Tri;
  note?: string;
}

export interface EditorsPick {
  rank: number;
  label: string;
}

export interface CryptoCard {
  id: string;
  name: string;
  issuer: string;
  /** Regulated entity / BIN sponsor that actually issues the card. */
  issuedBy?: string;
  logo: string;
  type: CardType;
  network: Network;
  status: CardStatus;
  statusNote?: string;
  /** ISO date the listing was last checked against official sources. */
  lastVerified: string;

  /** Headline "up to" rate in percent, null when the card pays no rewards. */
  cashbackMax: number | null;
  rewardSummary: string;
  rewards?: RewardModel;

  annualFee: string;
  /** Typical FX / non-base-currency fee in percent, null when unknown. */
  fxFeePct: number | null;
  fxFee: string;
  /** Fee in percent charged on every purchase or top-up, whatever the currency. */
  spendFeePct?: number;
  atm: string;
  signupBonus?: string;
  stakingRequired?: string;

  custody: Custody;
  kyc: Kyc;
  metal: boolean;
  virtualOnly?: boolean;
  mobilePay: boolean;

  regionsText: string;
  availability: Availability;

  supportedAssets: string;
  baseCurrencies: string[];
  perks: string[];

  officialLink: string;
  twitter?: string;

  cardGradient: string;
  /** Use dark text on very light card art. */
  darkText?: boolean;

  editorsPick?: EditorsPick;
  /** Paid placement. Always rendered with a visible "Sponsored" label. */
  sponsored?: boolean;
  verdict?: string;
}

export interface GraveyardEntry {
  name: string;
  issuer: string;
  /** ISO date (or YYYY-MM) the card stopped working or stopped being issued. */
  date: string;
  status: 'closed' | 'closing' | 'suspended' | 'paused';
  reason: string;
  source?: string;
}

export interface UpdateEntry {
  date: string;
  title: string;
  body: string;
  cardIds?: string[];
  kind: 'new' | 'change' | 'closure' | 'site';
}

export interface Country {
  code: string;
  name: string;
  slug: string;
  regions: RegionCode[];
  currency: string;
  demonym?: string;
  featured?: boolean;
}
