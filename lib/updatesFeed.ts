import type { UpdateEntry } from '@/lib/types';

/** Stable anchor id for an update, used by the updates page and the RSS feed. */
export const updateAnchor = (u: UpdateEntry) =>
  `${u.date}-${u.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')}`.slice(0, 80);

export const UPDATE_KIND: Record<UpdateEntry['kind'], string> = {
  new: 'New card',
  change: 'Change',
  closure: 'Closure',
  site: 'Site',
};
