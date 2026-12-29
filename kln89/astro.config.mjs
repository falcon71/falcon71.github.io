// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import { unified } from '@astrojs/markdown-remark';
import remarkPageLinks from './src/plugins/remarkPageLinks';

// The manual is served from https://falcon71.github.io/kln89/, unlinked and kept out of search engines until the
// KLN 89 is released
export default defineConfig({
	site: 'https://falcon71.github.io',
	base: '/kln89',
	trailingSlash: 'always',
	markdown: {
		// The remark pipeline, for the plugin that links every page name in the text to the page reference
		processor: unified({ remarkPlugins: [[remarkPageLinks, { base: '/kln89' }]] }),
	},
	integrations: [
		starlight({
			title: 'KLN 89 Simulator Manual',
			description: 'Operating manual for the KLN 89 GPS in Microsoft Flight Simulator.',
			favicon: '/favicon.svg',
			credits: false,
			head: [{ tag: 'meta', attrs: { name: 'robots', content: 'noindex' } }],
			social: [
				{ icon: 'github', label: 'GitHub', href: 'https://github.com/falcon71/kln90b' },
				{ icon: 'discord', label: 'Discord', href: 'https://discord.gg/ZdQ6htedtT' },
			],
			customCss: [
				'@fontsource/barlow-semi-condensed/500.css',
				'@fontsource/barlow-semi-condensed/600.css',
				'@fontsource-variable/public-sans/index.css',
				'@fontsource-variable/public-sans/wght-italic.css',
				'../shared/site/styles/theme.css',
				'./src/styles/colors.css',
			],
			components: {
				Footer: './src/components/Footer.astro',
				Hero: './src/components/Hero.astro',
				SiteTitle: '../shared/site/components/SiteTitle.astro',
			},
			// Fails the build when a page is in no group of the sidebar below
			routeMiddleware: '../shared/site/lib/sidebarCheck.ts',
			sidebar: [
				{
					// Its pages are added here one by one, in the order of the plan's outline
					label: 'Getting started',
					items: [
						{ label: 'Quickstart', slug: 'getting-started/quickstart' },
						{ label: 'Tutorial flight 1', slug: 'getting-started/tutorial-1' },
						{ label: 'Tutorial flight 2', slug: 'getting-started/tutorial-2' },
					],
				},
				{
					label: 'The unit',
					items: [{ autogenerate: { directory: 'unit' } }],
				},
				{
					label: 'Operation',
					items: [{ autogenerate: { directory: 'operation' } }],
				},
				{
					label: 'Page reference',
					items: [{ autogenerate: { directory: 'pages' } }],
				},
				{
					label: 'Reference lists',
					items: [{ autogenerate: { directory: 'lists' } }],
				},
				{
					// Its pages are added here one by one, in the order of the plan's outline
					label: 'Help',
					items: [
						{ label: 'External hardware', slug: 'help/external-hardware' },
						{ label: 'FAQ and troubleshooting', slug: 'help/faq' },
						{ label: 'Known limitations', slug: 'help/known-limitations' },
						{ label: 'Contact', slug: 'help/contact' },
					],
				},
				{
					// The pages of this group are added here one by one, in the order of the overview page
					// (developers/index.mdx lists them in sidebar order)
					label: 'Aircraft developers',
					items: [
						{ label: 'Adding the unit to an aircraft', slug: 'developers/adding-the-unit' },
						{ label: 'panel.xml', slug: 'developers/panel-xml' },
						{ label: 'Controls', slug: 'developers/controls' },
						{ label: 'Variables', slug: 'developers/variables' },
						{ label: 'CDI/HSI', slug: 'developers/cdi-hsi' },
						{ label: 'RMI', slug: 'developers/rmi' },
						{ label: 'Autopilot', slug: 'developers/autopilot' },
						{ label: 'External annunciators', slug: 'developers/external-annunciators' },
						{ label: 'Flight plan', slug: 'developers/flight-plan' },
						{ label: 'Altitude alert sound', slug: 'developers/altitude-alert-sound' },
						{ label: 'Hot swapping', slug: 'developers/hot-swapping' },
						{ label: 'Package detection', slug: 'developers/package-detection' },
						{ label: 'Differences from the KLN 90B', slug: 'developers/differences' },
					],
				},
			],
		}),
	],
	vite: {
		// The shared site code lies outside this project, in ../shared/site; its imports of Starlight resolve to this
		// site's copy
		server: { fs: { allow: ['..'] } },
		resolve: { dedupe: ['@astrojs/starlight'] },
	},
});
