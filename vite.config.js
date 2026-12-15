import { defineConfig } from 'vite';

const CRITICAL_FONTS = [/unbounded-cyrillic-800-normal/, /manrope-cyrillic-500-normal/];

const preloadFonts = {
  name: 'preload-critical-fonts',
  apply: 'build',
  transformIndexHtml(html, { bundle }) {
    const files = Object.keys(bundle).filter((f) => f.endsWith('.woff2') && CRITICAL_FONTS.some((re) => re.test(f)));
    return files.map((f) => ({
      tag: 'link',
      attrs: { rel: 'preload', href: `/${f}`, as: 'font', type: 'font/woff2', crossorigin: '' },
      injectTo: 'head',
    }));
  },
};

export default defineConfig({
  plugins: [preloadFonts],
});
