'use client';

import type { TransmissionTriggerSource } from '../../../../block-contracts';

export interface SemanticMirrorTransmitButtonProps {
  readonly label: string;
  readonly sourceTrigger?: TransmissionTriggerSource;
}

export function SemanticMirrorTransmitButton({
  label,
  sourceTrigger = 'scene_05',
}: SemanticMirrorTransmitButtonProps) {
  const handleClick = () => {
    window.dispatchEvent(
      new CustomEvent<TransmissionTriggerSource>('si:open-transmit', {
        detail: sourceTrigger,
      }),
    );
  };

  return (
    <button type="button" onClick={handleClick}>
      {label}
    </button>
  );
}
