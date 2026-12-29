// Monta a bancada em <saída>: node test/navegador/montar.mjs <saída> [pasta src alternativa] [styles.css alternativo]
import esbuild from 'esbuild';
import { copyFileSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
const out = resolve(process.argv[2] ?? join(here, '..', 'out', 'bancada'));
const src = process.argv[3] ? resolve(process.argv[3]) : null;
mkdirSync(out, { recursive: true });
await esbuild.build({
	entryPoints: [join(here, 'entrada.ts')], bundle: true, format: 'iife', target: 'es2021', outfile: join(out, 'bancada.js'), logLevel: 'warning', nodePaths: [join(here, '..', '..', 'node_modules')],
	alias: { obsidian: join(here, 'obsidian-dom.ts') },
	plugins: src ? [{ name: 'src', setup(b) { b.onResolve({ filter: /^\.\.\/\.\.\/src\/main$/ }, () => ({ path: join(src, 'main.ts') })); } }] : [],
});
copyFileSync(join(here, 'pagina.html'), join(out, 'pagina.html'));
copyFileSync(process.argv[4] ?? join(here, '..', '..', 'styles.css'), join(out, 'styles.css'));
