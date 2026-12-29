import { type App, FuzzySuggestModal, Modal, Notice, Platform, Setting, type TFile, type TextComponent } from 'obsidian';
import { cleanAddress, parseDigitalObject, toNoteAddress } from '../core/digital-object';
import type RicPlugin from '../main';
import { pathOf } from './desktop';

/** Abre o seletor de arquivos do sistema e devolve o caminho do arquivo escolhido. */
export function pickComputerFile(parent: HTMLElement, done: (path: string) => void): void {
	const input = parent.createEl('input', { cls: 'ric-file-input', attr: { type: 'file' } });
	input.addEventListener('change', () => {
		const file = input.files?.[0];
		input.remove();
		if (!file) return;
		const path = pathOf(file);
		if (path) done(path);
		else new Notice('O Obsidian não informou o caminho do arquivo. Cole o caminho no campo.');
	});
	input.click();
}

class VaultFileModal extends FuzzySuggestModal<TFile> {
	constructor(
		app: App,
		private readonly done: (file: TFile) => void,
	) {
		super(app);
		this.setPlaceholder('Escolha um arquivo do cofre');
		this.emptyStateText = 'Nenhum arquivo encontrado no cofre.';
	}
	getItems(): TFile[] {
		return this.app.vault.getFiles().filter((f) => !['md', 'base', 'canvas', 'ttl', 'jsonld', 'jsonl'].includes(f.extension));
	}
	getItemText(file: TFile): string {
		return file.path;
	}
	onChooseItem(file: TFile): void {
		this.done(file);
	}
}

const PLACEHOLDER = 'C:\\Acervo\\foto.jpg, acervo:foto.jpg ou https://…';

/** Botões para preencher um endereço sem digitar. */
function addPickers(plugin: RicPlugin, setting: Setting, sourcePath: string, set: (value: string) => void): void {
	const { app } = plugin;
	if (Platform.isDesktopApp) {
		const chosen = (path: string) => {
			const roots = plugin.roots.context();
			const address = toNoteAddress(path, roots) ?? path;
			if (roots.dirs.size && parseDigitalObject(address, roots)?.kind === 'local') {
				new Notice('O arquivo está fora das raízes externas: o caminho completo só vale neste computador.');
			}
			set(address);
		};
		setting.addButton((b) => b.setButtonText('Escolher no computador…').onClick(() => pickComputerFile(setting.controlEl, chosen)));
	}
	setting.addButton((b) =>
		b.setButtonText('Escolher no cofre…').onClick(() =>
			new VaultFileModal(app, (file) => set(`[[${app.metadataCache.fileToLinktext(file, sourcePath, false)}]]`)).open(),
		),
	);
}

/** Campo editável com a lista de endereços de uma instanciação. */
export function renderObjectInputs(plugin: RicPlugin, container: HTMLElement, sourcePath: string, initial: readonly string[], onChange: (values: string[]) => void): void {
	const values = initial.length ? [...initial] : [''];
	const list = container.createDiv({ cls: 'ric-object-inputs' });
	const emit = () => onChange(values.map(cleanAddress).filter(Boolean));
	const draw = () => {
		list.empty();
		values.forEach((value, i) => {
			const row = new Setting(list);
			row.settingEl.addClass('ric-object-input');
			row.infoEl.remove();
			const check = (t: TextComponent) => row.settingEl.toggleClass('ric-invalid', !!cleanAddress(t.getValue()) && !parseDigitalObject(t.getValue(), plugin.roots.context()));
			row.addText((t) => {
				t.setPlaceholder(PLACEHOLDER)
					.setValue(value)
					.onChange((v) => {
						values[i] = v;
						check(t);
						emit();
					});
				t.inputEl.setAttr('aria-label', 'Endereço do objeto digital');
				check(t);
			});
			row.addExtraButton((b) =>
				b
					.setIcon('x')
					.setTooltip('Remover endereço')
					.onClick(() => {
						values.splice(i, 1);
						if (!values.length) values.push('');
						draw();
						emit();
					}),
			);
		});
	};
	draw();
	const actions = new Setting(container);
	actions.settingEl.addClass('ric-object-actions');
	const add = (value: string) => {
		const empty = values.findIndex((v) => !v.trim());
		if (empty >= 0) values[empty] = value;
		else values.push(value);
		draw();
		emit();
	};
	addPickers(plugin, actions, sourcePath, add);
	actions.addButton((b) =>
		b.setButtonText('Outro endereço').onClick(() => {
			values.push('');
			draw();
		}),
	);
}

/** Pergunta um único endereço (usada na janela do documento). */
class AddressModal extends Modal {
	private value = '';
	private done = false;
	constructor(
		private readonly plugin: RicPlugin,
		private readonly sourcePath: string,
		private readonly onDone: (v: string | null) => void,
	) {
		super(plugin.app);
	}
	onOpen(): void {
		this.setTitle('Adicionar objeto digital');
		this.modalEl.addClass('ric-address-modal');
		this.contentEl.createEl('p', {
			cls: 'ric-muted',
			text: 'Informe o caminho do arquivo no computador ou o endereço na internet. O arquivo não é copiado nem alterado.',
		});
		const row = new Setting(this.contentEl);
		row.settingEl.addClass('ric-object-input');
		row.infoEl.remove();
		let input: TextComponent | null = null;
		const submit = () => {
			const value = cleanAddress(this.value);
			if (!parseDigitalObject(value, this.plugin.roots.context())) {
				row.settingEl.addClass('ric-invalid');
				new Notice('Endereço não reconhecido. Use o caminho completo do arquivo, um endereço da internet ou um arquivo do cofre.');
				return;
			}
			this.done = true;
			this.close();
			this.onDone(value);
		};
		row.addText((t) => {
			input = t;
			t.setPlaceholder(PLACEHOLDER).onChange((v) => (this.value = v));
			t.inputEl.setAttr('aria-label', 'Endereço do objeto digital');
			t.inputEl.addEventListener('keydown', (ev: KeyboardEvent) => {
				if (ev.key !== 'Enter' || ev.isComposing) return;
				ev.preventDefault();
				submit();
			});
			window.setTimeout(() => t.inputEl.focus(), 0);
		});
		const actions = new Setting(this.contentEl);
		actions.settingEl.addClass('ric-object-actions');
		addPickers(this.plugin, actions, this.sourcePath, (v) => {
			this.value = v;
			input?.setValue(v);
		});
		new Setting(this.contentEl)
			.addButton((b) => b.setButtonText('Cancelar').onClick(() => this.close()))
			.addButton((b) => b.setButtonText('Confirmar').setCta().onClick(submit));
	}
	onClose(): void {
		this.contentEl.empty();
		if (!this.done) this.onDone(null);
	}
}

export function promptAddress(plugin: RicPlugin, sourcePath: string): Promise<string | null> {
	return new Promise((resolve) => new AddressModal(plugin, sourcePath, resolve).open());
}
