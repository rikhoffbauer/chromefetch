import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import starlightChangelogs, { makeChangelogsSidebarLinks } from 'starlight-changelogs';
import starlightCopyButton from 'starlight-copy-button';
import starlightGitHubAlerts from 'starlight-github-alerts';
import starlightHeadingBadges from 'starlight-heading-badges';
import starlightLinksValidator from 'starlight-links-validator';
import starlightLlmsTxt from 'starlight-llms-txt';
import starlightPageActions from 'starlight-page-actions';
import { starlightIconsPlugin } from 'starlight-plugin-icons';
import { createStarlightTypeDocPlugin } from 'starlight-typedoc';
import starlightVersions from 'starlight-versions';

const site = process.env.SITE_URL ?? 'https://rikhoffbauer.github.io/chromefetch';
const base = process.env.BASE_PATH ?? '/';
const [typedocPlugin, typedocSidebarGroup] = createStarlightTypeDocPlugin();

export default defineConfig({
  site,
  base,
  integrations: [
    starlight({
      title: 'chromefetch',
      description: 'Documentation for the chrome-profile-fetch library.',
      defaultLocale: 'root',
      lastUpdated: true,
      social: [{
        icon: 'github', label: "GitHub", href: 'https://github.com/rikhoffbauer/chromefetch'
      }],
      sidebar: [
        {
          label: 'Guide',
          items: [
            { label: 'Overview', slug: 'index' },
            { label: 'Architecture', slug: 'guides/architecture' },
            { label: 'HTML extraction', slug: 'guides/html-extraction' },
            { label: 'API overview', slug: 'reference/api' }
          ]
        },
        typedocSidebarGroup,
        {
          label: 'Project',
          items: [
            ...makeChangelogsSidebarLinks([{ base: 'changelog', type: 'all', label: 'Changelog' }])
          ]
        }
      ],
      plugins: [
        typedocPlugin({
          entryPoints: ['../chrome-profile-fetch/src/index.ts'],
          tsconfig: '../chrome-profile-fetch/tsconfig.esm.json',
          output: 'reference/generated',
          sidebar: {
            label: 'API reference',
            collapsed: false
          }
        }),
        starlightLlmsTxt(),
        starlightLinksValidator(),
        starlightCopyButton(),
        starlightIconsPlugin(),
        starlightHeadingBadges(),
        starlightPageActions({
          baseUrl: site,
          share: true
        }),
        starlightGitHubAlerts(),
        starlightChangelogs(),
        starlightVersions({
          current: {
            label: 'Next'
          },
          versions: [
            {
              slug: '0.1.x',
              label: '0.1.x'
            }
          ]
        })
      ]
    })
  ]
});
