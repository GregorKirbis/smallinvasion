import type {
  ExperienceConfigContract,
  LegalDocumentBlockContract,
} from '../../../../block-contracts';
import {
  LegalTransmitProvider,
  LegalTransmitTrigger,
} from '../../components/forms/LegalTransmitContext';
import { SmartLink, StatusBadge } from '../../components/ui';
import {
  MascotRiggedSvg,
  MissionPatchSvg,
  SmallinvasionLogoSvg,
} from '../../components/visuals/SvgAssets';

export interface LegalDocumentBlockProps {
  readonly block: LegalDocumentBlockContract;
  readonly experienceConfig: ExperienceConfigContract;
}

export function LegalDocumentBlockComponent({
  block,
  experienceConfig,
}: LegalDocumentBlockProps) {
  const { hud, svgLabels, systemPages, legalEntityDetails } = experienceConfig;

  return (
    <LegalTransmitProvider
      experienceConfig={experienceConfig}
      sourceTrigger="privacy_page"
    >
      <div className="subpage-shell" data-polarity="light">
        <div className="subpage-container">
          <header className="subpage-header">
            <SmartLink
              href="/"
              variant="ghost"
              aria-label={hud.topLeft.returnHomeAriaLabel}
              className="hud-logo-btn"
            >
              <SmallinvasionLogoSvg
                label={svgLabels.logo}
                className="si-logo-svg"
                decorative
              />
            </SmartLink>

            <div className="subpage-header-meta">
              <StatusBadge variant="neutral" showDot>
                {systemPages.privacyNav.eyebrow}
              </StatusBadge>
              <LegalTransmitTrigger
                label={hud.topRight.transmitLabel}
                ariaLabel={hud.topRight.transmitAriaLabel}
                variant="hud-bracket"
                showIcon
                transmitIconLabel={svgLabels.transmitIcon}
              />
            </div>
          </header>

          <main id={block.sectionId || undefined} className="subpage-dossier">
            <p className="scene-eyebrow">{block.eyebrow}</p>
            <h1 className="subpage-h1">{block.headline}</h1>
            <p className="subpage-lead">{block.lead}</p>

            <div className="subpage-sections">
              {block.sections.map((section) => (
                <section
                  key={section.id}
                  aria-labelledby={section.id}
                  className="subpage-section"
                >
                  <span className="subpage-section-code">
                    {section.sectionCode}
                  </span>
                  <div className="subpage-section-content">
                    <h2 id={section.id} className="subpage-h2">
                      {section.heading}
                    </h2>
                    {section.paragraphs.map((paragraph) => (
                      <p key={paragraph.id} className="subpage-body">
                        {paragraph.text}
                      </p>
                    ))}
                  </div>
                </section>
              ))}
            </div>

            <div className="subpage-actions">
              <SmartLink
                href={block.primaryCta.href}
                type={block.primaryCta.type}
                newTab={block.primaryCta.newTab}
                variant="primary"
              >
                {block.primaryCta.label}
              </SmartLink>
              <LegalTransmitTrigger
                label={block.secondaryCtaLabel}
                ariaLabel={hud.topRight.transmitAriaLabel}
                variant="secondary"
              />
            </div>
          </main>

          <footer className="subpage-footer">
            <div className="flex items-center gap-3">
              <span className="mascot-badge-wrap" aria-hidden="true">
                <MascotRiggedSvg
                  label={svgLabels.mascot}
                  className="si-mascot-svg"
                  decorative
                />
              </span>
              <span className="hud-tech text-ink-secondary">
                {legalEntityDetails}
              </span>
            </div>

            <MissionPatchSvg
              label={svgLabels.missionPatch}
              designation={hud.bottomLeft.companionCode}
              className="size-11 shrink-0"
              decorative
            />
          </footer>
        </div>
      </div>
    </LegalTransmitProvider>
  );
}
