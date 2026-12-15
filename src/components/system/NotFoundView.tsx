import type { ExperienceConfigContract } from '@contracts';

import {
  LegalTransmitProvider,
  LegalTransmitTrigger,
} from '@/components/forms/LegalTransmitContext';
import { SmartLink, StatusBadge } from '@/components/ui';
import {
  MascotRiggedSvg,
  SmallinvasionLogoSvg,
} from '@/components/visuals/SvgAssets';
import {
  DEFAULT_EXPERIENCE_IDENTITY,
  SYSTEM_NOT_FOUND_COPY,
} from '@/lib/seo';

export interface NotFoundViewProps {
  readonly experienceConfig: ExperienceConfigContract;
}

export function NotFoundView({ experienceConfig }: NotFoundViewProps) {
  const notFoundCopy =
    experienceConfig.systemPages?.notFound ?? SYSTEM_NOT_FOUND_COPY;
  const legalEntityDetails =
    experienceConfig.legalEntityDetails ||
    DEFAULT_EXPERIENCE_IDENTITY.legalEntityDetails;
  const logoReturnLabel =
    experienceConfig.hud?.topLeft?.returnHomeAriaLabel || notFoundCopy.primaryCta;
  const transmitAriaLabel =
    experienceConfig.hud?.topRight?.transmitAriaLabel || notFoundCopy.secondaryCta;
  const { svgLabels } = experienceConfig;

  return (
    <LegalTransmitProvider
      experienceConfig={experienceConfig}
      sourceTrigger="not_found"
    >
      <div className="subpage-shell subpage-shell--poster" data-polarity="light">
        <main className="notfound-stage">
          <div className="notfound-totem">
            <MascotRiggedSvg
              label={svgLabels.mascot}
              className="notfound-mascot-svg"
              decorative
            />
            <SmartLink
              href="/"
              variant="ghost"
              aria-label={logoReturnLabel}
              className="notfound-logo-link"
            >
              <SmallinvasionLogoSvg
                label={svgLabels.logo}
                className="notfound-logo-svg"
                decorative
              />
            </SmartLink>
          </div>

          <div className="notfound-meta">
            <p className="scene-eyebrow">{notFoundCopy.eyebrow}</p>
            <StatusBadge variant="warning" showDot>
              {notFoundCopy.statusCodeLabel}
            </StatusBadge>
          </div>

          <h1 className="notfound-h1">{notFoundCopy.heading}</h1>
          <p className="notfound-subline">{notFoundCopy.subline}</p>

          <div className="subpage-actions subpage-actions--centered">
            <SmartLink href="/" variant="primary">
              {notFoundCopy.primaryCta}
            </SmartLink>
            <LegalTransmitTrigger
              label={notFoundCopy.secondaryCta}
              ariaLabel={transmitAriaLabel}
              variant="secondary"
            />
          </div>
        </main>

        <footer className="notfound-footer">
          <span className="hud-tech text-ink-secondary">{legalEntityDetails}</span>
        </footer>
      </div>
    </LegalTransmitProvider>
  );
}
