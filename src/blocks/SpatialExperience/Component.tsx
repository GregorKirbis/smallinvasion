import type {
  ExperienceConfigContract,
  SpatialExperienceBlockContract,
  SpatialSceneContract,
} from '../../../../block-contracts';
import { SemanticMirrorTransmitButton } from '../../components/forms/SemanticMirrorTransmitButton';
import { SpatialExperienceClient } from '../../components/motion/SpatialExperienceClient';
import { SmartLink } from '../../components/ui/smart-link';

export interface SpatialExperienceBlockProps {
  readonly block: SpatialExperienceBlockContract;
  readonly scenes: ReadonlyArray<SpatialSceneContract>;
  readonly experienceConfig: ExperienceConfigContract;
}

export function SpatialExperienceBlockComponent({
  block,
  scenes,
  experienceConfig,
}: SpatialExperienceBlockProps) {
  const resolvedScenes = scenes.length ? scenes : block.scenes;
  const mirrorScenes = resolvedScenes.slice(1);

  return (
    <>
      <SpatialExperienceClient
        block={block}
        scenes={resolvedScenes}
        experienceConfig={experienceConfig}
      />

      <main
        id="semantic-mirror"
        tabIndex={-1}
        className="sr-only"
        aria-label={experienceConfig.accessibility.semanticMirrorAriaLabel}
      >
        {mirrorScenes.map((scene, idx) => {
          const isLast = idx === mirrorScenes.length - 1;
          const mirrorCtaLabel =
            scene.ctaLabel ?? experienceConfig.systemPages.privacyNav.transmitCta;
          return (
            <section
              key={scene.id}
              id={`sr-${scene.id.toLowerCase()}`}
              aria-label={scene.ariaLabel}
            >
              <p>{scene.disciplineTag}</p>
              <h2>{scene.headline}</h2>
              <p>{scene.subline}</p>
              {isLast ? (
                <>
                  <p>{experienceConfig.accessibility.keyboardHelp}</p>
                  <SemanticMirrorTransmitButton
                    label={mirrorCtaLabel}
                    sourceTrigger="scene_05"
                  />
                  <SmartLink
                    href={experienceConfig.transmitTerminal.fields.gdprAccepted.privacyHref}
                  >
                    {experienceConfig.accessibility.privacyMirrorLinkLabel}
                  </SmartLink>
                </>
              ) : null}
            </section>
          );
        })}
      </main>
    </>
  );
}
