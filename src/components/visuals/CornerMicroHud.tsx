'use client';

import type * as React from 'react';

import type {
  ExperienceConfigContract,
  SpatialSceneContract,
} from '@contracts';
import { SmartLink } from '../ui/smart-link';
import {
  HudPhaseMarkersSvg,
  HudSoundWaveSvg,
  HudTransmitIconSvg,
  MascotRiggedSvg,
  SmallinvasionLogoSvg,
} from './SvgAssets';

export interface CornerMicroHudRefs {
  readonly hudShellRef: React.RefObject<HTMLElement | null>;
  readonly soundBtnRef: React.RefObject<HTMLButtonElement | null>;
  readonly soundLabelRef: React.RefObject<HTMLSpanElement | null>;
  readonly soundWaveBarsRef: React.MutableRefObject<Array<SVGLineElement | null>>;
  readonly phaseNodesRef: React.MutableRefObject<Array<SVGGElement | null>>;
  readonly railButtonsRef: React.MutableRefObject<Array<HTMLButtonElement | null>>;
  readonly mascotSvgRef: React.RefObject<SVGSVGElement | null>;
  readonly calibrationRef: React.RefObject<HTMLSpanElement | null>;
  readonly calPctRef: React.RefObject<HTMLSpanElement | null>;
  readonly altRef: React.RefObject<HTMLSpanElement | null>;
  readonly velRef: React.RefObject<HTMLSpanElement | null>;
  readonly phaseReadoutRef: React.RefObject<HTMLSpanElement | null>;
  readonly phaseNumRef: React.RefObject<HTMLSpanElement | null>;
  readonly phaseNameRef: React.RefObject<HTMLSpanElement | null>;
}

export interface CornerMicroHudProps {
  readonly experienceConfig: ExperienceConfigContract;
  readonly scenes: ReadonlyArray<SpatialSceneContract>;
  readonly isAudioActive: boolean;
  readonly refs: CornerMicroHudRefs;
  readonly homeHref?: string;
  readonly onReturnHome?: () => void;
  readonly onJumpToScene: (index: number) => void;
  readonly onToggleAudio: () => void;
  readonly onOpenTransmit: () => void;
}

export function CornerMicroHud({
  experienceConfig,
  scenes,
  isAudioActive,
  refs,
  homeHref,
  onReturnHome,
  onJumpToScene,
  onToggleAudio,
  onOpenTransmit,
}: CornerMicroHudProps) {
  const { hud, accessibility, svgLabels } = experienceConfig;
  const firstScene = scenes[0];
  const sep = hud.bottomRight.phaseCounterSeparator;
  const rawTransmitLabel = hud.topRight.transmitLabel.trim();
  const formattedTransmitLabel = rawTransmitLabel.startsWith('[')
    ? rawTransmitLabel
    : `[ ${rawTransmitLabel} ]`;
  const initialPhaseAria = firstScene
    ? `${firstScene.sceneCode} ${sep} ${firstScene.phaseName}`
    : '';

  return (
    <header
      ref={refs.hudShellRef}
      className="si-hud-shell"
      id="hud-shell"
      data-scrolled="false"
    >
      <div className="hud-tl">
        {homeHref ? (
          <SmartLink
            href={homeHref}
            variant="ghost"
            className="hud-logo-btn"
            aria-label={hud.topLeft.returnHomeAriaLabel}
          >
            <SmallinvasionLogoSvg
              label={svgLabels.logo}
              className="si-logo-svg"
              decorative
            />
          </SmartLink>
        ) : (
          <button
            type="button"
            className="hud-logo-btn"
            id="hud-home-btn"
            aria-label={hud.topLeft.returnHomeAriaLabel}
            onClick={onReturnHome}
          >
            <SmallinvasionLogoSvg
              label={svgLabels.logo}
              className="si-logo-svg"
              decorative
            />
          </button>
        )}
      </div>

      <div className="hud-tr">
        <button
          ref={refs.soundBtnRef}
          type="button"
          className="hud-btn hud-tech hud-sound-btn"
          id="hud-sound-btn"
          aria-pressed={isAudioActive}
          aria-label={
            isAudioActive
              ? hud.topRight.soundMuteAriaLabel
              : hud.topRight.soundUnmuteAriaLabel
          }
          title={
            isAudioActive
              ? hud.topRight.soundActiveLabel
              : hud.topRight.soundMutedLabel
          }
          onClick={onToggleAudio}
        >
          <HudSoundWaveSvg
            label={svgLabels.soundWave}
            className="hud-icon-svg"
            barRefs={refs.soundWaveBarsRef}
            decorative
          />
          <span ref={refs.soundLabelRef} id="sound-label" className="sr-only">
            {isAudioActive
              ? hud.topRight.soundActiveLabel
              : hud.topRight.soundMutedLabel}
          </span>
        </button>

        <button
          type="button"
          className="hud-btn hud-tech hud-transmit-btn"
          id="hud-transmit-btn"
          aria-label={hud.topRight.transmitAriaLabel}
          onClick={onOpenTransmit}
        >
          <HudTransmitIconSvg
            label={svgLabels.transmitIcon}
            className="hud-icon-svg"
            decorative
          />
          <span>{formattedTransmitLabel}</span>
        </button>
      </div>

      <nav className="hud-rail-nav" aria-label={hud.bottomRight.navAriaLabel}>
        <HudPhaseMarkersSvg
          label={svgLabels.phaseMarkers}
          className="hud-rail-track-svg"
          nodeRefs={refs.phaseNodesRef}
          decorative
        />

        <div className="hud-rail-buttons">
          {scenes.map((scene, idx) => (
            <button
              key={scene.id}
              ref={(el) => {
                refs.railButtonsRef.current[idx] = el;
              }}
              type="button"
              className="rail-step-btn hud-tech"
              data-jump-idx={idx}
              aria-current={idx === 0 ? 'step' : undefined}
              aria-label={scene.ariaLabel}
              onClick={() => onJumpToScene(idx)}
            >
              <span className="rail-step-label">{scene.phaseName}</span>
            </button>
          ))}
        </div>
      </nav>

      <div className="hud-bl">
        <span
          className="mascot-badge-wrap"
          id="mascot-badge-wrap"
          title={hud.bottomLeft.companionCode}
          aria-hidden="true"
        >
          <MascotRiggedSvg
            id="hud-mascot-svg"
            svgRef={refs.mascotSvgRef}
            label={svgLabels.mascot}
            className="si-mascot-svg"
            decorative
          />
        </span>
      </div>

      <div className="hud-br hud-tech">
        <span className="hud-reduced-badge">
          {accessibility.reducedMotionBadge}
        </span>
        <span className="hud-scroll-cue">{hud.bottomRight.keyboardHint}</span>
        <span
          ref={refs.phaseReadoutRef}
          className="hud-phase-readout"
          id="hud-phase-readout"
          aria-label={initialPhaseAria}
        >
          <span ref={refs.phaseNumRef} className="phase-num">
            {firstScene?.sceneCode ?? ''}
          </span>
          <span className="phase-sep">{` ${sep} `}</span>
          <span ref={refs.phaseNameRef} className="phase-name">
            {firstScene?.phaseName ?? ''}
          </span>
          <span className="phase-total">
            {` / ${String(scenes.length).padStart(2, '0')}`}
          </span>
        </span>
      </div>
    </header>
  );
}
