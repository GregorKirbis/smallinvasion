import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { RenderBlocks } from '@/blocks/RenderBlocks';
import { getAllScenes, getExperienceConfig, getPublishedPageBySlug } from '@/lib/cms';
import {
  buildBreadcrumbJsonLd,
  buildPageMetadata,
  serializeJsonLd,
} from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const [page, experienceConfig] = await Promise.all([
    getPublishedPageBySlug('privacy'),
    getExperienceConfig(),
  ]);
  return buildPageMetadata(page?.seo ?? experienceConfig.defaultSeo, '/privacy');
}

export default async function PrivacyPage() {
  const [page, scenes, experienceConfig] = await Promise.all([
    getPublishedPageBySlug('privacy'),
    getAllScenes(),
    getExperienceConfig(),
  ]);

  if (!page || page.layout.length === 0) {
    notFound();
  }

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: experienceConfig.studioName, path: '/' },
    { name: page.title, path: '/privacy' },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(breadcrumbJsonLd),
        }}
      />
      <RenderBlocks
        blocks={page.layout}
        scenes={scenes}
        experienceConfig={experienceConfig}
      />
    </>
  );
}
