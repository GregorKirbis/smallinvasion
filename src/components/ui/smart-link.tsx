import type * as React from 'react';
import Link from 'next/link';

export type SmartLinkVariant =
  | 'inline'
  | 'primary'
  | 'secondary'
  | 'hud-bracket'
  | 'ghost'
  | 'policy';

export interface SmartLinkProps
  extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  readonly href: string;
  readonly type?: 'internal' | 'external';
  readonly newTab?: boolean;
  readonly variant?: SmartLinkVariant;
  readonly children: React.ReactNode;
}

const VARIANT_CLASSES: Record<SmartLinkVariant, string> = {
  inline:
    'inline-flex items-center min-h-11 text-ink-accent underline underline-offset-4 hover:text-ink-primary transition-colors',
  primary: 'tactical-btn-primary',
  secondary: 'ds-btn',
  'hud-bracket': 'ds-btn ds-btn-hud',
  ghost: 'ds-btn ds-btn-ghost',
  policy: 'consent-policy-link',
};

function isExternalHref(href: string, type?: 'internal' | 'external'): boolean {
  if (type === 'external') {
    return true;
  }
  return /^(?:https?:|mailto:|tel:)/i.test(href);
}

export function SmartLink({
  href,
  type,
  newTab,
  variant = 'inline',
  className = '',
  rel,
  target,
  children,
  ...rest
}: SmartLinkProps) {
  const external = isExternalHref(href, type);
  const openInNewTab = Boolean(newTab);
  const resolvedClass = [VARIANT_CLASSES[variant], className].filter(Boolean).join(' ');
  const resolvedTarget = openInNewTab ? '_blank' : target;
  const resolvedRel = openInNewTab
    ? ['noopener', 'noreferrer', rel].filter(Boolean).join(' ')
    : rel;

  if (!external && !openInNewTab) {
    return (
      <Link href={href} className={resolvedClass} {...rest}>
        {children}
      </Link>
    );
  }

  return (
    <a
      href={href}
      target={resolvedTarget}
      rel={resolvedRel}
      className={resolvedClass}
      {...rest}
    >
      {children}
    </a>
  );
}
