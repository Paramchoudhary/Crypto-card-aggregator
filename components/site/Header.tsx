'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Menu, Sparkles, X } from 'lucide-react';
import { Logo } from './Logo';
import { cn } from '@/lib/cn';

const NAV = [
  { href: '/cards', label: 'All cards' },
  { href: '/calculator', label: 'Calculator' },
  { href: '/compare', label: 'Compare' },
  { href: '/best-crypto-cards', label: 'By country' },
  { href: '/graveyard', label: 'Closed cards' },
  { href: '/updates', label: 'Updates' },
];

export function Header({ verifiedLabel }: { verifiedLabel: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header
      className={cn(
        'sticky top-0 z-40 border-b transition-colors duration-300',
        scrolled || open ? 'border-line bg-ink/80 backdrop-blur-xl' : 'border-transparent bg-transparent',
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-4 sm:px-6 lg:px-8">
        <Logo />
        <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Main">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                isActive(item.href) ? 'bg-white/[0.06] text-white' : 'text-zinc-400 hover:text-white',
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <span className="hidden items-center gap-1.5 rounded-full border border-line px-2.5 py-1 text-xs text-muted xl:inline-flex">
            <span className="relative flex size-1.5">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-good opacity-60" />
              <span className="relative inline-flex size-1.5 rounded-full bg-good" />
            </span>
            {verifiedLabel}
          </span>
          <Link
            href="/calculator"
            className="hidden h-9 items-center gap-1.5 rounded-xl bg-accent px-4 text-sm font-semibold text-accent-ink transition hover:bg-accent-strong sm:inline-flex"
          >
            <Sparkles className="size-4" aria-hidden="true" />
            Find my card
          </Link>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="inline-flex size-10 items-center justify-center rounded-xl text-zinc-300 ring-1 ring-inset ring-white/10 hover:text-white lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? 'Close menu' : 'Open menu'}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>
      <div
        id="mobile-nav"
        className={cn('overflow-hidden border-t border-line transition-[max-height] duration-300 lg:hidden', open ? 'max-h-[28rem]' : 'max-h-0 border-transparent')}
      >
        <nav className="mx-auto grid max-w-7xl gap-1 px-4 py-3 sm:px-6" aria-label="Mobile">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'rounded-xl px-3 py-3 text-base font-medium',
                isActive(item.href) ? 'bg-white/[0.06] text-white' : 'text-zinc-300 hover:bg-white/[0.04]',
              )}
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/calculator"
            className="mt-2 inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-accent text-base font-semibold text-accent-ink"
          >
            <Sparkles className="size-4" aria-hidden="true" />
            Find my card
          </Link>
        </nav>
      </div>
    </header>
  );
}
