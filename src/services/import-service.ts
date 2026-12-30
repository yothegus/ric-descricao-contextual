import { type App, type TFile, normalizePath } from 'obsidian';
import { toNoteAddress } from '../core/digital-object';
import type { RootsContext } from '../core/external-roots';
import { safeFileName } from '../core/ids';
import { type ImportBatch, type ImportedDescription, identifierKey, normalizeCode } from '../core/import-model';
import { type PlannedEntity, type TargetRef, agentRelation, planAgent, planDescription } from '../core/import-ric';
import { type EntitySnapshot, displayName } from '../core/model';
import { type VocabularyIndex, searchKey, termKey } from '../core/vocabulary';
import type { Ontology } from '../ontology/ontology';
import { SEED_VOCABULARIES } from '../ontology/vocabularies';
import type { CustodyService } from './custody-service';
import type { EntityIndex } from './entity-index';
import type { EntityRepository } from './repository';
import type { VocabularyService } from './vocabulary-service';

export interface ImportSkip {
	label: string;
	reason: string;
	existing: TFile;
}

export interface ImportResult {
	batches: ImportBatch[];
	resources: TFile[];
	instantiations: TFile[];
	/** Agentes descritos em EAC-CPF. */
	agents: TFile[];
	/** Agentes só citados: registros mínimos, a completar. */
	cited: TFile[];
	/** Conceitos, tipos, lugares, eventos e atividades. */
	others: TFile[];
	skipped: ImportSkip[];
	warnings: string[];
	stopped: boolean;
}

export interface ImportControl {
	/** Subpasta dos documentos e das instanciações desta importação. */
	folder: string;
	onProgress?: (done: number, total: number) => void;
	/** Interrompe depois da descrição em curso. */
	shouldStop?: () => boolean;
}

const LANGUAGE_IRI = 'http://id.loc.gov/vocabulary/iso639-2/';
const FILE_NAME_ROOM = 90;

function languageName(code: string): string {
	try {
		const name = new Intl.DisplayNames(['pt-BR'], { type: 'language' }).of(code) ?? code;
		return name.charAt(0).toLocaleUpperCase('pt-BR') + name.slice(1);
	} catch {
		return code;
	}
}

/** Uma importação em curso: o que já existe no cofre e o que ela criou. */
class ImportRun {
	private readonly result: ImportResult;
	private readonly byCode = new Map<string, TFile>();
	private readonly byCodeAndName = new Map<string, TFile>();
	private readonly byPlace = new Map<string, TFile>();
	private readonly agentsById = new Map<string, TFile>();
	private readonly agentsByName = new Map<string, TFile>();
	private readonly agentClass = new Map<string, string>();
	private readonly agentHistory = new Map<string, string>();
	private readonly named = new Map<string, TFile>();

	constructor(
		private readonly app: App,
		private readonly ontology: Ontology,
		private readonly repo: EntityRepository,
		private readonly index: EntityIndex,
		private readonly vocabularies: VocabularyIndex,
		private readonly roots: RootsContext,
		private readonly control: ImportControl,
		batches: ImportBatch[],
	) {
		this.result = { batches, resources: [], instantiations: [], agents: [], cited: [], others: [], skipped: [], warnings: [], stopped: false };
		for (const e of index.getGraph().described()) this.register(e);
	}

	private register(e: EntitySnapshot): void {
		const file = this.index.fileOf(e.path);
		if (!file || !e.cls || !this.ontology.hasClass(e.cls)) return;
		const name = displayName(e);
		const identifiers = e.literals.get('identifier') ?? [];
		if (this.ontology.isSubclassOf(e.cls, 'RecordResource')) {
			const parent = e.links.get('isOrWasIncludedIn')?.[0]?.targetPath ?? '';
			this.keepResource(file, identifiers[0] ?? '', name, parent);
		} else if (this.ontology.isSubclassOf(e.cls, 'Agent')) {
			this.keepAgent(file, e.cls, name, identifiers, e.literals.get('history')?.join('\n\n') ?? '');
		} else {
			this.keepNamed(file, e.cls, name);
			if (e.cls === 'Language' && identifiers[0]) this.keepNamed(file, e.cls, identifiers[0]);
		}
	}

	private keepResource(file: TFile, code: string, name: string, parent: string): void {
		const keep = (map: Map<string, TFile>, key: string) => {
			if (!map.has(key)) map.set(key, file);
		};
		if (code) {
			keep(this.byCode, normalizeCode(code));
			keep(this.byCodeAndName, `${normalizeCode(code)}\n${termKey(name)}`);
		} else keep(this.byPlace, `${parent}\n${termKey(name)}`);
	}

	private keepAgent(file: TFile, cls: string, name: string, identifiers: string[], history: string): void {
		for (const id of identifiers) if (identifierKey(id) && !this.agentsById.has(identifierKey(id))) this.agentsById.set(identifierKey(id), file);
		if (!this.agentsByName.has(searchKey(name))) this.agentsByName.set(searchKey(name), file);
		this.agentClass.set(file.path, cls);
		this.agentHistory.set(file.path, history);
	}

	private keepNamed(file: TFile, cls: string, name: string): void {
		const key = `${cls}:${termKey(name)}`;
		if (!this.named.has(key)) this.named.set(key, file);
	}

	async run(): Promise<ImportResult> {
		const { batches } = this.result;
		const total = batches.reduce((n, b) => n + b.agents.length + b.descriptions.length, 0);
		let done = 0;
		const next = (): boolean => {
			this.control.onProgress?.(++done, total);
			if (this.control.shouldStop?.()) this.result.stopped = true;
			return !this.result.stopped;
		};
		const shared = new Map<string, string[]>();
		for (const b of batches) for (const w of b.warnings) shared.set(w, [...(shared.get(w) ?? []), b.fileName]);
		// o mesmo aviso em muitos arquivos aparece uma vez só
		for (const [w, names] of shared) this.result.warnings.push(names.length > 3 ? `${w} (${names.length.toLocaleString('pt-BR')} arquivos)` : `${names.join(', ')}: ${w}`);
		// agentes primeiro: os nomes citados nas descrições se ligam a eles
		if (await this.agents(next)) {
			for (const b of batches) if (!(await this.descriptions(b, next))) break;
		}
		return this.result;
	}

	// -------------------------------------------------------------------------
	// Agentes
	// -------------------------------------------------------------------------

	private findAgent(name: string, identifiers: string[]): TFile | null {
		for (const id of identifiers) {
			const file = this.agentsById.get(identifierKey(id));
			if (file && identifierKey(id)) return file;
		}
		return this.agentsByName.get(searchKey(name)) ?? null;
	}

	private async agents(next: () => boolean): Promise<boolean> {
		const related: Array<{ file: TFile; cls: string; relations: ImportBatch['agents'][number]['relations'] }> = [];
		let going = true;
		for (const batch of this.result.batches) {
			for (const agent of batch.agents) {
				if (!going) break;
				const existing = this.findAgent(agent.name, agent.identifiers);
				if (existing) this.result.skipped.push({ label: agent.name, reason: 'agente que já existe no cofre', existing });
				else {
					const planned = planAgent(agent, this.ontology);
					const file = await this.create(planned, { reason: this.reason(batch), aliases: planned.aliases });
					this.keepAgent(file, agent.cls, agent.name, agent.identifiers, agent.history);
					this.result.agents.push(file);
					related.push({ file, cls: agent.cls, relations: agent.relations });
				}
				going = next();
			}
		}
		// relações depois de todos existirem, para não duplicar quem é citado antes de ser descrito
		for (const { file, cls, relations } of related) {
			for (const r of relations) {
				const target = await this.target(r.target);
				if (target.path === file.path) continue;
				await this.repo.addLink(file, agentRelation(r.kind, cls, this.agentClass.get(target.path) ?? 'Agent', this.ontology), target);
			}
		}
		return going;
	}

	// -------------------------------------------------------------------------
	// Descrições
	// -------------------------------------------------------------------------

	private async descriptions(batch: ImportBatch, next: () => boolean): Promise<boolean> {
		const files = new Map<string, TFile>();
		const known = new Set(batch.descriptions.map((d) => d.id));
		const codes = new Map<string, number>();
		for (const d of batch.descriptions) {
			const code = d.fields.get('reference_code')?.[0];
			if (code) codes.set(code, (codes.get(code) ?? 0) + 1);
		}
		const repeated = new Set([...codes].filter(([, n]) => n > 1).map(([code]) => code));
		if (repeated.size) this.result.warnings.push(`${batch.fileName}: ${repeated.size} código(s) de referência repetido(s) no próprio arquivo, como “${[...repeated][0]}”. Todas as descrições foram importadas.`);

		// o nível superior antes do inferior; o que sobrar está em círculo
		let waiting = batch.descriptions;
		while (waiting.length) {
			const ready = waiting.filter((d) => !d.parent || !('local' in d.parent) || files.has(d.parent.local) || !known.has(d.parent.local));
			const round = ready.length ? ready : waiting.slice(0, 1);
			for (const d of round) {
				if (!ready.length) this.result.warnings.push(`${batch.fileName}: ${d.origin}: o nível superior forma um círculo; importada sem ele.`);
				files.set(d.id, await this.description(d, batch, ready.length ? this.parentOf(d, files, batch) : null, repeated));
				if (!next()) return false;
			}
			waiting = waiting.filter((d) => !files.has(d.id));
		}
		return true;
	}

	private parentOf(d: ImportedDescription, files: Map<string, TFile>, batch: ImportBatch): TFile | null {
		if (!d.parent) return null;
		const file = 'local' in d.parent ? files.get(d.parent.local) : this.byCode.get(normalizeCode(d.parent.code));
		if (!file) this.result.warnings.push(`${batch.fileName}: ${d.origin}: nível superior “${'code' in d.parent ? d.parent.code : d.parent.local}” não encontrado; importada sem ele.`);
		return file ?? null;
	}

	private async description(d: ImportedDescription, batch: ImportBatch, parent: TFile | null, repeated: Set<string>): Promise<TFile> {
		const plan = planDescription(d, this.ontology, (raw) => toNoteAddress(raw, this.roots), (text) => this.result.warnings.push(`${batch.fileName}: ${text}`));
		const { code, entity } = plan;
		const existing = !code
			? this.byPlace.get(`${parent?.path ?? ''}\n${termKey(entity.name)}`)
			: repeated.has(code)
				? this.byCodeAndName.get(`${code}\n${termKey(entity.name)}`)
				: this.byCode.get(code);
		// só conta o que já estava no cofre: homônimos do mesmo arquivo são descrições distintas
		if (existing && !this.result.resources.includes(existing)) {
			this.result.skipped.push({ label: entity.name, reason: code ? `código ${code} já existe no cofre` : 'mesmo título no mesmo conjunto, sem código', existing });
			return existing;
		}

		await this.biographies(plan.biographies, entity, this.reason(batch));
		const file = await this.create(entity, {
			reason: this.reason(batch),
			folder: this.subfolder(entity.cls),
			links: parent ? { isOrWasIncludedIn: [parent] } : {},
			hint: code,
		});
		this.keepResource(file, code, entity.name, parent?.path ?? '');
		this.result.resources.push(file);
		for (const i of plan.instantiations) {
			const suffix = i.name.slice(entity.name.length);
			const instantiation = await this.create(i, {
				reason: this.reason(batch),
				folder: this.subfolder(i.cls),
				links: { isOrWasInstantiationOf: [file] },
				fileName: `${file.basename.slice(0, FILE_NAME_ROOM).trim()}${suffix}`,
			});
			this.result.instantiations.push(instantiation);
		}
		return file;
	}

	/** A história do produtor vai para o agente criado agora; de um agente que já existe, fica na descrição. */
	private async biographies(list: ReturnType<typeof planDescription>['biographies'], entity: PlannedEntity, reason: string): Promise<void> {
		for (const { creator, text } of list) {
			const agent = creator && this.findAgent(creator.name, [creator.identifier]);
			if (creator && !agent) {
				await this.citedAgent(creator, reason, text);
				continue;
			}
			if (agent && this.agentHistory.get(agent.path)?.includes(text)) continue;
			const note = `${creator ? `História de ${creator.name}` : 'História administrativa/Biografia'}: ${text}`;
			entity.literals['generalDescription'] = [[entity.literals['generalDescription']?.[0], note].filter(Boolean).join('\n\n')];
		}
	}

	private subfolder(cls: string): string {
		return normalizePath([this.repo.folderFor(cls), safeFileName(this.control.folder, '')].filter(Boolean).join('/'));
	}

	private reason(batch: ImportBatch): string {
		return `Importação de ${batch.fileName} (${batch.format})`;
	}

	// -------------------------------------------------------------------------
	// Criação e reaproveitamento
	// -------------------------------------------------------------------------

	private async create(
		planned: PlannedEntity,
		spec: { reason: string; folder?: string; links?: Record<string, TFile[]>; hint?: string; fileName?: string; aliases?: string[] },
	): Promise<TFile> {
		const links: Record<string, TFile[]> = { ...spec.links };
		for (const { prop, target } of planned.refs) {
			const file = await this.target(target, spec.reason);
			const list = (links[prop] ??= []);
			if (!list.includes(file)) list.push(file);
		}
		return this.repo.createEntity({ ...spec, cls: planned.cls, name: planned.name, literals: planned.literals, links, objects: planned.objects });
	}

	private target(ref: TargetRef, reason = 'Importação'): Promise<TFile> {
		return this.ontology.isSubclassOf(ref.cls, 'Agent') ? this.citedAgent(ref, reason) : this.namedEntity(ref, reason);
	}

	private async citedAgent(ref: TargetRef, reason: string, history = ''): Promise<TFile> {
		const existing = this.findAgent(ref.name, [ref.identifier ?? '']);
		if (existing) return existing;
		const literals: Record<string, string[]> = {};
		if (ref.identifier) literals['identifier'] = [ref.identifier];
		if (history) literals['history'] = [history];
		const file = await this.repo.createEntity({ cls: ref.cls, name: ref.name, literals, reason });
		this.keepAgent(file, ref.cls, ref.name, ref.identifier ? [ref.identifier] : [], history);
		this.result.cited.push(file);
		return file;
	}

	/** Conceito, tipo, lugar, evento ou atividade: do cofre, de um vocabulário importado, dos termos iniciais ou novo. */
	private async namedEntity(ref: TargetRef, reason: string): Promise<TFile> {
		const { cls } = ref;
		const lookup = (name: string) => this.named.get(`${cls}:${termKey(name)}`);
		const existing = lookup(ref.name);
		if (existing) return existing;

		let name = ref.name;
		let iri: string | undefined;
		let aliases: string[] = [];
		const literals: Record<string, string[]> = {};
		const match = this.vocabularies.find(cls, ref.name);
		const seed = SEED_VOCABULARIES.find((s) => s.cls === cls && (termKey(s.name) === termKey(ref.name) || (!!ref.identifier && s.identifier === ref.identifier)));
		if (match) {
			const preferred = lookup(match.term.term);
			if (preferred) {
				this.keepNamed(preferred, cls, ref.name);
				return preferred;
			}
			name = match.term.term;
			aliases = match.term.variants;
			if (match.term.id) literals['identifier'] = [match.term.id];
			if (match.term.note) literals['generalDescription'] = [match.term.note];
		} else if (seed) {
			name = seed.name;
			iri = seed.iri;
			if (seed.identifier) literals['identifier'] = [seed.identifier];
			if (seed.description) literals['generalDescription'] = [seed.description];
		} else if (cls === 'Language') {
			name = languageName(ref.name);
			iri = LANGUAGE_IRI + ref.name;
			literals['identifier'] = [ref.name];
		}
		const file = await this.repo.createEntity({ cls, name, iri, literals, aliases, reason });
		this.keepNamed(file, cls, name);
		this.keepNamed(file, cls, ref.name);
		this.result.others.push(file);
		return file;
	}
}

/**
 * Importação de descrições: cria entidades RiC a partir de arquivos EAD 2002,
 * EAC-CPF ou da planilha CSV. Nenhuma nota existente é alterada.
 */
export class ImportService {
	constructor(
		private readonly app: App,
		private readonly ontology: Ontology,
		private readonly repo: EntityRepository,
		private readonly index: EntityIndex,
		private readonly vocabularies: VocabularyService,
		private readonly custody: CustodyService,
		private readonly roots: () => RootsContext,
	) {}

	async run(batches: ImportBatch[], control: ImportControl): Promise<ImportResult> {
		const { index } = await this.vocabularies.load();
		return this.custody.batch(() => new ImportRun(this.app, this.ontology, this.repo, this.index, index, this.roots(), control, batches).run());
	}

	/** Registra a importação na cadeia de custódia, com o relatório como prova. */
	async record(result: ImportResult, report: TFile): Promise<void> {
		await this.custody.record({
			action: 'IMPORTACAO',
			file: report,
			details: {
				arquivos: result.batches.map((b) => b.fileName),
				descricoes: result.resources.length,
				instanciacoes: result.instantiations.length,
				agentes: result.agents.length + result.cited.length,
				outras: result.others.length,
				puladas: result.skipped.length,
			},
		});
	}
}
