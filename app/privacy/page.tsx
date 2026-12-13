import Link from 'next/link';
import { formatDate } from '@/lib/format';
import { pageMetadata } from '@/lib/seo';
import { site } from '@/lib/site';
import { Container, SectionHeading } from '@/components/site/Section';
import { Breadcrumbs } from '@/components/site/Breadcrumbs';
import { Prose } from '@/components/site/Prose';
import { ConsentControls } from '@/components/site/ConsentControls';

const UPDATED = '2026-12-12';

export const metadata = pageMetadata({
  title: 'Privacy Policy',
  description: 'What CryptoAgg collects (very little), which cookies and analytics we use, and how to opt out.',
  path: '/privacy',
});

export default function PrivacyPage() {
  return (
    <Container className="max-w-3xl pt-6 sm:pt-10">
      <Breadcrumbs items={[{ name: 'Privacy', href: '/privacy' }]} />
      <SectionHeading as="h1" className="mt-6" eyebrow={`Updated ${formatDate(UPDATED)}`} title="Privacy policy" description="Short version: no accounts, no ads, and we never sell data." />

      <Prose className="mt-12">
        <h2>Analytics</h2>
        <p>We use two analytics tools to see which pages and cards people find useful:</p>
        <ul>
          <li>
            <strong>Google Analytics 4</strong>, which uses cookies. Advertising features are switched off.
          </li>
          <li>
            <strong>Datrica</strong> (loaded from <code>datafucked.vercel.app</code>), which sets no cookies but keeps an anonymous visitor and
            session ID in local storage and records pages viewed, the referring site and campaign tags. It does nothing if your browser sends Do
            Not Track.
          </li>
        </ul>
        <p>
          In the EEA, the UK and Switzerland, both stay off until you accept them in the banner. Elsewhere they are on by default. You can change
          your choice at any time:
        </p>
      </Prose>
      <div className="mt-5">
        <ConsentControls />
      </div>
      <Prose className="mt-8">

        <h2>Data stored in your browser</h2>
        <ul>
          <li>
            <code>cryptoagg.compare.v1</code> (local storage): the cards you added to compare, so the list survives a reload.
          </li>
          <li>
            <code>cryptoagg.consent</code> (local storage): your analytics choice.
          </li>
          <li>
            <code>cryptoagg.country</code> (session storage): your country, detected from your IP address by our host, so we can show cards available
            where you are. It is deleted when you close the tab.
          </li>
        </ul>
        <p>
          None of these leave your device. Google Analytics cookies and Datrica&apos;s IDs (keys starting with <code>_df_</code>) are only set if
          analytics are allowed. You can clear all of it from your browser settings.
        </p>

        <h2>Country detection</h2>
        <p>
          Our host, Vercel, tells our server which country a request comes from. We use it to pre-select your country and to choose the right link
          for each card. We do not store your IP address or your country.
        </p>

        <h2>Card links</h2>
        <p>
          &ldquo;Get card&rdquo; buttons pass through <code>/go/card-name</code> on our domain before forwarding you to the issuer. We count clicks
          per card in analytics. Once you land on an issuer&apos;s site, its own privacy policy applies. See the{' '}
          <Link href="/disclosure">affiliate disclosure</Link> for which links are referral links.
        </p>

        <h2>Email alerts</h2>
        <p>
          If you sign up for alerts, we store your email address with our email provider and use it only to send card news. Every email has an
          unsubscribe link.
        </p>

        <h2>Hosting and logs</h2>
        <p>
          The site is hosted on Vercel, which keeps standard server logs (such as IP address, browser and time of request) for a short period for
          security and operations.
        </p>

        <h2>Contact</h2>
        <p>
          {site.contactEmail ? (
            <>
              Questions or requests about your data: <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>.
            </>
          ) : (
            <>We do not hold any account data about you. To stop analytics, use the control above or a content blocker.</>
          )}
        </p>
      </Prose>
    </Container>
  );
}
