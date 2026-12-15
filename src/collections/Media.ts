import path from 'node:path';
import type { CollectionConfig, TextFieldSingleValidation } from 'payload';

import { isAdminAccess, isEditorOrAdminAccess } from './Users';

const validateAltText: TextFieldSingleValidation = (value, { siblingData }) => {
  const isDecorative =
    Boolean(siblingData) &&
    typeof siblingData === 'object' &&
    'isDecorative' in siblingData &&
    (siblingData as { readonly isDecorative?: unknown }).isDecorative === true;

  if (isDecorative) {
    return true;
  }

  const trimmed = typeof value === 'string' ? value.trim() : '';
  if (trimmed.length < 8) {
    return 'Alternativni opis (alt) je obvezen in mora imeti najmanj 8 znakov (razen če je slika dekorativna).';
  }
  if (
    /\.(?:webp|avif|png|jpe?g|svg|gif)\b/i.test(trimmed) ||
    /^(?:IMG_|DSC_|PXL_)/i.test(trimmed)
  ) {
    return 'Alternativni opis ne sme vsebovati imena ali končnice datoteke (npr. .webp, IMG_).';
  }
  return true;
};

const mediaStaticDir = process.env.MEDIA_STATIC_DIR?.trim()
  ? path.resolve(process.env.MEDIA_STATIC_DIR)
  : path.resolve(process.cwd(), 'media');

export const Media: CollectionConfig = {
  slug: 'media',
  admin: {
    useAsTitle: 'filename',
    defaultColumns: ['filename', 'alt', 'isDecorative', 'updatedAt'],
    group: 'Mediji & Sredstva',
    description:
      'Vektorska in rastrska sredstva studia (samodejna pretvorba v WebP prek sharp, goriščna točka in obvezen ALT opis).',
  },
  access: {
    read: () => true,
    create: isEditorOrAdminAccess,
    update: isEditorOrAdminAccess,
    delete: isAdminAccess,
  },
  upload: {
    staticDir: mediaStaticDir,
    focalPoint: true,
    crop: true,
    adminThumbnail: 'thumbnail',
    mimeTypes: [
      'image/webp',
      'image/avif',
      'image/png',
      'image/jpeg',
      'image/svg+xml',
    ],
    formatOptions: {
      format: 'webp',
      options: {
        quality: 86,
      },
    },
    imageSizes: [
      {
        name: 'thumbnail',
        width: 400,
        height: 300,
        position: 'centre',
        formatOptions: {
          format: 'webp',
          options: {
            quality: 82,
          },
        },
      },
      {
        name: 'card',
        width: 960,
        height: 540,
        position: 'centre',
        formatOptions: {
          format: 'webp',
          options: {
            quality: 85,
          },
        },
      },
      {
        name: 'og',
        width: 1200,
        height: 630,
        position: 'centre',
        formatOptions: {
          format: 'webp',
          options: {
            quality: 86,
          },
        },
      },
    ],
  },
  fields: [
    {
      name: 'isDecorative',
      type: 'checkbox',
      label: 'Dekorativno sredstvo (brez ALT opisa)',
      defaultValue: false,
      admin: {
        description:
          'Označite izključno za čiste okrasne ikone z aria-hidden="true". Za vsebinske slike pustite neoznačeno.',
      },
    },
    {
      name: 'alt',
      type: 'text',
      label: 'Alternativni opis (ALT)',
      maxLength: 180,
      admin: {
        description:
          'Obvezen opis slike za bralnike zaslona in SEO (najmanj 8 znakov, brez končnic datotek kot .webp ali IMG_).',
      },
      validate: validateAltText,
    },
    {
      name: 'caption',
      type: 'text',
      label: 'Interna opomba ali vir',
      maxLength: 200,
      admin: {
        description:
          'Neobvezna uredniška oznaka vloge sredstva v 3D odru ali HUD-u (največ 200 znakov).',
      },
    },
  ],
};
