import Script from 'next/script';
import { site } from '@/lib/site';
import { CONSENT_KEY, CONSENT_REGIONS } from '@/lib/consent';
import { ConsentGatedScript } from './ConsentGatedScript';

const init = `
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
window.gtag = gtag;
gtag('consent', 'default', {ad_storage:'denied', ad_user_data:'denied', ad_personalization:'denied', analytics_storage:'denied', region:${JSON.stringify(CONSENT_REGIONS)}, wait_for_update:500});
gtag('consent', 'default', {ad_storage:'denied', ad_user_data:'denied', ad_personalization:'denied', analytics_storage:'granted'});
try { var c = localStorage.getItem('${CONSENT_KEY}'); if (c === 'granted' || c === 'denied') gtag('consent', 'update', {analytics_storage:c}); } catch (e) {}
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
      <ConsentGatedScript src="https://datafucked.vercel.app/analytics.js" data={{ 'site-id': 'www.cryptoagg.io' }} />
    </>
  );
}
