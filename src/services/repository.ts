import { type App, TFile, TFolder, normalizePath, stringifyYaml } from 'obsidian';
import { parseLink, toFrontmatterValue } from '../core/frontmatter';
import { isNormalizedDate } from '../core/dates';
import { newUuid, safeFileName } from '../core/ids';
import { KEY_CLASS, KEY_ID, KEY_IRI, KEY_OBJECTS, KEY_STATUS, propKey } from '../core/model';
import type { Ontology } from '../ontology/ontology';
import { groupForClass } from '../ontology/profiles';
import type { RicSettings } from '../settings';
import type { CustodyService } from './custody-service';

function asText(v: unknown): string {
	return typeof v === 'string' ? v : typeof v === 'number' ? String(v) : '';
}

/** Parte do nome mantida quando o código vai entre parênteses no nome do arquivo. */
const HINTED_NAME = 70;

export interface NewEntitySpec {
	cls: string;
	name: string;
	/** Atributos iniciais (nome local da propriedade → valores). */
	literals?: Record<string, string[]>;
	/** Relações iniciais (nome local da propriedade → arquivos de destino). */
	links?: Record<string, TFile[]>;
	iri?: string;
	/** Outros nomes da nota no Obsidian (as remissivas de um termo). */
	aliases?: string[];
	/** Endereços de objetos digitais (só para instanciações). */
	objects?: string[];
	/** Pasta de destino explícita (senão, a pasta do grupo da classe). */
	folder?: string;
	/** Nome do arquivo, se for diferente do nome da entidade. */
	fileName?: string;
	/** O que distingue a nota de uma homônima no nome do arquivo (o código de referência). */
	hint?: string;
	reason?: string;
}

export interface EntityEdit {
	/** Valores literais a gravar; lista vazia remove a propriedade. */
	literals: Map<string, string[]>;
	/** Links (já no formato [[...]]) a gravar; lista vazia remove a propriedade. */
	links: Map<string, string[]>;
	status?: string | null;
	/** Endereços de objetos digitais; lista vazia remove a propriedade. */
	objects?: string[];
}

/**
 * Repositório das entidades: única porta de escrita nas notas RiC. Toda
 * gravação passa por FileManager.processFrontMatter (atômica) e é registrada
 * na cadeia de custódia.
 */
export class EntityRepository {
	constructor(
		private readonly app: App,
		private readonly ontology: Ontology,
		private readonly settings: () => RicSettings,
		private readonly custody: CustodyService,
	) {}

	root(): string {
		return normalizePath(this.settings().rootFolder || 'RiC');
	}

	folderFor(cls: string): string {
		const s = this.settings();
		if (!s.useSubfolders) return this.root();
		const folder = `${this.root()}/${groupForClass(this.ontology, cls).folder}`;
		// termos de vocabulário ficam numa subpasta por tipo (Vocabulários/Tipo de suporte…)
		return normalizePath(this.ontology.isConceptClass(cls) ? `${folder}/${this.ontology.classLabel(cls)}` : folder);
	}

	async ensureFolder(path: string): Promise<void> {
		const norm = normalizePath(path);
		if (!norm || norm === '/') return;
		const existing = this.app.vault.getAbstractFileByPath(norm);
		if (existing instanceof TFolder) return;
		const parts = norm.split('/');
		let cur = '';
		for (const part of parts) {
			cur = cur ? `${cur}/${part}` : part;
			if (!this.app.vault.getAbstractFileByPath(cur)) await this.app.vault.createFolder(cur);
		}
	}

	uniquePath(folder: string, baseName: string, ext = 'md'): string {
		const base = safeFileName(baseName);
		let candidate = normalizePath(`${folder}/${base}.${ext}`);
		let n = 2;
		while (this.app.vault.getAbstractFileByPath(candidate)) {
			candidate = normalizePath(`${folder}/${base} (${n}).${ext}`);
			n++;
		}
		return candidate;
	}

	/**
	 * Caminho de uma nova entidade, com nome de arquivo único em todo o cofre: os
	 * links do Obsidian são resolvidos pelo nome, e dois homônimos em pastas
	 * diferentes fariam um link antigo apontar para a nota errada.
	 */
	private entityPath(folder: string, name: string, cls: string, hint = ''): string {
		const base = safeFileName(name);
		const label = this.ontology.classLabel(cls).replace(/\s*\(.*\)$/, '');
		const free = (candidate: string) =>
			!this.app.metadataCache.getFirstLinkpathDest(candidate, '') && !this.app.vault.getAbstractFileByPath(normalizePath(`${folder}/${candidate}.md`));
		let candidate = base;
		if (hint && !free(candidate)) candidate = safeFileName(`${base.slice(0, HINTED_NAME)} (${hint})`);
		for (let n = 1; !free(candidate); n++) candidate = `${base} (${label}${n > 1 ? ` ${n}` : ''})`;
		return normalizePath(`${folder}/${candidate}.md`);
	}

	wikilink(target: TFile, sourcePath: string): string {
		return `[[${this.app.metadataCache.fileToLinktext(target, sourcePath, true)}]]`;
	}

	async createEntity(spec: NewEntitySpec): Promise<TFile> {
		if (!this.ontology.hasClass(spec.cls)) throw new Error(`Classe RiC-O inexistente: ${spec.cls}`);
		const name = spec.name.trim();
		if (!name) throw new Error('O nome da entidade é obrigatório.');
		const folder = spec.folder ?? this.folderFor(spec.cls);
		await this.ensureFolder(folder);
		const path = this.entityPath(folder, spec.fileName ?? name, spec.cls, spec.hint);
		const s = this.settings();

		const fm: Record<string, unknown> = {
			[KEY_CLASS]: spec.cls,
			[KEY_ID]: newUuid(),
		};
		if (spec.iri) fm[KEY_IRI] = spec.iri;
		if (!this.ontology.isConceptClass(spec.cls)) fm[KEY_STATUS] = 'rascunho';
		if (this.ontology.isSubclassOf(spec.cls, 'Date') && !spec.literals?.['expressedDate']) {
			// o que se digita ao criar uma data é a própria data, e não um nome (RiC-A19 e RiC-A29)
			fm[propKey('expressedDate')] = name;
			if (isNormalizedDate(name)) fm[propKey('normalizedDateValue')] = name;
		} else fm[propKey('name')] = name;
		for (const [prop, values] of Object.entries(spec.literals ?? {})) {
			const v = toFrontmatterValue(values, false);
			if (v !== undefined) fm[propKey(prop)] = v;
		}
		for (const [prop, files] of Object.entries(spec.links ?? {})) {
			if (files.length) fm[propKey(prop)] = files.map((f) => this.wikilink(f, path));
		}
		if (spec.objects?.length) fm[KEY_OBJECTS] = spec.objects;
		if (spec.aliases?.length) fm['aliases'] = spec.aliases;
		if (s.addClassTag) fm['tags'] = [`ric/${spec.cls}`];

		const body = s.insertCard ? '```ric-ficha\n```\n\n' : '';
		const content = `---\n${stringifyYaml(fm)}---\n\n${body}`;
		const file = await this.app.vault.create(path, content);
		await this.custody.record({
			action: 'CRIACAO',
			file,
			entityId: fm[KEY_ID] as string,
			entityClass: spec.cls,
			reason: spec.reason,
			details: { nome: name },
		});
		return file;
	}

	/** Converte uma nota existente em entidade RiC (atribui classe e identificador). */
	async classify(file: TFile, cls: string): Promise<string> {
		if (!this.ontology.hasClass(cls)) throw new Error(`Classe RiC-O inexistente: ${cls}`);
		let id = '';
		const s = this.settings();
		await this.app.fileManager.processFrontMatter(file, (fm: Record<string, unknown>) => {
			fm[KEY_CLASS] = cls;
			const existing = asText(fm[KEY_ID]);
			id = existing || newUuid();
			fm[KEY_ID] = id;
			if (fm[KEY_STATUS] === undefined && !this.ontology.isConceptClass(cls)) fm[KEY_STATUS] = 'rascunho';
			if (fm[propKey('name')] === undefined) fm[propKey('name')] = file.basename;
			if (s.addClassTag) {
				const tags = Array.isArray(fm['tags']) ? (fm['tags'] as unknown[]).map(String) : typeof fm['tags'] === 'string' ? [fm['tags']] : [];
				const kept = tags.filter((t) => !(t.startsWith('ric/') && this.ontology.hasClass(t.slice(4))));
				fm['tags'] = [...kept, `ric/${cls}`];
			}
		});
		await this.custody.record({ action: 'CLASSIFICACAO', file, entityId: id, entityClass: cls });
		return id;
	}

	/** Aplica as alterações do formulário de descrição. */
	async applyEdit(file: TFile, edit: EntityEdit, reason?: string): Promise<string[]> {
		const changed: string[] = [];
		let id = '';
		let cls = '';
		await this.app.fileManager.processFrontMatter(file, (fm: Record<string, unknown>) => {
			id = asText(fm[KEY_ID]);
			cls = asText(fm[KEY_CLASS]);
			const write = (prop: string, value: string | string[] | undefined) => {
				const key = propKey(prop);
				const before = JSON.stringify(fm[key] ?? null);
				if (value === undefined) delete fm[key];
				else fm[key] = value;
				if (before !== JSON.stringify(fm[key] ?? null)) changed.push(prop);
			};
			for (const [prop, values] of edit.literals) write(prop, toFrontmatterValue(values, false));
			for (const [prop, values] of edit.links) write(prop, toFrontmatterValue(values, true));
			if (edit.objects) {
				const before = JSON.stringify(fm[KEY_OBJECTS] ?? null);
				if (edit.objects.length) fm[KEY_OBJECTS] = edit.objects;
				else delete fm[KEY_OBJECTS];
				if (before !== JSON.stringify(fm[KEY_OBJECTS] ?? null)) changed.push(KEY_OBJECTS);
			}
			if (edit.status !== undefined) {
				const before = fm[KEY_STATUS];
				if (edit.status) fm[KEY_STATUS] = edit.status;
				else delete fm[KEY_STATUS];
				if (before !== fm[KEY_STATUS]) changed.push(KEY_STATUS);
			}
		});
		if (changed.length) {
			await this.custody.record({
				action: 'DESCRICAO',
				file,
				entityId: id,
				entityClass: cls,
				reason,
				details: { propriedades: changed },
			});
		}
		return changed;
	}

	/** Acrescenta um link a uma propriedade de objeto (sem duplicar). */
	async addLink(file: TFile, prop: string, target: TFile, reason?: string): Promise<boolean> {
		if (!this.ontology.getObjectProperty(prop)) throw new Error(`Propriedade de objeto inexistente: rico:${prop}`);
		const link = this.wikilink(target, file.path);
		let added = false;
		let id = '';
		let cls = '';
		await this.app.fileManager.processFrontMatter(file, (fm: Record<string, unknown>) => {
			id = asText(fm[KEY_ID]);
			cls = asText(fm[KEY_CLASS]);
			const key = propKey(prop);
			const current = fm[key];
			const list = Array.isArray(current) ? current.map(String) : typeof current === 'string' && current ? [current] : [];
			const already = list.some((v) => {
				const parsed = parseLink(v);
				return !!parsed && this.app.metadataCache.getFirstLinkpathDest(parsed.linkpath, file.path)?.path === target.path;
			});
			if (!already) {
				list.push(link);
				added = true;
			}
			fm[key] = list;
		});
		if (added) {
			await this.custody.record({
				action: 'RELACAO_ADICIONADA',
				file,
				entityId: id,
				entityClass: cls,
				reason,
				details: { propriedade: `rico:${prop}`, destino: target.path },
			});
		}
		return added;
	}
}
