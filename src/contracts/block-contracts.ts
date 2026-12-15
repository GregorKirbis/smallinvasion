/**
 * Kanonična tipska pogodba sekcijskih blokov in globalnih struktur za SMALLINVASION (MODE B).
 * Single Source of Truth za Val 1 (04a) in Val 2 (04b, 04c).
 *
 * Pravila:
 * - Zero `any` tipov.
 * - Zero polj za surove HEX barve, velikosti pisav v px ali poljubno mrežo.
 * - 100 % pokritost GATE-2 (copy/en/{journey.md,privacy.md,ui-dictionary.json}) in GATE-3 (3d-shaders + graphics).
 */

export type PolarityMode = 'light' | 'dark';

export type SemanticSurfaceVariant = 'default' | 'inverted' | 'accent';

export type SpatialSceneId = 'SCENE-01' | 'SCENE-02' | 'SCENE-03' | 'SCENE-04' | 'SCENE-05';
export type SpatialSceneOrder = 1 | 2 | 3 | 4 | 5;
export type SpatialSceneCode = '01' | '02' | '03' | '04' | '05';
export type SpatialSceneAnchor = `#scene-${SpatialSceneCode}`;

export type TransmissionTriggerSource =
  | 'hud_transmit'
  | 'scene_05'
  | 'privacy_page'
  | 'not_found';

export const BLOCK_LIMITS = {
  seo: {
    metaTitleMin: 30,
    metaTitleMax: 65,
    metaDescriptionMin: 90,
    metaDescriptionMax: 165,
  },
  scene: {
    phaseNameMax: 24,
    altitudeDisplayMax: 24,
    velocityDisplayMax: 24,
    disciplineTagMax: 48,
    headlineMin: 3,
    headlineMax: 48,
    sublineMin: 12,
    sublineMax: 95,
    ctaLabelMax: 32,
    ctaKickerMax: 64,
    srOnlyDescriptionMax: 180,
    requiredSceneCount: 5,
  },
  legalDocument: {
    eyebrowMax: 48,
    headlineMax: 64,
    leadMax: 200,
    sectionTitleMax: 72,
    paragraphMin: 20,
    paragraphMax: 650,
    minSections: 3,
    maxSections: 8,
    minParagraphsPerSection: 1,
    maxParagraphsPerSection: 5,
  },
  transmissionForm: {
    senderNameMin: 2,
    senderNameMax: 80,
    workEmailMax: 120,
    companyNameMin: 2,
    companyNameMax: 100,
    missionBriefMin: 10,
    missionBriefMax: 1500,
    minSubmitDelayMs: 1800,
  },
  hud: {
    taglineMax: 40,
    transmitLabelMax: 20,
    soundLabelMax: 20,
  },
} as const;

export interface CmsMediaAsset {
  readonly id: string;
  readonly url: string;
  readonly alt: string;
  readonly width: number;
  readonly height: number;
  readonly mimeType?: 'image/webp' | 'image/avif' | 'image/jpeg' | 'image/svg+xml';
  readonly focalX?: number;
  readonly focalY?: number;
  readonly isDecorative?: boolean;
  readonly posterUrl?: string;
}

export interface TypedLink {
  readonly label: string;
  readonly type: 'internal' | 'external';
  readonly href: string;
  readonly newTab?: boolean;
}

export interface SeoMetaContract {
  readonly metaTitle: string;
  readonly metaDescription: string;
  readonly ogTitle?: string;
  readonly ogDescription?: string;
  readonly ogImage?: CmsMediaAsset | null;
  readonly canonicalUrl?: string;
  readonly noIndex?: boolean;
  readonly noFollow?: boolean;
}

export interface RocketAttitudeInvariant {
  readonly sceneId: SpatialSceneId;
  readonly pitchTiltDeg: number; // Zaklenjeno na 0 za SCENE-01 (0 KM)
  readonly bankDeg: number; // Zaklenjeno na 0 za SCENE-01 (0 KM)
  readonly rollDeg: number; // Zaklenjeno na 0 za SCENE-01 (0 KM)
}

export interface SpatialSceneContract {
  readonly id: SpatialSceneId;
  readonly order: SpatialSceneOrder;
  readonly sceneCode: SpatialSceneCode;
  readonly anchor: SpatialSceneAnchor;
  readonly phaseName: string;
  readonly altitudeDisplay: string;
  readonly velocityDisplay: string;
  readonly disciplineTag: string;
  readonly headingLevel: 'h1' | 'h2';
  readonly headline: string;
  readonly subline: string;
  readonly ctaLabel?: string | null;
  readonly ctaKicker?: string | null;
  readonly srOnlyDescription: string;
  readonly ariaLabel: string;
}

export interface BaseBlockContract<TType extends string> {
  readonly id: string;
  readonly blockType: TType;
  readonly sectionId: string;
  readonly variant?: SemanticSurfaceVariant;
}

export interface SpatialExperienceBlockContract extends BaseBlockContract<'spatialExperience'> {
  readonly backplateMedia: CmsMediaAsset;
  readonly earthMapMedia: CmsMediaAsset;
  readonly canvasAriaLabel: string;
  readonly fallbackHeadline: string;
  readonly fallbackSubline: string;
  readonly scenes: ReadonlyArray<SpatialSceneContract>; // Natanko 5 prizorov (SCENE-01..SCENE-05)
}

export interface LegalDocumentSectionContract {
  readonly id: string;
  readonly sectionCode: string;
  readonly heading: string;
  readonly paragraphs: ReadonlyArray<{ readonly id: string; readonly text: string }>;
}

export interface LegalDocumentBlockContract extends BaseBlockContract<'legalDocument'> {
  readonly eyebrow: string;
  readonly headline: string;
  readonly lead: string;
  readonly sections: ReadonlyArray<LegalDocumentSectionContract>;
  readonly primaryCta: TypedLink;
  readonly secondaryCtaLabel: string;
}

export type PageSectionBlock = SpatialExperienceBlockContract | LegalDocumentBlockContract;

export interface PageDocumentContract {
  readonly id: string;
  readonly title: string;
  readonly slug: 'home' | 'privacy';
  readonly layout: ReadonlyArray<PageSectionBlock>;
  readonly seo: SeoMetaContract;
}

export interface SvgAssetLabel {
  readonly title: string;
  readonly description: string;
}

export interface SvgAssetsLabelsContract {
  readonly logo: SvgAssetLabel;
  readonly mascot: SvgAssetLabel;
  readonly missionPatch: SvgAssetLabel;
  readonly soundWave: SvgAssetLabel;
  readonly transmitIcon: SvgAssetLabel;
  readonly reticle: SvgAssetLabel;
  readonly phaseMarkers: SvgAssetLabel;
}

export interface PreloaderCopyContract {
  readonly statusLabel: string;
  readonly shortStatusLabel: string;
  readonly readyLabel: string;
  readonly ariaLabel: string;
}

export interface CornerHudCopyContract {
  readonly topLeft: {
    readonly logoAlt: string;
    readonly returnHomeAriaLabel: string;
  };
  readonly topRight: {
    readonly soundMutedLabel: string;
    readonly soundActiveLabel: string;
    readonly soundMuteAriaLabel: string;
    readonly soundUnmuteAriaLabel: string;
    readonly transmitLabel: string;
    readonly transmitAriaLabel: string;
  };
  readonly bottomLeft: {
    readonly altitudePrefix: string;
    readonly velocityPrefix: string;
    readonly companionCode: string;
  };
  readonly bottomRight: {
    readonly navAriaLabel: string;
    readonly keyboardHint: string;
    readonly phaseCounterSeparator: string;
  };
}

export interface FormFieldCopyContract {
  readonly label: string;
  readonly placeholder: string;
  readonly validationError: string;
}

export interface TransmitTerminalCopyContract {
  readonly eyebrow: string;
  readonly heading: string;
  readonly subline: string;
  readonly closeLabel: string;
  readonly closeAriaLabel: string;
  readonly fields: {
    readonly senderName: FormFieldCopyContract;
    readonly workEmail: FormFieldCopyContract;
    readonly companyName: FormFieldCopyContract;
    readonly missionBrief: FormFieldCopyContract;
    readonly gdprAccepted: {
      readonly label: string;
      readonly privacyLinkLabel: string;
      readonly privacyHref: string;
      readonly validationError: string;
    };
  };
  readonly actions: {
    readonly submitIdle: string;
    readonly submitPending: string;
    readonly retry: string;
    readonly returnToOrbit: string;
  };
  readonly states: {
    readonly successEyebrow: string;
    readonly successHeading: string;
    readonly successBody: string;
    readonly errorBanner: string;
  };
  readonly directDispatchPrefix: string;
  readonly zeroCaptchaNote: string;
}

export interface AccessibilityCopyContract {
  readonly skipToMirrorLabel: string;
  readonly reducedMotionBadge: string;
  readonly keyboardHelp: string;
  readonly semanticMirrorAriaLabel: string;
  readonly privacyMirrorLinkLabel: string;
}

export interface SystemPagesCopyContract {
  readonly notFound: {
    readonly eyebrow: string;
    readonly heading: string;
    readonly subline: string;
    readonly primaryCta: string;
    readonly secondaryCta: string;
    readonly statusCodeLabel: string;
  };
  readonly privacyNav: {
    readonly eyebrow: string;
    readonly returnCta: string;
    readonly transmitCta: string;
  };
  readonly alertBanner: {
    readonly dismissAriaLabel: string;
  };
}

export interface ExperienceConfigContract {
  readonly studioName: string;
  readonly studioTagline: string;
  readonly establishedYear: number;
  readonly canonicalDomain: string;
  readonly publicContactEmail: string;
  readonly legalEntityDetails: string;
  readonly defaultAudioMuted: true;
  readonly preloader: PreloaderCopyContract;
  readonly hud: CornerHudCopyContract;
  readonly transmitTerminal: TransmitTerminalCopyContract;
  readonly accessibility: AccessibilityCopyContract;
  readonly systemPages: SystemPagesCopyContract;
  readonly svgLabels: SvgAssetsLabelsContract;
  readonly defaultSeo: SeoMetaContract;
}

export interface TransmissionPayloadContract {
  readonly senderName: string;
  readonly workEmail: string;
  readonly companyName: string;
  readonly missionBrief: string;
  readonly gdprAccepted: boolean;
  readonly sourceTrigger: TransmissionTriggerSource;
  readonly orbit_telemetry_trap?: string;
  readonly renderedAtMs: number;
}

export interface TransmissionSubmissionResponse {
  readonly ok: boolean;
  readonly id?: string;
  readonly deliveryStatus?: 'pending' | 'sent' | 'failed';
  readonly errorCode?: 'VALIDATION_ERROR' | 'RATE_LIMITED' | 'BOT_BLOCKED' | 'SERVER_ERROR';
  readonly fieldErrors?: Partial<
    Record<'senderName' | 'workEmail' | 'companyName' | 'missionBrief' | 'gdprAccepted', string>
  >;
}

export interface TransmissionRecordContract {
  readonly id: string;
  readonly senderName: string;
  readonly workEmail: string;
  readonly companyName: string;
  readonly missionBrief: string;
  readonly sourceTrigger: TransmissionTriggerSource;
  readonly gdprAccepted: boolean;
  readonly submittedAt: string;
  readonly deliveryStatus: 'pending' | 'sent' | 'failed';
  readonly triageStatus: 'new' | 'qualified' | 'archived';
}

export interface RedirectRuleContract {
  readonly sourcePath: string;
  readonly targetPath: string;
  readonly statusCode: 301;
}
