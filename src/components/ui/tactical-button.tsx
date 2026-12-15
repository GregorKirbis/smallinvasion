import * as React from 'react';

export type TacticalButtonVariant =
  | 'primary'
  | 'secondary'
  | 'hud-bracket'
  | 'ghost'
  | 'destructive';

export interface TacticalButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  readonly variant?: TacticalButtonVariant;
  readonly isLoading?: boolean;
  readonly loadingLabel?: string;
  readonly icon?: React.ReactNode;
}

const VARIANT_CLASSES: Record<TacticalButtonVariant, string> = {
  primary: 'tactical-btn-primary',
  secondary: 'ds-btn',
  'hud-bracket': 'ds-btn ds-btn-hud',
  ghost: 'ds-btn ds-btn-ghost',
  destructive: 'ds-btn ds-btn-destructive',
};

export const TacticalButton = React.forwardRef<HTMLButtonElement, TacticalButtonProps>(
  function TacticalButton(
    {
      variant = 'primary',
      type = 'button',
      isLoading = false,
      loadingLabel,
      disabled,
      icon,
      className = '',
      children,
      ...rest
    },
    ref,
  ) {
    const isDisabled = Boolean(disabled || isLoading);
    const resolvedClass = [VARIANT_CLASSES[variant], className].filter(Boolean).join(' ');

    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        aria-busy={isLoading || undefined}
        className={resolvedClass}
        {...rest}
      >
        {icon}
        <span>{isLoading && loadingLabel ? loadingLabel : children}</span>
      </button>
    );
  },
);
