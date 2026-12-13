import { Calculator, Globe2, Scale, Skull } from 'lucide-react';

const ITEMS = [
  {
    Icon: Calculator,
    title: 'Real earnings, not headline rates',
    body: 'We model spend bands, monthly caps, FX fees and annual fees, so a "5%" card that caps out at $15 never outranks a 2% card that keeps paying.',
  },
  {
    Icon: Globe2,
    title: 'Your country first',
    body: 'Every card is mapped to the countries it serves. See what is confirmed where you live, and what is only likely, before you start KYC.',
  },
  {
    Icon: Skull,
    title: 'Shutdowns tracked',
    body: 'Crypto cards close often, sometimes overnight. We track every closure so you never sign up for a card that is about to disappear.',
  },
  {
    Icon: Scale,
    title: 'Rankings never for sale',
    body: 'Affiliate links keep the site free but never change the order. Editor’s picks are earned, and any sponsored placement is clearly labeled.',
  },
];

export function WhyUs() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {ITEMS.map(({ Icon, title, body }) => (
        <div key={title} className="rounded-2xl border border-line bg-surface/60 p-6">
          <span className="inline-flex size-10 items-center justify-center rounded-xl bg-accent/10 text-accent ring-1 ring-inset ring-accent/20">
            <Icon className="size-5" aria-hidden="true" />
          </span>
          <h3 className="mt-5 font-semibold text-white">{title}</h3>
          <p className="mt-2 text-sm leading-6 text-zinc-400">{body}</p>
        </div>
      ))}
    </div>
  );
}
