import { Plus } from 'lucide-react';
import type { Faq as FaqItem } from '@/lib/derive';
import { JsonLd } from './JsonLd';

export function Faq({ items, withSchema = true }: { items: FaqItem[]; withSchema?: boolean }) {
  return (
    <>
      <div className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface/60">
        {items.map((item) => (
          <details key={item.q} className="group">
            <summary className="flex cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left text-[15px] font-medium text-white transition hover:bg-white/[0.02]">
              {item.q}
              <Plus className="size-4 shrink-0 text-zinc-500 transition-transform duration-200 group-open:rotate-45" aria-hidden="true" />
            </summary>
            <div className="px-5 pb-5 text-[15px] leading-7 text-zinc-400">{item.a}</div>
          </details>
        ))}
      </div>
      {withSchema && (
        <JsonLd
          data={{
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: items.map((item) => ({
              '@type': 'Question',
              name: item.q,
              acceptedAnswer: { '@type': 'Answer', text: item.a },
            })),
          }}
        />
      )}
    </>
  );
}
