import { VitePWA } from 'vite-plugin-pwa';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Relative URLs: the build output can be copied into any folder of any web site.
  base: './',
  build: {
    target: 'es2022',
    rolldownOptions: { input: ['index.html', 'handbuch.html'] },
  },
  plugins: [
    VitePWA({
      strategies: 'injectManifest',
      srcDir: 'src/sw',
      filename: 'sw.ts',
      // A new version waits until the user accepts it; a running round is never interrupted.
      registerType: 'prompt',
      injectRegister: false,
      injectManifest: { globPatterns: ['**/*.{html,js,css,json,svg,png,webmanifest}'] },
      manifest: {
        name: 'Forum-D-Reiztrainer',
        short_name: 'Reiztrainer',
        description: 'Reizen im Bridge nach Forum D üben',
        lang: 'de',
        start_url: './',
        scope: './',
        display: 'standalone',
        background_color: '#1f5c40',
        theme_color: '#1f5c40',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
  test: { include: ['tests/unit/**/*.test.ts'] },
});
