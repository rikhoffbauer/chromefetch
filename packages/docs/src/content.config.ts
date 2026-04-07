import { defineCollection } from 'astro:content';
import { docsLoader } from '@astrojs/starlight/loaders';
import { docsSchema } from '@astrojs/starlight/schema';
import { changelogsLoader } from 'starlight-changelogs/loader';

const docs = defineCollection({
  loader: docsLoader(),
  schema: docsSchema()
});

const changelogs = defineCollection({
  loader: changelogsLoader([
    {
      provider: 'changeset',
      base: 'changelog',
      changelog: '../chrome-profile-fetch/CHANGELOG.md'
    }
  ])
});

export const collections = {
  docs,
  changelogs
};
