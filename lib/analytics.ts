type EventParams = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

export function track(event: string, params: EventParams = {}) {
  if (typeof window === 'undefined') return;
  window.gtag?.('event', event, params);
}

export function trackOutbound(cardId: string, cardName: string, placement: string, hasReferral: boolean) {
  track('outbound_click', {
    card_id: cardId,
    card_name: cardName,
    placement,
    has_referral: hasReferral,
    transport_type: 'beacon',
  });
}
