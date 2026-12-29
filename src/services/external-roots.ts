import { parseDigitalObject } from '../core/digital-object';
import { type RootsContext, cleanRootNames, isValidRootName, nativeToOsPath, readRootDir, resolveLogical } from '../core/external-roots';
import type { RicSettings } from '../settings';

/** Chave no armazenamento local do cofre nesta máquina, que não é sincronizado (ao contrário de data.json). */
export const LOCAL_ROOTS_KEY = 'ric-descricao-contextual-raizes-externas';

export const ROOTS_HELP =
	'A pasta informada vale apenas para este computador: não é gravada nas notas nem nas configurações compartilhadas do cofre. Em cada computador, informe onde a mesma pasta está.';

/** Armazenamento local por cofre do Obsidian (público desde a versão 1.8.7; pode faltar nas anteriores). */
export interface LocalStore {
	loadLocalStorage?(key: string): unknown;
	saveLocalStorage?(key: string, data: unknown): void;
}

/**
 * Raízes externas do cofre. Os nomes (e qual é a padrão) são compartilhados, em
 * data.json; a pasta de cada nome é só deste computador, no armazenamento local.
 */
export class ExternalRoots {
	constructor(
		private readonly store: LocalStore,
		private readonly settings: () => Pick<RicSettings, 'externalRoots' | 'defaultRoot'>,
		private readonly saveSettings: () => Promise<void>,
		private readonly changed: () => void = () => {},
	) {}

	supported(): boolean {
		return typeof this.store.loadLocalStorage === 'function' && typeof this.store.saveLocalStorage === 'function';
	}

	/** Pasta de cada raiz neste computador, como o usuário a escreveu. */
	dirs(): Map<string, string> {
		const out = new Map<string, string>();
		const data = this.store.loadLocalStorage?.(LOCAL_ROOTS_KEY);
		if (typeof data !== 'object' || data === null) return out;
		for (const [name, dir] of Object.entries(data)) {
			if (isValidRootName(name) && typeof dir === 'string' && readRootDir(dir)) out.set(name, dir);
		}
		return out;
	}

	context(): RootsContext {
		return { dirs: this.dirs(), defaultRoot: this.defaultRoot() };
	}

	/** Nomes conhecidos: os compartilhados e os que só têm pasta aqui. */
	names(): string[] {
		return [...new Set([...cleanRootNames(this.settings().externalRoots), ...this.dirs().keys()])];
	}

	defaultRoot(): string | null {
		const name = this.settings().defaultRoot;
		return name && this.names().includes(name) ? name : null;
	}

	/** Muda quando algo que afeta os links muda (usado para redesenhar só quando preciso). */
	signature(): string {
		return JSON.stringify([[...this.dirs()], this.defaultRoot()]);
	}

	/** Declara um nome no cofre. */
	async declare(name: string): Promise<void> {
		if (!isValidRootName(name)) throw new Error('Nome de raiz inválido ou reservado.');
		const s = this.settings();
		const names = cleanRootNames(s.externalRoots);
		if (names.includes(name)) return;
		s.externalRoots = [...names, name];
		await this.saveSettings();
	}

	/** Grava a pasta de uma raiz neste computador; texto vazio a retira daqui. */
	setDir(name: string, dir: string): void {
		if (!isValidRootName(name)) throw new Error('Nome de raiz inválido ou reservado.');
		if (dir && !readRootDir(dir)) throw new Error('Informe o caminho completo da pasta.');
		const dirs = this.dirs();
		if ((dirs.get(name) ?? '') === dir) return;
		if (dir) dirs.set(name, dir);
		else dirs.delete(name);
		this.store.saveLocalStorage?.(LOCAL_ROOTS_KEY, dirs.size ? Object.fromEntries(dirs) : null);
		if ((this.dirs().get(name) ?? '') !== dir) throw new Error('O armazenamento local deste computador não aceitou a gravação.');
		this.changed();
	}

	/** Retira a raiz do cofre e a pasta dela deste computador. As notas não mudam. */
	async remove(name: string): Promise<void> {
		this.setDir(name, '');
		const s = this.settings();
		s.externalRoots = cleanRootNames(s.externalRoots).filter((n) => n !== name);
		if (s.defaultRoot === name) s.defaultRoot = '';
		await this.saveSettings();
		this.changed();
	}

	async setDefault(name: string): Promise<void> {
		if (name) await this.declare(name);
		this.settings().defaultRoot = name;
		await this.saveSettings();
		this.changed();
	}

	/** Caminho que um arquivo de exemplo teria neste computador; null sem pasta. */
	example(name: string, dir: string): string | null {
		const file = resolveLogical({ root: name, path: 'foto.jpg' }, { dirs: new Map([[name, dir]]) });
		return file && nativeToOsPath(file);
	}

	/** Quantos endereços usam cada raiz. */
	usage(values: Iterable<string>): Map<string, number> {
		const out = new Map<string, number>();
		const context = this.context();
		for (const value of values) {
			const root = parseDigitalObject(value, context)?.logical?.root;
			if (root) out.set(root, (out.get(root) ?? 0) + 1);
		}
		return out;
	}
}

export function missingRootText(name: string): string {
	return `Raiz externa “${name}” não configurada neste computador: informe a pasta nas configurações do plugin.`;
}
