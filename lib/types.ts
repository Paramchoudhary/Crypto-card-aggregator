export type CardType = 'Debit' | 'Prepaid' | 'Credit' | 'Secured Credit';
export type Network = 'Visa' | 'Mastercard' | 'Visa/Mastercard';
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

export type RewardAssetType = 'stablecoin' | 'bitcoin' | 'token' | 'fiat' | 'points';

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
  /** Treat the plan as "staking / holding required" in the calculator. */
  requiresLockup?: boolean;
  invite?: boolean;
  bands: RewardBand[];
  monthlyCapUsd?: number;
  /** Overrides the card-level FX fee for this plan. */
  fxFeePct?: number;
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
  /** ISO 3166-1 alpha-2 codes the issuer explicitly lists as supported. */
  confirmed?: string[];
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
