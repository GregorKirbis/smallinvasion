import type { Metadata } from 'next';
import config from '@payload-config';
import { generatePageMetadata, RootPage } from '@payloadcms/next/views';

import { importMap } from '../importMap.js';

interface AdminCatchAllProps {
  readonly params: Promise<{
    readonly segments?: string[];
  }>;
  readonly searchParams: Promise<Record<string, string | string[]>>;
}

function normalizeAdminParams(
  params: Promise<{ readonly segments?: string[] }>,
): Promise<{ segments: string[] }> {
  return params.then((resolved) => ({
    segments: resolved.segments ?? [],
  }));
}

export const generateMetadata = ({
  params,
  searchParams,
}: AdminCatchAllProps): Promise<Metadata> =>
  generatePageMetadata({
    config,
    params: normalizeAdminParams(params),
    searchParams,
  });

export default function PayloadAdminPage({
  params,
  searchParams,
}: AdminCatchAllProps) {
  return RootPage({
    config,
    importMap,
    params: normalizeAdminParams(params),
    searchParams,
  });
}
