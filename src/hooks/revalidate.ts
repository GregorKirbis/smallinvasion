import { revalidatePath, revalidateTag } from 'next/cache';
import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  GlobalAfterChangeHook,
} from 'payload';

export const CACHE_TAGS = {
  page: (slug: string): string => `page:${slug}`,
  scenes: 'scenes',
  experienceConfig: 'experience-config',
  sitemap: 'sitemap',
} as const;

interface PageLifecycleDoc {
  readonly slug?: string | null;
  readonly _status?: string | null;
}

function safeRevalidateTag(tag: string): void {
  try {
    revalidateTag(tag, { expire: 0 });
  } catch {
    // Expected when hooks execute outside Next.js request context (e.g. CLI seed)
  }
}

function safeRevalidatePath(path: string): void {
  try {
    revalidatePath(path);
  } catch {
    // Expected when hooks execute outside Next.js request context (e.g. CLI seed)
  }
}

function pageSlugToPath(slug: string): string {
  return slug === 'home' ? '/' : `/${slug}`;
}

export const revalidatePageAfterChange: CollectionAfterChangeHook = ({
  doc,
  previousDoc,
  context,
}) => {
  if (context?.disableRevalidate === true) {
    return doc;
  }

  const current = doc as PageLifecycleDoc | undefined;
  const previous = previousDoc as PageLifecycleDoc | undefined;

  if (current?._status === 'published' && current.slug) {
    safeRevalidateTag(CACHE_TAGS.page(current.slug));
    safeRevalidateTag(CACHE_TAGS.sitemap);
    safeRevalidatePath(pageSlugToPath(current.slug));
  }

  if (
    previous?._status === 'published' &&
    previous.slug &&
    (current?._status !== 'published' || previous.slug !== current?.slug)
  ) {
    safeRevalidateTag(CACHE_TAGS.page(previous.slug));
    safeRevalidateTag(CACHE_TAGS.sitemap);
    safeRevalidatePath(pageSlugToPath(previous.slug));
  }

  return doc;
};

export const revalidatePageAfterDelete: CollectionAfterDeleteHook = ({
  doc,
  context,
}) => {
  if (context?.disableRevalidate === true) {
    return doc;
  }

  const deleted = doc as PageLifecycleDoc | undefined;
  if (deleted?.slug) {
    safeRevalidateTag(CACHE_TAGS.page(deleted.slug));
    safeRevalidateTag(CACHE_TAGS.sitemap);
    safeRevalidatePath(pageSlugToPath(deleted.slug));
  }

  return doc;
};

export const revalidateScenesAfterChange: CollectionAfterChangeHook = ({
  doc,
  context,
}) => {
  if (context?.disableRevalidate === true) {
    return doc;
  }

  safeRevalidateTag(CACHE_TAGS.scenes);
  safeRevalidateTag(CACHE_TAGS.page('home'));
  safeRevalidatePath('/');
  return doc;
};

export const revalidateScenesAfterDelete: CollectionAfterDeleteHook = ({
  doc,
  context,
}) => {
  if (context?.disableRevalidate === true) {
    return doc;
  }

  safeRevalidateTag(CACHE_TAGS.scenes);
  safeRevalidateTag(CACHE_TAGS.page('home'));
  safeRevalidatePath('/');
  return doc;
};

export const revalidateExperienceConfigAfterChange: GlobalAfterChangeHook = ({
  doc,
  context,
}) => {
  if (context?.disableRevalidate === true) {
    return doc;
  }

  safeRevalidateTag(CACHE_TAGS.experienceConfig);
  safeRevalidateTag(CACHE_TAGS.page('home'));
  safeRevalidateTag(CACHE_TAGS.page('privacy'));
  safeRevalidatePath('/');
  safeRevalidatePath('/privacy');
  return doc;
};
