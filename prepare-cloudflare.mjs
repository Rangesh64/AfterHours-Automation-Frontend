import { cp, mkdir, rm } from 'node:fs/promises';
const root = new URL('./', import.meta.url);
const output = new URL('./public/', root);
await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
for (const name of ['index.html','dashboard.html','api-config.js','script.js','styles.css','logo.jpeg','site.webmanifest','robots.txt','sitemap.xml','llms.txt','audio','blog','vendor']) {
  await cp(new URL(name, root), new URL(name, output), { recursive: true });
}
console.log('Prepared allowlisted website assets for Cloudflare Workers.');
