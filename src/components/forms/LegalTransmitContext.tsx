'use client';

import * as React from 'react';

import type {
  ExperienceConfigContract,
  TransmissionTriggerSource,
} from '../../../../block-contracts';
import { TacticalButton } from '../ui/tactical-button';
import { HudTransmitIconSvg } from '../visuals/SvgAssets';
import { TransmitTerminalModal } from './TransmitTerminalModal';

interface LegalTransmitContextValue {
  readonly openTransmit: () => void;
}

const LegalTransmitContext = React.createContext<LegalTransmitContextValue>({
  openTransmit: () => {},
});

export function LegalTransmitProvider({
  experienceConfig,
  sourceTrigger = 'privacy_page',
  children,
}: {
  readonly experienceConfig: ExperienceConfigContract;
  readonly sourceTrigger?: TransmissionTriggerSource;
  readonly children: React.ReactNode;
}) {
  const [open, setOpen] = React.useState(false);

  const value = React.useMemo<LegalTransmitContextValue>(
    () => ({
      openTransmit: () => setOpen(true),
    }),
    [],
  );

  return (
    <LegalTransmitContext.Provider value={value}>
      {children}
      <TransmitTerminalModal
        open={open}
        onOpenChange={setOpen}
        sourceTrigger={sourceTrigger}
        copy={experienceConfig.transmitTerminal}
        contactEmail={experienceConfig.publicContactEmail}
        reticleLabel={experienceConfig.svgLabels.reticle}
      />
    </LegalTransmitContext.Provider>
  );
}

export function LegalTransmitTrigger({
  label,
  ariaLabel,
  variant = 'secondary',
  showIcon = false,
  transmitIconLabel,
}: {
  readonly label: string;
  readonly ariaLabel?: string;
  readonly variant?: 'primary' | 'secondary' | 'hud-bracket';
  readonly showIcon?: boolean;
  readonly transmitIconLabel?: ExperienceConfigContract['svgLabels']['transmitIcon'];
}) {
  const { openTransmit } = React.useContext(LegalTransmitContext);
  const formattedLabel =
    variant === 'hud-bracket' && !label.trim().startsWith('[')
      ? `[ ${label.trim()} ]`
      : label;

  return (
    <TacticalButton
      type="button"
      variant={variant}
      aria-label={ariaLabel}
      onClick={openTransmit}
      icon={
        showIcon ? (
          <HudTransmitIconSvg
            label={transmitIconLabel}
            className="hud-icon-svg"
            decorative
          />
        ) : undefined
      }
    >
      {formattedLabel}
    </TacticalButton>
  );
}
