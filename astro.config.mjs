import { defineConfig } from 'astro/config';

// Saigon Cart Clash lives in its own project and is served under this site's address.
// These rules are for local preview; vercel.json holds the same ones for the live site.
const saigon = { target: 'https://saigon-cart-clash.vercel.app', changeOrigin: true };

export default defineConfig({
  site: 'https://nanykalab.vercel.app', // change this if the site gets its own domain: shared links need the full address
  devToolbar: { enabled: false },
  build: { inlineStylesheets: 'always' },
  vite: {
    server: {
      proxy: {
        '/play/saigon-cart-clash/': { ...saigon, rewrite: (path) => path.replace('/play/saigon-cart-clash', '') },
        '/api/room': saigon,
      },
    },
  },
});
