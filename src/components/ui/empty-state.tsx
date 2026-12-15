import type * as React from 'react';

export type EmptyStateVariant = 'transmissions-inbox' | 'telemetry-idle';

export interface EmptyStateProps {
  readonly variant?: EmptyStateVariant;
  readonly eyebrow: string;
  readonly heading: string;
  readonly description: string;
  readonly action?: React.ReactNode;
  readonly className?: string;
}

export function EmptyState({
  variant = 'transmissions-inbox',
  eyebrow,
  heading,
  description,
  action,
  className = '',
}: EmptyStateProps) {
  const resolvedClass = ['ds-empty-state', className].filter(Boolean).join(' ');

  return (
    <article className={resolvedClass}>
      <svg width="44" height="44" viewBox="0 0 44 44" fill="none" aria-hidden="true">
        <circle
          cx="22"
          cy="22"
          r="20"
          stroke="currentColor"
          strokeOpacity={0.28}
          strokeWidth={1.5}
        />
        <circle
          cx="22"
          cy="22"
          r="11"
          stroke="currentColor"
          strokeOpacity={0.45}
          strokeWidth={1.5}
          strokeDasharray={variant === 'telemetry-idle' ? '2 4' : '3 3'}
        />
        <circle cx="22" cy="22" r="3" fill="var(--brand-signal-orange)" />
      </svg>

      <div>
        <p className="scene-eyebrow">{eyebrow}</p>
        <h3 className="ds-empty-title">{heading}</h3>
        <p className="ds-empty-body">{description}</p>
      </div>

      {action ? <div>{action}</div> : null}
    </article>
  );
}
