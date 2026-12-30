import { Notice, type TFile, requireApiVersion } from 'obsidian';
import { digitalObjectRole, instantiationsOf, toNoteAddress } from './core/digital-object';
import { displayName } from './core/model';
import { csvTemplate, templateInstructions } from './core/import-csv';
import { type Issue, validateGraph } from './core/validation';
import type RicPlugin from './main';
import { CLASS_GROUPS } from './ontology/profiles';
import type { OntologyObjectProperty } from './ontology/types';
import type { CatalogKind } from './services/catalog-service';
import { type ExportFormat, neighbourhood } from './services/export-service';
import { promptAddress } from './ui/digital-object-input';
import { EntityModal } from './ui/entity-modal';
import { type TargetOptions, choose, classOptions, pickClass, pickProperty, pickTarget, promptText } from './ui/pickers';
import { ImportModal } from './ui/import-modal';
import { VocabularyModal } from './ui/vocabulary-modal';

const CREATABLE = new Set(CLASS_GROUPS.flatMap((g) => g.classes));
/** Tipos de termo que servem a relações com qualquer entidade, como o assunto. */
const GENERAL_TERMS = new Set(['Concept', 'Place']);
const BASES_MIN_VERSION = '1.9.0';

/** Plugins da comunidade de que cada arquivo gerado depende para ser exibido. */
const NEEDED: Record<CatalogKind, Array<{ id: string; name: string }>> = {
	bases: [],
	painel: [
		{ id: 'dataview', name: 'Dataview' },
		{ id: 'obsidian-tasks-plugin', name: 'Tasks' },
	],
	quadro: [{ id: 'obsidian-kanban', name: 'Kanban' }],
};

/** Partes não documentadas da API do Obsidian, consultadas só para avisar o usuário. */
interface AppExtras {
	plugins?: { enabledPlugins?: Set<string> };
	vault: { getConfig?: (key: string) => unknown };
}

/**
 * Controlador das ações de descrição: valida a entrada do usuário, orquestra os
 * seletores e delega a gravação ao repositório (que registra a custódia).
 */
export class DescriptionController {
	constructor(private readonly plugin: RicPlugin) {}

	private get app() {
		return this.plugin.app;
	}
	private get ontology() {
		return this.plugin.ontology;
	}

	private fail(err: unknown): void {
		const msg = err instanceof Error ? err.message : String(err);
		new Notice(`RiC: ${msg}`);
		console.error('[RiC]', err);
	}

	/** Cria uma entidade, perguntando a classe (entre as informadas) e o nome. */
	async newEntity(classes?: string[], presetName?: string): Promise<TFile | null> {
		try {
			const opts = classes ? classOptions(this.ontology, { only: classes }) : classOptions(this.ontology, { includeRelations: true });
			const choice = await pickClass(this.app, opts);
			if (!choice) return null;
			const hint = this.ontology.isSubclassOf(choice.cls, 'Date')
				? 'A data como está no documento ou em forma normalizada. Ex.: 1890-05-12, 1920/1929, 1650~.'
				: 'Nome ou título (RiC-A28).';
			const name = presetName ?? (await promptText(this.app, `Nova entidade: ${choice.label}`, hint));
			if (!name) return null;
			const file = await this.createNamed(choice.cls, name);
			if (file) await this.openCreated(file);
			return file;
		} catch (err) {
			this.fail(err);
			return null;
		}
	}

	async classify(file: TFile): Promise<void> {
		try {
			const choice = await pickClass(this.app, classOptions(this.ontology, { includeRelations: true }), `Classificar “${file.basename}” como…`);
			if (!choice) return;
			await this.plugin.repo.classify(file, choice.cls);
			new Notice(`“${file.basename}” agora é ${choice.label} (rico:${choice.cls}).`);
			if ((await this.plugin.index.whenReady(file)) && this.plugin.settings.openFormOnCreate) this.describe(file);
		} catch (err) {
			this.fail(err);
		}
	}

	/** Abre a janela da entidade no modo Editar (formulário de descrição). */
	describe(file: TFile): void {
		new EntityModal(this.plugin, file, 'edit').open();
	}

	/** Abre a janela da entidade no modo Visualizar. */
	view(file: TFile): void {
		new EntityModal(this.plugin, file, 'view').open();
	}

	/** Abre a nota no editor sem disparar a janela automática de visualização. */
	async openNote(file: TFile, newLeaf: boolean): Promise<void> {
		this.plugin.suppressAutoView(file.path);
		await this.app.workspace.getLeaf(newLeaf).openFile(file);
	}

	/** Mostra uma entidade recém-criada, esperando o Obsidian indexar a nota. */
	private async openCreated(file: TFile): Promise<void> {
		await this.openNote(file, false);
		await this.plugin.index.whenReady(file);
		if (this.plugin.settings.openFormOnCreate) this.describe(file);
	}

	/**
	 * Cria a entidade com o nome digitado. Se o nome constar de um vocabulário do
	 * mesmo tipo, usa o termo dele; se for remissiva, pergunta antes.
	 */
	private async createNamed(cls: string, name: string, reason?: string): Promise<TFile | null> {
		const match = (await this.plugin.vocabularies.load()).index.find(cls, name);
		if (match?.variant) {
			const answer = await choose(
				this.app,
				'Remissiva de vocabulário',
				`“${match.variant}” é remissiva de “${match.term.term}” no vocabulário ${match.vocabulary.name}.`,
				[
					{ id: 'nome', label: `Criar “${name}”` },
					{ id: 'termo', label: `Usar “${match.term.term}”`, style: 'cta' },
				],
			);
			if (!answer) return null;
			if (answer === 'nome') return this.plugin.repo.createEntity({ cls, name, reason });
		}
		return match ? this.plugin.vocabularies.noteFor(match, reason ?? 'Criada pelo nome') : this.plugin.repo.createEntity({ cls, name, reason });
	}

	/** Classes que podem ser criadas como destino de uma relação. */
	private creatableTargets(prop: string): string[] {
		const range = this.ontology.rangeClasses(prop);
		const usual = range.filter((c) => CREATABLE.has(c) || (this.ontology.isRelationClass(c) && c !== 'Relation'));
		return usual.length || !this.plugin.settings.showAdvanced ? usual : range;
	}

	/**
	 * Relações oferecidas para uma classe: só as que podem ser completadas, isto é,
	 * com destino que o plugin sabe criar ou que já existe no cofre.
	 */
	relationsFor(cls: string): OntologyObjectProperty[] {
		return this.ontology
			.objectPropertiesFor(cls, this.plugin.settings.showAdvanced)
			.filter((p) => this.creatableTargets(p.name).length > 0 || this.plugin.index.entitiesOf(p.range).length > 0);
	}

	/** Nome da entidade que já declara esta relação no sentido inverso, se houver. */
	declaredBy(source: TFile, prop: string, target: TFile): string | null {
		const inverse = this.ontology.inverseOf(prop);
		if (!inverse) return null;
		const graph = this.plugin.index.getGraph();
		const edge = graph.incoming(source.path).find((e) => e.prop === inverse && e.source === target.path);
		const entity = edge ? graph.get(edge.source) : undefined;
		return entity ? displayName(entity) : null;
	}

	/**
	 * Escolhe (ou cria) a entidade de destino de uma relação, restringindo as
	 * candidatas ao alcance (rdfs:range) da propriedade no RiC-O.
	 */
	async chooseTarget(prop: string, source: TFile): Promise<TFile | null> {
		const def = this.ontology.getObjectProperty(prop);
		if (!def) throw new Error(`Relação inexistente no RiC-O: rico:${prop}`);
		const range = def.range.length ? def.range : ['Thing'];
		const candidates = this.plugin.index.entitiesOf(range).filter((e) => e.path !== source.path);
		const rangeLabel = range.map((r) => this.ontology.classLabel(r)).join(' ou ');
		const conceptual = range.some((r) => this.ontology.isConceptClass(r));
		const choice = await pickTarget(this.app, this.ontology, candidates, `${def.label} → ${rangeLabel}…`, {
			hint: conceptual && !candidates.length ? 'O comando “Instalar vocabulários controlados iniciais” traz termos prontos.' : undefined,
			vocabularies: await this.vocabulariesFor(prop, source),
		});
		if (!choice) return null;
		if (choice.kind === 'existing') return this.plugin.index.fileOf(choice.entity.path);
		const reason = `Criada como destino de rico:${prop}`;
		let target: TFile | null;
		if (choice.kind === 'term') target = await this.plugin.vocabularies.noteFor(choice.match, reason);
		else {
			const creatable = this.creatableTargets(prop);
			if (!creatable.length) throw new Error(`Nenhuma classe instanciável no alcance de rico:${prop}.`);
			const cls = await pickClass(this.app, classOptions(this.ontology, { only: creatable }), `Tipo da nova entidade “${choice.name}”…`);
			target = cls && (await this.createNamed(cls.cls, choice.name, reason));
		}
		if (!target) return null;
		if (target.path === source.path) throw new Error('Uma entidade não pode ser ligada a ela mesma.');
		await this.plugin.index.whenReady(target);
		return target;
	}

	/**
	 * Vocabulários importados cujos termos servem de destino à relação. Relações
	 * abertas a qualquer entidade (assunto, por exemplo) recebem só conceitos e
	 * lugares, além de termos do mesmo tipo da entidade descrita.
	 */
	private async vocabulariesFor(prop: string, source: TFile): Promise<TargetOptions['vocabularies']> {
		const { index } = await this.plugin.vocabularies.load();
		const range = this.ontology.getObjectProperty(prop)?.range ?? [];
		const open = !range.length || range.includes('Thing');
		const own = this.plugin.index.snapshotOf(source).cls;
		const accepts = (cls: string) => this.ontology.rangeAccepts(prop, cls) && (!open || GENERAL_TERMS.has(cls) || cls === own);
		const names = index.vocabularies.filter((v) => accepts(v.cls)).map((v) => v.name);
		if (!names.length) return undefined;
		const noteOf = this.plugin.vocabularies.noteLookup();
		return { names, search: (query, limit) => index.search(query, accepts, limit).map((match) => ({ match, note: noteOf(match) })) };
	}

	/** Janela de importação de EAD, EAC-CPF e planilha. */
	importDescriptions(): void {
		new ImportModal(this.plugin).open();
	}

	/** Grava o modelo de planilha e abre as instruções, que levam a ele. */
	async importTemplate(): Promise<void> {
		try {
			const { repo } = this.plugin;
			const folder = `${repo.root()}/Modelos de importação`;
			await repo.ensureFolder(folder);
			const sheet = await this.app.vault.create(repo.uniquePath(folder, 'modelo-descricoes', 'csv'), csvTemplate());
			const path = repo.uniquePath(folder, 'Instruções do modelo de importação');
			const note = await this.app.vault.create(path, templateInstructions(sheet.name, repo.wikilink(sheet, path)));
			await this.app.workspace.getLeaf(true).openFile(note);
			new Notice(`Modelo gravado em ${sheet.path}.`);
		} catch (err) {
			this.fail(err);
		}
	}

	/** Janela de importação dos vocabulários controlados. */
	importVocabulary(): void {
		new VocabularyModal(this.plugin).open();
	}

	async addRelation(file: TFile, propName?: string): Promise<void> {
		try {
			const snap = this.plugin.index.snapshotOf(file);
			if (!snap.cls || !this.ontology.hasClass(snap.cls)) {
				new Notice('Esta nota ainda não é uma entidade RiC: classifique-a primeiro pelo comando de classificação.');
				return;
			}
			let prop = propName;
			if (!prop) {
				const picked = await pickProperty(this.app, this.ontology, this.relationsFor(snap.cls));
				if (!picked) return;
				prop = picked.name;
			}
			if (!this.ontology.domainAccepts(prop, snap.cls)) {
				new Notice(`A relação rico:${prop} não se aplica a ${this.ontology.classLabel(snap.cls)}.`);
				return;
			}
			const target = await this.chooseTarget(prop, file);
			if (!target) return;
			const other = this.declaredBy(file, prop, target);
			if (other) {
				new Notice(`Essa relação já existia: está declarada em “${other}”.`);
				return;
			}
			const added = await this.plugin.repo.addLink(file, prop, target);
			new Notice(added ? `Relação adicionada: ${this.ontology.propertyLabel(prop)} → ${target.basename}` : 'Essa relação já existia.');
		} catch (err) {
			this.fail(err);
		}
	}

	/**
	 * Converte uma relação direta em relação qualificada (classe n-ária do
	 * RiC-O), para registrar certeza, datas, fonte e contexto (RiC-CM 5.5).
	 */
	async qualify(sourcePath: string, prop: string, targetPath: string): Promise<void> {
		try {
			const mapping = this.ontology.relationClassFor(prop);
			const a = this.plugin.index.fileOf(sourcePath);
			const b = this.plugin.index.fileOf(targetPath);
			if (!mapping || !a || !b) {
				new Notice(`Não há classe de relação n-ária correspondente a rico:${prop}.`);
				return;
			}
			const [src, tgt] = mapping.dir === 'ts' ? [b, a] : [a, b];
			const graph = this.plugin.index.getGraph();
			const nameOf = (f: TFile) => {
				const e = graph.get(f.path);
				return e ? displayName(e) : f.basename;
			};
			const relLabel = this.ontology.classLabel(mapping.rel);
			const name = `${relLabel} — ${nameOf(src)} → ${nameOf(tgt)}`;
			const links: Record<string, TFile[]> =
				mapping.dir === 'sym' ? { relationConnects: [src, tgt] } : { relationHasSource: [src], relationHasTarget: [tgt] };
			const file = await this.plugin.repo.createEntity({ cls: mapping.rel, name, links, reason: `Qualificação de rico:${prop}` });
			await this.plugin.custody.record({
				action: 'RELACAO_QUALIFICADA',
				file,
				details: { propriedade: `rico:${prop}`, origem: src.path, alvo: tgt.path, classe: `rico:${mapping.rel}` },
			});
			await this.openNote(file, false);
			await this.plugin.index.whenReady(file);
			this.describe(file);
		} catch (err) {
			this.fail(err);
		}
	}

	/** Cria uma instanciação ligada ao recurso documental atual (RiC-R025i, declarada na instanciação). */
	async newInstantiation(file: TFile): Promise<void> {
		try {
			const snap = this.plugin.index.snapshotOf(file);
			if (!snap.cls || !this.ontology.isSubclassOf(snap.cls, 'RecordResource')) {
				new Notice('A nota atual não é um recurso documental (conjunto, documento ou parte).');
				return;
			}
			const name = await promptText(
				this.app,
				`Nova instanciação de “${displayName(snap)}”`,
				'Ex.: “original em papel”, “cópia digital (PDF/A)”, “microfilme”.',
				this.instantiationName(file, 'instanciação'),
			);
			if (!name) return;
			await this.openCreated(await this.createInstantiation(file, name));
		} catch (err) {
			this.fail(err);
		}
	}

	private instantiationName(record: TFile, kind: string): string {
		const count = instantiationsOf(this.plugin.index.getGraph(), this.ontology, record.path).length;
		return `${displayName(this.plugin.index.snapshotOf(record))} (${kind}${count ? ` ${count + 1}` : ''})`;
	}

	private createInstantiation(record: TFile, name: string, objects?: string[]): Promise<TFile> {
		return this.plugin.repo.createEntity({
			cls: 'Instantiation',
			name,
			links: { isOrWasInstantiationOf: [record] },
			objects,
			reason: `Instanciação de ${record.path}`,
		});
	}

	/**
	 * Registra o endereço de um arquivo. Numa instanciação, acrescenta a ela; num
	 * recurso documental, pergunta em qual instanciação ou cria uma, porque no RiC
	 * o arquivo é a instanciação do documento, e não o documento.
	 */
	async attachObject(file: TFile, openWindow = false): Promise<boolean> {
		try {
			const snap = this.plugin.index.snapshotOf(file);
			const role = snap.cls ? digitalObjectRole(this.ontology, snap.cls) : null;
			if (!role) {
				new Notice('O objeto digital se aplica a instanciações e a recursos documentais (conjunto, documento ou parte).');
				return false;
			}
			let target: TFile | null = file;
			if (role === 'instantiations') {
				const graph = this.plugin.index.getGraph();
				const existing = instantiationsOf(graph, this.ontology, file.path);
				target = null;
				if (existing.length) {
					const pick = await choose(this.app, 'Objeto digital', 'A que instanciação deste documento o arquivo pertence?', [
						...existing.map((path) => ({ id: path, label: displayName(graph.get(path) ?? this.plugin.index.snapshotOf(file)) })),
						{ id: '', label: 'Criar nova instanciação', style: 'cta' as const },
					]);
					if (pick === null) return false;
					target = pick ? this.plugin.index.fileOf(pick) : null;
				}
			}
			const typed = await promptAddress(this.plugin, (target ?? file).path);
			// arquivo dentro de uma raiz externa deste computador fica relativo a ela
			const address = typed && toNoteAddress(typed, this.plugin.roots.context());
			if (!address) return false;
			if (target) {
				const current = this.plugin.index.snapshotOf(target).objects;
				if (current.includes(address)) {
					new Notice('Esse endereço já estava registrado.');
					return false;
				}
				const reindexed = this.plugin.index.nextChange(target);
				await this.plugin.repo.applyEdit(target, { literals: new Map(), links: new Map(), objects: [...current, address] }, 'Objeto digital acrescentado');
				await reindexed;
			} else {
				target = await this.createInstantiation(file, this.instantiationName(file, 'instanciação digital'), [address]);
				await this.plugin.index.whenReady(target);
			}
			new Notice(`Objeto digital registrado em “${displayName(this.plugin.index.snapshotOf(target))}”.`);
			if (openWindow) this.view(target);
			return true;
		} catch (err) {
			this.fail(err);
			return false;
		}
	}

	async validateFile(file: TFile): Promise<void> {
		try {
			const issues = validateGraph(this.plugin.index.getGraph(), this.ontology, this.plugin.roots.context()).filter((i) => i.path === file.path);
			if (!issues.length) {
				new Notice('Nenhum problema encontrado nesta entidade.');
				return;
			}
			await this.reportIssues(issues, file.path);
		} catch (err) {
			this.fail(err);
		}
	}

	private async reportIssues(issues: Issue[], only?: string): Promise<void> {
		const report = await this.plugin.reports.validationReport(issues, this.plugin.index.getGraph(), this.ontology, only);
		await this.plugin.custody.record({
			action: 'VERIFICACAO',
			details: { tipo: only ? `validação RiC de ${only}` : 'validação RiC', problemas: issues.length, relatorio: report.path },
		});
		await this.app.workspace.getLeaf(true).openFile(report);
	}

	async validateAll(): Promise<void> {
		try {
			await this.reportIssues(validateGraph(this.plugin.index.getGraph(), this.ontology, this.plugin.roots.context()));
		} catch (err) {
			this.fail(err);
		}
	}

	async exportRdf(format: ExportFormat, file?: TFile): Promise<void> {
		try {
			const graph = this.plugin.index.getGraph();
			const scope = file ? neighbourhood(graph, this.ontology, file.path) : undefined;
			const label = file ? `entorno de ${file.basename}` : 'acervo';
			const out = await this.plugin.exporter.export(graph, format, scope, label);
			for (const w of out.warnings) console.warn('[RiC] exportação:', w);
			const shown = out.warnings.slice(0, 3).map((w) => `\n• ${w}`);
			const more = out.warnings.length > shown.length ? `\n… e mais ${out.warnings.length - shown.length} aviso(s) no console.` : '';
			const hidden = (this.app as unknown as AppExtras).vault.getConfig?.('showUnsupportedFiles') !== true;
			const where = hidden ? '\nPara ver o arquivo no explorador do Obsidian, ative “Detectar todas as extensões de arquivo” em Arquivos e links.' : '';
			new Notice(`Exportadas ${out.entities} entidades e ${out.triples} triplas em ${out.file.path}.${shown.join('')}${more}${where}`, 10000);
		} catch (err) {
			this.fail(err);
		}
	}

	async verifyCustody(): Promise<void> {
		try {
			const result = await this.plugin.custody.verify(this.plugin.index.getGraph());
			const report = await this.plugin.reports.custodyReport(result);
			await this.plugin.custody.record({
				action: 'VERIFICACAO',
				details: {
					tipo: 'cadeia de custódia',
					integra: result.chain.ok,
					alteradasSemRegistro: result.untracked.length,
					relatorio: report.path,
				},
			});
			new Notice(result.chain.ok && !result.untracked.length ? 'Cadeia de custódia íntegra.' : 'Atenção: problemas na cadeia de custódia (veja o relatório).');
			await this.app.workspace.getLeaf(true).openFile(report);
		} catch (err) {
			this.fail(err);
		}
	}

	/** Gera o catálogo, o painel ou o quadro, sem apagar personalizações sem perguntar. */
	async generate(kind: CatalogKind): Promise<void> {
		try {
			if (kind === 'bases' && !requireApiVersion(BASES_MIN_VERSION)) {
				new Notice(`O catálogo usa o recurso Bases, que exige o Obsidian ${BASES_MIN_VERSION} ou mais recente.`);
				return;
			}
			const { path, content } = this.plugin.catalog.document(kind);
			const existing = this.app.vault.getFileByPath(path);
			let file = existing;
			if (!existing) file = await this.plugin.catalog.write(kind);
			else if ((await this.app.vault.read(existing)) !== content) {
				const answer = await choose(
					this.app,
					'O arquivo já existe',
					`“${existing.name}” é diferente da versão que seria gerada agora. Substituir apaga o que você tiver mudado nele.`,
					[
						{ id: 'abrir', label: 'Abrir o existente', style: 'cta' },
						{ id: 'substituir', label: 'Substituir', style: 'warning' },
					],
				);
				if (!answer) return;
				if (answer === 'substituir') file = await this.plugin.catalog.write(kind);
			}
			if (!file) return;
			if (kind === 'quadro') await this.plugin.board.prime();
			const enabled = (this.app as unknown as AppExtras).plugins?.enabledPlugins;
			const missing = enabled ? NEEDED[kind].filter((p) => !enabled.has(p.id)).map((p) => p.name) : [];
			if (missing.length) {
				new Notice(`Falta ativar ${missing.join(' e ')} (plugin da comunidade): sem isso, a nota mostra só o código.`, 10000);
			}
			await this.app.workspace.getLeaf(true).openFile(file);
		} catch (err) {
			this.fail(err);
		}
	}

	async seal(): Promise<void> {
		try {
			if (!this.plugin.settings.custodyEnabled) {
				new Notice('Nada foi selado: o registro de ações está desligado nas configurações do plugin.');
				return;
			}
			const reason = await promptText(this.app, 'Selar estado atual', 'Motivo do selo (registrado na cadeia de custódia).', 'Linha de base da custódia');
			if (reason === null) return;
			const n = await this.plugin.custody.seal(this.plugin.index.getGraph(), reason || 'Selo');
			new Notice(`Selo registrado para ${n} entidades.`);
		} catch (err) {
			this.fail(err);
		}
	}
}
