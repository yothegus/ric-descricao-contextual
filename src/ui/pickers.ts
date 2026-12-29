import { type App, FuzzySuggestModal, type FuzzyMatch, Modal, Setting, SuggestModal, TFile, prepareFuzzySearch } from 'obsidian';
import { type EntitySnapshot, displayName } from '../core/model';
import type { Ontology } from '../ontology/ontology';
import { CLASS_GROUPS } from '../ontology/profiles';
import type { OntologyObjectProperty } from '../ontology/types';

/**
 * Seletores modais. Cada um devolve uma Promise resolvida com a escolha ou com
 * null se o modal for fechado sem seleção. (No Obsidian, onClose é chamado antes
 * de onChooseSuggestion; por isso a resolução nula é adiada um ciclo.)
 */
function settleOnClose(modal: { chosen: boolean }, resolve: (v: null) => void): void {
	window.setTimeout(() => {
		if (!modal.chosen) resolve(null);
	}, 0);
}

// ---------------------------------------------------------------------------
// Classe RiC
// ---------------------------------------------------------------------------

export interface ClassOption {
	cls: string;
	label: string;
	group: string;
	code: string;
}

export function classOptions(ontology: Ontology, opts: { includeRelations?: boolean; only?: string[] } = {}): ClassOption[] {
	const out: ClassOption[] = [];
	const code = (cls: string) => /RiC-E\d+/.exec(ontology.getClass(cls)?.ricCm ?? '')?.[0] ?? '';
	if (opts.only) {
		for (const cls of opts.only) out.push({ cls, label: ontology.classLabel(cls), group: '', code: code(cls) });
		return out;
	}
	for (const g of CLASS_GROUPS) {
		for (const cls of g.classes) out.push({ cls, label: ontology.classLabel(cls), group: g.label, code: code(cls) });
	}
	if (opts.includeRelations) {
		for (const cls of ontology.descendants('Relation')) {
			if (cls === 'Relation') continue;
			out.push({ cls, label: ontology.classLabel(cls), group: 'Relações qualificadas', code: '' });
		}
	}
	return out;
}

class ClassModal extends FuzzySuggestModal<ClassOption> {
	chosen = false;
	constructor(
		app: App,
		private readonly options: ClassOption[],
		private readonly onPick: (o: ClassOption | null) => void,
		placeholder: string,
	) {
		super(app);
		this.setPlaceholder(placeholder);
	}
	getItems(): ClassOption[] {
		return this.options;
	}
	getItemText(item: ClassOption): string {
		return `${item.label} ${item.cls} ${item.group} ${item.code}`;
	}
	renderSuggestion(match: FuzzyMatch<ClassOption>, el: HTMLElement): void {
		const o = match.item;
		el.addClass('ric-suggestion');
		el.createDiv({ cls: 'ric-suggestion-title', text: o.label });
		el.createDiv({ cls: 'ric-suggestion-note', text: [o.group, `rico:${o.cls}`, o.code].filter(Boolean).join(' · ') });
	}
	onChooseItem(item: ClassOption): void {
		this.chosen = true;
		this.onPick(item);
	}
	onClose(): void {
		super.onClose();
		settleOnClose(this, () => this.onPick(null));
	}
}

export function pickClass(app: App, options: ClassOption[], placeholder = 'Tipo de entidade RiC…'): Promise<ClassOption | null> {
	if (options.length === 1) return Promise.resolve(options[0] ?? null);
	return new Promise((resolve) => new ClassModal(app, options, resolve, placeholder).open());
}

// ---------------------------------------------------------------------------
// Propriedade de objeto (relação)
// ---------------------------------------------------------------------------

class PropertyModal extends FuzzySuggestModal<OntologyObjectProperty> {
	chosen = false;
	constructor(
		app: App,
		private readonly props: OntologyObjectProperty[],
		private readonly ontology: Ontology,
		private readonly onPick: (p: OntologyObjectProperty | null) => void,
	) {
		super(app);
		this.setPlaceholder('Buscar relação RiC-O (tem criador, inclui, documenta…)');
	}
	getItems(): OntologyObjectProperty[] {
		return this.props;
	}
	getItemText(p: OntologyObjectProperty): string {
		return `${p.label} ${p.labels['en'] ?? ''} ${p.name} ${p.ricCm}`;
	}
	renderSuggestion(match: FuzzyMatch<OntologyObjectProperty>, el: HTMLElement): void {
		const p = match.item;
		const range = p.range.map((r) => this.ontology.classLabel(r)).join(' ou ') || 'qualquer entidade';
		el.addClass('ric-suggestion');
		el.createDiv({ cls: 'ric-suggestion-title', text: p.label });
		el.createDiv({ cls: 'ric-suggestion-note', text: `→ ${range} · rico:${p.name}${/RiC-R\d+i?/.exec(p.ricCm) ? ' · ' + /RiC-R\d+i?/.exec(p.ricCm)?.[0] : ''}` });
	}
	onChooseItem(item: OntologyObjectProperty): void {
		this.chosen = true;
		this.onPick(item);
	}
	onClose(): void {
		super.onClose();
		settleOnClose(this, () => this.onPick(null));
	}
}

export function pickProperty(app: App, ontology: Ontology, props: OntologyObjectProperty[]): Promise<OntologyObjectProperty | null> {
	return new Promise((resolve) => new PropertyModal(app, props, ontology, resolve).open());
}

// ---------------------------------------------------------------------------
// Entidade de destino (com opção de criar nova)
// ---------------------------------------------------------------------------

export type TargetChoice = { kind: 'existing'; entity: EntitySnapshot } | { kind: 'create'; name: string };

class TargetModal extends SuggestModal<TargetChoice> {
	chosen = false;
	constructor(
		app: App,
		private readonly candidates: EntitySnapshot[],
		private readonly ontology: Ontology,
		private readonly onPick: (c: TargetChoice | null) => void,
		title: string,
		private readonly allowCreate: boolean,
		hint?: string,
	) {
		super(app);
		this.setPlaceholder(title);
		this.limit = 60;
		const base = candidates.length ? 'Nenhuma entidade com esse nome.' : 'Ainda não há nenhuma entidade deste tipo.';
		this.emptyStateText = [base, allowCreate ? 'Digite um nome para criar uma nova.' : '', hint ?? ''].filter(Boolean).join(' ');
	}
	getSuggestions(query: string): TargetChoice[] {
		const q = query.trim();
		const out: TargetChoice[] = [];
		if (q) {
			const fuzzy = prepareFuzzySearch(q);
			const scored = this.candidates
				.map((e) => {
					const text = `${displayName(e)} ${e.basename} ${e.literals.get('identifier')?.join(' ') ?? ''}`;
					return { e, m: fuzzy(text) };
				})
				.filter((x) => x.m)
				.sort((a, b) => (b.m?.score ?? 0) - (a.m?.score ?? 0));
			for (const s of scored) out.push({ kind: 'existing', entity: s.e });
		} else {
			for (const e of [...this.candidates].sort((a, b) => displayName(a).localeCompare(displayName(b), 'pt-BR'))) {
				out.push({ kind: 'existing', entity: e });
			}
		}
		if (this.allowCreate && q) out.push({ kind: 'create', name: q });
		return out;
	}
	renderSuggestion(c: TargetChoice, el: HTMLElement): void {
		el.addClass('ric-suggestion');
		if (c.kind === 'create') {
			el.createDiv({ cls: 'ric-suggestion-title', text: `Criar nova entidade: “${c.name}”` });
			el.createDiv({ cls: 'ric-suggestion-note', text: 'A nota será criada e ligada por esta relação.' });
			return;
		}
		const e = c.entity;
		el.createDiv({ cls: 'ric-suggestion-title', text: displayName(e) });
		const ident = e.literals.get('identifier')?.[0];
		el.createDiv({ cls: 'ric-suggestion-note', text: [e.cls ? this.ontology.classLabel(e.cls) : '', ident, e.path].filter(Boolean).join(' · ') });
	}
	onChooseSuggestion(item: TargetChoice): void {
		this.chosen = true;
		this.onPick(item);
	}
	onClose(): void {
		super.onClose();
		settleOnClose(this, () => this.onPick(null));
	}
}

export function pickTarget(
	app: App,
	ontology: Ontology,
	candidates: EntitySnapshot[],
	title: string,
	opts: { allowCreate?: boolean; hint?: string } = {},
): Promise<TargetChoice | null> {
	return new Promise((resolve) => new TargetModal(app, candidates, ontology, resolve, title, opts.allowCreate ?? true, opts.hint).open());
}

// ---------------------------------------------------------------------------
// Escolha entre poucas opções
// ---------------------------------------------------------------------------

export interface ChoiceOption<T extends string> {
	id: T;
	label: string;
	style?: 'cta' | 'warning';
}

class ChoiceModal<T extends string> extends Modal {
	private picked: T | null = null;
	constructor(
		app: App,
		private readonly title: string,
		private readonly message: string,
		private readonly options: Array<ChoiceOption<T>>,
		private readonly onDone: (v: T | null) => void,
	) {
		super(app);
	}
	onOpen(): void {
		this.setTitle(this.title);
		this.modalEl.addClass('ric-choice-modal');
		this.contentEl.createEl('p', { text: this.message });
		const row = new Setting(this.contentEl);
		row.settingEl.addClass('ric-choice');
		for (const o of this.options) {
			row.addButton((b) => {
				b.setButtonText(o.label).onClick(() => {
					this.picked = o.id;
					this.close();
				});
				if (o.style === 'cta') b.setCta();
				if (o.style === 'warning') b.buttonEl.addClass('mod-warning');
			});
		}
	}
	onClose(): void {
		this.contentEl.empty();
		this.onDone(this.picked);
	}
}

/** Pergunta com botões; null se a janela for fechada sem resposta. */
export function choose<T extends string>(app: App, title: string, message: string, options: Array<ChoiceOption<T>>): Promise<T | null> {
	return new Promise((resolve) => new ChoiceModal(app, title, message, options, resolve).open());
}

// ---------------------------------------------------------------------------
// Texto livre
// ---------------------------------------------------------------------------

class TextPromptModal extends Modal {
	private value: string;
	private done = false;
	constructor(
		app: App,
		private readonly title: string,
		private readonly desc: string,
		initial: string,
		private readonly onDone: (v: string | null) => void,
		private readonly multiline: boolean,
	) {
		super(app);
		this.value = initial;
	}
	onOpen(): void {
		this.setTitle(this.title);
		const setting = new Setting(this.contentEl).setDesc(this.desc);
		const submit = () => {
			this.done = true;
			this.close();
			this.onDone(this.value.trim());
		};
		if (this.multiline) {
			setting.addTextArea((t) => {
				t.setValue(this.value).onChange((v) => (this.value = v));
				t.inputEl.rows = 4;
				t.inputEl.addClass('ric-wide-input');
				window.setTimeout(() => t.inputEl.focus(), 0);
			});
		} else {
			setting.addText((t) => {
				t.setValue(this.value).onChange((v) => (this.value = v));
				t.inputEl.addClass('ric-wide-input');
				t.inputEl.addEventListener('keydown', (ev: KeyboardEvent) => {
					if (ev.key === 'Enter' && !ev.isComposing) {
						ev.preventDefault();
						submit();
					}
				});
				window.setTimeout(() => t.inputEl.focus(), 0);
			});
		}
		new Setting(this.contentEl)
			.addButton((b) => b.setButtonText('Cancelar').onClick(() => this.close()))
			.addButton((b) => b.setButtonText('Confirmar').setCta().onClick(submit));
	}
	onClose(): void {
		this.contentEl.empty();
		if (!this.done) this.onDone(null);
	}
}

export function promptText(app: App, title: string, desc: string, initial = '', multiline = false): Promise<string | null> {
	return new Promise((resolve) => new TextPromptModal(app, title, desc, initial, resolve, multiline).open());
}

export function isMarkdown(file: TFile | null): file is TFile {
	return !!file && file.extension === 'md';
}
