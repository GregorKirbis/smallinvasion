import type { Block } from 'payload';

import { CMS_BLOCK_LIMITS as BLOCK_LIMITS } from '../limits';

export const SpatialExperienceBlock: Block = {
  slug: 'spatialExperience',
  interfaceName: 'SpatialExperienceBlockFields',
  labels: {
    singular: 'Prostorski WebGL oder (MODE B)',
    plural: 'Prostorski WebGL odri',
  },
  fields: [
    {
      name: 'sectionId',
      type: 'text',
      label: 'HTML sidro sekcije (sectionId)',
      required: true,
      defaultValue: 'spatial-experience',
      minLength: 2,
      maxLength: 48,
      admin: {
        description:
          'Stabilen identifikator za semantična sidra in dostopnost (2–48 znakov, brez presledkov).',
      },
    },
    {
      name: 'variant',
      type: 'select',
      label: 'Semantična različica površine',
      required: true,
      defaultValue: 'default',
      options: [
        { label: 'Privzeta (Atmosferski prehod Launchpad -> Cosmos)', value: 'default' },
        { label: 'Obrnjena (Visokokontrastna temna orbita)', value: 'inverted' },
        { label: 'Poudarjena (Signal Orange telemetrija)', value: 'accent' },
      ],
      admin: {
        description:
          'Dovoljene so izključno prednastavljene OKLCH različice iz oblikovnega sistema; poljubne barve so zaklenjene.',
      },
    },
    {
      name: 'backplateMedia',
      type: 'upload',
      relationTo: 'media',
      label: 'Ozadje izstrelišča (Launchpad Backplate 16:9)',
      required: true,
      admin: {
        description:
          'Fotorealistična WebP kulisa izstrelišča (1920x1080) za Prizor 01 na ravnini Y=0.',
      },
    },
    {
      name: 'earthMapMedia',
      type: 'upload',
      relationTo: 'media',
      label: 'Površinska karta Zemlje (Earth Orbit Surface)',
      required: true,
      admin: {
        description:
          'Visokoločljivostna WebP karta planeta (1920x1080) za stratosfersko in orbitalno sfero v Prizorih 03–05.',
      },
    },
    {
      name: 'canvasAriaLabel',
      type: 'text',
      label: 'ARIA opis 3D platna',
      required: true,
      minLength: 10,
      maxLength: 160,
      defaultValue:
        'Interactive 3D orbital ascent from tactical launchpad through deep space',
      admin: {
        description:
          'Dostopnostni opis WebGL odra za bralnike zaslona (10–160 znakov).',
      },
    },
    {
      name: 'fallbackHeadline',
      type: 'text',
      label: 'Nadomestni naslov brez WebGL / med nalaganjem',
      required: true,
      minLength: BLOCK_LIMITS.scene.headlineMin,
      maxLength: 80,
      defaultValue: 'CREATIVE ENGINEERING FOR ESCAPE VELOCITY',
      admin: {
        description:
          'Takoj viden naslov ob okvari WebGL ali med začetnim izrisom (3–80 znakov).',
      },
    },
    {
      name: 'fallbackSubline',
      type: 'text',
      label: 'Nadomestna mikro-vrstica brez WebGL',
      required: true,
      minLength: BLOCK_LIMITS.scene.sublineMin,
      maxLength: 200,
      defaultValue:
        'Spatial WebGL flagships, SaaS architecture, and AI systems. Est. 2022.',
      admin: {
        description:
          'Kratek opis vrednosti ob statičnem nadomestnem prikazu (12–200 znakov).',
      },
    },
    {
      name: 'scenes',
      type: 'relationship',
      relationTo: 'scenes',
      hasMany: true,
      minRows: BLOCK_LIMITS.scene.requiredSceneCount,
      maxRows: BLOCK_LIMITS.scene.requiredSceneCount,
      required: true,
      label: 'Zaklenjenih 5 prostorskih prizorov (SCENE-01 .. SCENE-05)',
      admin: {
        description:
          'Povežite natanko 5 prizorov poti Earth-to-Space Ascent (1 do 5), ki se urejajo v zbirki Prizori.',
      },
    },
  ],
};
