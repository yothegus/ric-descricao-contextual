import { type App, FuzzySuggestModal, type FuzzyMatch, Modal, Setting, SuggestModal, TFile, prepareFuzzySearch } from 'obsidian';
import { type EntitySnapshot, displayName } from '../core/model';
import { type TermMatch, searchKey } from '../core/vocabulary';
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

/** Termo de vocabulário oferecido como destino, com a nota dele, se já existir. */
export interface TermOption {
	match: TermMatch;
	note: EntitySnapshot | null;
}

export type TargetChoice =
	| { kind: 'existing'; entity: EntitySnapshot; match?: TermMatch }
	| { kind: 'term'; match: TermMatch }
	| { kind: 'create'; name: string };

export interface TargetOptions {
	/** Orientação exibida quando não há nenhuma entidade do tipo. */
	hint?: string;
	/** Vocabulários importados que atendem a esta relação. */
	vocabularies?: { names: string[]; search: (query: string, limit: number) => TermOption[] };
}

const TARGET_LIMIT = 60;
/** Espaço garantido aos termos de vocabulário quando muitas entidades têm o texto procurado. */
const TERMS_ROOM = 20;
const MAX_NOTE = 140;
const NO_SCORE = -Number.MAX_VALUE;

class TargetModal extends SuggestModal<TargetChoice> {
	chosen = false;
	private readonly known: Array<{ entity: EntitySnapshot; text: string; key: string }>;
	constructor(
		app: App,
		candidates: EntitySnapshot[],
		private readonly ontology: Ontology,
		private readonly onPick: (c: TargetChoice | null) => void,
		title: string,
		private readonly options: TargetOptions,
	) {
		super(app);
		this.setPlaceholder(title);
		this.limit = TARGET_LIMIT;
		this.known = candidates.map((entity) => {
			const text = `${displayName(entity)} ${entity.basename} ${entity.literals.get('identifier')?.join(' ') ?? ''}`;
			return { entity, text, key: searchKey(text) };
		});
		const base = candidates.length ? 'Nenhuma entidade com esse nome.' : 'Ainda não há nenhuma entidade deste tipo.';
		this.emptyStateText = [base, 'Digite um nome para criar uma nova.', options.hint ?? ''].filter(Boolean).join(' ');
		const names = options.vocabularies?.names;
		if (names) this.setInstructions([{ command: names.join(', '), purpose: 'digite ao menos 2 letras para buscar no vocabulário' }]);
	}

	/**
	 * Primeiro as entidades que contêm o texto procurado, inclusive por remissiva;
	 * depois os termos de vocabulário ainda sem nota; por fim, as entidades apenas parecidas.
	 */
	getSuggestions(query: string): TargetChoice[] {
		const q = query.trim();
		if (!q) {
			return this.known
				.map(({ entity }): TargetChoice => ({ kind: 'existing', entity }))
				.sort((a, b) => optionName(a).localeCompare(optionName(b), 'pt-BR'));
		}
		const fuzzy = prepareFuzzySearch(q);
		const key = searchKey(q);
		const found = this.known
			.map(({ entity, text, key: own }) => ({ entity, contains: own.includes(key), score: fuzzy(text)?.score ?? null }))
			.filter((x) => x.contains || x.score !== null)
			.sort((a, b) => (b.score ?? NO_SCORE) - (a.score ?? NO_SCORE));
		const direct: TargetChoice[] = found.filter((x) => x.contains).map(({ entity }) => ({ kind: 'existing', entity }));
		const similar: TargetChoice[] = found.filter((x) => !x.contains).map(({ entity }) => ({ kind: 'existing', entity }));
		const listed = new Set(found.filter((x) => x.contains).map((x) => x.entity.path));
		const terms: TargetChoice[] = [];
		for (const { match, note } of this.options.vocabularies?.search(q, TARGET_LIMIT) ?? []) {
			if (!note) terms.push({ kind: 'term', match });
			// a nota do termo pode não ser um destino possível (a própria entidade descrita)
			else if (!listed.has(note.path) && this.known.some((k) => k.entity.path === note.path)) direct.push({ kind: 'existing', entity: note, match });
		}
		const room = TARGET_LIMIT - 1;
		const shown = direct.slice(0, room - Math.min(terms.length, TERMS_ROOM));
		return [...[...shown, ...terms, ...similar].slice(0, room), { kind: 'create', name: q }];
	}
	renderSuggestion(c: TargetChoice, el: HTMLElement): void {
		el.addClass('ric-suggestion');
		const title = c.kind === 'create' ? `Criar nova entidade: “${c.name}”` : optionName(c);
		el.createDiv({ cls: 'ric-suggestion-title', text: title });
		el.createDiv({ cls: 'ric-suggestion-note', text: this.noteText(c) });
	}
	private noteText(c: TargetChoice): string {
		if (c.kind === 'create') return 'A nota será criada e ligada por esta relação.';
		const variant = c.match?.variant ? `remissiva: ${c.match.variant}` : '';
		if (c.kind === 'existing') {
			const e = c.entity;
			return [variant, e.cls ? this.ontology.classLabel(e.cls) : '', e.literals.get('identifier')?.[0], e.path].filter(Boolean).join(' · ');
		}
		const { term, vocabulary } = c.match;
		const broader = term.broader.length ? `termo genérico: ${term.broader.join(', ')}` : '';
		const note = term.note.length > MAX_NOTE ? `${term.note.slice(0, MAX_NOTE).trimEnd()}…` : term.note;
		return [variant, broader, note, `${this.ontology.classLabel(vocabulary.cls)} do vocabulário ${vocabulary.name}`].filter(Boolean).join(' · ');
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

function optionName(c: TargetChoice): string {
	return c.kind === 'existing' ? displayName(c.entity) : c.kind === 'term' ? c.match.term.term : c.name;
}

export function pickTarget(
	app: App,
	ontology: Ontology,
	candidates: EntitySnapshot[],
	title: string,
	options: TargetOptions = {},
): Promise<TargetChoice | null> {
	return new Promise((resolve) => new TargetModal(app, candidates, ontology, resolve, title, options).open());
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
