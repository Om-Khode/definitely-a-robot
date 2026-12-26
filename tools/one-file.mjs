// Packs the built game into try-it.html, which opens by double-click. Run: npm run try
import { build } from 'vite';
import { readFileSync, writeFileSync, readdirSync, rmSync } from 'node:fs';
const out = 'dist-try';
await build({ logLevel: 'warn', build: { outDir: out, assetsInlineLimit: 1e8, modulePreload: false } });
const file = end => readFileSync(`${out}/assets/${readdirSync(`${out}/assets`).find(f => f.endsWith(end))}`, 'utf8');
const css = file('.css'), js = file('.js').replaceAll('</script', '<\\/script');
const page = readFileSync(`${out}/index.html`, 'utf8')
  .replace(/<script type="module"[^>]*><\/script>/, '')
  .replace(/<link rel="stylesheet"[^>]*>/, () => `<style>${css}</style>`)
  .replace('</body>', () => `<script type="module">${js}</script></body>`);
writeFileSync('try-it.html', page);
rmSync(out, { recursive: true });
console.log('try-it.html', Math.round(page.length / 1000), 'KB');
