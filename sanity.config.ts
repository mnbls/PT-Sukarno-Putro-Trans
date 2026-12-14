// Sanity Studio, tampil di /admin bila PUBLIC_SANITY_PROJECT_ID terisi.
import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { visionTool } from '@sanity/vision';
import { schemaTypes } from './src/sanity/schemas';

export default defineConfig({
  projectId: import.meta.env.PUBLIC_SANITY_PROJECT_ID,
  dataset: import.meta.env.PUBLIC_SANITY_DATASET || 'production',
  name: 'spt-studio',
  title: 'Studio Sukarno Putro Trans',
  plugins: [
    structureTool({
      title: 'Konten',
      structure: (S) =>
        S.list()
          .title('Konten')
          .items([
            S.listItem()
              .title('Kontak & Alamat')
              .id('siteSettings')
              .child(S.document().schemaType('siteSettings').documentId('siteSettings')),
            S.documentTypeListItem('truk').title('Armada'),
          ]),
    }),
    visionTool({ defaultApiVersion: '2024-01-01' }),
  ],
  schema: {
    types: schemaTypes,
    templates: (t) => t.filter(({ schemaType }) => schemaType !== 'siteSettings'),
  },
});
