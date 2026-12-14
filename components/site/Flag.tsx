import { flagEmoji } from '@/lib/flags';
import { cn } from '@/lib/cn';

/** Decorative: always rendered next to the country name, so screen readers skip it. */
export function Flag({ code, className }: { code: string; className?: string }) {
  return (
    <span aria-hidden="true" className={cn('inline-block shrink-0 leading-none', className)}>
      {flagEmoji(code)}
    </span>
  );
}
