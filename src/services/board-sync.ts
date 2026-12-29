import type { App, TFile } from 'obsidian';
import { type BoardCard, moveCards, parseBoard } from '../core/board';
import { DESCRIPTION_STATUSES, KEY_STATUS } from '../core/model';
import type { EntityIndex } from './entity-index';
import type { EntityRepository } from './repository';

const MAX_ROUNDS = 3;

/**
 * Mantém o quadro do fluxo de descrição e o ric_status das notas iguais, nos dois
 * sentidos. Um cartão só muda a nota se tiver mudado de coluna desde a última leitura;
 * os demais seguem o estado da nota. Assim, mover um cartão não desfaz estados que
 * foram mudados pelo formulário ou nas propriedades.
 */
export class BoardSync {
	/** Última coluna conhecida de cada cartão, por nota (ou pelo link, se a nota não existir). */
	private known: Map<string, string | null> | null = null;
	private knownPath = '';
	private queue: Promise<void> = Promise.resolve();

	constructor(
		private readonly app: App,
		private readonly index: EntityIndex,
		private readonly repo: EntityRepository,
		private readonly path: () => string,
	) {}

	isBoard(file: TFile): boolean {
		return file.path === this.path();
	}

	/** O quadro está aberto em alguma aba. */
	isOpen(): boolean {
		const path = this.path();
		let open = false;
		this.app.workspace.iterateAllLeaves((leaf) => {
			if (leaf.getViewState().state?.['file'] === path) open = true;
		});
		return open;
	}

	/** Toma a posição atual dos cartões como ponto de partida, sem mudar nada. */
	prime(): Promise<void> {
		return this.enqueue(async () => {
			const board = this.app.vault.getFileByPath(this.path());
			this.remember(board, board ? await this.app.vault.read(board) : '');
		});
	}

	/** Aplica às notas os cartões movidos e põe os outros na coluna do estado da nota. */
	sync(): Promise<void> {
		return this.enqueue(async () => {
			for (let round = 0; round < MAX_ROUNDS; round++) if (await this.reconcile()) return;
		});
	}

	renamed(oldPath: string, newPath: string): void {
		if (!this.known?.has(oldPath)) return;
		this.known.set(newPath, this.known.get(oldPath) ?? null);
		this.known.delete(oldPath);
	}

	private enqueue(task: () => Promise<void>): Promise<void> {
		this.queue = this.queue.then(task).catch((err) => console.error('[RiC] quadro do fluxo de descrição:', err));
		return this.queue;
	}

	private noteOf(card: BoardCard): TFile | null {
		const file = this.app.metadataCache.getFirstLinkpathDest(card.link, this.path());
		return file && this.index.isEntity(file) ? file : null;
	}

	private remember(board: TFile | null, text: string): void {
		this.knownPath = this.path();
		this.known = board ? new Map(parseBoard(text, DESCRIPTION_STATUSES).cards.map((c) => [this.noteOf(c)?.path ?? c.link, c.lane])) : null;
	}

	private statusOf(file: TFile): string {
		const value: unknown = this.app.metadataCache.getFileCache(file)?.frontmatter?.[KEY_STATUS];
		return DESCRIPTION_STATUSES.find((s) => s === value) ?? 'rascunho';
	}

	/** O usuário mudou o cartão de coluna, ou acrescentou-o, desde a última leitura. */
	private wasMoved(card: BoardCard, file: TFile): boolean {
		const { known } = this;
		if (!known) return false;
		const key = known.has(file.path) ? file.path : card.link;
		return !known.has(key) || known.get(key) !== card.lane;
	}

	/** Devolve false se o quadro mudou durante o trabalho e é preciso repetir. */
	private async reconcile(): Promise<boolean> {
		const board = this.app.vault.getFileByPath(this.path());
		if (this.knownPath !== this.path()) this.known = null;
		if (!board) {
			this.remember(null, '');
			return true;
		}
		const text = await this.app.vault.read(board);
		for (const card of parseBoard(text, DESCRIPTION_STATUSES).cards) {
			const file = this.noteOf(card);
			if (!file || !card.lane || !this.wasMoved(card, file) || this.statusOf(file) === card.lane) continue;
			const reindexed = this.index.nextChange(file);
			await this.repo.applyEdit(file, { literals: new Map(), links: new Map(), status: card.lane }, 'Movido no quadro do fluxo de descrição');
			await reindexed;
		}
		this.remember(board, text);

		const target = (card: BoardCard) => {
			const file = card.lane ? this.noteOf(card) : null;
			return file ? this.statusOf(file) : null;
		};
		const updated = moveCards(text, DESCRIPTION_STATUSES, target);
		if (updated === text) return true;
		let current = '';
		await this.app.vault.process(board, (data) => {
			current = data;
			return data === text ? updated : data;
		});
		if (current !== text) return false;
		this.remember(board, updated);
		return true;
	}
}
