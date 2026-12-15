import fs from 'node:fs';
import path from 'node:path';
import type { Payload } from 'payload';

import {
  FALLBACK_EXPERIENCE_CONFIG,
  FALLBACK_MEDIA,
  FALLBACK_PAGES,
  FALLBACK_PRIVACY_BLOCK,
  FALLBACK_SCENES,
  FALLBACK_SPATIAL_BLOCK,
} from '../lib/cms-fallback';
import type { Media, Scene } from '../payload-types';

interface MediaSeedSpec {
  readonly filename: string;
  readonly alt: string;
  readonly isDecorative: boolean;
  readonly caption: string;
}

const MEDIA_SEED_ITEMS: ReadonlyArray<MediaSeedSpec> = [
  {
    filename: 'launchpad-backplate.webp',
    alt: FALLBACK_MEDIA.launchpadBackplate.alt,
    isDecorative: false,
    caption: 'SCENE-01 Launchpad photorealistic 16:9 horizon backplate (Y=0)',
  },
  {
    filename: 'og-smallinvasion.jpg',
    alt: FALLBACK_MEDIA.ogShareCard.alt,
    isDecorative: false,
    caption: '1200x630 Open Graph and Twitter social share card',
  },
  {
    filename: 'earth-orbit-surface.webp',
    alt: FALLBACK_MEDIA.earthOrbitSurface.alt,
    isDecorative: false,
    caption: 'SCENE-03..05 Orbital Earth sphere surface map',
  },
  {
    filename: 'smallinvasion-logo.svg',
    alt: 'SMALLINVASION creative engineering studio wordmark',
    isDecorative: false,
    caption: 'Top-left HUD clean vector wordmark (112x63 desktop, 90x50 mobile)',
  },
  {
    filename: 'mascot-rigged.svg',
    alt: 'SMALLINVASION telemetry crew companion mascot badge',
    isDecorative: true,
    caption: 'Bottom-left HUD rigged companion mascot (44x58 desktop, 40x53 mobile)',
  },
  {
    filename: 'mission-patch-emblem.svg',
    alt: 'SMALLINVASION rocket hull mission service hatch emblem SI-01',
    isDecorative: false,
    caption: 'Tactical mission service hatch emblem SI-01 // CREW',
  },
  {
    filename: 'hud-sound-wave.svg',
    alt: 'Spatial audio waveform status vector icon',
    isDecorative: true,
    caption: 'Top-right HUD audio toggle waveform icon',
  },
  {
    filename: 'hud-transmit-icon.svg',
    alt: 'Direct uplink transmission trigger directional vector icon',
    isDecorative: true,
    caption: 'Transmit terminal trigger icon',
  },
  {
    filename: 'hud-reticle.svg',
    alt: 'Tactical aerospace calibration reticle vector',
    isDecorative: true,
    caption: 'Calibration reticle for HUD and Transmit modal header',
  },
  {
    filename: 'hud-phase-markers.svg',
    alt: 'Five-altitude flight phase markers rail track',
    isDecorative: true,
    caption: 'Right vertical altitude rail phase indicators',
  },
];

async function upsertMedia(
  payload: Payload,
  publicMediaDir: string,
  spec: MediaSeedSpec,
): Promise<Media> {
  const existing = await payload.find({
    collection: 'media',
    where: { filename: { equals: spec.filename } },
    limit: 1,
    overrideAccess: true,
  });

  const existingDoc = existing.docs[0];
  if (existingDoc) {
    return payload.update({
      collection: 'media',
      id: existingDoc.id,
      overrideAccess: true,
      context: { disableRevalidate: true },
      data: {
        alt: spec.alt,
        isDecorative: spec.isDecorative,
        caption: spec.caption,
      },
    });
  }

  const filePath = path.resolve(publicMediaDir, spec.filename);
  if (!fs.existsSync(filePath)) {
    throw new Error(`Missing required seed media asset: ${filePath}`);
  }

  return payload.create({
    collection: 'media',
    overrideAccess: true,
    context: { disableRevalidate: true },
    data: {
      alt: spec.alt,
      isDecorative: spec.isDecorative,
      caption: spec.caption,
    },
    filePath,
  });
}

async function upsertScenes(payload: Payload): Promise<Scene[]> {
  const docs: Scene[] = [];

  for (const scene of FALLBACK_SCENES) {
    const existing = await payload.find({
      collection: 'scenes',
      where: { sceneId: { equals: scene.id } },
      limit: 1,
      overrideAccess: true,
    });

    const data = {
      sceneId: scene.id,
      order: scene.order,
      sceneCode: scene.sceneCode,
      anchor: scene.anchor,
      phaseName: scene.phaseName,
      headingLevel: scene.headingLevel,
      altitudeDisplay: scene.altitudeDisplay,
      velocityDisplay: scene.velocityDisplay,
      disciplineTag: scene.disciplineTag,
      headline: scene.headline,
      subline: scene.subline,
      ctaLabel: scene.ctaLabel ?? null,
      ctaKicker: scene.ctaKicker ?? null,
      srOnlyDescription: scene.srOnlyDescription,
      ariaLabel: scene.ariaLabel,
    };

    const existingDoc = existing.docs[0];
    if (existingDoc) {
      const updated = await payload.update({
        collection: 'scenes',
        id: existingDoc.id,
        overrideAccess: true,
        context: { disableRevalidate: true },
        data,
      });
      docs.push(updated);
    } else {
      const created = await payload.create({
        collection: 'scenes',
        overrideAccess: true,
        context: { disableRevalidate: true },
        data,
      });
      docs.push(created);
    }
  }

  return docs;
}

async function upsertAdminUser(payload: Payload): Promise<void> {
  const email =
    process.env.SEED_ADMIN_EMAIL?.trim() || 'admin@smallinvasion.com';
  const password = process.env.SEED_ADMIN_PASSWORD?.trim();

  if (!password || password.length < 8) {
    console.warn(
      '[seed] SEED_ADMIN_PASSWORD missing or < 8 chars; skipping admin user creation.',
    );
    return;
  }

  if (password === 'CHANGE_ME') {
    console.warn(
      '[seed] SEED_ADMIN_PASSWORD is still set to CHANGE_ME; replace immediately before production launch.',
    );
  }

  const existing = await payload.find({
    collection: 'users',
    where: { email: { equals: email } },
    limit: 1,
    overrideAccess: true,
  });

  if (existing.docs[0]) {
    console.log(`[seed] Admin user already exists: ${email}`);
    return;
  }

  await payload.create({
    collection: 'users',
    overrideAccess: true,
    context: { disableRevalidate: true },
    data: {
      name: 'SMALLINVASION Admin',
      email,
      password,
      role: 'admin',
    },
  });
  console.log(`[seed] Created initial admin user: ${email}`);
}

async function upsertPages(
  payload: Payload,
  backplateId: number,
  earthMapId: number,
  ogShareId: number,
  sceneIds: number[],
): Promise<void> {
  const homeContract = FALLBACK_PAGES.home;
  const homeData = {
    title: homeContract.title,
    slug: 'home' as const,
    _status: 'published' as const,
    layout: [
      {
        blockType: 'spatialExperience' as const,
        sectionId: FALLBACK_SPATIAL_BLOCK.sectionId,
        variant: FALLBACK_SPATIAL_BLOCK.variant ?? ('default' as const),
        backplateMedia: backplateId,
        earthMapMedia: earthMapId,
        canvasAriaLabel: FALLBACK_SPATIAL_BLOCK.canvasAriaLabel,
        fallbackHeadline: FALLBACK_SPATIAL_BLOCK.fallbackHeadline,
        fallbackSubline: FALLBACK_SPATIAL_BLOCK.fallbackSubline,
        scenes: sceneIds,
      },
    ],
    seo: {
      metaTitle: homeContract.seo.metaTitle,
      metaDescription: homeContract.seo.metaDescription,
      ogTitle: homeContract.seo.ogTitle ?? homeContract.seo.metaTitle,
      ogDescription:
        homeContract.seo.ogDescription ?? homeContract.seo.metaDescription,
      ogImage: ogShareId,
      canonicalUrl: homeContract.seo.canonicalUrl ?? 'https://smallinvasion.com',
      noIndex: Boolean(homeContract.seo.noIndex),
      noFollow: Boolean(homeContract.seo.noFollow),
    },
  };

  const existingHome = await payload.find({
    collection: 'pages',
    where: { slug: { equals: 'home' } },
    limit: 1,
    overrideAccess: true,
  });

  if (existingHome.docs[0]) {
    await payload.update({
      collection: 'pages',
      id: existingHome.docs[0].id,
      overrideAccess: true,
      context: { disableRevalidate: true },
      data: homeData,
    });
  } else {
    await payload.create({
      collection: 'pages',
      overrideAccess: true,
      context: { disableRevalidate: true },
      data: homeData,
    });
  }

  const privacyContract = FALLBACK_PAGES.privacy;
  const privacyData = {
    title: privacyContract.title,
    slug: 'privacy' as const,
    _status: 'published' as const,
    layout: [
      {
        blockType: 'legalDocument' as const,
        sectionId: FALLBACK_PRIVACY_BLOCK.sectionId,
        variant: FALLBACK_PRIVACY_BLOCK.variant ?? ('inverted' as const),
        eyebrow: FALLBACK_PRIVACY_BLOCK.eyebrow,
        headline: FALLBACK_PRIVACY_BLOCK.headline,
        lead: FALLBACK_PRIVACY_BLOCK.lead,
        sections: FALLBACK_PRIVACY_BLOCK.sections.map((section) => ({
          sectionCode: section.sectionCode,
          heading: section.heading,
          paragraphs: section.paragraphs.map((paragraph) => ({
            text: paragraph.text,
          })),
        })),
        primaryCta: {
          label: FALLBACK_PRIVACY_BLOCK.primaryCta.label,
          type: FALLBACK_PRIVACY_BLOCK.primaryCta.type,
          href: FALLBACK_PRIVACY_BLOCK.primaryCta.href,
          newTab: Boolean(FALLBACK_PRIVACY_BLOCK.primaryCta.newTab),
        },
        secondaryCtaLabel: FALLBACK_PRIVACY_BLOCK.secondaryCtaLabel,
      },
    ],
    seo: {
      metaTitle: privacyContract.seo.metaTitle,
      metaDescription: privacyContract.seo.metaDescription,
      ogTitle: privacyContract.seo.ogTitle ?? privacyContract.seo.metaTitle,
      ogDescription:
        privacyContract.seo.ogDescription ??
        privacyContract.seo.metaDescription,
      ogImage: ogShareId,
      canonicalUrl:
        privacyContract.seo.canonicalUrl ?? 'https://smallinvasion.com/privacy',
      noIndex: Boolean(privacyContract.seo.noIndex),
      noFollow: Boolean(privacyContract.seo.noFollow),
    },
  };

  const existingPrivacy = await payload.find({
    collection: 'pages',
    where: { slug: { equals: 'privacy' } },
    limit: 1,
    overrideAccess: true,
  });

  if (existingPrivacy.docs[0]) {
    await payload.update({
      collection: 'pages',
      id: existingPrivacy.docs[0].id,
      overrideAccess: true,
      context: { disableRevalidate: true },
      data: privacyData,
    });
  } else {
    await payload.create({
      collection: 'pages',
      overrideAccess: true,
      context: { disableRevalidate: true },
      data: privacyData,
    });
  }
}

async function seedExperienceConfig(
  payload: Payload,
  ogShareId: number,
): Promise<void> {
  const cfg = FALLBACK_EXPERIENCE_CONFIG;

  await payload.updateGlobal({
    slug: 'experience-config',
    overrideAccess: true,
    context: { disableRevalidate: true },
    data: {
      studioName: cfg.studioName,
      studioTagline: cfg.studioTagline,
      establishedYear: cfg.establishedYear,
      canonicalDomain: cfg.canonicalDomain,
      publicContactEmail: cfg.publicContactEmail,
      legalEntityDetails: cfg.legalEntityDetails,
      defaultAudioMuted: cfg.defaultAudioMuted,
      preloader: {
        statusLabel: cfg.preloader.statusLabel,
        shortStatusLabel: cfg.preloader.shortStatusLabel,
        readyLabel: cfg.preloader.readyLabel,
        ariaLabel: cfg.preloader.ariaLabel,
      },
      hud: {
        topLeft: {
          logoAlt: cfg.hud.topLeft.logoAlt,
          returnHomeAriaLabel: cfg.hud.topLeft.returnHomeAriaLabel,
        },
        topRight: {
          soundMutedLabel: cfg.hud.topRight.soundMutedLabel,
          soundActiveLabel: cfg.hud.topRight.soundActiveLabel,
          soundMuteAriaLabel: cfg.hud.topRight.soundMuteAriaLabel,
          soundUnmuteAriaLabel: cfg.hud.topRight.soundUnmuteAriaLabel,
          transmitLabel: cfg.hud.topRight.transmitLabel,
          transmitAriaLabel: cfg.hud.topRight.transmitAriaLabel,
        },
        bottomLeft: {
          altitudePrefix: cfg.hud.bottomLeft.altitudePrefix,
          velocityPrefix: cfg.hud.bottomLeft.velocityPrefix,
          companionCode: cfg.hud.bottomLeft.companionCode,
        },
        bottomRight: {
          navAriaLabel: cfg.hud.bottomRight.navAriaLabel,
          keyboardHint: cfg.hud.bottomRight.keyboardHint,
          phaseCounterSeparator: cfg.hud.bottomRight.phaseCounterSeparator,
        },
      },
      transmitTerminal: {
        eyebrow: cfg.transmitTerminal.eyebrow,
        heading: cfg.transmitTerminal.heading,
        subline: cfg.transmitTerminal.subline,
        closeLabel: cfg.transmitTerminal.closeLabel,
        closeAriaLabel: cfg.transmitTerminal.closeAriaLabel,
        fields: {
          senderName: { ...cfg.transmitTerminal.fields.senderName },
          workEmail: { ...cfg.transmitTerminal.fields.workEmail },
          companyName: { ...cfg.transmitTerminal.fields.companyName },
          missionBrief: { ...cfg.transmitTerminal.fields.missionBrief },
          gdprAccepted: { ...cfg.transmitTerminal.fields.gdprAccepted },
        },
        actions: { ...cfg.transmitTerminal.actions },
        states: { ...cfg.transmitTerminal.states },
        directDispatchPrefix: cfg.transmitTerminal.directDispatchPrefix,
        zeroCaptchaNote: cfg.transmitTerminal.zeroCaptchaNote,
      },
      accessibility: { ...cfg.accessibility },
      systemPages: {
        notFound: { ...cfg.systemPages.notFound },
        privacyNav: { ...cfg.systemPages.privacyNav },
        alertBanner: { ...cfg.systemPages.alertBanner },
      },
      svgLabels: {
        logo: { ...cfg.svgLabels.logo },
        mascot: { ...cfg.svgLabels.mascot },
        missionPatch: { ...cfg.svgLabels.missionPatch },
        soundWave: { ...cfg.svgLabels.soundWave },
        transmitIcon: { ...cfg.svgLabels.transmitIcon },
        reticle: { ...cfg.svgLabels.reticle },
        phaseMarkers: { ...cfg.svgLabels.phaseMarkers },
      },
      defaultSeo: {
        metaTitle: cfg.defaultSeo.metaTitle,
        metaDescription: cfg.defaultSeo.metaDescription,
        ogTitle: cfg.defaultSeo.ogTitle ?? cfg.defaultSeo.metaTitle,
        ogDescription:
          cfg.defaultSeo.ogDescription ?? cfg.defaultSeo.metaDescription,
        ogImage: ogShareId,
        canonicalUrl: cfg.defaultSeo.canonicalUrl ?? cfg.canonicalDomain,
        noIndex: Boolean(cfg.defaultSeo.noIndex),
        noFollow: Boolean(cfg.defaultSeo.noFollow),
      },
    },
  });
}

export async function runSeed(): Promise<void> {
  const { loadEnv } = await import('payload/node');
  loadEnv();

  const [{ getPayload }, { default: configPromise }] = await Promise.all([
    import('payload'),
    import('../payload.config'),
  ]);

  const payload = await getPayload({ config: configPromise });
  const publicMediaDir = path.resolve(process.cwd(), 'public/media');

  try {
    console.log('[seed] Upserting optimized media assets from public/media...');
    const mediaMap = new Map<string, Media>();
    for (const spec of MEDIA_SEED_ITEMS) {
      const doc = await upsertMedia(payload, publicMediaDir, spec);
      mediaMap.set(spec.filename, doc);
    }

    const backplate = mediaMap.get('launchpad-backplate.webp');
    const earthMap = mediaMap.get('earth-orbit-surface.webp');
    const ogShare = mediaMap.get('og-smallinvasion.jpg');
    if (!backplate || !earthMap || !ogShare) {
      throw new Error(
        'Required backplate, earth surface, or OG share media failed to seed.',
      );
    }

    console.log('[seed] Upserting 5 locked spatial scenes (SCENE-01..SCENE-05)...');
    const scenes = await upsertScenes(payload);
    const sceneIds = scenes.map((s) => s.id);

    console.log('[seed] Upserting published pages (home, privacy)...');
    await upsertPages(payload, backplate.id, earthMap.id, ogShare.id, sceneIds);

    console.log('[seed] Updating global ExperienceConfig...');
    await seedExperienceConfig(payload, ogShare.id);

    console.log('[seed] Checking initial admin user...');
    await upsertAdminUser(payload);

    console.log('[seed] 100% Content & Media Seed completed successfully.');
  } finally {
    await payload.destroy();
  }
}

runSeed()
  .then(() => {
    process.exit(0);
  })
  .catch((error: unknown) => {
    console.error('[seed] Failed:', error);
    process.exit(1);
  });
