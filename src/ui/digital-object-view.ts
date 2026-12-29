import { Component, FileSystemAdapter, MarkdownRenderer, Notice, Platform, type TFile, loadPdfJs, requestUrl, setIcon } from 'obsidian';
import { type DigitalObject, type Media, parseDigitalObject } from '../core/digital-object';
import { type RootsContext, logicalToNote, resourceAddress } from '../core/external-roots';
import type RicPlugin from '../main';
import { missingRootText } from '../services/external-roots';
import { openFile, openPluginSettings } from './desktop';

const ICONS: Record<Media, string> = { imagem: 'file-image', audio: 'file-audio', video: 'file-video', pdf: 'file-text', texto: 'file-text' };
const MAX_TEXT = 200_000;
const MAX_CANVAS_RATIO = 2;

const FAILED =
	'Visualização indisponível: o arquivo não foi encontrado (disco desconectado, pasta renomeada ou outro computador) ou o formato não é aceito neste aparelho. O endereço continua na descrição.';

/** Parte da API do PDF.js (fornecido pelo Obsidian) usada no visualizador. */
interface PdfPage {
	getViewport(o: { scale: number }): { width: number; height: number };
	render(o: { canvasContext: CanvasRenderingContext2D; viewport: unknown }): { promise: Promise<void> };
}
interface PdfJs {
	getDocument(o: { data: Uint8Array; isEvalSupported: boolean }): {
		promise: Promise<{ numPages: number; getPage(n: number): Promise<PdfPage> }>;
		destroy(): Promise<void>;
	};
}

/**
 * Lista de objetos digitais com link e, quando o formato permite, visualização.
 * Imagem, áudio e vídeo do computador e do cofre carregam direto; PDF e texto,
 * que precisam ser lidos por inteiro, e tudo o que vem da internet só carregam
 * depois do clique (abrir a janela nunca acessa a rede). O endereço de uma raiz
 * externa é resolvido com a pasta que ela tem neste computador.
 */
export class DigitalObjectView extends Component {
	private roots: RootsContext;

	constructor(
		private readonly plugin: RicPlugin,
		private readonly container: HTMLElement,
		private readonly values: readonly string[],
		private readonly sourcePath: string,
		private readonly preview = true,
	) {
		super();
		this.roots = plugin.roots.context();
	}

	private get app() {
		return this.plugin.app;
	}

	onload(): void {
		this.container.empty();
		this.container.addClass('ric-objects');
		for (const raw of this.values) this.item(raw);
	}

	onunload(): void {
		this.container.empty();
	}

	private item(raw: string): void {
		const item = this.container.createDiv({ cls: 'ric-object' });
		const object = parseDigitalObject(raw, this.roots);
		if (!object) {
			this.message(item, `Endereço não reconhecido: ${raw}`, true);
			return;
		}
		const file = object.kind === 'vault' ? this.app.metadataCache.getFirstLinkpathDest(object.path ?? '', this.sourcePath) : null;
		this.head(item, object, file);
		if (object.logical && !object.uri) {
			this.missingRoot(item, object.logical.root);
			return;
		}
		if (!this.preview) return;
		if (object.kind === 'vault' && !file) {
			this.message(item, 'Arquivo não encontrado no cofre.', true);
			return;
		}
		const { media } = object;
		if (!media) {
			this.message(item, 'Este endereço ou formato não tem visualização aqui: clique no link para abri-lo no programa padrão.');
			return;
		}
		if (object.path && object.kind !== 'vault' && !Platform.isDesktopApp) {
			this.message(item, 'O arquivo está no computador: a visualização só funciona lá.');
			return;
		}
		const area = item.createDiv({ cls: 'ric-object-preview' });
		const show = () => void this.show(area, object, media, file);
		// de uma pasta de rede, áudio e vídeo precisam ser lidos por inteiro
		const network = !!object.uri && object.kind !== 'web' && !resourceAddress(object.uri, '');
		const direct = object.kind !== 'web' && (media === 'imagem' || (!network && (media === 'audio' || media === 'video')));
		if (direct) {
			show();
			return;
		}
		const button = area.createEl('button', { cls: 'ric-object-open', text: 'Visualizar' });
		button.addEventListener('click', show);
		if (object.kind === 'web') area.createSpan({ cls: 'ric-muted', text: 'Carrega o arquivo a partir do endereço da internet.' });
		else if (network) area.createSpan({ cls: 'ric-muted', text: 'Lê o arquivo inteiro da pasta de rede.' });
	}

	private head(item: HTMLElement, object: DigitalObject, file: TFile | null): void {
		const head = item.createDiv({ cls: 'ric-object-head' });
		setIcon(head.createSpan({ cls: 'ric-object-icon' }), object.media ? ICONS[object.media] : 'file');
		const link = head.createDiv({ cls: 'ric-object-link' });
		link.setAttr('title', [object.logical ? logicalToNote(object.logical) : '', object.path ?? object.uri ?? ''].filter(Boolean).join('\n') || object.raw);
		if (object.kind === 'vault') {
			const a = link.createEl('a', { cls: 'internal-link', text: object.label, href: object.path });
			a.addEventListener('click', (ev: MouseEvent) => {
				ev.preventDefault();
				if (file) void this.app.workspace.getLeaf('tab').openFile(file);
			});
			return;
		}
		const { path, uri: address } = object;
		if (!address) {
			link.setText(object.label);
			return;
		}
		if (path && Platform.isDesktopApp) {
			const a = link.createEl('a', { cls: 'external-link', text: object.label, href: address });
			a.addEventListener('click', (ev: MouseEvent) => {
				ev.preventDefault();
				void openFile(path, address);
			});
			return;
		}
		// O link Markdown é o que o Obsidian abre no navegador ou no programa padrão do sistema.
		const label = object.label.replace(/([\\[\]<>*_`~])/g, '\\$1');
		const uri = address.replace(/\(/g, '%28').replace(/\)/g, '%29');
		void MarkdownRenderer.render(this.app, `[${label}](${uri})`, link, this.sourcePath, this);
	}

	/** A nota está certa; falta dizer onde a pasta da raiz está neste computador. */
	private missingRoot(item: HTMLElement, name: string): void {
		if (!Platform.isDesktopApp) {
			this.message(item, 'O arquivo está numa pasta do computador: só pode ser aberto lá.');
			return;
		}
		const box = item.createDiv({ cls: 'ric-object-warning', text: missingRootText(name) });
		const button = box.createEl('button', { cls: 'ric-object-open', text: 'Abrir configurações' });
		button.addEventListener('click', () => {
			if (!openPluginSettings(this.app, this.plugin.manifest.id)) new Notice('Abra as configurações do Obsidian e procure por este plugin.');
		});
	}

	private message(parent: HTMLElement, text: string, warning = false): void {
		parent.createDiv({ cls: warning ? 'ric-object-warning' : 'ric-muted', text });
	}

	private fail(area: HTMLElement): void {
		area.empty();
		this.message(area, FAILED, true);
	}

	private async show(area: HTMLElement, object: DigitalObject, media: Media, file: TFile | null): Promise<void> {
		area.empty();
		try {
			if (media === 'pdf') await this.pdf(area, await this.read(area, object, file));
			else if (media === 'texto') this.text(area, await this.read(area, object, file));
			else this.media(area, media, await this.source(object, file), object.label);
		} catch (err) {
			console.error('[RiC] objeto digital:', err);
			this.fail(area);
		}
	}

	/** Endereço que a página consegue carregar em <img>, <audio> e <video>. */
	private async source(object: DigitalObject, file: TFile | null): Promise<string> {
		if (file) return this.app.vault.getResourcePath(file);
		const uri = object.uri ?? '';
		if (object.kind === 'web') return uri;
		const address = resourceAddress(uri, Platform.resourcePathPrefix);
		if (address) return address;
		// pasta de rede (\\servidor\…): o prefixo de recursos do Obsidian não a alcança
		const url = URL.createObjectURL(new Blob([await FileSystemAdapter.readLocalFile(object.path ?? '')], { type: /\.svg$/i.test(uri) ? 'image/svg+xml' : '' }));
		this.register(() => URL.revokeObjectURL(url));
		return url;
	}

	private async read(area: HTMLElement, object: DigitalObject, file: TFile | null): Promise<ArrayBuffer> {
		const wait = area.createDiv({ cls: 'ric-muted', text: 'Carregando…' });
		const data = file
			? await this.app.vault.readBinary(file)
			: object.kind === 'web'
				? (await requestUrl({ url: object.uri ?? '' })).arrayBuffer
				: await FileSystemAdapter.readLocalFile(object.path ?? '');
		wait.remove();
		return data;
	}

	private media(area: HTMLElement, media: Media, src: string, label: string): void {
		const el =
			media === 'imagem'
				? area.createEl('img', { cls: 'ric-object-media', attr: { src, alt: label, loading: 'lazy' } })
				: area.createEl(media === 'video' ? 'video' : 'audio', { cls: 'ric-object-media', attr: { src, controls: '', preload: 'metadata' } });
		el.addEventListener('error', () => this.fail(area));
	}

	private text(area: HTMLElement, data: ArrayBuffer): void {
		let text: string;
		try {
			text = new TextDecoder('utf-8', { fatal: true }).decode(data);
		} catch {
			text = new TextDecoder('windows-1252').decode(data);
		}
		area.createEl('pre', { cls: 'ric-object-text', text: text.slice(0, MAX_TEXT) });
		if (text.length > MAX_TEXT) this.message(area, 'Texto longo: exibido só o começo. Abra o arquivo para ver tudo.');
	}

	private async pdf(area: HTMLElement, data: ArrayBuffer): Promise<void> {
		const pdfjs = (await loadPdfJs()) as PdfJs;
		const task = pdfjs.getDocument({ data: new Uint8Array(data), isEvalSupported: false });
		this.register(() => void task.destroy());
		const doc = await task.promise;
		const bar = area.createDiv({ cls: 'ric-object-bar' });
		const previous = bar.createEl('button', { text: 'Anterior' });
		const position = bar.createSpan({ cls: 'ric-muted' });
		const next = bar.createEl('button', { text: 'Próxima' });
		const canvas = area.createEl('canvas', { cls: 'ric-object-media' });
		const context = canvas.getContext('2d');
		if (!context) throw new Error('canvas indisponível');
		let current = 1;
		let busy = false;
		const draw = async () => {
			busy = true;
			previous.disabled = true;
			next.disabled = true;
			position.setText(`Página ${current} de ${doc.numPages}`);
			try {
				const page = await doc.getPage(current);
				const width = Math.max(area.clientWidth, 320);
				const ratio = Math.min(window.devicePixelRatio || 1, MAX_CANVAS_RATIO);
				const viewport = page.getViewport({ scale: (width / page.getViewport({ scale: 1 }).width) * ratio });
				canvas.width = Math.floor(viewport.width);
				canvas.height = Math.floor(viewport.height);
				await page.render({ canvasContext: context, viewport }).promise;
			} finally {
				busy = false;
				previous.disabled = current <= 1;
				next.disabled = current >= doc.numPages;
			}
		};
		const go = (step: number) => {
			if (busy) return;
			current = Math.min(Math.max(current + step, 1), doc.numPages);
			draw().catch(() => this.fail(area));
		};
		previous.addEventListener('click', () => go(-1));
		next.addEventListener('click', () => go(1));
		await draw();
	}
}
