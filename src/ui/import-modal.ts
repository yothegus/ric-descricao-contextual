import { type ButtonComponent, Modal, Notice, Setting, type TextComponent } from 'obsidian';
import { readSpreadsheet } from '../core/import-csv';
import type { ImportBatch } from '../core/import-model';
import { readXml } from '../core/import-xml';
import { localDay } from '../core/local-date';
import { decodeText } from '../core/text';
import type RicPlugin from '../main';

const number = (n: number) => n.toLocaleString('pt-BR');
const count = (n: number, one: string, many: string) => `${number(n)} ${n === 1 ? one : many}`;

/** Lê o arquivo pelo conteúdo: XML (EAD ou EAC-CPF) ou planilha. */
export function readImportFile(name: string, data: ArrayBuffer): ImportBatch {
	const text = decodeText(data);
	return /^\ufeff?\s*</.test(text) ? readXml(text, name) : readSpreadsheet(text, name);
}

function describe(b: ImportBatch): string {
	const parts = [
		b.descriptions.length ? count(b.descriptions.length, 'descrição', 'descrições') : '',
		b.agents.length ? count(b.agents.length, 'agente', 'agentes') : '',
		b.warnings.length ? count(b.warnings.length, 'aviso', 'avisos') : '',
	].filter(Boolean);
	return `${b.fileName} (${b.format}): ${parts.join(', ') || 'nada para importar'}.`;
}

/** Escolha dos arquivos, resumo do que eles trazem e andamento da importação. */
export class ImportModal extends Modal {
	private batches: ImportBatch[] = [];
	private folder = '';
	private suggested = '';
	private running = false;
	private stopping = false;
	private files!: Setting;
	private summary!: HTMLElement;
	private progress!: HTMLElement;
	private folderInput!: TextComponent;
	private submit!: ButtonComponent;
	private cancel!: ButtonComponent;

	constructor(private readonly plugin: RicPlugin) {
		super(plugin.app);
	}

	onOpen(): void {
		this.setTitle('Importar descrições');
		this.modalEl.addClass('ric-import-modal');
		const { contentEl } = this;
		contentEl.createEl('p', {
			cls: 'ric-muted',
			text: 'Cada descrição vira um conjunto documental ou um documento, ligado aos seus produtores, assuntos, lugares e atividades. Nenhuma nota existente é alterada: o que já está no cofre é pulado e aproveitado nas ligações.',
		});
		const input = contentEl.createEl('input', { cls: 'ric-hidden-input', attr: { type: 'file', accept: '.xml,.csv,text/xml,application/xml,text/csv', multiple: 'true' } });
		input.addEventListener('change', () => void this.read(Array.from(input.files ?? [])));
		this.files = new Setting(contentEl)
			.setName('Arquivos')
			.setDesc('EAD 2002 e EAC-CPF, em XML, como os exportados pelo AtoM, ou a planilha CSV do modelo. É possível escolher vários de uma vez.')
			.addButton((b) =>
				b.setButtonText('Escolher arquivos…').onClick(() => {
					input.value = '';
					input.click();
				}),
			);
		this.summary = contentEl.createEl('ul', { cls: 'ric-import-summary' });
		new Setting(contentEl)
			.setName('Subpasta')
			.setDesc('Reúne os documentos e as instanciações desta importação dentro das pastas do plugin. Vazia, eles ficam junto com os demais.')
			.addText((t) => {
				this.folderInput = t;
				t.onChange((v) => (this.folder = v.trim()));
			});
		this.progress = contentEl.createEl('p', { cls: 'ric-import-progress', attr: { 'aria-live': 'polite' } });
		new Setting(contentEl)
			.addButton((b) => b.setButtonText('Gerar modelo de planilha').onClick(() => void this.plugin.controller.importTemplate()))
			.addButton((b) => (this.cancel = b).setButtonText('Cancelar').onClick(() => (this.running ? this.stop() : this.close())))
			.addButton((b) => (this.submit = b).setButtonText('Importar').setCta().setDisabled(true).onClick(() => void this.run()));
	}

	onClose(): void {
		this.stopping = true;
		this.contentEl.empty();
	}

	private stop(): void {
		this.stopping = true;
		this.cancel.setDisabled(true);
	}

	private async read(files: File[]): Promise<void> {
		if (!files.length || this.running) return;
		this.batches = [];
		this.summary.empty();
		for (const f of files) {
			try {
				const batch = readImportFile(f.name, await f.arrayBuffer());
				this.batches.push(batch);
				const item = this.summary.createEl('li', { text: describe(batch) });
				for (const w of batch.warnings.slice(0, 3)) item.createDiv({ cls: 'ric-muted', text: w });
				if (batch.warnings.length > 3) item.createDiv({ cls: 'ric-muted', text: 'Os demais avisos vão para o relatório.' });
			} catch (err) {
				this.summary.createEl('li', { cls: 'ric-vocabulary-problem', text: err instanceof Error ? err.message : String(err) });
			}
		}
		this.files.setDesc(files.map((f) => f.name).join(', '));
		const suggested = `${(files[0]?.name ?? '').replace(/\.[^.]+$/, '')} ${localDay()}`;
		if (this.folder === this.suggested) {
			this.folder = suggested;
			this.folderInput.setValue(suggested);
		}
		this.suggested = suggested;
		this.submit.setDisabled(!this.batches.some((b) => b.descriptions.length || b.agents.length));
	}

	private async run(): Promise<void> {
		if (this.running) return;
		this.running = true;
		this.submit.setDisabled(true);
		this.cancel.setButtonText('Interromper');
		const { imports, reports, app } = this.plugin;
		try {
			const result = await imports.run(this.batches, {
				folder: this.folder,
				onProgress: (done, total) => this.progress.setText(`Importando ${number(done)} de ${number(total)}…`),
				shouldStop: () => this.stopping,
			});
			const report = await reports.importReport(result);
			await imports.record(result, report);
			const made = [
				count(result.resources.length, 'descrição', 'descrições'),
				count(result.agents.length + result.cited.length, 'agente', 'agentes'),
				result.skipped.length ? count(result.skipped.length, 'registro pulado', 'registros pulados') : '',
			].filter(Boolean);
			new Notice(`${result.stopped ? 'Importação interrompida' : 'Importação concluída'}: ${made.join(', ')}. O relatório está aberto.`, 10000);
			this.close();
			await app.workspace.getLeaf(true).openFile(report);
		} catch (err) {
			console.error('[RiC]', err);
			new Notice(`Falha na importação: ${err instanceof Error ? err.message : String(err)} O que já foi criado continua no cofre.`, 10000);
			this.close();
		}
	}
}
