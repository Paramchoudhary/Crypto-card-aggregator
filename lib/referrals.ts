/**
 * Affiliate / referral links, keyed by card id.
 * Every "Get card" button goes through /go/<card-id>: it redirects to the link below when one exists,
 * otherwise to the card's official site. Add new affiliate links here; nothing else needs to change.
 */
export const referralLinks: Record<string, string> = {
  kripicard: 'https://kripicard.com/register/Param25',
  'bitrefill-card': 'https://t.co/UQGED9yISR',
  'deblock-card': 'https://deblock.com/f-cca',
};

/**
 * ISO 3166-1 alpha-2 codes of visitor countries that should get the plain official link instead of a referral link
 * (for example ['GB'] if an affiliate programme does not allow UK traffic).
 */
export const referralBlockedCountries: string[] = [];

export const hasReferral = (cardId: string) => Boolean(referralLinks[cardId]);
