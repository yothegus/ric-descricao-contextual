// Gera o cofre de exemplo: node test/integration/demo.mjs <pasta de saída>
import esbuild from 'esbuild';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, '..', 'out', 'demo.cjs');
await esbuild.build({
	entryPoints: [join(here, 'demo.ts')],
	bundle: true,
	platform: 'node',
	format: 'cjs',
	target: 'node20',
	outfile: out,
	alias: { obsidian: join(here, 'obsidian-mock.ts') },
	logLevel: 'warning',
});
execFileSync(process.execPath, [out, resolve(process.argv[2] ?? 'cofre-exemplo')], { stdio: 'inherit' });
