import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export function Prose({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        'space-y-5 text-[15px] leading-7 text-zinc-400',
        '[&_a]:text-zinc-200 [&_a]:underline [&_a]:decoration-white/20 [&_a]:underline-offset-2 [&_a:hover]:text-white',
        '[&_h2]:pt-6 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:tracking-tight [&_h2]:text-white',
        '[&_h3]:pt-2 [&_h3]:font-semibold [&_h3]:text-white [&_strong]:font-medium [&_strong]:text-zinc-200',
        '[&_ol]:list-decimal [&_ol]:space-y-2 [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5 [&_li]:pl-1 [&_li]:marker:text-zinc-600',
        '[&_code]:rounded [&_code]:bg-white/[0.06] [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[13px] [&_code]:text-zinc-300',
        className,
      )}
    >
      {children}
    </div>
  );
}
