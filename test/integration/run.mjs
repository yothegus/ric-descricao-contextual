// Empacota o cenário de integração substituindo o módulo "obsidian" pelo simulador e o executa.
import esbuild from 'esbuild';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, '..', 'out', 'integracao.cjs');
await esbuild.build({
	entryPoints: [join(here, 'scenario.ts')],
	bundle: true,
	platform: 'node',
	format: 'cjs',
	target: 'node20',
	outfile: out,
	alias: { obsidian: join(here, 'obsidian-mock.ts') },
	logLevel: 'warning',
});
execFileSync(process.execPath, [out], { stdio: 'inherit' });
