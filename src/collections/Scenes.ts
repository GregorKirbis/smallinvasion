import type { CollectionConfig } from 'payload';

import { CMS_BLOCK_LIMITS as BLOCK_LIMITS } from '@/cms/limits';
import {
  revalidateScenesAfterChange,
  revalidateScenesAfterDelete,
} from '@/hooks/revalidate';
import { isAdminAccess, isEditorOrAdminAccess } from './Users';

export const Scenes: CollectionConfig = {
  slug: 'scenes',
  admin: {
    useAsTitle: 'sceneId',
    defaultColumns: ['order', 'sceneId', 'phaseName', 'headline', 'updatedAt'],
    group: 'Prostorska izkušnja (MODE B)',
    description:
      'Zaklenjenih 5 atmosferskih prizorov poti Earth-to-Space Ascent (SCENE-01 do SCENE-05). Dolžine besedil varujejo kompozicijo nad WebGL platnom.',
  },
  access: {
    read: () => true,
    create: isAdminAccess,
    update: isEditorOrAdminAccess,
    delete: () => false,
  },
  hooks: {
    afterChange: [revalidateScenesAfterChange],
    afterDelete: [revalidateScenesAfterDelete],
  },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'sceneId',
          type: 'select',
          label: 'ID prizora',
          required: true,
          unique: true,
          index: true,
          options: [
            { label: 'SCENE-01 (Launchpad)', value: 'SCENE-01' },
            { label: 'SCENE-02 (Troposphere)', value: 'SCENE-02' },
            { label: 'SCENE-03 (Stratosphere)', value: 'SCENE-03' },
            { label: 'SCENE-04 (Deep Orbit)', value: 'SCENE-04' },
            { label: 'SCENE-05 (The Signal)', value: 'SCENE-05' },
          ],
          admin: {
            width: '34%',
            description: 'Sistemski ključ prizora, vezan na 3D kamero.',
          },
        },
        {
          name: 'order',
          type: 'number',
          label: 'Zaporedna številka (1–5)',
          required: true,
          unique: true,
          min: 1,
          max: BLOCK_LIMITS.scene.requiredSceneCount,
          admin: {
            width: '33%',
            step: 1,
            description: 'Zaklenjen vrstni red leta (1 do 5).',
          },
        },
        {
          name: 'sceneCode',
          type: 'select',
          label: 'Koda prizora',
          required: true,
          options: [
            { label: '01', value: '01' },
            { label: '02', value: '02' },
            { label: '03', value: '03' },
            { label: '04', value: '04' },
            { label: '05', value: '05' },
          ],
          admin: {
            width: '33%',
            description: 'Dvomestna koda v spodnjem desnem HUD-u.',
          },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'anchor',
          type: 'select',
          label: 'URL sidro',
          required: true,
          options: [
            { label: '#scene-01', value: '#scene-01' },
            { label: '#scene-02', value: '#scene-02' },
            { label: '#scene-03', value: '#scene-03' },
            { label: '#scene-04', value: '#scene-04' },
            { label: '#scene-05', value: '#scene-05' },
          ],
          admin: {
            width: '34%',
            description: 'Globoko sidro za skok na točko leta.',
          },
        },
        {
          name: 'phaseName',
          type: 'text',
          label: 'Ime faze leta',
          required: true,
          minLength: 2,
          maxLength: BLOCK_LIMITS.scene.phaseNameMax,
          admin: {
            width: '33%',
            description: `Kratko ime faze v HUD navigaciji (največ ${BLOCK_LIMITS.scene.phaseNameMax} znakov).`,
          },
        },
        {
          name: 'headingLevel',
          type: 'select',
          label: 'Semantični nivo naslova',
          required: true,
          defaultValue: 'h2',
          options: [
            { label: 'H1 (izključno za SCENE-01)', value: 'h1' },
            { label: 'H2 (SCENE-02 do SCENE-05)', value: 'h2' },
          ],
          admin: {
            width: '33%',
            description: 'Na celotni strani sme biti natanko en H1 (SCENE-01).',
          },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'altitudeDisplay',
          type: 'text',
          label: 'Prikaz višine (ALT)',
          required: true,
          minLength: 2,
          maxLength: BLOCK_LIMITS.scene.altitudeDisplayMax,
          admin: {
            width: '50%',
            description: `Telemetrijska višina (npr. 000.0 KM, največ ${BLOCK_LIMITS.scene.altitudeDisplayMax} znakov).`,
          },
        },
        {
          name: 'velocityDisplay',
          type: 'text',
          label: 'Prikaz hitrosti (VEL)',
          required: true,
          minLength: 2,
          maxLength: BLOCK_LIMITS.scene.velocityDisplayMax,
          admin: {
            width: '50%',
            description: `Telemetrijska hitrost (npr. MACH 0.0, največ ${BLOCK_LIMITS.scene.velocityDisplayMax} znakov).`,
          },
        },
      ],
    },
    {
      name: 'disciplineTag',
      type: 'text',
      label: 'Nadnaslov discipline (Eyebrow)',
      required: true,
      minLength: 4,
      maxLength: BLOCK_LIMITS.scene.disciplineTagMax,
      admin: {
        description: `Tehnični nadnaslov nad naslovom (4–${BLOCK_LIMITS.scene.disciplineTagMax} znakov, ostati mora v eni vrstici na mobilnem zaslonu).`,
      },
    },
    {
      name: 'headline',
      type: 'text',
      label: 'Monumentalni naslov prizora',
      required: true,
      minLength: BLOCK_LIMITS.scene.headlineMin,
      maxLength: BLOCK_LIMITS.scene.headlineMax,
      admin: {
        description: `Oster naslov v 3–6 besedah (${BLOCK_LIMITS.scene.headlineMin}–${BLOCK_LIMITS.scene.headlineMax} znakov). Brez napihovanja.`,
      },
    },
    {
      name: 'subline',
      type: 'textarea',
      label: 'Mikro-vrstica prizora',
      required: true,
      minLength: BLOCK_LIMITS.scene.sublineMin,
      maxLength: BLOCK_LIMITS.scene.sublineMax,
      admin: {
        description: `Največ ena jedrnata vrstica do 12 besed (${BLOCK_LIMITS.scene.sublineMin}–${BLOCK_LIMITS.scene.sublineMax} znakov).`,
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'ctaLabel',
          type: 'text',
          label: 'Oznaka primarnega CTA gumba (neobvezno)',
          minLength: 2,
          maxLength: BLOCK_LIMITS.scene.ctaLabelMax,
          admin: {
            width: '50%',
            description: `Aktivira se samo v zaključnem prizoru SCENE-05 (največ ${BLOCK_LIMITS.scene.ctaLabelMax} znakov).`,
          },
        },
        {
          name: 'ctaKicker',
          type: 'text',
          label: 'Mikro-spodbuda pod CTA gumbom (neobvezno)',
          minLength: 4,
          maxLength: BLOCK_LIMITS.scene.ctaKickerMax,
          admin: {
            width: '50%',
            description: `Kratko zagotovilo pod gumbom (največ ${BLOCK_LIMITS.scene.ctaKickerMax} znakov).`,
          },
        },
      ],
    },
    {
      name: 'srOnlyDescription',
      type: 'textarea',
      label: 'Semantični opis za bralnike zaslona (sr-only)',
      required: true,
      minLength: 10,
      maxLength: BLOCK_LIMITS.scene.srOnlyDescriptionMax,
      admin: {
        description: `Kontekstualni opis za dostopnost in iskalnike brez vizualnega odmika (10–${BLOCK_LIMITS.scene.srOnlyDescriptionMax} znakov).`,
      },
    },
    {
      name: 'ariaLabel',
      type: 'text',
      label: 'ARIA oznaka sekcije',
      required: true,
      minLength: 6,
      maxLength: 80,
      admin: {
        description: 'Kratka oznaka orientacijske točke prizora (6–80 znakov).',
      },
    },
  ],
};
