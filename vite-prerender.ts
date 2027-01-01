import fs from 'node:fs';
import path from 'node:path';
import react from '@vitejs/plugin-react';
import { createServer, type Plugin } from 'vite';

const esc = (v: string) =>
  v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const ROOT = '<div id="root"></div>';
const FAQ = /<script type="application\/ld\+json">(?:(?!<\/script>)[\s\S])*"FAQPage"[\s\S]*?<\/script>/;

function must(html: string, pattern: RegExp, to: (...m: string[]) => string) {
  if (!pattern.test(html)) throw new Error(`prerender: index.html에서 ${pattern}을 찾을 수 없습니다.`);
  return html.replace(pattern, to);
}

// 빌드 결과에 계산기별 HTML을 만듭니다. 스크립트를 실행하지 않아도 본문을 읽을 수 있습니다.
export function prerender(): Plugin {
  let root = '';
  let outDir = '';
  return {
    name: 'smartcal-prerender',
    apply: 'build',
    configResolved(config) {
      root = config.root;
      outDir = path.resolve(root, config.build.outDir);
    },
    async closeBundle() {
      const server = await createServer({
        root,
        configFile: false,
        plugins: [react()],
        server: { middlewareMode: true, hmr: false, watch: null },
        appType: 'custom',
        logLevel: 'error',
      });
      try {
        const { PAGES, SITE_URL, render } = (await server.ssrLoadModule('/src/entry-server.tsx')) as typeof import('./src/entry-server');
        const template = fs.readFileSync(path.join(outDir, 'index.html'), 'utf8');
        const sitemap = fs.readFileSync(path.join(outDir, 'sitemap.xml'), 'utf8');
        if (!template.includes(ROOT)) throw new Error('prerender: #root를 찾을 수 없습니다.');

        for (const page of PAGES) {
          const url = SITE_URL + page.path;
          if (!sitemap.includes(`<loc>${url}</loc>`)) throw new Error(`prerender: sitemap.xml에 ${url}이 없습니다.`);

          let html = template;
          html = must(html, /<title>[^<]*<\/title>/, () => `<title>${esc(page.title)}</title>`);
          for (const attr of ['name="description"', 'property="og:description"', 'name="twitter:description"'])
            html = must(html, new RegExp(`(<meta ${attr} content=")[^"]*`), (_, a) => a + esc(page.description));
          for (const attr of ['property="og:title"', 'name="twitter:title"'])
            html = must(html, new RegExp(`(<meta ${attr} content=")[^"]*`), (_, a) => a + esc(page.title));
          html = must(html, /(<meta property="og:url" content=")[^"]*/, (_, a) => a + url);
          html = must(html, /(<link rel="canonical" href=")[^"]*/, (_, a) => a + url);
          if (page.faq) {
            const data = {
              '@context': 'https://schema.org',
              '@type': 'FAQPage',
              mainEntity: page.faq.map((f) => ({
                '@type': 'Question',
                name: f.q,
                acceptedAnswer: { '@type': 'Answer', text: f.a },
              })),
            };
            html = must(html, FAQ, () => `<script type="application/ld+json">${JSON.stringify(data)}</script>`);
          }
          html = html.replace(ROOT, () => `<div id="root">${render(page.path)}</div>`);

          const dir = path.join(outDir, page.path);
          fs.mkdirSync(dir, { recursive: true });
          fs.writeFileSync(path.join(dir, 'index.html'), html);
        }
      } finally {
        await server.close();
      }
    },
  };
}
