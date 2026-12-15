import type { Block } from 'payload';

import { CMS_BLOCK_LIMITS as BLOCK_LIMITS } from '../limits';

export const LegalDocumentBlock: Block = {
  slug: 'legalDocument',
  interfaceName: 'LegalDocumentBlockFields',
  labels: {
    singular: 'Pravni in ZEPT/GDPR dokument',
    plural: 'Pravni dokumenti',
  },
  fields: [
    {
      name: 'sectionId',
      type: 'text',
      label: 'HTML sidro dokumenta (sectionId)',
      required: true,
      defaultValue: 'privacy-policy',
      minLength: 2,
      maxLength: 48,
      admin: {
        description: 'Stabilno sidro za semantično povezovanje (2–48 znakov).',
      },
    },
    {
      name: 'variant',
      type: 'select',
      label: 'Semantična različica površine',
      required: true,
      defaultValue: 'inverted',
      options: [
        { label: 'Obrnjena (Temna ink uredniška širina 68ch)', value: 'inverted' },
        { label: 'Privzeta (Osnovno platno)', value: 'default' },
        { label: 'Poudarjena (Signal Orange poudarek)', value: 'accent' },
      ],
      admin: {
        description:
          'Izbira prednastavljene OKLCH teme brez možnosti ročnega spreminjanja barv.',
      },
    },
    {
      name: 'eyebrow',
      type: 'text',
      label: 'Nadnaslov dokumenta (Eyebrow)',
      required: true,
      minLength: 4,
      maxLength: BLOCK_LIMITS.legalDocument.eyebrowMax,
      admin: {
        description: `Kratka tehnična oznaka nad naslovom (4–${BLOCK_LIMITS.legalDocument.eyebrowMax} znakov).`,
      },
    },
    {
      name: 'headline',
      type: 'text',
      label: 'Glavni naslov pravne strani (H1)',
      required: true,
      minLength: 4,
      maxLength: BLOCK_LIMITS.legalDocument.headlineMax,
      admin: {
        description: `Jedrnat naslov strani (4–${BLOCK_LIMITS.legalDocument.headlineMax} znakov).`,
      },
    },
    {
      name: 'lead',
      type: 'textarea',
      label: 'Uvodni povzetek (Lead)',
      required: true,
      minLength: 10,
      maxLength: BLOCK_LIMITS.legalDocument.leadMax,
      admin: {
        description: `Kratek uvodni stavek o namenu obdelave podatkov (10–${BLOCK_LIMITS.legalDocument.leadMax} znakov).`,
      },
    },
    {
      name: 'sections',
      type: 'array',
      label: 'Pravni razdelki',
      required: true,
      minRows: BLOCK_LIMITS.legalDocument.minSections,
      maxRows: BLOCK_LIMITS.legalDocument.maxSections,
      admin: {
        description: `Dovoljenih je od ${BLOCK_LIMITS.legalDocument.minSections} do ${BLOCK_LIMITS.legalDocument.maxSections} strukturiranih razdelkov.`,
      },
      fields: [
        {
          name: 'sectionCode',
          type: 'text',
          label: 'Oznaka razdelka',
          required: true,
          minLength: 2,
          maxLength: 16,
          admin: {
            description: 'Številčna ali sistemska koda razdelka (npr. "01", "02").',
          },
        },
        {
          name: 'heading',
          type: 'text',
          label: 'Naslov razdelka (H2)',
          required: true,
          minLength: 3,
          maxLength: BLOCK_LIMITS.legalDocument.sectionTitleMax,
          admin: {
            description: `Jasno poimenovanje poglavja (3–${BLOCK_LIMITS.legalDocument.sectionTitleMax} znakov).`,
          },
        },
        {
          name: 'paragraphs',
          type: 'array',
          label: 'Odstavki razdelka',
          required: true,
          minRows: BLOCK_LIMITS.legalDocument.minParagraphsPerSection,
          maxRows: BLOCK_LIMITS.legalDocument.maxParagraphsPerSection,
          admin: {
            description: `Od ${BLOCK_LIMITS.legalDocument.minParagraphsPerSection} do ${BLOCK_LIMITS.legalDocument.maxParagraphsPerSection} odstavkov na razdelek.`,
          },
          fields: [
            {
              name: 'text',
              type: 'textarea',
              label: 'Besedilo odstavka',
              required: true,
              minLength: BLOCK_LIMITS.legalDocument.paragraphMin,
              maxLength: BLOCK_LIMITS.legalDocument.paragraphMax,
              admin: {
                description: `Jedrnat pravni odstavek (${BLOCK_LIMITS.legalDocument.paragraphMin}–${BLOCK_LIMITS.legalDocument.paragraphMax} znakov).`,
              },
            },
          ],
        },
      ],
    },
    {
      name: 'primaryCta',
      type: 'group',
      label: 'Primarni zaključni gumb (povezava)',
      fields: [
        {
          name: 'label',
          type: 'text',
          label: 'Oznaka gumba',
          required: true,
          minLength: 2,
          maxLength: 48,
          admin: {
            description: 'Aktivni glagol ali jasna smer vrnitve (2–48 znakov).',
          },
        },
        {
          name: 'type',
          type: 'select',
          label: 'Tip povezave',
          required: true,
          defaultValue: 'internal',
          options: [
            { label: 'Notranja pot aplikacije', value: 'internal' },
            { label: 'Zunanji URL', value: 'external' },
          ],
        },
        {
          name: 'href',
          type: 'text',
          label: 'Ciljna pot ali URL',
          required: true,
          minLength: 1,
          maxLength: 200,
          defaultValue: '/',
          admin: {
            description: 'Za notranje poti uporabite relativno pot, npr. "/".',
          },
        },
        {
          name: 'newTab',
          type: 'checkbox',
          label: 'Odpri v novem zavihku',
          defaultValue: false,
        },
      ],
    },
    {
      name: 'secondaryCtaLabel',
      type: 'text',
      label: 'Oznaka sekundarnega CTA sprožilca',
      required: true,
      minLength: 3,
      maxLength: 48,
      defaultValue: 'OPEN TRANSMISSION TERMINAL',
      admin: {
        description:
          'Sprožilec za odprtje terminala za oddajo povpraševanja (3–48 znakov).',
      },
    },
  ],
};
