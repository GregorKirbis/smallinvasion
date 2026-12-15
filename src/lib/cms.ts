import { unstable_cache } from 'next/cache';
import { PHASE_PRODUCTION_BUILD } from 'next/constants';
import configPromise from '@payload-config';
import { getPayload } from 'payload';

import type {
  CmsMediaAsset,
  ExperienceConfigContract,
  LegalDocumentBlockContract,
  PageDocumentContract,
  PageSectionBlock,
  SemanticSurfaceVariant,
  SpatialExperienceBlockContract,
  SpatialSceneContract,
  SpatialSceneOrder,
  TransmissionRecordContract,
} from '@contracts';
import type {
  ExperienceConfig as PayloadExperienceConfig,
  LegalDocumentBlockFields,
  Media as PayloadMedia,
  Page as PayloadPage,
  Scene as PayloadScene,
  SpatialExperienceBlockFields,
} from '@/payload-types';
import { CACHE_TAGS } from '@/hooks/revalidate';
import {
  FALLBACK_EXPERIENCE_CONFIG,
  FALLBACK_MEDIA,
  FALLBACK_PAGES,
  FALLBACK_SCENES,
} from './cms-fallback';

const UNSEEDED_ERROR_CODE = 'SMALLINVASION_CMS_UNSEEDED';

export function isOfflineCiBuild(): boolean {
  const dbUri = process.env.DATABASE_URI?.trim() ?? '';
  return (
    process.env.NEXT_PHASE === PHASE_PRODUCTION_BUILD ||
    dbUri.length === 0 ||
    dbUri.includes('offline:')
  );
}

function normalizeMimeType(
  mime?: string | null,
): CmsMediaAsset['mimeType'] {
  if (
    mime === 'image/webp' ||
    mime === 'image/avif' ||
    mime === 'image/jpeg' ||
    mime === 'image/svg+xml'
  ) {
    return mime;
  }
  return undefined;
}

function normalizeSceneOrder(order: number): SpatialSceneOrder {
  if (order === 1 || order === 2 || order === 3 || order === 4 || order === 5) {
    return order;
  }
  return 1;
}

function normalizeVariant(
  variant?: string | null,
  fallback: SemanticSurfaceVariant = 'default',
): SemanticSurfaceVariant {
  if (variant === 'default' || variant === 'inverted' || variant === 'accent') {
    return variant;
  }
  return fallback;
}

function mapPayloadMedia(
  media: number | PayloadMedia | null | undefined,
  fallback: CmsMediaAsset,
): CmsMediaAsset {
  if (!media || typeof media === 'number') {
    return fallback;
  }

  const resolvedUrl =
    media.url?.trim() ||
    (media.filename ? `/media/${media.filename}` : fallback.url);

  return {
    id: String(media.id),
    url: resolvedUrl,
    alt: media.alt?.trim() || fallback.alt,
    width: typeof media.width === 'number' && media.width > 0 ? media.width : fallback.width,
    height: typeof media.height === 'number' && media.height > 0 ? media.height : fallback.height,
    mimeType: normalizeMimeType(media.mimeType) ?? fallback.mimeType,
    focalX: typeof media.focalX === 'number' ? media.focalX : fallback.focalX,
    focalY: typeof media.focalY === 'number' ? media.focalY : fallback.focalY,
    isDecorative: Boolean(media.isDecorative),
  };
}

function mapPayloadScene(doc: PayloadScene): SpatialSceneContract {
  return {
    id: doc.sceneId,
    order: normalizeSceneOrder(doc.order),
    sceneCode: doc.sceneCode,
    anchor: doc.anchor,
    phaseName: doc.phaseName,
    altitudeDisplay: doc.altitudeDisplay,
    velocityDisplay: doc.velocityDisplay,
    disciplineTag: doc.disciplineTag,
    headingLevel: doc.headingLevel,
    headline: doc.headline,
    subline: doc.subline,
    ctaLabel: doc.ctaLabel ?? null,
    ctaKicker: doc.ctaKicker ?? null,
    srOnlyDescription: doc.srOnlyDescription,
    ariaLabel: doc.ariaLabel,
  };
}

function mapSpatialBlock(
  block: SpatialExperienceBlockFields,
  orderedScenes: ReadonlyArray<SpatialSceneContract>,
  index: number,
): SpatialExperienceBlockContract {
  const populatedScenes: SpatialSceneContract[] = [];
  for (const item of block.scenes ?? []) {
    if (typeof item !== 'number') {
      populatedScenes.push(mapPayloadScene(item));
    }
  }
  populatedScenes.sort((a, b) => a.order - b.order);

  const resolvedScenes =
    populatedScenes.length === orderedScenes.length
      ? populatedScenes
      : orderedScenes;

  return {
    id: block.id ?? `spatial-experience-${index}`,
    blockType: 'spatialExperience',
    sectionId: block.sectionId,
    variant: normalizeVariant(block.variant, 'default'),
    backplateMedia: mapPayloadMedia(
      block.backplateMedia,
      FALLBACK_MEDIA.launchpadBackplate,
    ),
    earthMapMedia: mapPayloadMedia(
      block.earthMapMedia,
      FALLBACK_MEDIA.earthOrbitSurface,
    ),
    canvasAriaLabel: block.canvasAriaLabel,
    fallbackHeadline: block.fallbackHeadline,
    fallbackSubline: block.fallbackSubline,
    scenes: resolvedScenes,
  };
}

function mapLegalBlock(
  block: LegalDocumentBlockFields,
  index: number,
): LegalDocumentBlockContract {
  return {
    id: block.id ?? `legal-document-${index}`,
    blockType: 'legalDocument',
    sectionId: block.sectionId,
    variant: normalizeVariant(block.variant, 'inverted'),
    eyebrow: block.eyebrow,
    headline: block.headline,
    lead: block.lead,
    sections: (block.sections ?? []).map((sec, sIdx) => ({
      id: sec.id ?? `section-${sIdx + 1}`,
      sectionCode: sec.sectionCode,
      heading: sec.heading,
      paragraphs: (sec.paragraphs ?? []).map((para, pIdx) => ({
        id: para.id ?? `paragraph-${sIdx + 1}-${pIdx + 1}`,
        text: para.text,
      })),
    })),
    primaryCta: {
      label: block.primaryCta.label,
      type: block.primaryCta.type,
      href: block.primaryCta.href,
      newTab: Boolean(block.primaryCta.newTab),
    },
    secondaryCtaLabel: block.secondaryCtaLabel,
  };
}

function mapPayloadPage(
  doc: PayloadPage,
  orderedScenes: ReadonlyArray<SpatialSceneContract>,
): PageDocumentContract {
  const layout: PageSectionBlock[] = [];

  for (const [idx, block] of (doc.layout ?? []).entries()) {
    if (block.blockType === 'spatialExperience') {
      layout.push(mapSpatialBlock(block, orderedScenes, idx));
    } else if (block.blockType === 'legalDocument') {
      layout.push(mapLegalBlock(block, idx));
    }
  }

  return {
    id: String(doc.id),
    title: doc.title,
    slug: doc.slug,
    layout,
    seo: {
      metaTitle: doc.seo.metaTitle,
      metaDescription: doc.seo.metaDescription,
      ogTitle: doc.seo.ogTitle ?? undefined,
      ogDescription: doc.seo.ogDescription ?? undefined,
      ogImage: doc.seo.ogImage
        ? mapPayloadMedia(doc.seo.ogImage, FALLBACK_MEDIA.ogShareCard)
        : FALLBACK_MEDIA.ogShareCard,
      canonicalUrl: doc.seo.canonicalUrl ?? undefined,
      noIndex: Boolean(doc.seo.noIndex),
      noFollow: Boolean(doc.seo.noFollow),
    },
  };
}

function mapPayloadExperienceConfig(
  doc: PayloadExperienceConfig,
): ExperienceConfigContract {
  return {
    studioName: doc.studioName,
    studioTagline: doc.studioTagline,
    establishedYear: doc.establishedYear,
    canonicalDomain: doc.canonicalDomain,
    publicContactEmail: doc.publicContactEmail,
    legalEntityDetails: doc.legalEntityDetails,
    defaultAudioMuted: true,
    preloader: {
      statusLabel: doc.preloader.statusLabel,
      shortStatusLabel: doc.preloader.shortStatusLabel,
      readyLabel: doc.preloader.readyLabel,
      ariaLabel: doc.preloader.ariaLabel,
    },
    hud: {
      topLeft: {
        logoAlt: doc.hud.topLeft.logoAlt,
        returnHomeAriaLabel: doc.hud.topLeft.returnHomeAriaLabel,
      },
      topRight: {
        soundMutedLabel: doc.hud.topRight.soundMutedLabel,
        soundActiveLabel: doc.hud.topRight.soundActiveLabel,
        soundMuteAriaLabel: doc.hud.topRight.soundMuteAriaLabel,
        soundUnmuteAriaLabel: doc.hud.topRight.soundUnmuteAriaLabel,
        transmitLabel: doc.hud.topRight.transmitLabel,
        transmitAriaLabel: doc.hud.topRight.transmitAriaLabel,
      },
      bottomLeft: {
        altitudePrefix: doc.hud.bottomLeft.altitudePrefix,
        velocityPrefix: doc.hud.bottomLeft.velocityPrefix,
        companionCode: doc.hud.bottomLeft.companionCode,
      },
      bottomRight: {
        navAriaLabel: doc.hud.bottomRight.navAriaLabel,
        keyboardHint: doc.hud.bottomRight.keyboardHint,
        phaseCounterSeparator: doc.hud.bottomRight.phaseCounterSeparator,
      },
    },
    transmitTerminal: {
      eyebrow: doc.transmitTerminal.eyebrow,
      heading: doc.transmitTerminal.heading,
      subline: doc.transmitTerminal.subline,
      closeLabel: doc.transmitTerminal.closeLabel,
      closeAriaLabel: doc.transmitTerminal.closeAriaLabel,
      fields: {
        senderName: {
          label: doc.transmitTerminal.fields.senderName.label,
          placeholder: doc.transmitTerminal.fields.senderName.placeholder,
          validationError:
            doc.transmitTerminal.fields.senderName.validationError,
        },
        workEmail: {
          label: doc.transmitTerminal.fields.workEmail.label,
          placeholder: doc.transmitTerminal.fields.workEmail.placeholder,
          validationError: doc.transmitTerminal.fields.workEmail.validationError,
        },
        companyName: {
          label: doc.transmitTerminal.fields.companyName.label,
          placeholder: doc.transmitTerminal.fields.companyName.placeholder,
          validationError:
            doc.transmitTerminal.fields.companyName.validationError,
        },
        missionBrief: {
          label: doc.transmitTerminal.fields.missionBrief.label,
          placeholder: doc.transmitTerminal.fields.missionBrief.placeholder,
          validationError:
            doc.transmitTerminal.fields.missionBrief.validationError,
        },
        gdprAccepted: {
          label: doc.transmitTerminal.fields.gdprAccepted.label,
          privacyLinkLabel:
            doc.transmitTerminal.fields.gdprAccepted.privacyLinkLabel,
          privacyHref: doc.transmitTerminal.fields.gdprAccepted.privacyHref,
          validationError:
            doc.transmitTerminal.fields.gdprAccepted.validationError,
        },
      },
      actions: {
        submitIdle: doc.transmitTerminal.actions.submitIdle,
        submitPending: doc.transmitTerminal.actions.submitPending,
        retry: doc.transmitTerminal.actions.retry,
        returnToOrbit: doc.transmitTerminal.actions.returnToOrbit,
      },
      states: {
        successEyebrow: doc.transmitTerminal.states.successEyebrow,
        successHeading: doc.transmitTerminal.states.successHeading,
        successBody: doc.transmitTerminal.states.successBody,
        errorBanner: doc.transmitTerminal.states.errorBanner,
      },
      directDispatchPrefix: doc.transmitTerminal.directDispatchPrefix,
      zeroCaptchaNote: doc.transmitTerminal.zeroCaptchaNote,
    },
    accessibility: {
      skipToMirrorLabel: doc.accessibility.skipToMirrorLabel,
      reducedMotionBadge: doc.accessibility.reducedMotionBadge,
      keyboardHelp: doc.accessibility.keyboardHelp,
      semanticMirrorAriaLabel: doc.accessibility.semanticMirrorAriaLabel,
      privacyMirrorLinkLabel: doc.accessibility.privacyMirrorLinkLabel,
    },
    systemPages: {
      notFound: {
        eyebrow: doc.systemPages.notFound.eyebrow,
        heading: doc.systemPages.notFound.heading,
        subline: doc.systemPages.notFound.subline,
        primaryCta: doc.systemPages.notFound.primaryCta,
        secondaryCta: doc.systemPages.notFound.secondaryCta,
        statusCodeLabel: doc.systemPages.notFound.statusCodeLabel,
      },
      privacyNav: {
        eyebrow: doc.systemPages.privacyNav.eyebrow,
        returnCta: doc.systemPages.privacyNav.returnCta,
        transmitCta: doc.systemPages.privacyNav.transmitCta,
      },
      alertBanner: {
        dismissAriaLabel: doc.systemPages.alertBanner.dismissAriaLabel,
      },
    },
    svgLabels: {
      logo: {
        title: doc.svgLabels.logo.title,
        description: doc.svgLabels.logo.description,
      },
      mascot: {
        title: doc.svgLabels.mascot.title,
        description: doc.svgLabels.mascot.description,
      },
      missionPatch: {
        title: doc.svgLabels.missionPatch.title,
        description: doc.svgLabels.missionPatch.description,
      },
      soundWave: {
        title: doc.svgLabels.soundWave.title,
        description: doc.svgLabels.soundWave.description,
      },
      transmitIcon: {
        title: doc.svgLabels.transmitIcon.title,
        description: doc.svgLabels.transmitIcon.description,
      },
      reticle: {
        title: doc.svgLabels.reticle.title,
        description: doc.svgLabels.reticle.description,
      },
      phaseMarkers: {
        title: doc.svgLabels.phaseMarkers.title,
        description: doc.svgLabels.phaseMarkers.description,
      },
    },
    defaultSeo: {
      metaTitle: doc.defaultSeo.metaTitle,
      metaDescription: doc.defaultSeo.metaDescription,
      ogTitle: doc.defaultSeo.ogTitle ?? undefined,
      ogDescription: doc.defaultSeo.ogDescription ?? undefined,
      ogImage: doc.defaultSeo.ogImage
        ? mapPayloadMedia(doc.defaultSeo.ogImage, FALLBACK_MEDIA.ogShareCard)
        : FALLBACK_MEDIA.ogShareCard,
      canonicalUrl: doc.defaultSeo.canonicalUrl ?? undefined,
      noIndex: Boolean(doc.defaultSeo.noIndex),
      noFollow: Boolean(doc.defaultSeo.noFollow),
    },
  };
}

export async function getAllScenes(): Promise<ReadonlyArray<SpatialSceneContract>> {
  if (isOfflineCiBuild()) {
    return FALLBACK_SCENES;
  }

  const cachedScenes = unstable_cache(
    async (): Promise<ReadonlyArray<SpatialSceneContract>> => {
      const payload = await getPayload({ config: configPromise });
      const result = await payload.find({
        collection: 'scenes',
        sort: 'order',
        limit: 5,
        depth: 0,
      });

      if (result.docs.length < 5) {
        throw new Error(UNSEEDED_ERROR_CODE);
      }

      return result.docs.map(mapPayloadScene);
    },
    ['cms-scenes-all'],
    {
      tags: [CACHE_TAGS.scenes],
      revalidate: 3600,
    },
  );

  try {
    return await cachedScenes();
  } catch {
    return FALLBACK_SCENES;
  }
}

export async function getPublishedPageBySlug(
  slug: 'home' | 'privacy',
): Promise<PageDocumentContract> {
  if (isOfflineCiBuild()) {
    return FALLBACK_PAGES[slug];
  }

  const orderedScenes = slug === 'home' ? await getAllScenes() : FALLBACK_SCENES;

  const cachedPage = unstable_cache(
    async (): Promise<PageDocumentContract> => {
      const payload = await getPayload({ config: configPromise });
      const result = await payload.find({
        collection: 'pages',
        where: {
          and: [
            { slug: { equals: slug } },
            { _status: { equals: 'published' } },
          ],
        },
        depth: 2,
        limit: 1,
      });

      const doc = result.docs[0];
      if (!doc || !doc.layout || doc.layout.length === 0) {
        throw new Error(UNSEEDED_ERROR_CODE);
      }

      return mapPayloadPage(doc, orderedScenes);
    },
    [`cms-page-${slug}`],
    {
      tags: [CACHE_TAGS.page(slug), CACHE_TAGS.scenes],
      revalidate: 3600,
    },
  );

  try {
    return await cachedPage();
  } catch {
    return FALLBACK_PAGES[slug];
  }
}

export async function getExperienceConfig(): Promise<ExperienceConfigContract> {
  if (isOfflineCiBuild()) {
    return FALLBACK_EXPERIENCE_CONFIG;
  }

  const cachedConfig = unstable_cache(
    async (): Promise<ExperienceConfigContract> => {
      const payload = await getPayload({ config: configPromise });
      const doc = await payload.findGlobal({
        slug: 'experience-config',
        depth: 2,
      });

      if (!doc || !doc.studioName) {
        throw new Error(UNSEEDED_ERROR_CODE);
      }

      return mapPayloadExperienceConfig(doc);
    },
    ['cms-experience-config'],
    {
      tags: [CACHE_TAGS.experienceConfig],
      revalidate: 3600,
    },
  );

  try {
    return await cachedConfig();
  } catch {
    return FALLBACK_EXPERIENCE_CONFIG;
  }
}

export async function createTransmissionRecord(
  input: Omit<TransmissionRecordContract, 'id' | 'submittedAt'>,
): Promise<TransmissionRecordContract> {
  if (isOfflineCiBuild()) {
    throw new Error('Cannot write transmission record during offline CI build.');
  }

  const payload = await getPayload({ config: configPromise });
  const submittedAt = new Date().toISOString();

  const created = await payload.create({
    collection: 'transmissions',
    overrideAccess: true,
    data: {
      senderName: input.senderName,
      workEmail: input.workEmail,
      companyName: input.companyName,
      missionBrief: input.missionBrief,
      sourceTrigger: input.sourceTrigger,
      gdprAccepted: input.gdprAccepted,
      submittedAt,
      deliveryStatus: input.deliveryStatus,
      triageStatus: input.triageStatus,
    },
  });

  return {
    id: String(created.id),
    senderName: created.senderName,
    workEmail: created.workEmail,
    companyName: created.companyName,
    missionBrief: created.missionBrief,
    sourceTrigger: created.sourceTrigger,
    gdprAccepted: created.gdprAccepted,
    submittedAt: created.submittedAt,
    deliveryStatus: created.deliveryStatus,
    triageStatus: created.triageStatus,
  };
}

export async function updateTransmissionDeliveryStatus(
  id: string,
  deliveryStatus: TransmissionRecordContract['deliveryStatus'],
): Promise<void> {
  if (isOfflineCiBuild()) {
    return;
  }

  const numericId = Number(id);
  if (!Number.isFinite(numericId)) {
    return;
  }

  const payload = await getPayload({ config: configPromise });
  await payload.update({
    collection: 'transmissions',
    id: numericId,
    overrideAccess: true,
    data: {
      deliveryStatus,
    },
  });
}
