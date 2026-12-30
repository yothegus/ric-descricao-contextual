import { type App, type CachedMetadata, TFile, normalizePath } from 'obsidian';
import {
	type ChainReport,
	CustodyChain,
	type CustodyAction,
	type CustodyEntry,
	type DetailValue,
	latestContentHashes,
	parseLog,
	serializeEntry,
	verifyChain,
} from '../core/custody';
import type { EntityGraph } from '../core/graph';
import { sha256Hex } from '../core/hash';
import { KEY_CLASS, KEY_ID } from '../core/model';
import type { RicSettings } from '../settings';

export interface RecordRequest {
	action: CustodyAction;
	file?: TFile | null;
	path?: string;
	entityId?: string;
	entityClass?: string;
	contentHash?: string;
	reason?: string;
	details?: Record<string, DetailValue>;
}

export interface VerificationResult {
	chain: ChainReport;
	/** Entidades cujo conteúdo atual difere do último hash registrado (alteração sem registro). */
	untracked: Array<{ path: string; id: string; registeredAt: string; seq: number }>;
	/** Entidades sem nenhuma entrada com hash de conteúdo na cadeia. */
	unregistered: string[];
	checked: number;
}

const DIRECT_EDIT_DELAY_MS = 5000;
/** Entradas reunidas numa só gravação durante uma importação. */
const BATCH_SIZE = 200;

/**
 * Serviço da cadeia de custódia: grava o registro append-only
 * (<raiz>/Custódia/cadeia-de-custodia.jsonl), mantém a âncora da última
 * entrada nas configurações do plugin e verifica a integridade.
 */
export class CustodyService {
	private chain: CustodyChain | null = null;
	private loading: Promise<void> | null = null;
	private queue: Promise<void> = Promise.resolve();
	private readonly knownHashes = new Map<string, string>();
	private readonly timers = new Map<string, number>();
	/** Marca (data e tamanho) do registro após a última leitura ou gravação feita aqui. */
	private logMark: string | null = null;
	/** Entradas à espera de gravação durante uma operação em lote. */
	private pending: { lines: string[]; anchor: { seq: number; hash: string } | null } | null = null;

	constructor(
		private readonly app: App,
		private readonly settings: () => RicSettings,
		private readonly saveAnchor: (anchor: { seq: number; hash: string }) => Promise<void>,
		private readonly pluginVersion: string,
	) {}

	logPath(): string {
		return normalizePath(`${this.settings().rootFolder || 'RiC'}/Custódia/cadeia-de-custodia.jsonl`);
	}

	private actor(): string {
		return this.settings().actor || 'responsável não identificado';
	}

	private async readLog(): Promise<string> {
		const file = this.app.vault.getFileByPath(this.logPath());
		return file ? this.app.vault.read(file) : '';
	}

	private currentMark(): string {
		const file = this.app.vault.getFileByPath(this.logPath());
		return file ? `${file.stat.mtime}:${file.stat.size}` : '';
	}

	/**
	 * Relê o registro se ele mudou no disco desde a última gravação (sincronização
	 * com outro computador). Só é chamado dentro da fila, para não competir com uma
	 * gravação em curso.
	 */
	private reloadIfChanged(): void {
		if (this.pending?.lines.length) return;
		if (this.loading && this.logMark !== null && this.logMark !== this.currentMark()) this.loading = null;
	}

	private async ensureLoaded(): Promise<CustodyChain> {
		if (!this.loading) {
			this.loading = (async () => {
				this.logMark = this.currentMark();
				const parsed = parseLog(await this.readLog());
				const last = parsed.entries[parsed.entries.length - 1];
				this.chain = new CustodyChain(sha256Hex, last?.seq ?? 0, last?.hash);
				for (const e of parsed.entries) if (e.path && e.contentHash) this.knownHashes.set(e.path, e.contentHash);
			})();
		}
		await this.loading;
		return this.chain as CustodyChain;
	}

	/** Pré-carrega o estado da cadeia (chamado após o carregamento do layout). */
	async warmUp(): Promise<void> {
		if (this.settings().custodyEnabled) await this.ensureLoaded();
	}

	/**
	 * Executa uma tarefa que cria muitas notas gravando o registro em blocos, e não
	 * a cada nota. O encadeamento é o mesmo.
	 */
	async batch<T>(task: () => Promise<T>): Promise<T> {
		if (this.pending) return task();
		this.pending = { lines: [], anchor: null };
		try {
			return await task();
		} finally {
			await this.enqueue(async () => {
				try {
					await this.flush();
				} finally {
					this.pending = null;
				}
			});
		}
	}

	private async flush(): Promise<void> {
		if (!this.pending?.lines.length) return;
		const { lines, anchor } = this.pending;
		this.pending.lines = [];
		await this.appendToLog(lines.join(''));
		if (anchor) await this.saveAnchor(anchor);
	}

	private async writeLine(line: string): Promise<void> {
		if (!this.pending) return this.appendToLog(line);
		this.pending.lines.push(line);
		if (this.pending.lines.length >= BATCH_SIZE) await this.flush();
	}

	private async appendToLog(line: string): Promise<void> {
		const path = this.logPath();
		const folder = path.split('/').slice(0, -1).join('/');
		if (folder && !this.app.vault.getAbstractFileByPath(folder)) await this.app.vault.createFolder(folder);
		const file = this.app.vault.getFileByPath(path);
		if (file) await this.app.vault.append(file, line);
		else await this.app.vault.create(path, line);
		this.logMark = this.currentMark();
	}

	private enqueue(task: () => Promise<void>): Promise<void> {
		const run = this.queue.then(task, task);
		this.queue = run.catch((err) => console.error('[RiC] Falha ao registrar na cadeia de custódia:', err));
		return run;
	}

	/** Registra uma ação. As gravações são serializadas para preservar o encadeamento. */
	record(req: RecordRequest): Promise<void> {
		if (!this.settings().custodyEnabled) return Promise.resolve();
		return this.enqueue(async () => {
			this.reloadIfChanged();
			const chain = await this.ensureLoaded();
			if (chain.lastSeq === 0) {
				await this.writeLine(
					serializeEntry(
						await chain.append({
							actor: this.actor(),
							action: 'GENESE',
							details: { plugin: `ric-descricao-contextual ${this.pluginVersion}`, ontologia: 'RiC-O 1.1', algoritmo: 'SHA-256' },
						}),
					),
				);
			}
			let contentHash = req.contentHash;
			let entityId = req.entityId;
			let entityClass = req.entityClass;
			const path = req.file?.path ?? req.path;
			if (req.file && !contentHash) contentHash = await sha256Hex(await this.app.vault.read(req.file));
			if (req.file && (!entityId || !entityClass)) {
				const fm = this.app.metadataCache.getFileCache(req.file)?.frontmatter;
				entityId = entityId || (fm?.[KEY_ID] as string | undefined);
				entityClass = entityClass || (fm?.[KEY_CLASS] as string | undefined);
			}
			const entry = await chain.append({
				actor: this.actor(),
				action: req.action,
				entityId: entityId || undefined,
				entityClass: entityClass || undefined,
				path,
				contentHash,
				reason: req.reason?.trim() || undefined,
				details: req.details,
			});
			const anchor = { seq: entry.seq, hash: entry.hash };
			if (this.pending) this.pending.anchor = anchor;
			await this.writeLine(serializeEntry(entry));
			if (path && contentHash) this.knownHashes.set(path, contentHash);
			if (!this.pending) await this.saveAnchor(anchor);
		});
	}

	// -------------------------------------------------------------------------
	// Acompanhamento de alterações feitas fora dos formulários do plugin
	// -------------------------------------------------------------------------

	onModify(file: TFile, isEntity: boolean): void {
		const s = this.settings();
		if (!s.custodyEnabled || !s.trackDirectEdits || !isEntity) return;
		const previous = this.timers.get(file.path);
		if (previous !== undefined) window.clearTimeout(previous);
		const timer = window.setTimeout(() => {
			this.timers.delete(file.path);
			void this.checkDirectEdit(file);
		}, DIRECT_EDIT_DELAY_MS);
		this.timers.set(file.path, timer);
	}

	/** Registra já as edições diretas que ainda aguardavam o intervalo de estabilização. */
	private async flushPending(): Promise<void> {
		const pending = [...this.timers.keys()];
		this.cancelTimers();
		for (const path of pending) {
			const file = this.app.vault.getFileByPath(path);
			if (file) await this.checkDirectEdit(file);
		}
	}

	private async checkDirectEdit(file: TFile): Promise<void> {
		if (!this.app.vault.getFileByPath(file.path)) return;
		await this.queue;
		await this.ensureLoaded();
		const hash = await sha256Hex(await this.app.vault.read(file));
		if (this.knownHashes.get(file.path) === hash) return;
		await this.record({ action: 'EDICAO_DIRETA', file, contentHash: hash, reason: 'Alteração feita diretamente na nota' });
	}

	onRename(file: TFile, oldPath: string, isEntity: boolean): void {
		if (!isEntity || !this.settings().custodyEnabled) return;
		const known = this.knownHashes.get(oldPath);
		if (known) {
			this.knownHashes.delete(oldPath);
			this.knownHashes.set(file.path, known);
		}
		void this.record({ action: 'RENOMEACAO', file, details: { de: oldPath, para: file.path } });
	}

	onDelete(file: TFile, prevCache: CachedMetadata | null): void {
		const fm = prevCache?.frontmatter;
		if (!fm || fm[KEY_CLASS] === undefined || !this.settings().custodyEnabled) return;
		const timer = this.timers.get(file.path);
		if (timer !== undefined) window.clearTimeout(timer);
		this.knownHashes.delete(file.path);
		void this.record({
			action: 'EXCLUSAO',
			path: file.path,
			entityId: fm[KEY_ID] as string | undefined,
			entityClass: fm[KEY_CLASS] as string | undefined,
		});
	}

	/** Descarta o estado em memória (ex. após mudança da pasta raiz, que muda o local do registro). */
	reset(): void {
		this.cancelTimers();
		this.chain = null;
		this.loading = null;
		this.logMark = null;
		this.knownHashes.clear();
	}

	cancelTimers(): void {
		for (const t of this.timers.values()) window.clearTimeout(t);
		this.timers.clear();
	}

	// -------------------------------------------------------------------------
	// Verificação e selo
	// -------------------------------------------------------------------------

	async verify(graph: EntityGraph): Promise<VerificationResult> {
		await this.flushPending();
		await this.queue;
		const parsed = parseLog(await this.readLog());
		const chain = await verifyChain(parsed, sha256Hex, this.settings().custodyAnchor);
		const latest = latestContentHashes(parsed.entries);
		const untracked: VerificationResult['untracked'] = [];
		const unregistered: string[] = [];
		let checked = 0;
		for (const e of graph.described()) {
			const file = this.app.vault.getFileByPath(e.path);
			if (!file) continue;
			checked++;
			const last: CustodyEntry | undefined = (e.id ? latest.get('id:' + e.id) : undefined) ?? latest.get('path:' + e.path);
			if (!last?.contentHash) {
				unregistered.push(e.path);
				continue;
			}
			const hash = await sha256Hex(await this.app.vault.read(file));
			if (hash !== last.contentHash) untracked.push({ path: e.path, id: e.id ?? '', registeredAt: last.ts, seq: last.seq });
		}
		return { chain, untracked, unregistered, checked };
	}

	/** Registra o hash atual de todas as entidades (linha de base da custódia). */
	async seal(graph: EntityGraph, reason: string): Promise<number> {
		let n = 0;
		for (const e of graph.described()) {
			const file = this.app.vault.getFileByPath(e.path);
			if (!file) continue;
			await this.record({ action: 'SELO', file, reason });
			n++;
		}
		return n;
	}

	async entries(): Promise<CustodyEntry[]> {
		await this.queue;
		return parseLog(await this.readLog()).entries;
	}
}
