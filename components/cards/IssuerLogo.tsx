import { cn } from '@/lib/cn';

export function IssuerLogo({ src, name, className }: { src: string; name: string; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={`${name} logo`}
      width={40}
      height={40}
      loading="lazy"
      decoding="async"
      className={cn('size-9 shrink-0 rounded-xl bg-white object-cover ring-1 ring-white/10', className)}
    />
  );
}
