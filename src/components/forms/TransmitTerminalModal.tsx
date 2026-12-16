'use client';

import * as React from 'react';

import { CMS_BLOCK_LIMITS } from '@/cms/limits';

import type {
  SvgAssetLabel,
  TransmissionPayloadContract,
  TransmissionSubmissionResponse,
  TransmissionTriggerSource,
  TransmitTerminalCopyContract,
} from '@contracts';
import {
  AlertBanner,
  SmartLink,
  TacticalButton,
  TacticalDialog,
  TacticalDialogDescription,
  TacticalDialogTitle,
  TelemetryConsent,
  TelemetryField,
} from '../ui';
import { HudReticleSvg } from '../visuals/SvgAssets';

export interface TransmitTerminalModalProps {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly sourceTrigger: TransmissionTriggerSource;
  readonly copy: TransmitTerminalCopyContract;
  readonly contactEmail: string;
  readonly reticleLabel?: SvgAssetLabel;
  readonly onTransmissionSuccess?: () => void;
}

type FieldErrorKey =
  | 'senderName'
  | 'workEmail'
  | 'companyName'
  | 'missionBrief'
  | 'gdprAccepted';

type FieldErrorsMap = Partial<Record<FieldErrorKey, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
type FormStatus = 'idle' | 'submitting' | 'success' | 'error';
const INITIAL_STATUS: FormStatus = 'idle';

export function TransmitTerminalModal({
  open,
  onOpenChange,
  sourceTrigger,
  copy,
  contactEmail,
  reticleLabel,
  onTransmissionSuccess,
}: TransmitTerminalModalProps) {
  const modalRefs = React.useRef<{
    nameInput: HTMLInputElement | null;
    returnBtn: HTMLButtonElement | null;
    renderedAtMs: number;
  }>({
    nameInput: null,
    returnBtn: null,
    renderedAtMs: 0,
  });
  const nameInputRef = React.useMemo<React.RefObject<HTMLInputElement | null>>(
    () => ({
      get current() {
        return modalRefs.current.nameInput;
      },
      set current(el: HTMLInputElement | null) {
        modalRefs.current.nameInput = el;
      },
    }),
    [],
  );

  const [senderName, setSenderName] = React.useState('');
  const [workEmail, setWorkEmail] = React.useState('');
  const [companyName, setCompanyName] = React.useState('');
  const [missionBrief, setMissionBrief] = React.useState('');
  const [gdprAccepted, setGdprAccepted] = React.useState(false);
  const [honeypot, setHoneypot] = React.useState('');

  const [fieldErrors, setFieldErrors] = React.useState<FieldErrorsMap>({});
  const [status, setStatus] = React.useState<FormStatus>(INITIAL_STATUS);

  React.useEffect(() => {
    if (open) {
      modalRefs.current.renderedAtMs = Date.now();
      setFieldErrors({});
      if (status === 'success' || status === 'error') {
        setStatus('idle');
      }
    }
  }, [open, status]);

  React.useEffect(() => {
    if (status === 'success') {
      modalRefs.current.returnBtn?.focus();
    }
  }, [status]);

  const validateClient = (): FieldErrorsMap => {
    const errors: FieldErrorsMap = {};
    const trimmedName = senderName.trim();
    const trimmedEmail = workEmail.trim();
    const trimmedCompany = companyName.trim();
    const trimmedBrief = missionBrief.trim();

    if (
      trimmedName.length < CMS_BLOCK_LIMITS.transmissionForm.senderNameMin ||
      trimmedName.length > CMS_BLOCK_LIMITS.transmissionForm.senderNameMax
    ) {
      errors.senderName = copy.fields.senderName.validationError;
    }

    if (
      !EMAIL_PATTERN.test(trimmedEmail) ||
      trimmedEmail.length > CMS_BLOCK_LIMITS.transmissionForm.workEmailMax
    ) {
      errors.workEmail = copy.fields.workEmail.validationError;
    }

    if (
      trimmedCompany.length < CMS_BLOCK_LIMITS.transmissionForm.companyNameMin ||
      trimmedCompany.length > CMS_BLOCK_LIMITS.transmissionForm.companyNameMax
    ) {
      errors.companyName = copy.fields.companyName.validationError;
    }

    if (
      trimmedBrief.length < CMS_BLOCK_LIMITS.transmissionForm.missionBriefMin ||
      trimmedBrief.length > CMS_BLOCK_LIMITS.transmissionForm.missionBriefMax
    ) {
      errors.missionBrief = copy.fields.missionBrief.validationError;
    }

    if (!gdprAccepted) {
      errors.gdprAccepted = copy.fields.gdprAccepted.validationError;
    }

    return errors;
  };

  const submitForm = async () => {
    const clientErrors = validateClient();
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      return;
    }

    setFieldErrors({});
    setStatus('submitting');

    const payload: TransmissionPayloadContract = {
      senderName: senderName.trim(),
      workEmail: workEmail.trim(),
      companyName: companyName.trim(),
      missionBrief: missionBrief.trim(),
      gdprAccepted,
      sourceTrigger,
      orbit_telemetry_trap: honeypot,
      renderedAtMs:
        modalRefs.current.renderedAtMs ||
        Date.now() - CMS_BLOCK_LIMITS.transmissionForm.minSubmitDelayMs,
    };

    try {
      const response = await fetch('/api/transmissions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = (await response.json().catch(() => null)) as TransmissionSubmissionResponse | null;

      if (!response.ok || !data?.ok) {
        if (data?.fieldErrors) {
          const mappedErrors: FieldErrorsMap = {};
          if (data.fieldErrors.senderName) mappedErrors.senderName = copy.fields.senderName.validationError;
          if (data.fieldErrors.workEmail) mappedErrors.workEmail = copy.fields.workEmail.validationError;
          if (data.fieldErrors.companyName) mappedErrors.companyName = copy.fields.companyName.validationError;
          if (data.fieldErrors.missionBrief) mappedErrors.missionBrief = copy.fields.missionBrief.validationError;
          if (data.fieldErrors.gdprAccepted) mappedErrors.gdprAccepted = copy.fields.gdprAccepted.validationError;
          setFieldErrors(mappedErrors);
          setStatus('idle');
          return;
        }
        setStatus('error');
        return;
      }

      setSenderName('');
      setWorkEmail('');
      setCompanyName('');
      setMissionBrief('');
      setGdprAccepted(false);
      setHoneypot('');
      setStatus('success');
      onTransmissionSuccess?.();
    } catch {
      setStatus('error');
    }
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void submitForm();
  };

  const closeModal = () => {
    onOpenChange(false);
  };

  return (
    <TacticalDialog
      open={open}
      onOpenChange={onOpenChange}
      ariaLabel={copy.heading}
      initialFocusRef={nameInputRef}
      polarity="dark"
    >
      <div className="transmit-top">
        <div className="transmit-title-group">
          <HudReticleSvg
            label={reticleLabel}
            className="transmit-reticle-svg"
            decorative
          />
          <div>
            <p className="transmit-eyebrow hud-tech">{copy.eyebrow}</p>
            <TacticalDialogTitle id="transmit-modal-title" className="transmit-heading">
              {copy.heading}
            </TacticalDialogTitle>
            <TacticalDialogDescription className="transmit-sub">
              {copy.subline}
            </TacticalDialogDescription>
          </div>
        </div>
        <button
          type="button"
          id="transmit-close-btn"
          className="transmit-close hud-tech"
          aria-label={copy.closeAriaLabel}
          onClick={closeModal}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 18 18"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M4 4L14 14"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="square"
            />
            <path
              d="M14 4L4 14"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="square"
            />
          </svg>
        </button>
      </div>

      {status === 'success' ? (
        <div id="transmit-success" className="transmit-success is-visible" aria-live="polite">
          <p className="transmit-eyebrow hud-tech">{copy.states.successEyebrow}</p>
          <h3 className="subpage-h2 text-ink-primary">{copy.states.successHeading}</h3>
          <p className="subpage-body max-w-[48ch]">{copy.states.successBody}</p>
          <div className="pt-2">
            <TacticalButton
              ref={(el) => {
                modalRefs.current.returnBtn = el;
              }}
              id="t-return-btn"
              type="button"
              variant="primary"
              onClick={closeModal}
            >
              {copy.actions.returnToOrbit}
            </TacticalButton>
          </div>
        </div>
      ) : (
        <form id="transmit-form" className="transmit-form" onSubmit={handleSubmit} noValidate>
          <input
            type="text"
            name="orbit_telemetry_trap"
            className="t-honeypot"
            aria-hidden="true"
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onChange={(event) => setHoneypot(event.target.value)}
          />

          {status === 'error' ? (
            <AlertBanner
              variant="error"
              title={copy.actions.retry}
              body={copy.states.errorBanner}
            />
          ) : null}

          <TelemetryField
            id="t-name"
            name="senderName"
            kind="text"
            label={copy.fields.senderName.label}
            placeholder={copy.fields.senderName.placeholder}
            value={senderName}
            onChange={(event) => setSenderName(event.target.value)}
            required
            minLength={CMS_BLOCK_LIMITS.transmissionForm.senderNameMin}
            maxLength={CMS_BLOCK_LIMITS.transmissionForm.senderNameMax}
            autoComplete="name"
            errorMessage={fieldErrors.senderName}
            inputRef={(el) => {
              modalRefs.current.nameInput = el;
            }}
          />

          <TelemetryField
            id="t-email"
            name="workEmail"
            kind="email"
            label={copy.fields.workEmail.label}
            placeholder={copy.fields.workEmail.placeholder}
            value={workEmail}
            onChange={(event) => setWorkEmail(event.target.value)}
            required
            maxLength={CMS_BLOCK_LIMITS.transmissionForm.workEmailMax}
            autoComplete="email"
            errorMessage={fieldErrors.workEmail}
          />

          <TelemetryField
            id="t-company"
            name="companyName"
            kind="text"
            label={copy.fields.companyName.label}
            placeholder={copy.fields.companyName.placeholder}
            value={companyName}
            onChange={(event) => setCompanyName(event.target.value)}
            required
            minLength={CMS_BLOCK_LIMITS.transmissionForm.companyNameMin}
            maxLength={CMS_BLOCK_LIMITS.transmissionForm.companyNameMax}
            autoComplete="organization"
            errorMessage={fieldErrors.companyName}
          />

          <TelemetryField
            id="t-brief"
            name="missionBrief"
            kind="textarea"
            rows={4}
            label={copy.fields.missionBrief.label}
            placeholder={copy.fields.missionBrief.placeholder}
            value={missionBrief}
            onChange={(event) => setMissionBrief(event.target.value)}
            required
            minLength={CMS_BLOCK_LIMITS.transmissionForm.missionBriefMin}
            maxLength={CMS_BLOCK_LIMITS.transmissionForm.missionBriefMax}
            errorMessage={fieldErrors.missionBrief}
          />

          <TelemetryConsent
            id="t-gdpr"
            name="gdprAccepted"
            label={copy.fields.gdprAccepted.label}
            checked={gdprAccepted}
            onChange={(event) => setGdprAccepted(event.target.checked)}
            required
            errorMessage={fieldErrors.gdprAccepted}
            privacyLink={{
              href: copy.fields.gdprAccepted.privacyHref,
              label: copy.fields.gdprAccepted.privacyLinkLabel,
            }}
          />

          <TacticalButton
            id="t-submit-btn"
            type="submit"
            variant="primary"
            isLoading={status === 'submitting'}
            loadingLabel={copy.actions.submitPending}
            className="w-full"
          >
            {status === 'error' ? copy.actions.retry : copy.actions.submitIdle}
          </TacticalButton>

          <p className="t-dispatch-note">
            {`${copy.directDispatchPrefix} `}
            <SmartLink href={`mailto:${contactEmail}`} variant="inline" className="min-h-0">
              {contactEmail}
            </SmartLink>
            {` · ${copy.zeroCaptchaNote}`}
          </p>
        </form>
      )}
    </TacticalDialog>
  );
}
