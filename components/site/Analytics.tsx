import Script from 'next/script';
import { site } from '@/lib/site';

export const CONSENT_REGIONS = [
  'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IS', 'IE', 'IT', 'LV', 'LI', 'LT', 'LU',
  'MT', 'NL', 'NO', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE', 'GB', 'CH',
];

const init = `
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
window.gtag = gtag;
gtag('consent', 'default', {ad_storage:'denied', ad_user_data:'denied', ad_personalization:'denied', analytics_storage:'denied', region:${JSON.stringify(CONSENT_REGIONS)}, wait_for_update:500});
gtag('consent', 'default', {ad_storage:'denied', ad_user_data:'denied', ad_personalization:'denied', analytics_storage:'granted'});
try { var c = localStorage.getItem('cryptoagg.consent'); if (c === 'granted' || c === 'denied') gtag('consent', 'update', {analytics_storage:c}); } catch (e) {}
gtag('js', new Date());
gtag('config', '${site.gaId}');
`;

export function Analytics() {
  return (
    <>
      <Script id="ga-init" strategy="afterInteractive">
        {init}
      </Script>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${site.gaId}`} strategy="afterInteractive" />
      <Script src="https://datafucked.vercel.app/analytics.js" data-site-id="www.cryptoagg.io" strategy="afterInteractive" />
    </>
  );
}
