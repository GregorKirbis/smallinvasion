import type {
  ExperienceConfigContract,
  PageSectionBlock,
  SpatialSceneContract,
} from '../../../block-contracts';
import { LegalDocumentBlockComponent } from './LegalDocument/Component';
import { SpatialExperienceBlockComponent } from './SpatialExperience/Component';

export interface RenderBlocksProps {
  readonly blocks: ReadonlyArray<PageSectionBlock>;
  readonly scenes: ReadonlyArray<SpatialSceneContract>;
  readonly experienceConfig: ExperienceConfigContract;
}

export function RenderBlocks({
  blocks,
  scenes,
  experienceConfig,
}: RenderBlocksProps) {
  return (
    <>
      {blocks.map((block) => {
        switch (block.blockType) {
          case 'spatialExperience':
            return (
              <SpatialExperienceBlockComponent
                key={block.id}
                block={block}
                scenes={scenes}
                experienceConfig={experienceConfig}
              />
            );
          case 'legalDocument':
            return (
              <LegalDocumentBlockComponent
                key={block.id}
                block={block}
                experienceConfig={experienceConfig}
              />
            );
          default:
            return null;
        }
      })}
    </>
  );
}
