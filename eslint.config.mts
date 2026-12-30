import obsidianmd from 'eslint-plugin-obsidianmd';
import globals from 'globals';
import { globalIgnores, defineConfig } from 'eslint/config';

export default defineConfig(
	globalIgnores([
		'node_modules',
		'dist',
		'esbuild.config.mjs',
		'version-bump.mjs',
		'versions.json',
		'main.js',
		'package.json',
		'package-lock.json',
		'tsconfig.json',
		'test',
		'scripts',
		'src/ontology/rico-data.ts',
	]),
	{
		languageOptions: {
			globals: {
				...globals.browser,
			},
			parserOptions: {
				projectService: {
					allowDefaultProject: ['eslint.config.mts', 'manifest.json'],
				},
				tsconfigRootDir: import.meta.dirname,
				extraFileExtensions: ['.json'],
			},
		},
	},
	...obsidianmd.configs.recommended,
	{
		// Termos próprios da área e nomes de produtos que devem manter a grafia oficial
		rules: {
			'obsidianmd/ui/sentence-case': [
				'warn',
				{
					brands: ['RiC', 'RiC-O', 'RiC-CM', 'RiC-AG', 'Turtle', 'JSON-LD', 'Bases', 'Dataview', 'Tasks', 'Kanban', 'ISAD(G)', 'ISAAR(CPF)', 'Obsidian'],
					acronyms: ['EAD', 'EAC-CPF', 'CSV', 'XML', 'IRI', 'IRIs', 'UUID', 'BCP', 'SHA-256', 'ISO', 'EDTF'],
					ignoreRegex: ['urn:uuid:', 'AAAA-MM-DD', 'RiC-A\\d+', 'Ex\\.:'],
				},
			],
		},
	},
);
