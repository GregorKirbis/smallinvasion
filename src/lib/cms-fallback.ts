import type {
  CmsMediaAsset,
  ExperienceConfigContract,
  LegalDocumentBlockContract,
  PageDocumentContract,
  SpatialExperienceBlockContract,
  SpatialSceneContract,
} from '@contracts';

import {
  DEFAULT_EXPERIENCE_IDENTITY,
  DEFAULT_SITE_SEO,
  SYSTEM_NOT_FOUND_COPY,
} from './seo';

export const FALLBACK_MEDIA = {
  launchpadBackplate: {
    id: 'media-launchpad-backplate',
    url: '/media/launchpad-backplate.webp',
    alt: 'SMALLINVASION tactical launchpad horizon prior to orbital ascent',
    width: 1920,
    height: 1080,
    mimeType: 'image/webp',
    focalX: 50,
    focalY: 50,
    isDecorative: false,
  } satisfies CmsMediaAsset,
  earthOrbitSurface: {
    id: 'media-earth-orbit-surface',
    url: '/media/earth-orbit-surface.webp',
    alt: 'High-resolution Earth orbital curvature and atmospheric limb surface map',
    width: 1920,
    height: 1080,
    mimeType: 'image/webp',
    focalX: 50,
    focalY: 50,
    isDecorative: false,
  } satisfies CmsMediaAsset,
  ogShareCard: {
    id: 'media-og-smallinvasion',
    url: '/media/og-smallinvasion.jpg',
    alt: 'SMALLINVASION — Creative Engineering for Escape Velocity',
    width: 1200,
    height: 630,
    mimeType: 'image/jpeg',
    focalX: 50,
    focalY: 50,
    isDecorative: false,
  } satisfies CmsMediaAsset,
} as const;

export const FALLBACK_SCENES: ReadonlyArray<SpatialSceneContract> = [
  {
    id: 'SCENE-01',
    order: 1,
    sceneCode: '01',
    anchor: '#scene-01',
    phaseName: 'LAUNCHPAD',
    altitudeDisplay: '000.0 KM',
    velocityDisplay: 'MACH 0.0',
    disciplineTag: 'CREATIVE ENGINEERING STUDIO · EST. 2022',
    headingLevel: 'h1',
    headline: 'CREATIVE ENGINEERING FOR ESCAPE VELOCITY',
    subline:
      'Spatial WebGL flagships, SaaS architecture, and AI systems. Est. 2022.',
    ctaLabel: null,
    ctaKicker: null,
    srOnlyDescription:
      'Launchpad at 0 km altitude: SMALLINVASION creative engineering studio established in 2022 preparing for vertical ascent.',
    ariaLabel: 'Scene 01: Launchpad, 0 km altitude',
  },
  {
    id: 'SCENE-02',
    order: 2,
    sceneCode: '02',
    anchor: '#scene-02',
    phaseName: 'TROPOSPHERE',
    altitudeDisplay: '012.0 KM',
    velocityDisplay: 'MACH 3.4',
    disciplineTag: 'CUSTOM WEB · 3D, PORTALS & PLATFORMS',
    headingLevel: 'h2',
    headline: 'BESPOKE WEB. ZERO TEMPLATES.',
    subline:
      'From interactive 3D flagships to complex portals, engineered cleanly from scratch.',
    ctaLabel: null,
    ctaKicker: null,
    srOnlyDescription:
      'Troposphere breakthrough at 12 km altitude: custom interactive 3D websites, web platforms, and complex portals engineered cleanly from scratch without templates.',
    ariaLabel: 'Scene 02: Troposphere, 12 km altitude',
  },
  {
    id: 'SCENE-03',
    order: 3,
    sceneCode: '03',
    anchor: '#scene-03',
    phaseName: 'STRATOSPHERE',
    altitudeDisplay: '050.0 KM',
    velocityDisplay: 'MACH 11.2',
    disciplineTag: 'END-TO-END SAAS & CLOUD SYSTEMS',
    headingLevel: 'h2',
    headline: 'FULL-STACK SAAS. ZERO BALLAST.',
    subline:
      'Multi-stack backends, scalable data architecture, and custom interfaces built end-to-end.',
    ctaLabel: null,
    ctaKicker: null,
    srOnlyDescription:
      'Stratosphere stage separation at 50 km altitude: end-to-end full-stack SaaS systems built across modern multi-stack backends and scalable architectures.',
    ariaLabel: 'Scene 03: Stratosphere, 50 km altitude',
  },
  {
    id: 'SCENE-04',
    order: 4,
    sceneCode: '04',
    anchor: '#scene-04',
    phaseName: 'DEEP ORBIT',
    altitudeDisplay: '400+ KM',
    velocityDisplay: '7.67 KM/S',
    disciplineTag: 'AI & INTERACTIVE SYSTEMS',
    headingLevel: 'h2',
    headline: 'AUTONOMOUS INTERFACES FOR AI SYSTEMS',
    subline:
      'Live AI workflows, agent pipelines, and reliable interfaces built for real operations.',
    ctaLabel: null,
    ctaKicker: null,
    srOnlyDescription:
      'Deep space orbit above 400 km altitude: live AI workflows, agent pipelines, and reliable deterministic interfaces built for real operations.',
    ariaLabel: 'Scene 04: Deep Orbit, over 400 km altitude',
  },
  {
    id: 'SCENE-05',
    order: 5,
    sceneCode: '05',
    anchor: '#scene-05',
    phaseName: 'THE SIGNAL',
    altitudeDisplay: 'DEEP COSMOS',
    velocityDisplay: 'SIGNAL LOCK',
    disciplineTag: 'SMALLINVASION · DIRECT DISPATCH',
    headingLevel: 'h2',
    headline: 'LOCK COORDINATES. INITIATE TRANSMISSION.',
    subline:
      'Direct line to senior engineers. Zero account managers or pitch theater.',
    ctaLabel: 'INITIATE TRANSMISSION',
    ctaKicker: 'No sales filters. Direct technical reply.',
    srOnlyDescription:
      'Deep cosmos signal lock: direct engineering dispatch to senior leads with zero account managers or CAPTCHA friction.',
    ariaLabel: 'Scene 05: The Signal, Deep Cosmos',
  },
];

export const FALLBACK_SPATIAL_BLOCK: SpatialExperienceBlockContract = {
  id: 'block-spatial-experience',
  blockType: 'spatialExperience',
  sectionId: 'spatial-experience',
  variant: 'default',
  backplateMedia: FALLBACK_MEDIA.launchpadBackplate,
  earthMapMedia: FALLBACK_MEDIA.earthOrbitSurface,
  canvasAriaLabel:
    'Interactive 3D orbital ascent from tactical launchpad through deep space',
  fallbackHeadline: 'CREATIVE ENGINEERING FOR ESCAPE VELOCITY',
  fallbackSubline:
    'Spatial WebGL flagships, SaaS architecture, and AI systems. Est. 2022.',
  scenes: FALLBACK_SCENES,
};

export const FALLBACK_PRIVACY_BLOCK: LegalDocumentBlockContract = {
  id: 'block-legal-privacy',
  blockType: 'legalDocument',
  sectionId: 'privacy-policy',
  variant: 'inverted',
  eyebrow: 'LEGAL TELEMETRY // GDPR & ZEPT',
  headline: 'PRIVACY POLICY & DATA HANDLING',
  lead: 'Zero invasive tracking. Your inquiry coordinates are used strictly to evaluate and respond to your project scope.',
  sections: [
    {
      id: 'privacy-sec-01',
      sectionCode: '01',
      heading: 'Data Controller',
      paragraphs: [
        {
          id: 'privacy-sec-01-p1',
          text: 'SMALLINVASION (est. 2022) acts as the data controller for personal details submitted through smallinvasion.com.',
        },
        {
          id: 'privacy-sec-01-p2',
          text: 'Registered studio identity: SMALLINVASION Creative Engineering Studio (Est. 2022), smallinvasion.com.',
        },
        {
          id: 'privacy-sec-01-p3',
          text: 'Direct privacy and inquiry contact: signal@smallinvasion.com.',
        },
      ],
    },
    {
      id: 'privacy-sec-02',
      sectionCode: '02',
      heading: 'Data Processed via the Transmission Terminal',
      paragraphs: [
        {
          id: 'privacy-sec-02-p1',
          text: 'When you initiate a transmission through the contact overlay, we collect only the four fields required for technical evaluation: your name, work email address, company or organization name, and your mission brief, together with a timestamp confirming explicit GDPR consent.',
        },
        {
          id: 'privacy-sec-02-p2',
          text: 'Submissions are stored securely in our first-party PostgreSQL database and routed via transactional email exclusively to the SMALLINVASION engineering desk. We never sell, rent, or transfer inquiry data to third-party marketing brokers.',
        },
      ],
    },
    {
      id: 'privacy-sec-03',
      sectionCode: '03',
      heading: 'Cookie-Free Analytics & First-Party Assets',
      paragraphs: [
        {
          id: 'privacy-sec-03-p1',
          text: 'smallinvasion.com serves fonts, 3D geometries, shaders, and synthesized Web Audio locally from our own origin. We use privacy-first, cookie-free event telemetry to measure stage completion and form reliability without storing persistent advertising identifiers or displaying intrusive cookie modals.',
        },
      ],
    },
    {
      id: 'privacy-sec-04',
      sectionCode: '04',
      heading: 'Retention & Your GDPR Rights',
      paragraphs: [
        {
          id: 'privacy-sec-04-p1',
          text: 'Inquiry records are retained only for as long as necessary to conduct project correspondence or meet statutory accounting obligations, and no longer than 24 months for unrealized inquiries unless an active client engagement begins.',
        },
        {
          id: 'privacy-sec-04-p2',
          text: 'Under the EU General Data Protection Regulation (GDPR), you have the right to request access, correction, restriction, portability, or erasure of your data, and to withdraw consent at any time by emailing signal@smallinvasion.com.',
        },
      ],
    },
  ],
  primaryCta: {
    label: 'RETURN TO LAUNCHPAD',
    type: 'internal',
    href: '/',
    newTab: false,
  },
  secondaryCtaLabel: 'OPEN TRANSMISSION TERMINAL',
};

export const FALLBACK_PAGES: Readonly<Record<'home' | 'privacy', PageDocumentContract>> = {
  home: {
    id: 'page-home',
    title: 'SMALLINVASION — Spatial Experience',
    slug: 'home',
    layout: [FALLBACK_SPATIAL_BLOCK],
    seo: DEFAULT_SITE_SEO,
  },
  privacy: {
    id: 'page-privacy',
    title: 'Privacy Policy & Data Handling',
    slug: 'privacy',
    layout: [FALLBACK_PRIVACY_BLOCK],
    seo: {
      metaTitle: 'Privacy Policy & Data Handling | SMALLINVASION',
      metaDescription:
        'How SMALLINVASION processes inquiry coordinates submitted via our transmission terminal, cookie-free analytics policy, and GDPR contact rights.',
      ogTitle: 'Privacy Policy & Data Handling | SMALLINVASION',
      ogDescription:
        'How SMALLINVASION processes inquiry coordinates submitted via our transmission terminal, cookie-free analytics policy, and GDPR contact rights.',
      ogImage: FALLBACK_MEDIA.ogShareCard,
      canonicalUrl: 'https://smallinvasion.com/privacy',
      noIndex: false,
      noFollow: false,
    },
  },
};

export const FALLBACK_EXPERIENCE_CONFIG: ExperienceConfigContract = {
  studioName: DEFAULT_EXPERIENCE_IDENTITY.studioName,
  studioTagline: DEFAULT_EXPERIENCE_IDENTITY.studioTagline,
  establishedYear: DEFAULT_EXPERIENCE_IDENTITY.establishedYear,
  canonicalDomain: DEFAULT_EXPERIENCE_IDENTITY.canonicalDomain,
  publicContactEmail: DEFAULT_EXPERIENCE_IDENTITY.publicContactEmail,
  legalEntityDetails: DEFAULT_EXPERIENCE_IDENTITY.legalEntityDetails,
  defaultAudioMuted: true,
  preloader: {
    statusLabel: 'CALIBRATING STAGE',
    shortStatusLabel: 'CAL //',
    readyLabel: 'STAGE READY',
    ariaLabel: 'Initializing 3D spatial experience',
  },
  hud: {
    topLeft: {
      logoAlt: 'SMALLINVASION wordmark',
      returnHomeAriaLabel:
        'SMALLINVASION — Making a Big Impact. Return to launchpad (0 km)',
    },
    topRight: {
      soundMutedLabel: 'SOUND: OFF',
      soundActiveLabel: 'SOUND: ON',
      soundMuteAriaLabel: 'Mute procedural spatial audio soundtrack',
      soundUnmuteAriaLabel:
        'Enable procedural spatial audio soundtrack (currently muted)',
      transmitLabel: 'TRANSMIT',
      transmitAriaLabel: 'Open direct studio transmission terminal',
    },
    bottomLeft: {
      altitudePrefix: 'ALT:',
      velocityPrefix: 'VEL:',
      companionCode: 'CREW // 01',
    },
    bottomRight: {
      navAriaLabel: 'Flight altitude scenes navigation',
      keyboardHint: 'SCROLL OR ↑↓ TO NAVIGATE',
      phaseCounterSeparator: '//',
    },
  },
  transmitTerminal: {
    eyebrow: 'SMALLINVASION // DIRECT UPLINK',
    heading: 'INITIATE TRANSMISSION',
    subline:
      'Share your technical scope and target launch window. Direct line to senior engineers.',
    closeLabel: 'CLOSE [ ESC ]',
    closeAriaLabel: 'Close transmission terminal',
    fields: {
      senderName: {
        label: 'YOUR NAME',
        placeholder: 'Elena Vance',
        validationError: 'Enter your name (2 to 80 characters).',
      },
      workEmail: {
        label: 'WORK EMAIL',
        placeholder: 'elena@company.com',
        validationError: 'Enter a valid work email address.',
      },
      companyName: {
        label: 'COMPANY OR STUDIO',
        placeholder: 'Orbital Systems Inc.',
        validationError: 'Enter your company or organization name.',
      },
      missionBrief: {
        label: 'MISSION BRIEF',
        placeholder:
          'Outline your product goals, architecture stack (WebGL, SaaS, AI), and target timeline.',
        validationError: 'Describe your scope in at least 10 characters.',
      },
      gdprAccepted: {
        label:
          'I consent to SMALLINVASION processing these details to respond to my inquiry.',
        privacyLinkLabel: 'Privacy Policy',
        privacyHref: '/privacy',
        validationError: 'Confirm data processing consent before transmitting.',
      },
    },
    actions: {
      submitIdle: 'SEND COORDINATES',
      submitPending: 'TRANSMITTING...',
      retry: 'RETRY TRANSMISSION',
      returnToOrbit: 'RETURN TO ORBIT',
    },
    states: {
      successEyebrow: 'UPLINK CONFIRMED',
      successHeading: 'SIGNAL RECEIVED',
      successBody:
        'Your coordinates are logged with the SMALLINVASION engineering desk. A senior lead will respond directly.',
      errorBanner:
        'Signal interrupted before logging. Retry transmission or email our desk directly.',
    },
    directDispatchPrefix: 'Direct engineering dispatch:',
    zeroCaptchaNote: 'Zero CAPTCHA',
  },
  accessibility: {
    skipToMirrorLabel: 'Skip 3D stage and read studio overview',
    reducedMotionBadge: 'REDUCED MOTION ACTIVE — STEP TRANSITIONS ENABLED',
    keyboardHelp:
      'Use Up/Down arrow keys or scene selectors to move between altitudes. Press Escape to close dialogs.',
    semanticMirrorAriaLabel:
      'SMALLINVASION — Spatial Creative Engineering Experience',
    privacyMirrorLinkLabel: 'Privacy Policy and Data Handling',
  },
  systemPages: {
    notFound: SYSTEM_NOT_FOUND_COPY,
    privacyNav: {
      eyebrow: 'LEGAL TELEMETRY // GDPR & ZEPT',
      returnCta: 'RETURN TO LAUNCHPAD',
      transmitCta: 'OPEN TRANSMISSION TERMINAL',
    },
    alertBanner: {
      dismissAriaLabel: 'Dismiss status notification',
    },
  },
  svgLabels: {
    logo: {
      title: 'SMALLINVASION — Making a Big Impact',
      description:
        'Production responsive wordmark for SMALLINVASION engineered with currentColor and OKLCH CSS custom property support for light and dark spatial scenes.',
    },
    mascot: {
      title: 'SMALLINVASION Crew Mascot — Rigged HUD Companion',
      description:
        'Multi-layer rigged vector mascot for SMALLINVASION HUD with dark-mode optical halo, articulated crown tuft and side tendrils, cursor-tracking pupil, and eyelid blink rig.',
    },
    missionPatch: {
      title: 'SMALLINVASION Rocket Hull Mission Emblem — SI-01 // CREW',
      description:
        'Tactical matte-graphite mission service hatch emblem with Signal Orange perimeter frame, calibration notches, centered crew mascot, and SI-01 // CREW designation.',
    },
    soundWave: {
      title: 'Spatial Audio Waveform Indicator',
      description:
        'Tactical 24x24 audio telemetry icon with active harmonic wave bars and muted silence baseline.',
    },
    transmitIcon: {
      title: 'Direct Uplink Transmit Vector Icon',
      description:
        'Tactical 24x24 telemetry transmission vector featuring an open calibration reticle bracket and directional orbital signal beam.',
    },
    reticle: {
      title: 'Tactical HUD Calibration Reticle',
      description:
        'Precision 48x48 aerospace calibration reticle for HUD corners and the transmission terminal modal.',
    },
    phaseMarkers: {
      title: 'Five-Altitude Flight Phase Markers',
      description:
        'Vertical tactical altitude track representing five spatial flight scenes from Launchpad to The Signal.',
    },
  },
  defaultSeo: DEFAULT_SITE_SEO,
};
