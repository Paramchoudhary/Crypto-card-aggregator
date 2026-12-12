import { NextResponse, type NextRequest } from 'next/server';
import { getCard } from '@/lib/data/cards';
import { referralBlockedCountries, referralLinks } from '@/lib/referrals';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const card = getCard(slug);
  if (!card) return NextResponse.redirect(new URL('/cards', request.url), 302);

  const country = request.headers.get('x-vercel-ip-country')?.toUpperCase();
  const referral = referralLinks[card.id];
  const target = referral && !(country && referralBlockedCountries.includes(country)) ? referral : card.officialLink;

  const response = NextResponse.redirect(target, 302);
  response.headers.set('Cache-Control', 'private, no-store');
  response.headers.set('X-Robots-Tag', 'noindex, nofollow');
  return response;
}
