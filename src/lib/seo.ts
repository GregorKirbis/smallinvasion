import type { Metadata } from 'next';

import type {
  ExperienceConfigContract,
  SeoMetaContract,
  SystemPagesCopyContract,
} from '../../../block-contracts';

const FALLBACK_SITE_URL = 'https://smallinvasion.com';

export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!raw) {
    return FALLBACK_SITE_URL;
  }
  try {
    const parsed = new URL(raw);
    return parsed.origin;
  } catch {
    return FALLBACK_SITE_URL;
  }
}

export function shouldNoIndexEnvironment(): boolean {
  if (process.env.SITE_NOINDEX === 'true') {
    return true;
  }
  const siteUrl = getSiteUrl();
  return siteUrl.includes('staging.');
}

export const DEFAULT_EXPERIENCE_IDENTITY: Pick<
  ExperienceConfigContract,
  | 'studioName'
  | 'studioTagline'
  | 'establishedYear'
  | 'canonicalDomain'
  | 'publicContactEmail'
  | 'legalEntityDetails'
> = {
  studioName: 'SMALLINVASION',
  studioTagline: 'Making a Big Impact',
  establishedYear: 2022,
  canonicalDomain: FALLBACK_SITE_URL,
  publicContactEmail: 'signal@smallinvasion.com',
  legalEntityDetails: 'SMALLINVASION Creative Engineering Studio · Est. 2022',
};

export const DEFAULT_SITE_SEO: SeoMetaContract = {
  metaTitle: 'SMALLINVASION — Creative Engineering, WebGL & AI Studio',
  metaDescription:
    'SMALLINVASION is a creative engineering studio (est. 2022) building spatial WebGL flagships, SaaS architecture, and interactive AI systems.',
  ogTitle: 'SMALLINVASION — Making a Big Impact',
  ogDescription:
    'Creative engineering studio built for category breakthroughs. Spatial WebGL flagships, zero-bloat SaaS architecture, and interactive AI systems.',
  canonicalUrl: FALLBACK_SITE_URL,
  noIndex: false,
  noFollow: false,
  ogImage: {
    id: 'default-og-smallinvasion',
    url: '/media/og-smallinvasion.jpg',
    alt: 'SMALLINVASION — Creative Engineering for Escape Velocity',
    width: 1200,
    height: 630,
    mimeType: 'image/jpeg',
  },
};

export const SYSTEM_NOT_FOUND_COPY: SystemPagesCopyContract['notFound'] = {
  eyebrow: 'TELEMETRY ERROR // 404',
  heading: 'SIGNAL OUT OF RANGE',
  subline: 'The requested coordinates do not exist on this trajectory.',
  primaryCta: 'RETURN TO LAUNCHPAD',
  secondaryCta: 'OPEN TRANSMISSION TERMINAL',
  statusCodeLabel: 'STATUS // 404',
};

export function resolveCanonicalUrl(pathname = '/', explicitCanonical?: string): string {
  const siteUrl = getSiteUrl();
  if (explicitCanonical?.trim()) {
    try {
      return new URL(explicitCanonical, siteUrl).toString();
    } catch {
      // Fall through to pathname resolution
    }
  }
  const normalizedPath = pathname.startsWith('/') ? pathname : `/${pathname}`;
  if (normalizedPath === '/') {
    return siteUrl;
  }
  return `${siteUrl}${normalizedPath.replace(/\/+$/, '')}`;
}

export function buildPageMetadata(
  seo?: Partial<SeoMetaContract> | null,
  pathname = '/',
): Metadata {
  const siteUrl = getSiteUrl();
  const title = seo?.metaTitle?.trim() || DEFAULT_SITE_SEO.metaTitle;
  const description = seo?.metaDescription?.trim() || DEFAULT_SITE_SEO.metaDescription;
  const ogTitle = seo?.ogTitle?.trim() || title;
  const ogDescription = seo?.ogDescription?.trim() || description;
  const canonical = resolveCanonicalUrl(pathname, seo?.canonicalUrl);
  const ogAsset = seo?.ogImage ?? DEFAULT_SITE_SEO.ogImage;
  const ogImageUrl = ogAsset?.url?.trim()
    ? new URL(ogAsset.url.trim(), siteUrl).toString()
    : new URL('/media/og-smallinvasion.jpg', siteUrl).toString();
  const ogImageWidth = ogAsset?.width ?? DEFAULT_SITE_SEO.ogImage?.width ?? 1200;
  const ogImageHeight = ogAsset?.height ?? DEFAULT_SITE_SEO.ogImage?.height ?? 630;
  const ogImageType =
    ogAsset?.mimeType ?? DEFAULT_SITE_SEO.ogImage?.mimeType ?? 'image/jpeg';

  const envNoIndex = shouldNoIndexEnvironment();
  const noIndex = envNoIndex || Boolean(seo?.noIndex);
  const noFollow = envNoIndex || Boolean(seo?.noFollow);

  return {
    metadataBase: new URL(siteUrl),
    title,
    description,
    applicationName: DEFAULT_EXPERIENCE_IDENTITY.studioName,
    alternates: {
      canonical,
    },
    icons: {
      icon: [
        { url: '/favicon.svg', type: 'image/svg+xml', sizes: 'any' },
        { url: '/favicon-32x32.png', type: 'image/png', sizes: '32x32' },
        { url: '/favicon.ico', sizes: '32x32' },
      ],
      shortcut: ['/favicon.ico'],
      apple: [{ url: '/apple-icon.png', type: 'image/png', sizes: '180x180' }],
    },
    openGraph: {
      type: 'website',
      locale: 'en_US',
      url: canonical,
      siteName: DEFAULT_EXPERIENCE_IDENTITY.studioName,
      title: ogTitle,
      description: ogDescription,
      images: [
        {
          url: ogImageUrl,
          width: ogImageWidth,
          height: ogImageHeight,
          type: ogImageType,
          alt: ogAsset?.alt ?? DEFAULT_SITE_SEO.ogImage?.alt ?? DEFAULT_EXPERIENCE_IDENTITY.studioName,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: ogTitle,
      description: ogDescription,
      images: [ogImageUrl],
    },
    robots: {
      index: !noIndex,
      follow: !noFollow,
      googleBot: {
        index: !noIndex,
        follow: !noFollow,
      },
    },
  };
}

export interface BreadcrumbItem {
  readonly name: string;
  readonly path: string;
}

export function buildOrganizationJsonLd(
  identity: Partial<
    Pick<
      ExperienceConfigContract,
      'studioName' | 'studioTagline' | 'establishedYear' | 'canonicalDomain' | 'publicContactEmail'
    >
  > = DEFAULT_EXPERIENCE_IDENTITY,
): Record<string, unknown> {
  const siteUrl = getSiteUrl();
  const studioName = identity.studioName ?? DEFAULT_EXPERIENCE_IDENTITY.studioName;
  const studioTagline = identity.studioTagline ?? DEFAULT_EXPERIENCE_IDENTITY.studioTagline;
  const establishedYear = identity.establishedYear ?? DEFAULT_EXPERIENCE_IDENTITY.establishedYear;
  const contactEmail = identity.publicContactEmail ?? DEFAULT_EXPERIENCE_IDENTITY.publicContactEmail;

  const orgId = `${siteUrl}/#organization`;
  const websiteId = `${siteUrl}/#website`;
  const serviceId = `${siteUrl}/#service`;

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': orgId,
        name: studioName,
        slogan: studioTagline,
        foundingDate: String(establishedYear),
        url: siteUrl,
        logo: {
          '@type': 'ImageObject',
          url: `${siteUrl}/media/smallinvasion-logo.svg`,
        },
        contactPoint: [
          {
            '@type': 'ContactPoint',
            contactType: 'technical inquiries',
            email: contactEmail,
            availableLanguage: ['English'],
          },
        ],
      },
      {
        '@type': 'WebSite',
        '@id': websiteId,
        name: `${studioName} — ${studioTagline}`,
        url: siteUrl,
        inLanguage: 'en',
        publisher: {
          '@id': orgId,
        },
      },
      {
        '@type': 'ProfessionalService',
        '@id': serviceId,
        name: studioName,
        url: siteUrl,
        provider: {
          '@id': orgId,
        },
        serviceType: [
          'Creative Engineering',
          'Interactive WebGL Development',
          'SaaS Product Architecture',
          'AI Interactive Systems',
        ],
        areaServed: ['Worldwide', 'Europe', 'United Kingdom', 'United States'],
      },
    ],
  };
}

export function buildBreadcrumbJsonLd(items: ReadonlyArray<BreadcrumbItem>): Record<string, unknown> {
  const siteUrl = getSiteUrl();
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: resolveCanonicalUrl(item.path, siteUrl),
    })),
  };
}

export function serializeJsonLd(payload: Record<string, unknown>): string {
  return JSON.stringify(payload).replace(/</g, '\\u003c');
}
