// @ts-check
import remarkTakeSix from '@takesix/docusaurus/remark'

/** @type {import('@docusaurus/types').Config} */
export default {
  title: 'TakeSix in Docusaurus',
  url: 'https://example.com',
  baseUrl: '/',
  onBrokenLinks: 'throw',
  presets: [
    [
      'classic',
      /** @type {import('@docusaurus/preset-classic').Options} */
      ({
        docs: { routeBasePath: '/', remarkPlugins: [remarkTakeSix] },
        blog: false,
        theme: { customCss: './src/css/custom.css' },
      }),
    ],
  ],
  themeConfig: {
    navbar: { title: 'TakeSix in Docusaurus' },
    colorMode: { respectPrefersColorScheme: true },
  },
}
