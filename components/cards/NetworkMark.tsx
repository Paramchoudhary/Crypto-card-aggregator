import type { Network } from '@/lib/types';
import { cn } from '@/lib/cn';

function MastercardMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 38 24" aria-label="Mastercard" role="img" className={className}>
      <circle cx="12" cy="12" r="11" fill="#EB001B" />
      <circle cx="26" cy="12" r="11" fill="#F79E1B" />
      <path d="M19 3.5a11 11 0 0 1 0 17a11 11 0 0 1 0-17z" fill="#FF5F00" />
    </svg>
  );
}

function VisaMark({ className, dark }: { className?: string; dark?: boolean }) {
  return (
    <span
      role="img"
      aria-label="Visa"
      className={cn('font-black italic leading-none tracking-[-0.04em]', dark ? 'text-[#1a1f71]' : 'text-white', className)}
    >
      VISA
    </span>
  );
}

export function NetworkMark({ network, dark, className }: { network: Network; dark?: boolean; className?: string }) {
  if (network === 'Mastercard') return <MastercardMark className={cn('h-[1.6em] w-auto', className)} />;
  if (network === 'Visa') return <VisaMark dark={dark} className={className} />;
  return (
    <span className={cn('flex items-center gap-[0.4em]', className)}>
      <VisaMark dark={dark} className="text-[0.8em]" />
      <MastercardMark className="h-[1.3em] w-auto" />
    </span>
  );
}
