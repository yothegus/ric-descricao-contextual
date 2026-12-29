import { Component, ItemView, MarkdownRenderChild, type TFile, type WorkspaceLeaf } from 'obsidian';
import type RicPlugin from '../main';
import { digitalObjectsFor, renderEntityContext } from './context-render';
import { DigitalObjectView } from './digital-object-view';

export const CONTEXT_VIEW_TYPE = 'ric-contexto';

/**
 * Área dos objetos digitais do painel e da ficha. Fica fora do trecho redesenhado a
 * cada mudança do acervo e só é refeita quando os endereços mudam, para não
 * interromper a reprodução de um áudio ou vídeo.
 */
class ObjectsArea {
	private signature = '';
	private views: Component | null = null;

	constructor(
		private readonly plugin: RicPlugin,
		private readonly owner: Component,
		private readonly el: HTMLElement,
		private readonly preview: boolean,
	) {}

	update(file: TFile | null): void {
		const objects = file ? digitalObjectsFor(this.plugin, file) : [];
		const signature = objects.length ? JSON.stringify([objects, this.plugin.roots.signature()]) : '';
		if (signature === this.signature) return;
		this.signature = signature;
		if (this.views) this.owner.removeChild(this.views);
		this.views = null;
		this.el.empty();
		if (!objects.length) return;
		this.el.createDiv({ cls: 'ric-section-title', text: 'Objetos digitais' });
		this.views = this.owner.addChild(new Component());
		for (const { path, values } of objects) this.views.addChild(new DigitalObjectView(this.plugin, this.el.createDiv(), values, path, this.preview));
	}
}

/** Painel lateral que acompanha a nota ativa e mostra seu contexto RiC. */
export class ContextView extends ItemView {
	private current: TFile | null = null;
	private contextEl: HTMLElement | null = null;
	private objects: ObjectsArea | null = null;

	constructor(
		leaf: WorkspaceLeaf,
		private readonly plugin: RicPlugin,
	) {
		super(leaf);
	}

	getViewType(): string {
		return CONTEXT_VIEW_TYPE;
	}

	getDisplayText(): string {
		return 'Contexto RiC';
	}

	getIcon(): string {
		return 'network';
	}

	async onOpen(): Promise<void> {
		this.contentEl.empty();
		this.contextEl = this.contentEl.createDiv();
		this.objects = new ObjectsArea(this.plugin, this, this.contentEl.createDiv({ cls: 'ric-context ric-section' }), false);
		this.registerEvent(
			this.app.workspace.on('file-open', (file) => {
				if (file) this.show(file);
			}),
		);
		this.registerEvent(this.plugin.index.on('updated', () => this.refresh()));
		const active = this.app.workspace.getActiveFile();
		if (active) this.show(active);
		else this.renderEmpty();
	}

	async onClose(): Promise<void> {
		this.contentEl.empty();
	}

	private show(file: TFile): void {
		if (file.extension !== 'md') return;
		this.current = file;
		this.refresh();
	}

	private refresh(): void {
		const file = this.current && this.app.vault.getFileByPath(this.current.path);
		if (!file) {
			this.renderEmpty();
			return;
		}
		if (!this.contextEl) return;
		renderEntityContext(this.plugin, this.contextEl, file, { actions: true, attributes: true });
		this.objects?.update(file);
	}

	private renderEmpty(): void {
		this.objects?.update(null);
		this.contextEl?.empty();
		this.contextEl?.createDiv({ cls: 'ric-muted', text: 'Abra uma nota para ver seu contexto RiC.' });
	}
}

/** Ficha contextual inserida no corpo da nota (bloco ```ric-ficha```). */
export class FichaRenderChild extends MarkdownRenderChild {
	private contextEl: HTMLElement | null = null;
	private objects: ObjectsArea | null = null;

	constructor(
		containerEl: HTMLElement,
		private readonly plugin: RicPlugin,
		private readonly file: TFile,
	) {
		super(containerEl);
	}

	onload(): void {
		this.containerEl.empty();
		this.containerEl.addClass('ric-ficha');
		this.contextEl = this.containerEl.createDiv();
		this.objects = new ObjectsArea(this.plugin, this, this.containerEl.createDiv({ cls: 'ric-context ric-section' }), true);
		this.render();
		this.registerEvent(this.plugin.index.on('updated', () => this.render()));
	}

	private render(): void {
		const file = this.plugin.app.vault.getFileByPath(this.file.path);
		if (!file || !this.contextEl) return;
		renderEntityContext(this.plugin, this.contextEl, file, { actions: false, attributes: true, openButton: true });
		this.objects?.update(file);
	}
}
