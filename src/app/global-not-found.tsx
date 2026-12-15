import type { Metadata, Viewport } from 'next';

import './globals.css';
import { NotFoundView } from '@/components/system/NotFoundView';
import { getExperienceConfig } from '@/lib/cms';
import { fontVariablesClassName } from '@/lib/fonts';
import {
  buildPageMetadata,
  DEFAULT_EXPERIENCE_IDENTITY,
  SYSTEM_NOT_FOUND_COPY,
} from '@/lib/seo';

export const dynamic = 'force-dynamic';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export async function generateMetadata(): Promise<Metadata> {
  const experienceConfig = await getExperienceConfig();
  const notFoundCopy =
    experienceConfig.systemPages?.notFound ?? SYSTEM_NOT_FOUND_COPY;
  const studioName =
    experienceConfig.studioName || DEFAULT_EXPERIENCE_IDENTITY.studioName;

  return buildPageMetadata(
    {
      metaTitle: `404 — ${notFoundCopy.heading} | ${studioName}`,
      metaDescription: notFoundCopy.subline,
      noIndex: true,
      noFollow: true,
    },
    '/404',
  );
}

export default async function RootNotFoundPage() {
  const experienceConfig = await getExperienceConfig();

  return (
    <html
      lang="en"
      data-polarity="light"
      className={fontVariablesClassName}
      suppressHydrationWarning
    >
      <body>
        <NotFoundView experienceConfig={experienceConfig} />
      </body>
    </html>
  );
}
