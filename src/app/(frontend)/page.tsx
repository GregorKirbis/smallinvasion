import type { Metadata } from 'next';

import type { SpatialExperienceBlockContract } from '../../../../block-contracts';
import { RenderBlocks } from '@/blocks/RenderBlocks';
import { getAllScenes, getExperienceConfig, getPublishedPageBySlug } from '@/lib/cms';
import { buildPageMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const [page, experienceConfig] = await Promise.all([
    getPublishedPageBySlug('home'),
    getExperienceConfig(),
  ]);
  return buildPageMetadata(page?.seo ?? experienceConfig.defaultSeo, '/');
}

export default async function HomePage() {
  const [page, scenes, experienceConfig] = await Promise.all([
    getPublishedPageBySlug('home'),
    getAllScenes(),
    getExperienceConfig(),
  ]);

  if (page && page.layout.length > 0) {
    return (
      <RenderBlocks
        blocks={page.layout}
        scenes={scenes}
        experienceConfig={experienceConfig}
      />
    );
  }

  const fallbackBlock: SpatialExperienceBlockContract = {
    id: 'home-spatial-experience',
    blockType: 'spatialExperience',
    sectionId: 'spatial-experience',
    backplateMedia: {
      id: 'launchpad-backplate',
      url: '/media/launchpad-backplate.webp',
      alt: experienceConfig.defaultSeo.ogImage?.alt ?? experienceConfig.studioName,
      width: 1920,
      height: 1080,
      mimeType: 'image/webp',
    },
    earthMapMedia: {
      id: 'earth-orbit-surface',
      url: '/media/earth-orbit-surface.webp',
      alt: experienceConfig.studioTagline,
      width: 1920,
      height: 1080,
      mimeType: 'image/webp',
    },
    canvasAriaLabel: experienceConfig.accessibility.semanticMirrorAriaLabel,
    fallbackHeadline: scenes[0]?.headline ?? experienceConfig.studioName,
    fallbackSubline: scenes[0]?.subline ?? experienceConfig.studioTagline,
    scenes,
  };

  return (
    <RenderBlocks
      blocks={[fallbackBlock]}
      scenes={scenes}
      experienceConfig={experienceConfig}
    />
  );
}
