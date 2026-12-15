'use client';

import * as React from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';

export interface DialogOpenChangeHandler {
  (open: boolean): void;
}
export type DialogFocusTargetRef = React.RefObject<HTMLElement | null>;

export interface TacticalDialogProps {
  readonly open: boolean;
  readonly onOpenChange: DialogOpenChangeHandler;
  readonly ariaLabel?: string;
  readonly initialFocusRef?: DialogFocusTargetRef;
  readonly overlayClassName?: string;
  readonly panelClassName?: string;
  readonly polarity?: 'light' | 'dark';
  readonly children: React.ReactNode;
}

export function TacticalDialog({
  open,
  onOpenChange,
  ariaLabel,
  initialFocusRef,
  overlayClassName = '',
  panelClassName = '',
  polarity = 'dark',
  children,
}: TacticalDialogProps) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay
          className={['transmit-backdrop is-open', overlayClassName]
            .filter(Boolean)
            .join(' ')}
        >
          <DialogPrimitive.Content
            data-polarity={polarity}
            aria-label={ariaLabel}
            onOpenAutoFocus={(event) => {
              if (initialFocusRef?.current) {
                event.preventDefault();
                initialFocusRef.current.focus();
              }
            }}
            className={['si-dialog-panel transmit-dialog', panelClassName]
              .filter(Boolean)
              .join(' ')}
          >
            {children}
          </DialogPrimitive.Content>
        </DialogPrimitive.Overlay>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

export const TacticalDialogTitle = DialogPrimitive.Title;
export const TacticalDialogDescription = DialogPrimitive.Description;
export const TacticalDialogClose = DialogPrimitive.Close;
