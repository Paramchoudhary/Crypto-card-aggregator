import type { MetadataRoute } from 'next';
import { site } from '@/lib/site';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'CryptoAgg: Compare Crypto Cards',
    short_name: 'CryptoAgg',
    description: site.description,
    start_url: '/',
    display: 'standalone',
    background_color: '#060708',
    theme_color: '#060708',
    icons: [
      { src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' },
      { src: '/brand/logo-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/brand/logo-512.png', sizes: '512x512', type: 'image/png' },
    ],
  };
}
