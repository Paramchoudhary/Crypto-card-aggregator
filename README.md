# CryptoAgg

Source for [cryptoagg.io](https://www.cryptoagg.io), an independent comparison of crypto debit and credit cards. Cards are ranked by
what they actually pay after cashback caps, FX fees, per-purchase fees and annual fees, for the visitor's country and currency.

## What's on the site

| Path | What it is |
| --- | --- |
| `/` | Hero calculator, editor's picks and a filterable list of every live card |
| `/cards`, `/cards/[slug]` | All cards, plus a review page per card with an earnings estimator, fees, availability and FAQ |
| `/calculator` | Ranks every card for a monthly spend, currency and country (state is kept in the URL) |
| `/compare`, `/compare/[a]-vs-[b]` | Side-by-side table for up to 4 cards, and head-to-head pages for popular pairs |
| `/best-crypto-cards`, `/best-crypto-cards/[country]` | Country guides ranked in the local currency |
| `/graveyard` | Card programmes that closed, paused or are winding down |
| `/updates`, `/updates/feed.xml` | Log of data changes and its RSS feed |
| `/about`, `/disclosure`, `/privacy`, `/advertise` | Methodology, how the site earns money, privacy, and sponsorship (only when a contact email is set) |
| `/go/[cardId]` | Outbound redirect used by every "Get card" button |

Card, country and comparison pages are statically generated and refreshed daily (ISR). Each has its own Open Graph image and
structured data, and everything is listed in `/sitemap.xml`.

## Stack

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · Geist · lucide-react. Deployed on Vercel.

## Run locally

Requires Node.js 20.9 to 26. The upper bound keeps Vercel from switching to a new major Node.js release without a code change.

```bash
npm install
npm run dev        # http://localhost:3000
npm run typecheck
npm run build && npm start
```

## Referral links

Every "Get card" button links to `/go/<card-id>`, which redirects to the card's referral link when there is one and to its
official site otherwise. Referral links live in one place, `lib/referrals.ts`:

```ts
export const referralLinks: Record<string, string> = {
  kripicard: 'https://kripicard.com/register/Param25',
  'bitrefill-card': 'https://t.co/UQGED9yISR',
  'deblock-card': 'https://deblock.com/f-cca',
};
```

To add one, add a line keyed by the card's `id` from `lib/data/cards.ts`. The "affiliate link" note on the card page and the list
on `/disclosure` update automatically. If a programme doesn't accept traffic from some countries, add their ISO codes to
`referralBlockedCountries` and visitors from there get the official link instead. Clicks are reported to Google Analytics as
`outbound_click` with the card, the placement that was clicked and whether it was a referral link.

## Updating card data

- `lib/data/cards.ts` holds every card: fees, reward plans (spend bands, caps, paid tiers, staking or invite requirements),
  availability, custody, KYC and the date the terms were last checked (`lastVerified`). The types are in `lib/types.ts`.
- When a card shuts down, remove it from `cards.ts` and add it to `lib/data/graveyard.ts`. Cards announced as closing stay listed
  with `status: 'closing'` and a `statusNote` until the closing date.
- Add a line to `lib/data/updates.ts` for every meaningful change. It feeds `/updates` and the RSS feed.
- `lib/data/countries.ts` lists the countries that get a guide page and the spending currencies offered in the calculators.

Exchange rates for the calculators are fetched at build time and revalidated daily, with built-in fallback rates (`lib/fx.ts`).

## Country flags

Country names are shown with their flag emoji (`components/site/Flag.tsx`). Chrome and Edge on Windows have no flag glyphs, so
`components/site/FlagEmojiPolyfill.tsx` uses [country-flag-emoji-polyfill](https://github.com/talkjs/country-flag-emoji-polyfill)
to load a flag-only font, `public/fonts/twemoji-country-flags-0.1.10.woff2`, on those browsers only. The flag art is from
[Twemoji](https://github.com/twitter/twemoji) (© Twitter, Inc and other contributors) and is licensed under
[CC-BY 4.0](https://creativecommons.org/licenses/by/4.0/); the notice is in `public/fonts/twemoji-country-flags-0.1.10-LICENSE.txt`.
When upgrading the package, copy the new font from `node_modules/country-flag-emoji-polyfill/dist/` under a new versioned name
and point `FLAG_FONT_URL` in `lib/flags.ts` at it, because `/fonts/*` is served with an immutable cache header.

## Environment variables

Both are optional. Set them in Vercel under Project Settings > Environment Variables.

| Variable | Effect |
| --- | --- |
| `NEXT_PUBLIC_NEWSLETTER_ENDPOINT` | URL that accepts a JSON `POST` of `{ "email", "source" }` from the browser (for example a Formspree form endpoint). Turns the "Get warned before your card changes" box into an email signup; without it the box offers the RSS feed. |
| `NEXT_PUBLIC_CONTACT_EMAIL` | Shown in the footer and enables the `/advertise` page. |

## Analytics and consent

Google Analytics (`G-BKHTMWDGGF`) runs with Consent Mode v2 and the Datrica script loads through the same consent check. Visitors
from the EEA, the UK and Switzerland see a cookie banner and nothing is stored until they accept. Elsewhere analytics are on by
default and can be turned off on `/privacy`.
