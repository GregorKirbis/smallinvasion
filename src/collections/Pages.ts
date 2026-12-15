import type { CollectionConfig } from 'payload';

import { CMS_BLOCK_LIMITS as BLOCK_LIMITS } from '@/cms/limits';
import { LegalDocumentBlock, SpatialExperienceBlock } from '@/cms/blocks';
import {
  revalidatePageAfterChange,
  revalidatePageAfterDelete,
} from '@/hooks/revalidate';
import { isAdminAccess, isEditorOrAdminAccess } from './Users';

export const Pages: CollectionConfig = {
  slug: 'pages',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', '_status', 'updatedAt'],
    group: 'Vsebina & Strani',
    description:
      'Javni strani izkušnje (home za / in privacy za /privacy) s strukturiranimi JSONB bloki in samostojnim SEO zavihkom.',
  },
  versions: {
    drafts: {
      autosave: {
        interval: 1500,
      },
    },
    maxPerDoc: 15,
  },
  access: {
    read: ({ req: { user } }) =>
      user ? true : { _status: { equals: 'published' } },
    create: isEditorOrAdminAccess,
    update: isEditorOrAdminAccess,
    delete: isAdminAccess,
  },
  hooks: {
    afterChange: [revalidatePageAfterChange],
    afterDelete: [revalidatePageAfterDelete],
  },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'title',
          type: 'text',
          label: 'Interni naziv strani',
          required: true,
          minLength: 2,
          maxLength: 80,
          admin: {
            width: '60%',
            description: 'Prikazno ime dokumenta v nadzorni plošči (2–80 znakov).',
          },
        },
        {
          name: 'slug',
          type: 'select',
          label: 'URL pot (slug)',
          required: true,
          unique: true,
          index: true,
          options: [
            { label: 'Glavna stran (/) — home', value: 'home' },
            { label: 'Politika zasebnosti (/privacy) — privacy', value: 'privacy' },
          ],
          admin: {
            width: '40%',
            description:
              'Zaklenjena pot iz načrta IA: "home" ustreza /, "privacy" ustreza /privacy.',
          },
        },
      ],
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Content',
          description:
            'Strukturirani vsebinski bloki strani (shranjeni kot kompakten PostgreSQL JSONB).',
          fields: [
            {
              name: 'layout',
              type: 'blocks',
              label: 'Sekcije strani',
              minRows: 1,
              maxRows: 4,
              blocks: [SpatialExperienceBlock, LegalDocumentBlock],
              admin: {
                custom: { blocksAsJSON: true },
                description:
                  'Dodajte in urejajte tipizirane bloke. Shranjevanje poteka v JSONB stolpcu brez odvečnih relacijskih podtabel.',
              },
            },
          ],
        },
        {
          name: 'seo',
          label: 'SEO & Sharing',
          description:
            'Metapodatki za iskalnike, OpenGraph deljenje in nadzor indeksiranja.',
          fields: [
            {
              name: 'metaTitle',
              type: 'text',
              label: 'SEO naslov (Meta Title)',
              required: true,
              minLength: BLOCK_LIMITS.seo.metaTitleMin,
              maxLength: BLOCK_LIMITS.seo.metaTitleMax,
              admin: {
                description: `Priporočena dolžina ${BLOCK_LIMITS.seo.metaTitleMin}–${BLOCK_LIMITS.seo.metaTitleMax} znakov (idealno 45–60).`,
              },
            },
            {
              name: 'metaDescription',
              type: 'textarea',
              label: 'SEO opis (Meta Description)',
              required: true,
              minLength: BLOCK_LIMITS.seo.metaDescriptionMin,
              maxLength: BLOCK_LIMITS.seo.metaDescriptionMax,
              admin: {
                description: `Konkreten povzetek vrednosti v ${BLOCK_LIMITS.seo.metaDescriptionMin}–${BLOCK_LIMITS.seo.metaDescriptionMax} znakih (idealno 120–160).`,
              },
            },
            {
              name: 'ogTitle',
              type: 'text',
              label: 'OpenGraph naslov (neobvezno)',
              maxLength: BLOCK_LIMITS.seo.metaTitleMax,
              admin: {
                description:
                  'Če je prazno, se uporabi privzeti Meta Title.',
              },
            },
            {
              name: 'ogDescription',
              type: 'textarea',
              label: 'OpenGraph opis (neobvezno)',
              maxLength: BLOCK_LIMITS.seo.metaDescriptionMax,
              admin: {
                description:
                  'Če je prazno, se uporabi privzeti Meta Description.',
              },
            },
            {
              name: 'ogImage',
              type: 'upload',
              relationTo: 'media',
              label: 'OG slika za deljenje (1200x630)',
              admin: {
                description:
                  'Slika predogleda ob deljenju povezave; sicer se uporabi globalna privzeta slika.',
              },
            },
            {
              name: 'canonicalUrl',
              type: 'text',
              label: 'Kanonični URL (neobvezno)',
              maxLength: 200,
              admin: {
                description:
                  'Polni kanonični naslov (npr. https://smallinvasion.com). Prazno uporabi privzeto pot.',
              },
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'noIndex',
                  type: 'checkbox',
                  label: 'Skrij pred iskalniki (noindex)',
                  defaultValue: false,
                  admin: {
                    width: '50%',
                  },
                },
                {
                  name: 'noFollow',
                  type: 'checkbox',
                  label: 'Ne sledi povezavam (nofollow)',
                  defaultValue: false,
                  admin: {
                    width: '50%',
                  },
                },
              ],
            },
          ],
        },
      ],
    },
  ],
};
