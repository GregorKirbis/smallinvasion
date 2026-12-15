import type { MetadataRoute } from 'next';

import { DEFAULT_EXPERIENCE_IDENTITY, DEFAULT_SITE_SEO } from '@/lib/seo';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${DEFAULT_EXPERIENCE_IDENTITY.studioName} — ${DEFAULT_EXPERIENCE_IDENTITY.studioTagline}`,
    short_name: DEFAULT_EXPERIENCE_IDENTITY.studioName,
    description: DEFAULT_SITE_SEO.metaDescription,
    start_url: '/',
    display: 'standalone',
    icons: [
      {
        src: '/favicon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
        purpose: 'any',
      },
      {
        src: '/favicon-192x192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/favicon-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
    ],
  };
}
