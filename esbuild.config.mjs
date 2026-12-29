import esbuild from 'esbuild';
import process from 'process';
import { builtinModules } from 'node:module';

const banner = `/*
RiC – Descrição Contextual. Copyright (c) 2026 Gustavo Menon Miranda. Licença MIT.
Arquivo gerado por esbuild; código-fonte: https://github.com/yothegus/ric-descricao-contextual

Inclui dados do Records in Contexts Ontology (RiC-O) 1.1, (c) International Council on Archives (ICA),
licença CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/), reorganizados e com rótulos e
definições traduzidos para o português. Original: https://github.com/ICA-EGAD/RiC-O
*/
`;

const prod = process.argv[2] === 'production';

const context = await esbuild.context({
	banner: {
		js: banner,
	},
	entryPoints: ['src/main.ts'],
	bundle: true,
	external: [
		'obsidian',
		'electron',
		'@codemirror/autocomplete',
		'@codemirror/collab',
		'@codemirror/commands',
		'@codemirror/language',
		'@codemirror/lint',
		'@codemirror/search',
		'@codemirror/state',
		'@codemirror/view',
		'@lezer/common',
		'@lezer/highlight',
		'@lezer/lr',
		...builtinModules,
	],
	format: 'cjs',
	target: 'es2021',
	logLevel: 'info',
	sourcemap: prod ? false : 'inline',
	treeShaking: true,
	outfile: 'main.js',
	minify: prod,
});

if (prod) {
	await context.rebuild();
	process.exit(0);
} else {
	await context.watch();
}
