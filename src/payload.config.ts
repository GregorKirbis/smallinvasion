import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { postgresAdapter } from '@payloadcms/db-postgres';
import {
  BlockquoteFeature,
  BoldFeature,
  HeadingFeature,
  InlineToolbarFeature,
  ItalicFeature,
  LinkFeature,
  OrderedListFeature,
  ParagraphFeature,
  UnorderedListFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical';
import { buildConfig } from 'payload';
import sharp from 'sharp';

import { Media, Pages, Scenes, Transmissions, Users } from './collections';
import { ExperienceConfig } from './globals/ExperienceConfig';
import { migrations } from './migrations';

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
    meta: {
      titleSuffix: ' — SMALLINVASION CMS',
    },
  },
  collections: [Users, Media, Pages, Scenes, Transmissions],
  globals: [ExperienceConfig],
  editor: lexicalEditor({
    features: () => [
      ParagraphFeature(),
      HeadingFeature({ enabledHeadingSizes: ['h2', 'h3'] }),
      BoldFeature(),
      ItalicFeature(),
      UnorderedListFeature(),
      OrderedListFeature(),
      BlockquoteFeature(),
      LinkFeature(),
      InlineToolbarFeature(),
    ],
  }),
  secret:
    process.env.PAYLOAD_SECRET ||
    'smallinvasion-build-only-secret-min-32-chars-oklch',
  sharp,
  db: postgresAdapter({
    blocksAsJSON: true,
    migrationDir: path.resolve(dirname, 'migrations'),
    push: process.env.NODE_ENV !== 'production',
    prodMigrations: migrations,
    pool: {
      connectionString:
        process.env.DATABASE_URI || 'postgres://offline:5432/none',
      max: 3,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 5000,
    },
  }),
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
});
