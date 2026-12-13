import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_CONTENT_TYPE = 'image/png';

const ACCENT = '#D1F866';

async function loadFonts() {
  const dir = join(process.cwd(), 'assets/fonts');
  const [regular, semibold] = await Promise.all([readFile(join(dir, 'Geist-Regular.ttf')), readFile(join(dir, 'Geist-SemiBold.ttf'))]);
  return [
    { name: 'Geist', data: regular, weight: 400 as const, style: 'normal' as const },
    { name: 'Geist', data: semibold, weight: 600 as const, style: 'normal' as const },
  ];
}

export async function logoData(logoPath: string) {
  const file = await readFile(join(process.cwd(), 'public', logoPath));
  return `data:image/png;base64,${file.toString('base64')}`;
}

function Mark({ size = 44 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32">
      <rect width="32" height="32" rx="9" fill={ACCENT} />
      <rect x="6.5" y="9.5" width="19" height="13" rx="2.6" fill="none" stroke="#0d1203" strokeWidth="2.2" />
      <path d="M6.5 14h19" stroke="#0d1203" strokeWidth="2.2" />
      <circle cx="21" cy="18.6" r="1.5" fill="#0d1203" />
    </svg>
  );
}

interface OgOptions {
  eyebrow: string;
  title: string;
  subtitle?: string;
  stats?: { label: string; value: string }[];
  logos?: string[];
  heroLogo?: string;
}

export async function renderOg({ eyebrow, title, subtitle, stats = [], logos = [], heroLogo }: OgOptions) {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '56px 64px',
          background: '#060708',
          backgroundImage:
            'radial-gradient(circle at 85% 0%, rgba(209,248,102,0.16), transparent 45%), radial-gradient(circle at 0% 100%, rgba(124,58,237,0.14), transparent 40%)',
          color: 'white',
          fontFamily: 'Geist',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <Mark />
            <div style={{ display: 'flex', fontSize: 30, fontWeight: 600, letterSpacing: -0.5 }}>
              Crypto<span style={{ color: ACCENT }}>Agg</span>
            </div>
          </div>
          <div style={{ display: 'flex', fontSize: 22, color: '#8b919c' }}>cryptoagg.io</div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 48 }}>
          <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
            <div style={{ display: 'flex', fontSize: 22, letterSpacing: 4, textTransform: 'uppercase', color: ACCENT }}>{eyebrow}</div>
            <div style={{ display: 'flex', marginTop: 18, fontSize: title.length > 38 ? 60 : 76, fontWeight: 600, lineHeight: 1.05, letterSpacing: -2 }}>
              {title}
            </div>
            {subtitle && (
              <div style={{ display: 'flex', marginTop: 22, fontSize: 28, lineHeight: 1.35, color: '#b4b9c2', maxWidth: heroLogo ? 700 : 1000 }}>
                {subtitle}
              </div>
            )}
          </div>
          {heroLogo && (
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                width: 330,
                height: 208,
                padding: 22,
                borderRadius: 18,
                backgroundImage: 'linear-gradient(135deg, #1b1f27 0%, #0b0d10 60%, #2a3311 100%)',
                border: '1px solid rgba(255,255,255,0.14)',
                boxShadow: '0 30px 60px rgba(0,0,0,0.6)',
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={heroLogo} width={64} height={64} style={{ borderRadius: 14 }} alt="" />
              <div style={{ display: 'flex', width: 52, height: 40, borderRadius: 8, backgroundImage: 'linear-gradient(135deg, #f6e7b0, #a8873f)' }} />
              <div style={{ display: 'flex', fontSize: 18, letterSpacing: 5, color: '#c7cbd2' }}>•••• 2026</div>
            </div>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', gap: 16 }}>
            {stats.map((s) => (
              <div
                key={s.label}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  padding: '14px 22px',
                  borderRadius: 16,
                  border: '1px solid rgba(255,255,255,0.12)',
                  background: 'rgba(255,255,255,0.04)',
                }}
              >
                <div style={{ display: 'flex', fontSize: 16, letterSpacing: 2, textTransform: 'uppercase', color: '#8b919c' }}>{s.label}</div>
                <div style={{ display: 'flex', marginTop: 4, fontSize: 34, fontWeight: 600 }}>{s.value}</div>
              </div>
            ))}
          </div>
          {logos.length > 0 && (
            <div style={{ display: 'flex' }}>
              {logos.map((src, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={i}
                  src={src}
                  width={64}
                  height={64}
                  alt=""
                  style={{ borderRadius: 999, border: '4px solid #060708', marginLeft: i === 0 ? 0 : -16 }}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts: await loadFonts() },
  );
}
