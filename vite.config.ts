/// <reference types="vitest" />
import * as path from 'path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import manifest from './manifest.json';

export default defineConfig({
	plugins: [
		react(),
		VitePWA({
			registerType: 'autoUpdate',
			manifest,
			includeAssets: ['favicon.ico', 'apple-touch-icon.png'],
			workbox: {
				globPatterns: ['**/*.{js,css,html,svg,png,webp,woff2,mp3}'],
				maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
			},
		}),
	],
	resolve: {
		alias: { '@': path.resolve(__dirname, './src') },
	},
	test: { environment: 'node' },
});
