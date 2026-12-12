import Link from 'next/link';
import { cn } from '@/lib/cn';

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={cn('size-8', className)}>
      <rect width="32" height="32" rx="9" fill="#D1F866" />
      <rect x="6.5" y="9.5" width="19" height="13" rx="2.6" fill="none" stroke="#0d1203" strokeWidth="2.2" />
      <path d="M6.5 14h19" stroke="#0d1203" strokeWidth="2.2" />
      <circle cx="21" cy="18.6" r="1.5" fill="#0d1203" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn('group flex items-center gap-2.5', className)} aria-label="CryptoAgg home">
      <LogoMark className="transition-transform duration-300 group-hover:-rotate-6" />
      <span className="text-[17px] font-semibold tracking-tight text-white">
        Crypto<span className="text-accent">Agg</span>
      </span>
    </Link>
  );
}
