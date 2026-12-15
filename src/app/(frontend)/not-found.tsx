import type { Metadata } from 'next';

import { NotFoundView } from '@/components/system/NotFoundView';
import { getExperienceConfig } from '@/lib/cms';
import {
  buildPageMetadata,
  DEFAULT_EXPERIENCE_IDENTITY,
  SYSTEM_NOT_FOUND_COPY,
} from '@/lib/seo';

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

export default async function NotFoundPage() {
  const experienceConfig = await getExperienceConfig();

  return <NotFoundView experienceConfig={experienceConfig} />;
}
