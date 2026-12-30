import { Plugin, TFile, type WorkspaceLeaf, debounce, requireApiVersion } from 'obsidian';
import { registerCommands } from './commands';
import { DescriptionController } from './controller';
import { cleanRootNames } from './core/external-roots';
import { type Ontology, getOntology } from './ontology/ontology';
import { BoardSync } from './services/board-sync';
import { CatalogService } from './services/catalog-service';
import { CustodyService } from './services/custody-service';
import { EntityIndex } from './services/entity-index';
import { ExportService } from './services/export-service';
import { ExternalRoots, type LocalStore } from './services/external-roots';
import { ReportWriter } from './services/reports';
import { EntityRepository } from './services/repository';
import { ImportService } from './services/import-service';
import { VocabularyService } from './services/vocabulary-service';
import { DEFAULT_SETTINGS, type RicSettings, RicSettingTab } from './settings';
import { CONTEXT_VIEW_TYPE, ContextView, FichaRenderChild } from './ui/context-view';
import { EntityModal } from './ui/entity-modal';

export default class RicPlugin extends Plugin {
	settings!: RicSettings;
	ontology!: Ontology;
	index!: EntityIndex;
	custody!: CustodyService;
	repo!: EntityRepository;
	exporter!: ExportService;
	vocabularies!: VocabularyService;
	imports!: ImportService;
	catalog!: CatalogService;
	board!: BoardSync;
	reports!: ReportWriter;
	roots!: ExternalRoots;
	controller!: DescriptionController;
	/** Notas abertas pelo próprio plugin, que não devem disparar a janela automática. */
	private readonly suppressedPaths = new Set<string>();
	/** Última nota exibida automaticamente em cada aba (trocar de aba não reabre a janela). */
	private readonly lastViewedInLeaf = new WeakMap<WorkspaceLeaf, string>();

	async onload(): Promise<void> {
		await this.loadSettings();
		const settings = () => this.settings;

		this.ontology = getOntology();
		this.index = new EntityIndex(this.app, this.ontology);
		this.custody = new CustodyService(
			this.app,
			settings,
			async (anchor) => {
				this.settings.custodyAnchor = anchor;
				await this.saveSettings();
			},
			this.manifest.version,
		);
		this.roots = new ExternalRoots(this.localStore(), settings, () => this.saveSettings(), () => this.index.invalidate());
		this.repo = new EntityRepository(this.app, this.ontology, settings, this.custody);
		this.exporter = new ExportService(this.app, this.ontology, settings, this.repo, this.custody);
		this.vocabularies = new VocabularyService(this.app, this.index, this.repo, this.custody);
		this.imports = new ImportService(this.app, this.ontology, this.repo, this.index, this.vocabularies, this.custody, () => this.roots.context());
		this.catalog = new CatalogService(this.app, this.ontology, this.index, this.repo);
		this.board = new BoardSync(this.app, this.index, this.repo, () => this.catalog.boardPath());
		this.reports = new ReportWriter(this.app, this.repo);
		this.controller = new DescriptionController(this);

		this.registerView(CONTEXT_VIEW_TYPE, (leaf) => new ContextView(leaf, this));
		this.registerMarkdownCodeBlockProcessor('ric-ficha', (_source, el, ctx) => {
			const file = this.app.vault.getFileByPath(ctx.sourcePath);
			if (file) ctx.addChild(new FichaRenderChild(el, this, file));
		});
		this.addRibbonIcon('network', 'Contexto RiC', () => void this.activateContextView());
		registerCommands(this);
		this.addSettingTab(new RicSettingTab(this.app, this));

		this.app.workspace.onLayoutReady(() => {
			this.registerVaultEvents();
			// fichas e painel podem ter sido desenhados antes de o cofre estar todo indexado
			this.index.invalidate();
			void this.custody.warmUp();
		});
	}

	onunload(): void {
		this.custody?.cancelTimers();
	}

	private registerVaultEvents(): void {
		const syncBoard = debounce(() => void this.board.sync(), 1500, true);
		void this.board.prime();

		this.registerEvent(
			this.app.workspace.on('file-open', (file) => {
				if (file && this.board.isBoard(file)) void this.board.sync();
				this.onFileOpen(file);
			}),
		);
		// estado mudado na nota: leva o cartão para a coluna certa no quadro aberto
		this.registerEvent(
			this.index.on('updated', () => {
				if (this.board.isOpen()) syncBoard();
			}),
		);
		this.registerEvent(this.app.metadataCache.on('changed', () => this.index.invalidate()));
		this.registerEvent(this.app.metadataCache.on('resolved', () => this.index.invalidate()));
		this.registerEvent(
			this.app.metadataCache.on('deleted', (file, prev) => {
				this.index.invalidate();
				this.custody.onDelete(file, prev);
			}),
		);
		this.registerEvent(
			this.app.vault.on('rename', (file, oldPath) => {
				this.index.invalidate();
				this.vocabularies.invalidate(oldPath);
				this.vocabularies.invalidate(file.path);
				if (!(file instanceof TFile)) return;
				this.board.renamed(oldPath, file.path);
				this.custody.onRename(file, oldPath, this.index.isEntity(file));
			}),
		);
		// quadro gerado agora ou recebido de outro computador: ponto de partida, e não movimento
		this.registerEvent(
			this.app.vault.on('create', (file) => {
				if (file instanceof TFile && this.board.isBoard(file)) void this.board.prime();
				this.vocabularies.invalidate(file.path);
			}),
		);
		this.registerEvent(this.app.vault.on('delete', (file) => this.vocabularies.invalidate(file.path)));
		this.registerEvent(
			this.app.vault.on('modify', (file) => {
				if (!(file instanceof TFile)) return;
				this.vocabularies.invalidate(file.path);
				if (this.board.isBoard(file)) {
					syncBoard();
					return;
				}
				this.custody.onModify(file, this.index.isEntity(file));
			}),
		);
	}

	suppressAutoView(path: string): void {
		this.suppressedPaths.add(path);
		// se a nota já estava aberta, o Obsidian não emite "file-open": a supressão expira
		window.setTimeout(() => this.suppressedPaths.delete(path), 2000);
	}

	/** Abre a janela de visualização quando uma aba passa a exibir uma nota de entidade. */
	private onFileOpen(file: TFile | null): void {
		if (!file) return;
		if (this.suppressedPaths.delete(file.path)) {
			this.rememberLeaf(file.path);
			return;
		}
		if (!this.settings.viewOnFileOpen || EntityModal.openCount > 0) return;
		if (!this.index.isEntity(file)) return;
		const leaf = this.app.workspace.getMostRecentLeaf();
		if (leaf && this.lastViewedInLeaf.get(leaf) === file.path) return;
		this.rememberLeaf(file.path);
		this.controller.view(file);
	}

	private rememberLeaf(path: string): void {
		const leaf = this.app.workspace.getMostRecentLeaf();
		if (leaf) this.lastViewedInLeaf.set(leaf, path);
	}

	async activateContextView(): Promise<void> {
		const { workspace } = this.app;
		let leaf = workspace.getLeavesOfType(CONTEXT_VIEW_TYPE)[0] ?? null;
		if (!leaf) {
			leaf = workspace.getRightLeaf(false);
			if (!leaf) return;
			await leaf.setViewState({ type: CONTEXT_VIEW_TYPE, active: true });
		}
		await workspace.revealLeaf(leaf);
	}

	/** Armazenamento local do cofre, público desde o Obsidian 1.8.7: sem ele, só as raízes externas ficam indisponíveis. */
	private localStore(): LocalStore {
		if (requireApiVersion('1.8.7')) {
			return {
				loadLocalStorage: (key) => this.app.loadLocalStorage(key) as unknown,
				saveLocalStorage: (key, data) => this.app.saveLocalStorage(key, data),
			};
		}
		return {};
	}

	async loadSettings(): Promise<void> {
		this.settings = Object.assign({}, DEFAULT_SETTINGS, (await this.loadData()) as Partial<RicSettings> | null);
		// data.json é compartilhado entre computadores: dele só se aceitam nomes de raiz, nunca pastas
		this.settings.externalRoots = cleanRootNames(this.settings.externalRoots);
		if (!this.settings.externalRoots.includes(this.settings.defaultRoot)) this.settings.defaultRoot = '';
	}

	async saveSettings(): Promise<void> {
		await this.saveData(this.settings);
	}

	async onExternalSettingsChange(): Promise<void> {
		await this.loadSettings();
		this.index.invalidate();
	}
}
