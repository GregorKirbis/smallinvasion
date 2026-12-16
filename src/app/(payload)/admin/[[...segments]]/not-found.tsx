import type { Metadata } from 'next';
import config from '@payload-config';
import { generatePageMetadata, NotFoundPage } from '@payloadcms/next/views';

import { importMap } from '../importMap.js';

interface AdminNotFoundProps {
  readonly params?: Promise<{
    readonly segments?: string[];
  }>;
  readonly searchParams?: Promise<Record<string, string | string[]>>;
}

function normalizeAdminParams(
  params?: Promise<{ readonly segments?: string[] }>,
): Promise<{ segments: string[] }> {
  if (!params) {
    return Promise.resolve({ segments: [] });
  }
  return params.then((resolved) => ({
    segments: resolved.segments ?? [],
  }));
}

export const generateMetadata = ({
  params,
  searchParams,
}: AdminNotFoundProps): Promise<Metadata> =>
  generatePageMetadata({
    config,
    params: normalizeAdminParams(params),
    searchParams: searchParams ?? Promise.resolve({}),
  });

export default function PayloadAdminNotFoundPage({
  params,
  searchParams,
}: AdminNotFoundProps) {
  return NotFoundPage({
    config,
    importMap,
    params: normalizeAdminParams(params),
    searchParams: searchParams ?? Promise.resolve({}),
  });
}
