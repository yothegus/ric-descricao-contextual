import { Component, Modal, Notice, Setting, type TFile, setIcon } from 'obsidian';
import { isNormalizedDate } from '../core/dates';
import { digitalObjectRole, instantiationsOf, parseDigitalObject, toNoteAddress } from '../core/digital-object';
import { parseLink } from '../core/frontmatter';
import { DESCRIPTION_STATUSES, type EntitySnapshot, displayName } from '../core/model';
import { validateEntity } from '../core/validation';
import type RicPlugin from '../main';
import { type FieldSpec, type Profile, categoryOf, profileFor } from '../ontology/profiles';
import type { OntologyDatatypeProperty, OntologyObjectProperty } from '../ontology/types';
import { DATE_QUALIFIER_VALUES, RELATION_CERTAINTY_VALUES } from '../ontology/vocabularies';
import { renderObjectInputs } from './digital-object-input';
import { DigitalObjectView } from './digital-object-view';
import { choose, pickProperty, promptText } from './pickers';

export type EntityModalMode = 'view' | 'edit';

const SUGGESTIONS: Record<string, string[]> = {
	relationCertainty: RELATION_CERTAINTY_VALUES,
	dateQualifier: DATE_QUALIFIER_VALUES,
	accrualsStatus: ['aberto', 'fechado', 'desconhecido'],
};

const SEVERITY_ICON: Record<string, string> = { erro: 'x-circle', aviso: 'alert-triangle', info: 'info' };
const PREVIEW_DELAY_MS = 600;

/**
 * Janela da entidade RiC, com dois modos sobre o mesmo leiaute:
 *  - Visualizar: a descrição como ficha (atributos na ordem do RiC-CM, relações
 *    declaradas, recebidas e qualificadas, diagnóstico), com navegação entre
 *    entidades relacionadas dentro da própria janela;
 *  - Editar: o formulário de descrição (campos do perfil da classe, relações
 *    restritas a domínio e alcance do RiC-O). A gravação é feita pelo
 *    repositório, que registra a ação na cadeia de custódia.
 */
export class EntityModal extends Modal {
	/** Número de janelas RiC abertas (evita empilhar janelas automáticas). */
	static openCount = 0;

	private file: TFile;
	private mode: EntityModalMode;
	private readonly history: TFile[] = [];
	private snap!: EntitySnapshot;
	private showEmpty = false;
	/** Relações declaradas em outras entidades, pela propriedade lida a partir desta. */
	private readonly received = new Map<string, string[]>();
	/** Recursos da tela atual (visualizadores de objetos digitais). */
	private screen = new Component();

	// estado de edição
	private readonly literals = new Map<string, string[]>();
	private readonly links = new Map<string, string[]>();
	private readonly dirty = new Set<string>();
	private status: string | null = null;
	private statusDirty = false;
	private readonly extraRelations: string[] = [];
	private showAllAttributes = false;
	private readonly warnings = new Map<string, string>();
	private saving = false;
	private objects: string[] = [];
	private objectsDirty = false;
	private showCommon = false;
	private asking = false;

	constructor(
		private readonly plugin: RicPlugin,
		file: TFile,
		mode: EntityModalMode = 'view',
	) {
		super(plugin.app);
		this.file = file;
		this.mode = mode;
	}

	private get ontology() {
		return this.plugin.ontology;
	}

	get currentMode(): EntityModalMode {
		return this.mode;
	}

	get currentFile(): TFile {
		return this.file;
	}

	onOpen(): void {
		EntityModal.openCount++;
		this.modalEl.addClass('ric-form-modal', 'ric-entity-modal');
		this.loadEntity(this.file);
		this.render();
	}

	/** Fecha a janela; com alterações não salvas, pergunta antes o que fazer com elas. */
	close(): void {
		if (this.hasUnsavedChanges()) void this.leave();
		else super.close();
	}

	private closeNow(): void {
		super.close();
	}

	private async leave(): Promise<boolean> {
		if (!(await this.settle())) return false;
		this.closeNow();
		return true;
	}

	/** Resolve as alterações pendentes. Devolve false se o usuário quiser continuar editando. */
	private async settle(): Promise<boolean> {
		if (!this.hasUnsavedChanges()) return true;
		if (this.asking || this.saving) return false;
		this.asking = true;
		try {
			const answer = await choose(this.app, 'Alterações não salvas', `A descrição de “${displayName(this.snap)}” tem alterações que ainda não foram salvas.`, [
				{ id: 'continuar', label: 'Continuar editando' },
				{ id: 'descartar', label: 'Descartar', style: 'warning' },
				{ id: 'salvar', label: 'Salvar', style: 'cta' },
			]);
			if (answer === 'salvar') return await this.save();
			if (answer !== 'descartar') return false;
			this.resetEditState();
			return true;
		} finally {
			this.asking = false;
		}
	}

	onClose(): void {
		EntityModal.openCount = Math.max(0, EntityModal.openCount - 1);
		this.screen.unload();
		this.contentEl.empty();
	}

	private loadEntity(file: TFile): void {
		this.file = file;
		this.snap = this.plugin.index.snapshotOf(file);
		this.received.clear();
		for (const edge of this.plugin.index.getGraph().incoming(file.path)) {
			const prop = this.ontology.inverseOf(edge.prop);
			if (!prop) continue;
			const list = this.received.get(prop) ?? [];
			if (!list.includes(edge.source)) list.push(edge.source);
			this.received.set(prop, list);
		}
		this.resetEditState();
	}

	/** Entidades que declaram a relação do outro lado e ainda não aparecem nesta. */
	private receivedFor(prop: string): string[] {
		const own = new Set((this.snap.links.get(prop) ?? []).map((ref) => ref.targetPath));
		return (this.received.get(prop) ?? []).filter((path) => !own.has(path));
	}

	private resetEditState(): void {
		this.literals.clear();
		this.links.clear();
		this.dirty.clear();
		this.warnings.clear();
		this.extraRelations.length = 0;
		this.showAllAttributes = false;
		this.statusDirty = false;
		this.objects = [...this.snap.objects];
		this.objectsDirty = false;
		this.showCommon = false;
		for (const [k, v] of this.snap.literals) this.literals.set(k, [...v]);
		for (const [k, refs] of this.snap.links) this.links.set(k, refs.map((r) => r.raw));
		this.status = this.snap.status;
	}

	private hasUnsavedChanges(): boolean {
		return this.dirty.size > 0 || this.statusDirty || this.objectsDirty;
	}

	setMode(mode: EntityModalMode): void {
		this.mode = mode;
		this.render();
	}

	/** Mostra outra entidade na mesma janela, guardando a atual no histórico. */
	navigate(target: TFile): void {
		if (this.hasUnsavedChanges()) {
			void this.settle().then((ok) => {
				if (ok) this.navigate(target);
			});
			return;
		}
		if (!this.plugin.index.isEntity(target)) {
			this.closeNow();
			void this.plugin.controller.openNote(target, false);
			return;
		}
		this.history.push(this.file);
		this.show(target);
	}

	back(): void {
		if (this.hasUnsavedChanges()) {
			void this.settle().then((ok) => {
				if (ok) this.back();
			});
			return;
		}
		const previous = this.history.pop();
		if (previous) this.show(previous);
	}

	private show(file: TFile): void {
		this.loadEntity(file);
		this.mode = 'view';
		this.render();
		this.modalEl.scrollTop = 0;
	}

	// -------------------------------------------------------------------------
	// Leiaute comum
	// -------------------------------------------------------------------------

	private render(): void {
		const { contentEl } = this;
		this.screen.unload();
		this.screen = new Component();
		this.screen.load();
		contentEl.empty();
		const cls = this.snap.cls;
		if (!cls || !this.ontology.hasClass(cls)) {
			this.setTitle(this.file.basename);
			contentEl.createEl('p', { text: 'Esta nota não é uma entidade RiC válida: falta a classe ou ela é desconhecida.' });
			new Setting(contentEl).addButton((b) =>
				b
					.setButtonText('Classificar nota')
					.setCta()
					.onClick(() => {
						this.closeNow();
						void this.plugin.controller.classify(this.file);
					}),
			);
			return;
		}
		this.setTitle(displayName(this.snap));
		this.renderHeader(contentEl, cls);
		if (this.mode === 'view') this.renderView(contentEl, cls);
		else this.renderEdit(contentEl, cls);
		this.renderFooter(contentEl);
	}

	private renderHeader(container: HTMLElement, cls: string): void {
		const clsDef = this.ontology.getClass(cls);
		const head = container.createDiv({ cls: 'ric-form-head' });
		const previous = this.history[this.history.length - 1];
		if (previous) {
			const back = head.createEl('button', { cls: 'ric-back', attr: { 'aria-label': 'Voltar' } });
			setIcon(back, 'arrow-left');
			back.createSpan({ text: this.nameOf(previous) });
			back.addEventListener('click', () => this.back());
		}
		const meta = head.createDiv({ cls: 'ric-form-meta' });
		meta.createSpan({ cls: 'ric-badge', text: clsDef?.label ?? cls });
		const code = /RiC-E\d+/.exec(clsDef?.ricCm ?? '')?.[0];
		meta.createSpan({ cls: 'ric-muted', text: `rico:${cls}${code ? ' · ' + code : ''}` });
		if (this.snap.status) meta.createSpan({ cls: 'ric-status', text: this.snap.status });
		if (digitalObjectRole(this.ontology, cls) === 'own') this.renderDescribedRecord(head);

		const tabs = head.createDiv({ cls: 'ric-tabs', attr: { role: 'tablist' } });
		const tab = (mode: EntityModalMode, icon: string, label: string) => {
			const b = tabs.createEl('button', { cls: 'ric-tab', attr: { role: 'tab', 'aria-selected': String(this.mode === mode) } });
			if (this.mode === mode) b.addClass('is-active');
			setIcon(b.createSpan({ cls: 'ric-tab-icon' }), icon);
			b.createSpan({ text: label });
			b.addEventListener('click', () => {
				if (this.mode !== mode) this.setMode(mode);
			});
		};
		tab('view', 'eye', 'Visualizar');
		tab('edit', 'pencil', 'Editar');
	}

	/** Numa instanciação, diz de que documento ela é (declarado de qualquer dos lados). */
	private renderDescribedRecord(head: HTMLElement): void {
		const props = this.ontology.descendantsOfProperty('isOrWasInstantiationOf');
		const paths = new Set<string>();
		for (const prop of props) {
			for (const ref of this.snap.links.get(prop) ?? []) if (ref.targetPath) paths.add(ref.targetPath);
			for (const path of this.received.get(prop) ?? []) paths.add(path);
		}
		const row = head.createDiv({ cls: 'ric-described' });
		if (!paths.size) {
			row.createSpan({ cls: 'ric-muted', text: 'Ainda sem ligação com o documento de que é instanciação.' });
			return;
		}
		row.createSpan({ cls: 'ric-muted', text: 'Instanciação de' });
		for (const path of paths) this.chip(row, this.plugin.index.fileOf(path), path);
	}

	private renderFooter(container: HTMLElement): void {
		const footer = container.createDiv({ cls: 'ric-form-footer' });
		if (this.mode === 'view') {
			new Setting(footer)
				.addButton((b) =>
					b.setButtonText('Abrir nota').onClick(async () => {
						if (await this.leave()) void this.plugin.controller.openNote(this.file, false);
					}),
				)
				.addButton((b) => b.setButtonText('Fechar').onClick(() => this.close()))
				.addButton((b) =>
					b
						.setButtonText('Editar')
						.setCta()
						.onClick(() => this.setMode('edit')),
				);
			return;
		}
		const warnEl = footer.createDiv({ cls: 'ric-form-warnings' });
		for (const msg of this.warnings.values()) warnEl.createDiv({ text: `⚠ ${msg}` });
		new Setting(footer)
			.addButton((b) =>
				b.setButtonText('Cancelar').onClick(() => {
					this.resetEditState();
					this.setMode('view');
				}),
			)
			.addButton((b) =>
				b
					.setButtonText('Salvar descrição')
					.setCta()
					.onClick(() => void this.save()),
			);
	}

	private nameOf(file: TFile): string {
		const e = this.plugin.index.getGraph().get(file.path);
		return e ? displayName(e) : file.basename;
	}

	// -------------------------------------------------------------------------
	// Modo Visualizar
	// -------------------------------------------------------------------------

	private renderView(container: HTMLElement, cls: string): void {
		const body = container.createDiv({ cls: 'ric-view' });
		if (this.hasUnsavedChanges()) {
			body.createDiv({ cls: 'ric-banner', text: 'Há alterações não salvas no modo Editar. Esta visualização mostra a descrição gravada.' });
		}
		const profile = profileFor(this.ontology, cls);
		const shownFields = new Set(profile.fields.map((f) => f.p));
		this.viewObjects(body, cls);

		new Setting(body).setName('Atributos').setHeading();
		let hidden = 0;
		for (const spec of profile.fields) {
			const def = this.ontology.getProperty(spec.p);
			if (!def) continue;
			const has = def.kind === 'datatype' ? this.snap.literals.has(spec.p) : this.hasLinks(spec.p);
			if (!has && !spec.recommended && !this.showEmpty) {
				hidden++;
				continue;
			}
			if (def.kind === 'datatype') this.viewLiteral(body, spec, def);
			else this.viewLinks(body, spec, def);
		}
		for (const [prop] of this.snap.literals) {
			if (shownFields.has(prop)) continue;
			const def = this.ontology.getDatatypeProperty(prop);
			if (def) this.viewLiteral(body, { p: prop, hint: /RiC-A\d+/.exec(def.ricCm)?.[0] }, def);
		}

		new Setting(body).setName('Relações contextuais').setHeading();
		const shownRelations = new Set<string>();
		let anyRelation = false;
		for (const spec of profile.relations) {
			const def = this.ontology.getObjectProperty(spec.p);
			if (!def || !this.ontology.domainAccepts(spec.p, cls)) continue;
			shownRelations.add(spec.p);
			const has = this.hasLinks(spec.p);
			if (!has && !spec.recommended && !this.showEmpty) {
				hidden++;
				continue;
			}
			anyRelation = anyRelation || has;
			this.viewLinks(body, spec, def);
		}
		for (const [prop] of this.snap.links) {
			if (shownRelations.has(prop) || shownFields.has(prop)) continue;
			const def = this.ontology.getObjectProperty(prop);
			if (!def) continue;
			shownRelations.add(prop);
			anyRelation = true;
			this.viewLinks(body, { p: prop, hint: /RiC-R\d+i?/.exec(def.ricCm)?.[0] }, def);
		}
		if (!anyRelation && !this.plugin.index.getGraph().incoming(this.file.path).length) body.createDiv({ cls: 'ric-muted ric-view-empty', text: 'Nenhuma relação nesta entidade.' });

		if (hidden || this.showEmpty) {
			new Setting(body)
				.setDesc(this.showEmpty ? 'Exibindo também os campos vazios do perfil.' : `${hidden} campo(s) vazio(s) do perfil não exibido(s).`)
				.addButton((b) =>
					b.setButtonText(this.showEmpty ? 'Ocultar campos vazios' : 'Mostrar campos vazios').onClick(() => {
						this.showEmpty = !this.showEmpty;
						this.render();
					}),
				);
		}

		this.viewIncoming(body, new Set([...shownRelations, ...shownFields]));
		this.viewDiagnostics(body);
	}

	private hasLinks(prop: string): boolean {
		return this.snap.links.has(prop) || this.receivedFor(prop).length > 0;
	}

	/** Objeto digital: o da própria instanciação ou, num documento, os de suas instanciações. */
	private viewObjects(container: HTMLElement, cls: string): void {
		const role = digitalObjectRole(this.ontology, cls);
		if (!role) return;
		const heading = new Setting(container).setName(role === 'own' ? 'Objeto digital' : 'Objetos digitais das instanciações').setHeading();
		heading.addButton((b) =>
			b.setButtonText('Adicionar…').onClick(async () => {
				if (!(await this.settle())) return;
				if (!(await this.plugin.controller.attachObject(this.file))) return;
				this.loadEntity(this.file);
				this.render();
			}),
		);
		const box = container.createDiv({ cls: 'ric-object-section' });
		if (role === 'own') {
			if (this.snap.objects.length) this.screen.addChild(new DigitalObjectView(this.plugin, box, this.snap.objects, this.file.path));
			else box.createDiv({ cls: 'ric-muted', text: 'Nenhum arquivo informado.' });
			return;
		}
		const graph = this.plugin.index.getGraph();
		const sources = instantiationsOf(graph, this.ontology, this.file.path).filter((path) => graph.get(path)?.objects.length);
		if (!sources.length) box.createDiv({ cls: 'ric-muted', text: 'Nenhuma instanciação deste documento tem arquivo informado.' });
		for (const path of sources) {
			const group = box.createDiv({ cls: 'ric-object-group' });
			this.chip(group, this.plugin.index.fileOf(path), path);
			this.screen.addChild(new DigitalObjectView(this.plugin, group.createDiv(), graph.get(path)?.objects ?? [], path));
		}
	}

	private viewLiteral(container: HTMLElement, spec: FieldSpec, def: OntologyDatatypeProperty): void {
		const values = this.snap.literals.get(def.name) ?? [];
		const setting = new Setting(container).setName(spec.label ?? def.label).setDesc(spec.hint ?? '');
		setting.settingEl.addClass('ric-field', 'ric-view-row');
		setting.infoEl.setAttr('title', this.ontology.definition(def.name));
		if (!values.length) {
			this.missing(setting, !!spec.recommended);
			return;
		}
		if (def.literal === 'longtext') {
			setting.settingEl.addClass('ric-field-long');
			for (const v of values) setting.controlEl.createDiv({ cls: 'ric-value ric-value-long', text: v });
		} else {
			for (const v of values) {
				const el = setting.controlEl.createDiv({ cls: 'ric-value', text: v });
				if (def.literal === 'date' && !isNormalizedDate(v)) {
					el.addClass('ric-value-warning');
					el.setAttr('title', 'Data fora da forma normalizada (ISO 8601/EDTF)');
				}
			}
		}
	}

	private viewLinks(container: HTMLElement, spec: FieldSpec, def: OntologyObjectProperty): void {
		const refs = this.snap.links.get(def.name) ?? [];
		const setting = new Setting(container).setName(spec.label ?? def.label).setDesc(spec.hint ?? '');
		setting.settingEl.addClass('ric-field', 'ric-view-row', 'ric-link-row');
		setting.infoEl.setAttr('title', this.ontology.definition(def.name));
		const received = this.receivedFor(def.name);
		if (!refs.length && !received.length) {
			this.missing(setting, !!spec.recommended);
			return;
		}
		const chips = setting.controlEl.createDiv({ cls: 'ric-chips' });
		for (const ref of refs) {
			const target = ref.targetPath ? this.plugin.index.fileOf(ref.targetPath) : null;
			this.chip(chips, target, ref.display ?? ref.linkpath, def.name);
		}
		for (const path of received) this.receivedChip(chips, path);
	}

	private missing(setting: Setting, recommended: boolean): void {
		setting.settingEl.addClass(recommended ? 'ric-missing' : 'ric-empty');
		setting.controlEl.createDiv({ cls: 'ric-muted', text: recommended ? 'não informado (recomendado)' : 'não informado' });
	}

	/** Relação declarada na outra entidade: aparece aqui só para leitura. */
	private receivedChip(container: HTMLElement, path: string): void {
		const file = this.plugin.index.fileOf(path);
		const chip = this.chip(container, file, path);
		chip.addClass('ric-chip-received');
		chip.setAttr('title', `Relação declarada em “${file ? this.nameOf(file) : path}”: para alterá-la, edite aquela entidade.`);
	}

	/** Chip clicável: navega na janela (Ctrl/Cmd + clique abre a nota). */
	private chip(container: HTMLElement, target: TFile | null, fallback: string, prop?: string): HTMLElement {
		const graph = this.plugin.index.getGraph();
		const snap = target ? graph.get(target.path) : undefined;
		const chip = container.createSpan({ cls: 'ric-chip' });
		chip.createSpan({ text: snap ? displayName(snap) : fallback });
		let problem = '';
		if (!target) problem = 'link não resolvido';
		else if (!snap?.cls) problem = 'não é entidade RiC';
		else if (prop && !this.ontology.rangeAccepts(prop, snap.cls)) problem = `fora do alcance (${this.ontology.classLabel(snap.cls)})`;
		if (problem) {
			chip.addClass('ric-chip-invalid');
			chip.setAttr('title', problem);
		} else if (snap?.cls) {
			chip.setAttr('title', `${this.ontology.classLabel(snap.cls)} — clique para visualizar; Ctrl/Cmd + clique abre a nota`);
		}
		if (target) {
			chip.addClass('ric-chip-link');
			chip.addEventListener('click', (ev: MouseEvent) => {
				if (ev.ctrlKey || ev.metaKey) {
					void this.leave().then((ok) => {
						if (ok) void this.plugin.controller.openNote(target, true);
					});
					return;
				}
				this.navigate(target);
			});
		}
		return chip;
	}

	private viewIncoming(container: HTMLElement, shown: Set<string>): void {
		const graph = this.plugin.index.getGraph();
		const incoming = graph.incoming(this.file.path);
		const byLabel = new Map<string, string[]>();
		const qualified: string[] = [];
		for (const edge of incoming) {
			const inv = this.ontology.inverseOf(edge.prop);
			if (categoryOf(this.ontology, inv ?? edge.prop) === 'nary') {
				if (!qualified.includes(edge.source)) qualified.push(edge.source);
				continue;
			}
			if (inv && shown.has(inv)) continue;
			const label = inv ? this.ontology.propertyLabel(inv) : `(inversa de) ${this.ontology.propertyLabel(edge.prop)}`;
			byLabel.set(label, [...(byLabel.get(label) ?? []), edge.source]);
		}
		if (byLabel.size) {
			new Setting(container)
				.setName('Relações recebidas')
				.setDesc('Declaradas em outras entidades e lidas aqui na direção inversa.')
				.setHeading();
			for (const [label, sources] of [...byLabel.entries()].sort((a, b) => a[0].localeCompare(b[0], 'pt-BR'))) {
				const setting = new Setting(container).setName(label);
				setting.settingEl.addClass('ric-field', 'ric-view-row', 'ric-link-row');
				const chips = setting.controlEl.createDiv({ cls: 'ric-chips' });
				for (const src of sources) this.chip(chips, this.plugin.index.fileOf(src), src);
			}
		}
		if (qualified.length) {
			new Setting(container)
				.setName('Relações qualificadas')
				.setDesc('Relações com grau de certeza, datas, fonte ou papel (classes n-árias do RiC-O).')
				.setHeading();
			for (const relPath of qualified) {
				const rel = graph.get(relPath);
				const setting = new Setting(container).setName(rel?.cls ? this.ontology.classLabel(rel.cls) : 'Relação');
				setting.settingEl.addClass('ric-field', 'ric-view-row', 'ric-link-row');
				const certainty = rel?.literals.get('relationCertainty')?.[0];
				if (certainty) setting.setDesc(`Certeza: ${certainty}`);
				this.chip(setting.controlEl.createDiv({ cls: 'ric-chips' }), this.plugin.index.fileOf(relPath), relPath);
			}
		}
	}

	private viewDiagnostics(container: HTMLElement): void {
		const issues = validateEntity(this.snap, this.plugin.index.getGraph(), this.ontology, this.plugin.roots.context());
		if (!issues.length) return;
		new Setting(container).setName(`Diagnóstico (${issues.length})`).setHeading();
		const list = container.createDiv({ cls: 'ric-context' });
		for (const i of issues) {
			const row = list.createDiv({ cls: `ric-issue ric-issue-${i.severity}` });
			setIcon(row.createSpan({ cls: 'ric-issue-icon' }), SEVERITY_ICON[i.severity] ?? 'info');
			row.createSpan({ text: `${i.message} [${i.code}]` });
		}
	}

	// -------------------------------------------------------------------------
	// Modo Editar
	// -------------------------------------------------------------------------

	private renderEdit(contentEl: HTMLElement, cls: string): void {
		if (!this.ontology.isConceptClass(cls)) {
			new Setting(contentEl)
				.setName('Estado da descrição')
				.setDesc('Metadado de controle do fluxo de trabalho (não exportado em RiC-O).')
				.addDropdown((d) => {
					d.addOption('', '—');
					for (const st of DESCRIPTION_STATUSES) d.addOption(st, st);
					d.setValue(this.status ?? '').onChange((v) => {
						this.status = v || null;
						this.statusDirty = true;
					});
				});
		}

		const profile = profileFor(this.ontology, cls);
		const shownFields = new Set(profile.fields.map((f) => f.p));
		if (profile.intro) contentEl.createDiv({ cls: 'ric-intro', text: profile.intro });
		this.editObjects(contentEl, cls);

		new Setting(contentEl).setName('Atributos').setHeading();
		for (const spec of profile.fields) if (!spec.common) this.renderField(contentEl, spec);
		this.renderCommon(contentEl, profile);

		// Atributos aplicáveis fora do perfil: sempre os que já têm valor; os demais sob demanda
		const others = this.ontology.datatypePropertiesFor(cls).filter((p) => !shownFields.has(p.name));
		const withValue = others.filter((p) => this.literals.has(p.name));
		for (const p of withValue) this.renderField(contentEl, { p: p.name, hint: /RiC-A\d+/.exec(p.ricCm)?.[0] });
		const remaining = others.filter((p) => !this.literals.has(p.name));
		if (remaining.length) {
			if (this.showAllAttributes) {
				for (const p of remaining) this.renderField(contentEl, { p: p.name, hint: /RiC-A\d+/.exec(p.ricCm)?.[0] });
			} else {
				new Setting(contentEl).setDesc(`Mais ${remaining.length} atributos do RiC-O se aplicam a esta classe.`).addButton((b) =>
					b.setButtonText('Mostrar todos os atributos').onClick(() => {
						this.showAllAttributes = true;
						this.render();
					}),
				);
			}
		}

		new Setting(contentEl).setName('Relações contextuais').setHeading();
		const shownRelations = new Set<string>();
		for (const spec of profile.relations) {
			if (!this.ontology.domainAccepts(spec.p, cls)) continue;
			shownRelations.add(spec.p);
			this.renderLinkRow(contentEl, spec, false);
		}
		for (const prop of [...this.links.keys(), ...this.extraRelations]) {
			if (shownRelations.has(prop) || shownFields.has(prop)) continue;
			shownRelations.add(prop);
			this.renderLinkRow(contentEl, { p: prop, hint: /RiC-R\d+i?/.exec(this.ontology.getProperty(prop)?.ricCm ?? '')?.[0] }, false);
		}
		new Setting(contentEl)
			.setDesc('Qualquer outra relação do RiC-O aplicável a esta classe.')
			.addButton((b) =>
				b.setButtonText('Outra relação…').onClick(async () => {
					const props = this.plugin.controller.relationsFor(cls).filter((p) => !shownRelations.has(p.name) && !shownFields.has(p.name));
					const picked = await pickProperty(this.app, this.ontology, props);
					if (!picked) return;
					this.extraRelations.push(picked.name);
					this.render();
				}),
			);
	}

	/** Atributos que o RiC-CM também prevê no documento: recolhidos enquanto vazios. */
	private renderCommon(container: HTMLElement, profile: Profile): void {
		const specs = profile.fields.filter((f) => f.common);
		if (!specs.length || !profile.common) return;
		const filled = specs.filter((f) => this.literals.has(f.p) || this.links.has(f.p)).length;
		const box = container.createEl('details', { cls: 'ric-common' });
		box.open = this.showCommon || filled > 0;
		box.createEl('summary', { text: `${profile.common.title} (${filled} de ${specs.length} preenchidos)` });
		box.addEventListener('toggle', () => (this.showCommon = box.open));
		box.createDiv({ cls: 'ric-muted', text: profile.common.desc });
		for (const spec of specs) this.renderField(box, spec);
	}

	private editObjects(container: HTMLElement, cls: string): void {
		const role = digitalObjectRole(this.ontology, cls);
		if (!role) return;
		if (role === 'instantiations') {
			new Setting(container)
				.setName('Objeto digital')
				.setDesc('O arquivo (foto, texto digitalizado, gravação) é uma instanciação deste documento, e o endereço dele fica guardado nela.')
				.addButton((b) =>
					b.setButtonText('Adicionar objeto digital…').onClick(async () => {
						if (await this.plugin.controller.attachObject(this.file)) this.refreshReceived();
					}),
				);
			return;
		}
		new Setting(container)
			.setName('Objeto digital')
			.setDesc('Caminho do arquivo no computador, endereço na internet ou arquivo do cofre. O arquivo não é copiado nem alterado. Dentro de uma raiz externa, o caminho é gravado relativo a ela e vale em qualquer computador.')
			.setHeading();
		const inputs = container.createDiv();
		const preview = container.createDiv({ cls: 'ric-object-section ric-object-edit' });
		let view: DigitalObjectView | null = null;
		let shown = '';
		const draw = () => {
			const roots = this.plugin.roots.context();
			const valid = this.objects.filter((o) => parseDigitalObject(o, roots));
			const signature = JSON.stringify(valid);
			if (signature === shown) return;
			shown = signature;
			if (view) this.screen.removeChild(view);
			view = this.screen.addChild(new DigitalObjectView(this.plugin, preview, valid, this.file.path));
		};
		let timer = 0;
		this.screen.register(() => window.clearTimeout(timer));
		renderObjectInputs(this.plugin, inputs, this.file.path, this.objects, (values) => {
			this.objects = values;
			this.objectsDirty = JSON.stringify(values) !== JSON.stringify(this.snap.objects);
			window.clearTimeout(timer);
			timer = window.setTimeout(draw, PREVIEW_DELAY_MS);
		});
		draw();
	}

	/** Atualiza as relações recebidas sem perder o que está sendo digitado. */
	private refreshReceived(): void {
		const pending = { literals: new Map(this.literals), links: new Map(this.links), dirty: new Set(this.dirty), status: this.status, statusDirty: this.statusDirty };
		const extra = [...this.extraRelations];
		this.loadEntity(this.file);
		if (pending.dirty.size || pending.statusDirty) {
			for (const [k, v] of pending.literals) this.literals.set(k, v);
			for (const [k, v] of pending.links) this.links.set(k, v);
			for (const p of pending.dirty) this.dirty.add(p);
			this.status = pending.status;
			this.statusDirty = pending.statusDirty;
		}
		this.extraRelations.push(...extra);
		this.render();
	}

	private renderField(container: HTMLElement, spec: FieldSpec): void {
		const def = this.ontology.getProperty(spec.p);
		if (!def) return;
		if (def.kind === 'object') {
			this.renderLinkRow(container, spec, true);
			return;
		}
		this.renderLiteral(container, spec, def);
	}

	private renderLiteral(container: HTMLElement, spec: FieldSpec, def: OntologyDatatypeProperty): void {
		const values = this.literals.get(def.name) ?? [];
		const setting = new Setting(container).setName(spec.label ?? def.label);
		setting.setDesc(spec.hint ?? '');
		setting.settingEl.addClass('ric-field');
		if (spec.recommended) setting.nameEl.createSpan({ cls: 'ric-recommended', text: ' •' });
		const multi = def.literal !== 'longtext' && values.length > 1;
		const update = (v: string) => {
			const list = multi ? v.split('\n') : [v];
			this.literals.set(def.name, list.map((x) => x.trim()).filter(Boolean));
			this.dirty.add(def.name);
			this.checkLiteral(def, setting.settingEl);
		};
		if (def.literal === 'longtext' || multi) {
			setting.settingEl.addClass('ric-field-long');
			if (multi) setting.setDesc(`${spec.hint ?? ''} · um valor por linha`);
			setting.addTextArea((t) => {
				t.setValue(values.join('\n')).onChange(update);
				t.inputEl.rows = multi ? Math.min(values.length + 1, 6) : 4;
			});
		} else {
			setting.addText((t) => {
				t.setValue(values[0] ?? '').onChange(update);
				if (def.literal === 'date') t.setPlaceholder('AAAA-MM-DD, AAAA, 1920/1929, 1650~');
				const sugg = SUGGESTIONS[def.name];
				if (sugg) {
					const listId = `ric-dl-${def.name}`;
					const dl = container.createEl('datalist', { attr: { id: listId } });
					for (const s of sugg) dl.createEl('option', { attr: { value: s } });
					t.inputEl.setAttr('list', listId);
				}
			});
		}
		setting.infoEl.setAttr('title', this.ontology.definition(def.name));
		this.checkLiteral(def, setting.settingEl);
	}

	private checkLiteral(def: OntologyDatatypeProperty, el: HTMLElement): void {
		const values = this.literals.get(def.name) ?? [];
		let msg = '';
		if (def.literal === 'date') {
			const bad = values.filter((v) => !isNormalizedDate(v));
			if (bad.length) msg = `“${def.label}”: ${bad.join(', ')} não está em forma normalizada (ISO 8601/EDTF).`;
		}
		if (def.literal === 'number' || def.literal === 'integer') {
			const bad = values.filter((v) => Number.isNaN(Number(v.replace(',', '.'))));
			if (bad.length) msg = `“${def.label}” deve ser numérico.`;
		}
		el.toggleClass('ric-invalid', !!msg);
		if (msg) this.warnings.set(def.name, msg);
		else this.warnings.delete(def.name);
	}

	private renderLinkRow(container: HTMLElement, spec: FieldSpec, isField: boolean): void {
		const def = this.ontology.getObjectProperty(spec.p);
		if (!def) return;
		const setting = new Setting(container).setName(spec.label ?? def.label);
		setting.settingEl.addClass('ric-field', 'ric-link-row');
		if (spec.recommended) setting.nameEl.createSpan({ cls: 'ric-recommended', text: ' •' });
		const range = def.range.map((r) => this.ontology.classLabel(r)).join(' ou ');
		setting.setDesc(`${spec.hint ?? ''}${spec.hint ? ' · ' : ''}→ ${range}`);
		setting.infoEl.setAttr('title', this.ontology.definition(def.name));
		const chips = setting.controlEl.createDiv({ cls: 'ric-chips' });
		this.renderEditChips(chips, def);
		setting.addExtraButton((b) =>
			b
				.setIcon('plus')
				.setTooltip(isField ? 'Escolher valor' : 'Adicionar relação')
				.onClick(async () => {
					try {
						const target = await this.plugin.controller.chooseTarget(def.name, this.file);
						if (!target) return;
						const other = this.plugin.controller.declaredBy(this.file, def.name, target);
						if (other) {
							new Notice(`Essa relação já existe: está declarada em “${other}”.`);
							return;
						}
						const link = this.plugin.repo.wikilink(target, this.file.path);
						const list = this.links.get(def.name) ?? [];
						if (!list.includes(link)) list.push(link);
						this.links.set(def.name, list);
						this.dirty.add(def.name);
						this.renderEditChips(chips, def);
					} catch (err) {
						new Notice(err instanceof Error ? err.message : String(err));
					}
				}),
		);
	}

	private renderEditChips(el: HTMLElement, def: OntologyObjectProperty): void {
		el.empty();
		const list = this.links.get(def.name) ?? [];
		const received = this.receivedFor(def.name);
		if (!list.length && !received.length) {
			el.createSpan({ cls: 'ric-muted', text: 'nenhum valor' });
			return;
		}
		const graph = this.plugin.index.getGraph();
		list.forEach((raw, idx) => {
			const parsed = parseLink(raw);
			const target = parsed ? this.app.metadataCache.getFirstLinkpathDest(parsed.linkpath, this.file.path) : null;
			const snap = target ? graph.get(target.path) : undefined;
			const chip = el.createSpan({ cls: 'ric-chip' });
			const label = snap ? displayName(snap) : (parsed?.display ?? parsed?.linkpath ?? raw);
			chip.createSpan({ text: label });
			let problem = '';
			if (!target) problem = 'link não resolvido';
			else if (!snap?.cls) problem = 'não é entidade RiC';
			else if (!this.ontology.rangeAccepts(def.name, snap.cls)) problem = `fora do alcance (${this.ontology.classLabel(snap.cls)})`;
			if (problem) {
				chip.addClass('ric-chip-invalid');
				chip.setAttr('title', problem);
			}
			const rm = chip.createSpan({ cls: 'ric-chip-remove', attr: { 'aria-label': 'Remover' } });
			setIcon(rm, 'x');
			rm.addEventListener('click', () => {
				list.splice(idx, 1);
				this.links.set(def.name, list);
				this.dirty.add(def.name);
				this.renderEditChips(el, def);
			});
		});
		for (const path of received) this.receivedChip(el, path);
	}

	/** Grava as alterações. Devolve false se nada foi gravado por erro, recusa ou nome vazio. */
	private async save(): Promise<boolean> {
		if (this.saving) return false;
		if (!this.hasUnsavedChanges()) {
			this.setMode('view');
			return true;
		}
		const isDate = this.ontology.isSubclassOf(this.snap.cls ?? '', 'Date');
		if (this.dirty.has('name') && !this.literals.get('name')?.[0] && !isDate) {
			new Notice('O nome (RiC-A28) não pode ficar vazio.');
			return false;
		}
		const roots = this.plugin.roots.context();
		const invalid = this.objects.find((o) => !parseDigitalObject(o, roots));
		if (this.objectsDirty && invalid) {
			new Notice(`Endereço de objeto digital não reconhecido: ${invalid}`);
			return false;
		}
		// só o que foi digitado agora é convertido; endereços que já estavam na nota ficam como estão
		const objects = this.objects.map((o) => (this.snap.objects.includes(o) ? o : (toNoteAddress(o, roots) ?? o)));
		let reason: string | undefined;
		if (this.plugin.settings.askReason) {
			const r = await promptText(this.app, 'Justificativa', 'Motivo da alteração (registrado na cadeia de custódia).', '', true);
			if (r === null) return false;
			reason = r;
		}
		const literals = new Map<string, string[]>();
		const links = new Map<string, string[]>();
		for (const prop of this.dirty) {
			const def = this.ontology.getProperty(prop);
			if (!def) continue;
			if (def.kind === 'datatype') literals.set(prop, this.literals.get(prop) ?? []);
			else links.set(prop, this.links.get(prop) ?? []);
		}
		this.saving = true;
		try {
			const reindexed = this.plugin.index.nextChange(this.file);
			const changed = await this.plugin.repo.applyEdit(
				this.file,
				{ literals, links, status: this.statusDirty ? this.status : undefined, objects: this.objectsDirty ? objects : undefined },
				reason ?? 'Descrição via formulário',
			);
			if (changed.length) await reindexed;
			if (this.warnings.size) new Notice(`Descrição salva com ${this.warnings.size} aviso(s) de formato.`);
			else new Notice(changed.length ? `Descrição salva (${changed.length} propriedade(s)).` : 'Nada a alterar.');
			this.loadEntity(this.file);
			this.setMode('view');
			return true;
		} catch (err) {
			new Notice(`Falha ao salvar: ${err instanceof Error ? err.message : String(err)}`);
			return false;
		} finally {
			this.saving = false;
		}
	}
}
