import type * as React from 'react';

import { SmartLink } from './smart-link';

export interface TelemetryConsentProps {
  readonly id: string;
  readonly name?: string;
  readonly mode?: 'checkbox' | 'switch';
  readonly label: string;
  readonly checked?: boolean;
  readonly defaultChecked?: boolean;
  readonly required?: boolean;
  readonly disabled?: boolean;
  readonly errorMessage?: string | null;
  readonly privacyLink?: {
    readonly href: string;
    readonly label: string;
  };
  readonly onChange?: React.ChangeEventHandler<HTMLInputElement>;
  readonly className?: string;
}

export function TelemetryConsent({
  id,
  name,
  mode = 'checkbox',
  label,
  checked,
  defaultChecked,
  required,
  disabled,
  errorMessage,
  privacyLink,
  onChange,
  className = '',
}: TelemetryConsentProps) {
  const errId = errorMessage ? `${id}-err` : undefined;
  const isInvalid = Boolean(errorMessage);

  return (
    <div className={['field-group', className].filter(Boolean).join(' ')}>
      <label
        htmlFor={id}
        className="consent-box"
        data-invalid={isInvalid ? 'true' : undefined}
      >
        <input
          id={id}
          name={name ?? id}
          type="checkbox"
          role={mode === 'switch' ? 'switch' : undefined}
          checked={checked}
          defaultChecked={defaultChecked}
          required={required}
          disabled={disabled}
          aria-invalid={isInvalid || undefined}
          aria-describedby={errId}
          onChange={onChange}
        />
        <span>{label}</span>
      </label>

      {privacyLink ? (
        <div className="consent-link-row">
          <SmartLink href={privacyLink.href} variant="policy">
            {privacyLink.label}
          </SmartLink>
        </div>
      ) : null}

      {errorMessage ? (
        <p id={errId} role="alert" className="field-error-msg">
          {errorMessage}
        </p>
      ) : null}
    </div>
  );
}
