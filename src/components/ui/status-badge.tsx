import type * as React from 'react';

export type StatusBadgeVariant =
  | 'neutral'
  | 'accent'
  | 'success'
  | 'warning'
  | 'error'
  | 'info';

export interface StatusBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  readonly variant?: StatusBadgeVariant;
  readonly showDot?: boolean;
  readonly children: React.ReactNode;
}

const VARIANT_CLASSES: Record<StatusBadgeVariant, string> = {
  neutral: 'ds-badge',
  accent: 'ds-badge ds-badge--accent',
  success: 'ds-badge ds-badge--success',
  warning: 'ds-badge ds-badge--warning',
  error: 'ds-badge ds-badge--error',
  info: 'ds-badge ds-badge--info',
};

export function StatusBadge({
  variant = 'neutral',
  showDot = false,
  className = '',
  children,
  ...rest
}: StatusBadgeProps) {
  const resolvedClass = [VARIANT_CLASSES[variant], className].filter(Boolean).join(' ');

  return (
    <span className={resolvedClass} {...rest}>
      {showDot ? (
        <span
          aria-hidden="true"
          className="inline-block size-1.5 shrink-0 rounded-full bg-current"
        />
      ) : null}
      <span>{children}</span>
    </span>
  );
}
