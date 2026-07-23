import { defineConfig } from 'astro/config';

// https://astro.build
export default defineConfig({
  site: 'https://diegomueses.dev',
  server: { port: 4321, host: true },
  vite: {
    ssr: { noExternal: ['gsap', 'lenis'] },
  },
});
