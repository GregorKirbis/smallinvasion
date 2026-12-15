import type * as React from 'react';

export type AlertBannerVariant = 'info' | 'success' | 'warning' | 'error';

export interface AlertBannerProps {
  readonly variant?: AlertBannerVariant;
  readonly title: string;
  readonly body: string;
  readonly dismissAriaLabel?: string;
  readonly onDismiss?: () => void;
  readonly action?: React.ReactNode;
  readonly className?: string;
}

const VARIANT_CLASSES: Record<AlertBannerVariant, string> = {
  info: 'ds-alert',
  success: 'ds-alert ds-alert--success',
  warning: 'ds-alert ds-alert--warning',
  error: 'ds-alert ds-alert--error',
};

export function AlertBanner({
  variant = 'info',
  title,
  body,
  dismissAriaLabel,
  onDismiss,
  action,
  className = '',
}: AlertBannerProps) {
  const resolvedClass = [VARIANT_CLASSES[variant], className].filter(Boolean).join(' ');

  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={resolvedClass}
    >
      <div className="ds-alert-content">
        <p className="ds-alert-title">{title}</p>
        <p className="ds-alert-body">{body}</p>
        {action ? <div className="pt-1">{action}</div> : null}
      </div>

      {onDismiss && dismissAriaLabel ? (
        <button
          type="button"
          onClick={onDismiss}
          aria-label={dismissAriaLabel}
          className="ds-btn ds-btn-ghost shrink-0"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M3.5 3.5L12.5 12.5M12.5 3.5L3.5 12.5"
              stroke="currentColor"
              strokeWidth={1.5}
              strokeLinecap="square"
            />
          </svg>
        </button>
      ) : null}
    </div>
  );
}
