import { type DropdownComponent, Modal, Notice, Setting } from 'obsidian';
import { localDay } from '../core/local-date';
import { decodeText } from '../core/text';
import { CSV_COLUMNS, type ImportReport, type Vocabulary, type VocabularyTerm, convertCsv, vocabularyCode } from '../core/vocabulary';
import type RicPlugin from '../main';
import { CLASS_GROUPS } from '../ontology/profiles';
import { choose } from './pickers';

const count = (n: number, one: string, many: string) => `${n.toLocaleString('pt-BR')} ${n === 1 ? one : many}`;

const termCount = (n: number) => count(n, 'termo', 'termos');

/** O que a conversão fez com a planilha, em frases curtas. */
export function reportLines(r: ImportReport): string[] {
	const lines = [`${termCount(r.terms)} e ${count(r.variants, 'remissiva', 'remissivas')} para importar.`];
	if (r.merged) lines.push(`${count(r.merged, 'linha de termo repetido foi unida', 'linhas de termos repetidos foram unidas')} à do mesmo termo.`);
	if (r.inactive) lines.push(`${count(r.inactive, 'termo ficou', 'termos ficaram')} de fora pelo status.`);
	if (r.ambiguous) {
		lines.push(
			count(
				r.ambiguous,
				'remissiva foi descartada: é também termo preferido ou levaria a mais de um termo.',
				'remissivas foram descartadas: são também termos preferidos ou levariam a mais de um termo.',
			),
		);
	}
	if (r.unresolved) {
		lines.push(count(r.unresolved, 'referência a termo ausente da planilha foi ignorada.', 'referências a termos ausentes da planilha foram ignoradas.'));
	}
	return lines;
}

interface Sheet {
	fileName: string;
	terms: VocabularyTerm[];
	report: ImportReport;
}

/** Importação de vocabulários controlados de planilha CSV e lista dos que já estão no cofre. */
export class VocabularyModal extends Modal {
	private sheet: Sheet | null = null;
	private name = '';
	/** Último nome tirado do arquivo: enquanto não for editado, acompanha a troca de planilha. */
	private suggested = '';
	/** Tipo escolhido; sem escolha, o do vocabulário a substituir ou Conceito. */
	private pickedCls: string | null = null;
	private installed: Vocabulary[] = [];
	private busy = false;

	constructor(private readonly plugin: RicPlugin) {
		super(plugin.app);
	}

	onOpen(): void {
		this.setTitle('Importar vocabulário controlado');
		this.modalEl.addClass('ric-vocabulary-modal');
		void this.render();
	}

	onClose(): void {
		this.contentEl.empty();
	}

	/** Vocabulário do cofre que a importação substituiria. */
	private current(): Vocabulary | undefined {
		const code = vocabularyCode(this.name);
		return this.installed.find((v) => v.code === code);
	}

	private cls(): string {
		return this.pickedCls ?? this.current()?.cls ?? 'Concept';
	}

	private fail(err: unknown): void {
		new Notice(`RiC: ${err instanceof Error ? err.message : String(err)}`);
	}

	private async render(problem = ''): Promise<void> {
		const { index, ignored } = await this.plugin.vocabularies.load();
		this.installed = index.vocabularies;
		const { contentEl } = this;
		contentEl.empty();
		contentEl.createEl('p', {
			cls: 'ric-muted',
			text: 'Os termos passam a aparecer na busca do botão “+”, inclusive pelas remissivas. Cada um só vira nota quando for usado.',
		});

		new Setting(contentEl)
			.setName('Planilha')
			.setDesc(this.sheet?.fileName ?? `Arquivo CSV. Só a coluna Termo é obrigatória; as demais reconhecidas são ${CSV_COLUMNS.filter((c) => c !== 'Termo').join(', ')}. Separe com “|” os itens de uma mesma célula.`)
			.addButton((b) => {
				b.setButtonText(this.sheet ? 'Trocar arquivo…' : 'Escolher arquivo…').onClick(() => this.pickSheet());
				if (!this.sheet) b.setCta();
			});
		if (problem) contentEl.createEl('p', { cls: 'ric-vocabulary-problem', text: problem });
		if (this.sheet) this.renderForm(contentEl, this.sheet);
		this.renderInstalled(contentEl, ignored);
	}

	private renderForm(el: HTMLElement, sheet: Sheet): void {
		const list = el.createEl('ul', { cls: 'ric-vocabulary-report' });
		for (const line of reportLines(sheet.report)) list.createEl('li', { text: line });

		const { ontology } = this.plugin;
		const classes = [...(CLASS_GROUPS.find((g) => g.id === 'concepts')?.classes ?? []), 'Place'];
		const labelled = classes.map((cls) => ({ cls, label: ontology.classLabel(cls) })).sort((a, b) => a.label.localeCompare(b.label, 'pt-BR'));

		const naming = new Setting(el).setName('Nome do vocabulário').addText((t) => {
			t.setValue(this.name).onChange((v) => {
				this.name = v;
				refresh();
			});
			t.inputEl.addClass('ric-wide-input');
		});
		let type: DropdownComponent | null = null;
		new Setting(el)
			.setName('Tipo dos termos')
			.setDesc('Só os campos que aceitam este tipo oferecem os termos. O assunto aceita conceito e lugar.')
			.addDropdown((d) => {
				for (const { cls, label } of labelled) d.addOption(cls, label);
				d.onChange((v) => (this.pickedCls = v));
				type = d;
			});
		let submit: HTMLButtonElement | null = null;
		new Setting(el)
			.addButton((b) => b.setButtonText('Cancelar').onClick(() => this.close()))
			.addButton((b) => {
				b.setCta().onClick(() => void this.submit(sheet));
				submit = b.buttonEl;
			});
		const refresh = () => {
			const code = vocabularyCode(this.name);
			const current = this.current();
			type?.setValue(this.cls());
			naming.setDesc(
				!code
					? 'Informe um nome com letras ou números.'
					: current
						? `“${current.name}” já está no cofre (${termCount(current.terms.length)}) e será substituído. As notas já criadas não mudam.`
						: 'Aparece ao lado de cada termo, na busca.',
			);
			submit?.setText(current ? 'Substituir' : 'Importar');
			submit?.toggleAttribute('disabled', !code);
		};
		refresh();
	}

	private renderInstalled(el: HTMLElement, ignored: string[]): void {
		if (!this.installed.length && !ignored.length) return;
		new Setting(el).setName('Vocabulários importados neste cofre').setHeading();
		for (const v of this.installed) {
			new Setting(el)
				.setName(v.name)
				.setDesc([this.plugin.ontology.classLabel(v.cls), termCount(v.terms.length), v.source, v.imported.split('-').reverse().join('/')].filter(Boolean).join(' · '))
				.addExtraButton((b) =>
					b
						.setIcon('trash-2')
						.setTooltip(`Remover ${v.name}`)
						.onClick(() => void this.remove(v)),
				);
		}
		if (ignored.length) {
			el.createEl('p', {
				cls: 'ric-vocabulary-problem',
				text: `Sem uso, por estar com defeito ou ser cópia de conflito da sincronização: ${ignored.join(', ')} (pasta ${this.plugin.vocabularies.folder()}).`,
			});
		}
	}

	private pickSheet(): void {
		const input = this.contentEl.createEl('input', { cls: 'ric-hidden-input', attr: { type: 'file', accept: '.csv,text/csv' } });
		input.addEventListener('change', () => {
			const file = input.files?.[0];
			if (file) void this.readSheet(file);
		});
		input.click();
	}

	private async readSheet(file: File): Promise<void> {
		let problem = '';
		try {
			this.sheet = { fileName: file.name, ...convertCsv(decodeText(await file.arrayBuffer())) };
			const suggested = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
			if (this.name === this.suggested) this.name = suggested;
			this.suggested = suggested;
		} catch (err) {
			this.sheet = null;
			problem = `${file.name}: ${err instanceof Error ? err.message : String(err)}`;
		}
		await this.render(problem);
	}

	private async submit(sheet: Sheet): Promise<void> {
		const code = vocabularyCode(this.name);
		if (this.busy || !code) return;
		this.busy = true;
		try {
			const name = this.name.trim();
			await this.plugin.vocabularies.save({ code, name, cls: this.cls(), source: sheet.fileName, imported: localDay(), terms: sheet.terms });
			new Notice(`Vocabulário “${name}” importado: ${termCount(sheet.report.terms)}. Procure-os no botão “+” dos campos.`);
			this.close();
		} catch (err) {
			this.fail(err);
		} finally {
			this.busy = false;
		}
	}

	private async remove(v: Vocabulary): Promise<void> {
		const answer = await choose(
			this.app,
			'Remover vocabulário?',
			`“${v.name}” deixa de aparecer na busca. As notas já criadas a partir dele continuam no cofre.`,
			[
				{ id: 'cancelar', label: 'Cancelar' },
				{ id: 'remover', label: 'Remover', style: 'warning' },
			],
		);
		if (answer !== 'remover') return;
		try {
			await this.plugin.vocabularies.remove(v);
			await this.render();
		} catch (err) {
			this.fail(err);
		}
	}
}
