import type * as React from 'react';

export type TelemetryFieldKind = 'text' | 'email' | 'textarea' | 'select';

export interface TelemetrySelectOption {
  readonly value: string;
  readonly label: string;
}

interface TelemetryFieldBaseProps {
  readonly id: string;
  readonly name?: string;
  readonly label: string;
  readonly description?: string;
  readonly errorMessage?: string | null;
  readonly required?: boolean;
  readonly disabled?: boolean;
  readonly className?: string;
  readonly inputClassName?: string;
  readonly autoComplete?: string;
  readonly readOnly?: boolean;
}

export interface TelemetryInputFieldProps extends TelemetryFieldBaseProps {
  readonly kind?: 'text' | 'email';
  readonly value?: string;
  readonly defaultValue?: string;
  readonly placeholder?: string;
  readonly minLength?: number;
  readonly maxLength?: number;
  readonly onChange?: React.ChangeEventHandler<HTMLInputElement>;
  readonly onBlur?: React.FocusEventHandler<HTMLInputElement>;
  readonly inputRef?: React.Ref<HTMLInputElement>;
}

export interface TelemetryTextareaFieldProps extends TelemetryFieldBaseProps {
  readonly kind: 'textarea';
  readonly rows?: number;
  readonly value?: string;
  readonly defaultValue?: string;
  readonly placeholder?: string;
  readonly minLength?: number;
  readonly maxLength?: number;
  readonly onChange?: React.ChangeEventHandler<HTMLTextAreaElement>;
  readonly onBlur?: React.FocusEventHandler<HTMLTextAreaElement>;
  readonly textareaRef?: React.Ref<HTMLTextAreaElement>;
}

export interface TelemetrySelectFieldProps extends TelemetryFieldBaseProps {
  readonly kind: 'select';
  readonly value?: string;
  readonly defaultValue?: string;
  readonly options: ReadonlyArray<TelemetrySelectOption>;
  readonly onChange?: React.ChangeEventHandler<HTMLSelectElement>;
  readonly onBlur?: React.FocusEventHandler<HTMLSelectElement>;
  readonly selectRef?: React.Ref<HTMLSelectElement>;
}

export type TelemetryFieldProps =
  | TelemetryInputFieldProps
  | TelemetryTextareaFieldProps
  | TelemetrySelectFieldProps;

export function TelemetryField(props: TelemetryFieldProps) {
  const {
    id,
    name,
    label,
    description,
    errorMessage,
    required,
    disabled,
    className = '',
    inputClassName = '',
    autoComplete,
    readOnly,
  } = props;

  const descId = description ? `${id}-desc` : undefined;
  const errId = errorMessage ? `${id}-err` : undefined;
  const describedBy = [descId, errId].filter(Boolean).join(' ') || undefined;
  const isInvalid = Boolean(errorMessage);

  return (
    <div className={['field-group', className].filter(Boolean).join(' ')}>
      <label htmlFor={id} className="field-label">
        {label}
      </label>

      {description ? (
        <p id={descId} className="field-description">
          {description}
        </p>
      ) : null}

      {props.kind === 'textarea' ? (
        <textarea
          ref={props.textareaRef}
          id={id}
          name={name ?? id}
          rows={props.rows ?? 3}
          value={props.value}
          defaultValue={props.defaultValue}
          placeholder={props.placeholder}
          minLength={props.minLength}
          maxLength={props.maxLength}
          required={required}
          disabled={disabled}
          readOnly={readOnly}
          autoComplete={autoComplete}
          aria-invalid={isInvalid || undefined}
          aria-describedby={describedBy}
          onChange={props.onChange}
          onBlur={props.onBlur}
          className={['tactical-input', inputClassName].filter(Boolean).join(' ')}
        />
      ) : props.kind === 'select' ? (
        <select
          ref={props.selectRef}
          id={id}
          name={name ?? id}
          value={props.value}
          defaultValue={props.defaultValue}
          required={required}
          disabled={disabled}
          aria-invalid={isInvalid || undefined}
          aria-describedby={describedBy}
          onChange={props.onChange}
          onBlur={props.onBlur}
          className={['tactical-input tactical-select', inputClassName].filter(Boolean).join(' ')}
        >
          {props.options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      ) : (
        <input
          ref={props.inputRef}
          id={id}
          name={name ?? id}
          type={props.kind ?? 'text'}
          value={props.value}
          defaultValue={props.defaultValue}
          placeholder={props.placeholder}
          minLength={props.minLength}
          maxLength={props.maxLength}
          required={required}
          disabled={disabled}
          readOnly={readOnly}
          autoComplete={autoComplete}
          aria-invalid={isInvalid || undefined}
          aria-describedby={describedBy}
          onChange={props.onChange}
          onBlur={props.onBlur}
          className={['tactical-input', inputClassName].filter(Boolean).join(' ')}
        />
      )}

      {errorMessage ? (
        <p id={errId} role="alert" className="field-error-msg">
          {errorMessage}
        </p>
      ) : null}
    </div>
  );
}
