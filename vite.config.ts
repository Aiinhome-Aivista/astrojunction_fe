import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { defineConfig } from 'vite';
import { STATIC_ROUTES, buildSitemapXml, buildRobotsTxt, sitemapEntries, todayIST } from './src/seo/routes';
import { injectRouteMeta } from './src/seo/injectHead';
import { staticBodyFor } from './src/seo/staticHtml';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function liveEnvPlugin() {
  return {
    name: 'live-env-plugin',
    transformIndexHtml(html: string) {
      try {
        const envPath = path.resolve(__dirname, '.env');
        if (fs.existsSync(envPath)) {
          const envContent = fs.readFileSync(envPath, 'utf-8');
          const match = envContent.match(/^\s*VITE_API_BASE_URL\s*=\s*([^\r\n#]+)/m);
          const url = match ? match[1].trim() : '';
          if (url) {
            return html.replace(
              '<head>',
              `<head>\n    <script>window.__VITE_API_BASE_URL__ = ${JSON.stringify(url)};</script>`
            );
          }
        }
      } catch (e) {
        console.error('Error in liveEnvPlugin:', e);
      }
      return html;
    },
    configureServer(server: any) {
      const envPath = path.resolve(__dirname, '.env');
      server.watcher.add(envPath);
      server.watcher.on('change', (file: string) => {
        if (file.endsWith('.env')) {
          server.ws.send({ type: 'full-reload' });
        }
      });
    },
  };
}

function prerenderMetaPlugin() {
  return {
    name: 'prerender-meta-plugin',
    transformIndexHtml: {
      order: 'post' as const,
      handler(html: string, ctx: any) {
        const rawPath = ctx?.originalUrl || ctx?.path || '/';
        if (rawPath.startsWith('/@') || /\.(js|ts|tsx|jsx|css|json|webp|png|jpg|jpeg|svg|ico)$/i.test(rawPath)) {
          return html;
        }
        const route = rawPath.split('?')[0].replace(/\/index\.html$/i, '').replace(/\/+$/, '') || '/';
        const override = route === '/panjika' ? { bodyHtml: staticBodyFor('/panjika', { today: todayIST() }) } : undefined;
        return injectRouteMeta(html, route, override);
      },
    },
    closeBundle() {
      try {
        const distDir = path.resolve(__dirname, 'dist');
        const templatePath = path.join(distDir, 'index.html');
        if (!fs.existsSync(templatePath)) return;
        const baseHtml = fs.readFileSync(templatePath, 'utf-8');

        // Prerender every known, indexable route (home, legal, tools, 12 horoscopes, blog slugs).
        for (const r of STATIC_ROUTES) {
          const outputHtml = injectRouteMeta(baseHtml, r.path);
          if (r.path === '/') {
            fs.writeFileSync(path.join(distDir, 'index.html'), outputHtml, 'utf-8');
          } else {
            const targetDir = path.join(distDir, r.path.replace(/^\/+/, ''));
            fs.mkdirSync(targetDir, { recursive: true });
            fs.writeFileSync(path.join(targetDir, 'index.html'), outputHtml, 'utf-8');
          }
        }

        // Static sitemap/robots (the Express server also serves dynamic versions at runtime).
        const sitemapXml = buildSitemapXml(sitemapEntries());
        const robotsTxt = buildRobotsTxt();
        fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml, 'utf-8');
        fs.writeFileSync(path.join(distDir, 'robots.txt'), robotsTxt, 'utf-8');
        fs.writeFileSync(path.join(__dirname, 'public/sitemap.xml'), sitemapXml, 'utf-8');
        fs.writeFileSync(path.join(__dirname, 'public/robots.txt'), robotsTxt, 'utf-8');
      } catch (err) {
        console.error('[prerenderMetaPlugin] Error during prerender:', err);
      }
    },
  };
}

export default defineConfig(() => {
  return {
    base: '/',
    plugins: [react(), tailwindcss(), liveEnvPlugin(), prerenderMetaPlugin()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    build: {
      sourcemap: true,
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
