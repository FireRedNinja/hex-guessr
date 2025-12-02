import adapter from '@sveltejs/adapter-static';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

const dev = process.argv.includes('dev');

const config = {
	preprocess: vitePreprocess(),
	kit: {
		adapter: adapter({
			pages: 'build', // output directory
			assets: 'build',
			fallback: undefined, // or '404.html' or 'index.html' depending on needs
			precompress: false,
			strict: true
		}),
		// If deploying to github.io/repo-name/, uncomment and set paths.base
		paths: {
		 base: dev ? '' : process.env.BASE_PATH
		},
		// appDir: 'internal' // Optional: Change the default _app directory name
	},
};

export default config;
