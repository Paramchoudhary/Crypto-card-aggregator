import Link from 'next/link';
import { ArrowRight, SearchX } from 'lucide-react';
import { Container } from '@/components/site/Section';
import { editorsPicks } from '@/lib/data/cards';

export default function NotFound() {
  return (
    <Container className="py-24 text-center sm:py-32">
      <span className="mx-auto inline-flex size-14 items-center justify-center rounded-2xl bg-white/[0.04] ring-1 ring-inset ring-white/10">
        <SearchX className="size-6 text-zinc-400" aria-hidden="true" />
      </span>
      <p className="mt-6 font-mono text-sm text-accent">404</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white sm:text-4xl">This page doesn&apos;t exist</h1>
      <p className="mx-auto mt-3 max-w-md text-zinc-400">
        The card may have closed or moved. Every live card is on the cards page, and closed ones are in the graveyard.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/cards" className="inline-flex h-11 items-center gap-2 rounded-xl bg-accent px-5 text-sm font-semibold text-accent-ink hover:bg-accent-strong">
          See all cards <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
        <Link href="/graveyard" className="inline-flex h-11 items-center rounded-xl px-5 text-sm font-medium text-zinc-200 ring-1 ring-inset ring-white/10 hover:bg-white/[0.06]">
          Closed cards
        </Link>
      </div>
      <div className="mx-auto mt-14 max-w-2xl">
        <p className="text-xs font-medium uppercase tracking-wider text-muted">Popular right now</p>
        <ul className="mt-4 flex flex-wrap justify-center gap-2">
          {editorsPicks.slice(0, 6).map((card) => (
            <li key={card.id}>
              <Link href={`/cards/${card.id}`} className="inline-flex rounded-full border border-line px-3.5 py-1.5 text-sm text-zinc-300 hover:border-line-strong hover:text-white">
                {card.name}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </Container>
  );
}
