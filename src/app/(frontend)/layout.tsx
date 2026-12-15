import type { Metadata, Viewport } from 'next';
import type * as React from 'react';

import '../globals.css';
import { getExperienceConfig } from '@/lib/cms';
import { fontVariablesClassName } from '@/lib/fonts';
import {
  buildOrganizationJsonLd,
  buildPageMetadata,
  DEFAULT_SITE_SEO,
  serializeJsonLd,
} from '@/lib/seo';

export async function generateMetadata(): Promise<Metadata> {
  const experienceConfig = await getExperienceConfig();
  return buildPageMetadata(experienceConfig.defaultSeo ?? DEFAULT_SITE_SEO, '/');
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default async function FrontendLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const experienceConfig = await getExperienceConfig();
  const organizationJsonLd = buildOrganizationJsonLd(experienceConfig);

  return (
    <html
      lang="en"
      data-polarity="light"
      className={fontVariablesClassName}
      suppressHydrationWarning
    >
      <head>
        <link
          rel="preload"
          as="image"
          href="/media/launchpad-backplate.webp"
          type="image/webp"
          fetchPriority="high"
        />
      </head>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: serializeJsonLd(organizationJsonLd),
          }}
        />
        {children}
      </body>
    </html>
  );
}
