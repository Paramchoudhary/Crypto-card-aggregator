import type { Metadata } from 'next';
import { site } from '@/lib/site';

export const RSS_ALTERNATE = { 'application/rss+xml': [{ url: '/updates/feed.xml', title: `${site.name} updates` }] };

export function pageMetadata({
  title,
  description,
  path,
  absoluteTitle,
  noindex,
}: {
  title: string;
  description: string;
  path: string;
  absoluteTitle?: boolean;
  noindex?: boolean;
}): Metadata {
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path, types: RSS_ALTERNATE },
    openGraph: {
      type: 'website',
      siteName: site.name,
      url: path,
      title,
      description,
      locale: 'en_US',
    },
    twitter: { card: 'summary_large_image', title, description },
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
  };
}

export const monthYear = (iso: string) =>
  new Date(`${iso.slice(0, 10)}T00:00:00Z`).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
