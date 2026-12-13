import { updatesSorted } from '@/lib/data/updates';
import { absoluteUrl, site } from '@/lib/site';
import { UPDATE_KIND, updateAnchor } from '@/lib/updatesFeed';

export const dynamic = 'force-static';

const escapeXml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');

const pubDate = (iso: string) => new Date(`${iso}T12:00:00Z`).toUTCString();

export function GET() {
  const items = updatesSorted
    .map((u) => {
      const link = `${absoluteUrl('/updates')}#${updateAnchor(u)}`;
      return `    <item>
      <title>${escapeXml(u.title)}</title>
      <link>${escapeXml(link)}</link>
      <guid isPermaLink="false">${escapeXml(updateAnchor(u))}</guid>
      <pubDate>${pubDate(u.date)}</pubDate>
      <category>${UPDATE_KIND[u.kind]}</category>
      <description>${escapeXml(u.body)}</description>
    </item>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(`${site.name} updates`)}</title>
    <link>${absoluteUrl('/updates')}</link>
    <atom:link href="${absoluteUrl('/updates/feed.xml')}" rel="self" type="application/rss+xml" />
    <description>New crypto cards, fee changes, cashback cuts and closures.</description>
    <language>en</language>
    <lastBuildDate>${pubDate(updatesSorted[0]?.date ?? new Date().toISOString().slice(0, 10))}</lastBuildDate>
${items}
  </channel>
</rss>
`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600',
    },
  });
}
