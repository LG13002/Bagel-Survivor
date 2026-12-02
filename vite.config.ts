import { readFileSync, rmSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as { version: string };

/**
 * The zip build (`npm run build:zip`, mode `zip`) is the game packed for a game-hosting site that serves it from its
 * own address inside a frame. It is the same game as the live build; only the packaging differs: no offline helper
 * (service worker), no home-screen manifest and no link-preview tags pointing at the live site. It goes to its own
 * folder, `dist-zip/`, so it never touches the live build in `dist/`.
 */
const zipPage = (): Plugin => ({
  name: 'zip-page',
  apply: 'build',
  transformIndexHtml: (html) =>
    html
      .replace(/\s*<link rel="manifest"[^>]*>/, '')
      .replace(/\s*<!-- The picture and words[\s\S]*?<meta name="twitter:card"[^>]*>/, ''),
  closeBundle() {
    for (const f of ['sw.js', 'manifest.webmanifest', 'share.jpg']) rmSync(`dist-zip/${f}`, { force: true });
  },
});

// Relative base so the build works on GitHub Pages under any repo path (and from any address in the zip build).
export default defineConfig(({ mode }) => ({
  base: './',
  // The version shown on the title screen and in Settings comes from package.json.
  define: { __APP_VERSION__: JSON.stringify(pkg.version) },
  build: { target: 'es2020', chunkSizeWarningLimit: 2000, ...(mode === 'zip' ? { outDir: 'dist-zip' } : {}) },
  plugins: mode === 'zip' ? [zipPage()] : [],
}));
