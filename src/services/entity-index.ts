import { type App, Events, TFile, debounce } from 'obsidian';
import { type LinkResolver, snapshotFromFrontmatter } from '../core/frontmatter';
import { EntityGraph } from '../core/graph';
import { type EntitySnapshot, KEY_CLASS } from '../core/model';
import type { Ontology } from '../ontology/ontology';

const READY_TIMEOUT_MS = 5000;
const CHANGE_TIMEOUT_MS = 1500;

/**
 * Índice das entidades RiC do cofre, construído a partir do cache de metadados
 * do Obsidian (sem ler arquivos do disco). É reconstruído sob demanda quando o
 * cache muda e emite o evento "updated" para atualizar painel e fichas.
 */
export class EntityIndex extends Events {
	private graph: EntityGraph | null = null;
	readonly resolver: LinkResolver;
	private readonly notify = debounce(() => this.trigger('updated'), 400, true);

	constructor(
		private readonly app: App,
		private readonly ontology: Ontology,
	) {
		super();
		this.resolver = (linkpath, sourcePath) => this.app.metadataCache.getFirstLinkpathDest(linkpath, sourcePath)?.path ?? null;
	}

	invalidate(): void {
		this.graph = null;
		this.notify();
	}

	getGraph(): EntityGraph {
		if (!this.graph) this.graph = this.build();
		return this.graph;
	}

	private build(): EntityGraph {
		const snaps: EntitySnapshot[] = [];
		for (const file of this.app.vault.getMarkdownFiles()) {
			const fm = this.app.metadataCache.getFileCache(file)?.frontmatter;
			if (!fm || fm[KEY_CLASS] === undefined) continue;
			snaps.push(snapshotFromFrontmatter(file.path, file.basename, fm, this.ontology, this.resolver));
		}
		return new EntityGraph(snaps);
	}

	/** Instantâneo atualizado de uma nota (mesmo que não seja entidade). */
	snapshotOf(file: TFile): EntitySnapshot {
		const fm = this.app.metadataCache.getFileCache(file)?.frontmatter ?? null;
		return snapshotFromFrontmatter(file.path, file.basename, fm, this.ontology, this.resolver);
	}

	isEntity(file: TFile | null): file is TFile {
		return !!file && this.hasClassKey(file);
	}

	private hasClassKey(file: TFile): boolean {
		return file.extension === 'md' && this.app.metadataCache.getFileCache(file)?.frontmatter?.[KEY_CLASS] !== undefined;
	}

	/**
	 * Aguarda o Obsidian indexar uma nota recém-gravada como entidade. Sem isso, a
	 * janela aberta logo após a criação não encontraria a classe da nota.
	 */
	whenReady(file: TFile, timeout = READY_TIMEOUT_MS): Promise<boolean> {
		if (this.hasClassKey(file)) return Promise.resolve(true);
		return new Promise((resolve) => {
			const cache = this.app.metadataCache;
			const finish = (ok: boolean) => {
				cache.offref(ref);
				window.clearTimeout(timer);
				if (ok) this.graph = null;
				resolve(ok);
			};
			const ref = cache.on('changed', (changed) => {
				if (changed.path === file.path && this.hasClassKey(file)) finish(true);
			});
			const timer = window.setTimeout(() => finish(this.hasClassKey(file)), timeout);
		});
	}

	/** Aguarda a próxima reindexação de uma nota que está para ser gravada (com limite de tempo). */
	nextChange(file: TFile, timeout = CHANGE_TIMEOUT_MS): Promise<void> {
		return new Promise((resolve) => {
			const cache = this.app.metadataCache;
			const finish = () => {
				cache.offref(ref);
				window.clearTimeout(timer);
				this.graph = null;
				resolve();
			};
			const ref = cache.on('changed', (changed) => {
				if (changed.path === file.path) finish();
			});
			const timer = window.setTimeout(finish, timeout);
		});
	}

	fileOf(path: string): TFile | null {
		const f = this.app.vault.getAbstractFileByPath(path);
		return f instanceof TFile ? f : null;
	}

	/** Entidades cuja classe é uma das classes informadas (ou subclasse delas). */
	entitiesOf(classes: string[]): EntitySnapshot[] {
		const wanted = new Set(classes);
		return this.getGraph()
			.described()
			.filter((e) => {
				if (!e.cls) return false;
				for (const a of this.ontology.ancestors(e.cls)) if (wanted.has(a)) return true;
				return false;
			});
	}
}
