import { cpSync, rmSync, mkdirSync, existsSync } from 'node:fs';
rmSync('public', { recursive: true, force: true });
mkdirSync('public', { recursive: true });
for (const f of ['index.html', 'robots.txt', 'sitemap.xml', 'css', 'js', 'img']) if (existsSync(f)) cpSync(f, `public/${f}`, { recursive: true });
console.log('public/ ready');
