import Link from 'next/link';
import { Rss } from 'lucide-react';
import { Logo } from './Logo';
import { LAST_REVIEWED } from '@/lib/data/cards';
import { featuredCountries } from '@/lib/data/countries';
import { formatDate } from '@/lib/format';
import { RISK_WARNING, site } from '@/lib/site';

const FOOTER_COUNTRIES = ['IN', 'US', 'GB', 'AE', 'NG', 'BR', 'PH', 'DE', 'CA', 'AU', 'TR', 'ID'];

export function Footer() {
  const countries = FOOTER_COUNTRIES.map((code) => featuredCountries.find((c) => c.code === code)).filter(Boolean);
  return (
    <footer className="relative mt-24 border-t border-line bg-surface/40">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-4">
            <Logo />
            <p className="mt-4 max-w-sm text-sm leading-6 text-zinc-400">
              Independent comparison of crypto debit and credit cards. We check every listing against official sources and
              rank cards by what they actually pay you.
            </p>
            <a href="/updates/feed.xml" className="mt-5 inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-white">
              <Rss className="size-4" aria-hidden="true" />
              Card changes RSS feed
            </a>
          </div>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-8">
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Explore</h2>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li><Link className="text-zinc-300 hover:text-white" href="/cards">All crypto cards</Link></li>
                <li><Link className="text-zinc-300 hover:text-white" href="/calculator">Cashback calculator</Link></li>
                <li><Link className="text-zinc-300 hover:text-white" href="/compare">Compare cards</Link></li>
                <li><Link className="text-zinc-300 hover:text-white" href="/graveyard">Closed cards</Link></li>
                <li><Link className="text-zinc-300 hover:text-white" href="/updates">Card updates</Link></li>
              </ul>
            </div>
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Best cards in</h2>
              <ul className="mt-4 grid grid-cols-1 gap-2.5 text-sm">
                {countries.map((c) => (
                  <li key={c!.code}>
                    <Link className="text-zinc-300 hover:text-white" href={`/best-crypto-cards/${c!.slug}`}>
                      {c!.name}
                    </Link>
                  </li>
                ))}
                <li><Link className="text-accent hover:underline" href="/best-crypto-cards">All countries</Link></li>
              </ul>
            </div>
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">CryptoAgg</h2>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li><Link className="text-zinc-300 hover:text-white" href="/about">How we rank cards</Link></li>
                <li><Link className="text-zinc-300 hover:text-white" href="/disclosure">Affiliate disclosure</Link></li>
                <li><Link className="text-zinc-300 hover:text-white" href="/privacy">Privacy</Link></li>
                {site.contactEmail && (
                  <li><Link className="text-zinc-300 hover:text-white" href="/advertise">List your card</Link></li>
                )}
              </ul>
            </div>
          </div>
        </div>
        <div className="mt-12 space-y-3 border-t border-line pt-6 text-xs leading-5 text-zinc-500">
          <p>
            <strong className="font-medium text-zinc-400">Risk warning:</strong> {RISK_WARNING}
          </p>
          <p>
            Some links are affiliate links: if you sign up through them we may earn a commission at no cost to you. It never
            changes our rankings. Rates, fees and availability change often; always confirm on the issuer&apos;s site.
          </p>
          <p>
            © {new Date().getUTCFullYear()} CryptoAgg. Card data last checked {formatDate(LAST_REVIEWED)}. Card names and logos belong to
            their owners.
          </p>
        </div>
      </div>
    </footer>
  );
}
