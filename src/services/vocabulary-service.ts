import { type App, type TFile, TFolder, normalizePath } from 'obsidian';
import { type EntitySnapshot, displayName } from '../core/model';
import { type TermMatch, type Vocabulary, VocabularyIndex, readVocabulary, serializeVocabulary, termKey } from '../core/vocabulary';
import { SEED_VOCABULARIES } from '../ontology/vocabularies';
import type { CustodyService } from './custody-service';
import type { EntityIndex } from './entity-index';
import type { EntityRepository } from './repository';

interface LoadedVocabularies {
	index: VocabularyIndex;
	/** Arquivos da pasta que não puderam ser usados (corrompidos ou cópias de conflito). */
	ignored: string[];
}

/**
 * Vocabulários controlados do cofre: as notas-conceito iniciais e os vocabulários
 * importados de planilha. Os importados ficam em arquivos JSON dentro da pasta de
 * vocabulários, para acompanhar o cofre na sincronização; cada termo só vira nota
 * quando é usado numa descrição.
 */
export class VocabularyService {
	private cache: { folder: string; loaded: Promise<LoadedVocabularies> } | null = null;

	constructor(
		private readonly app: App,
		private readonly index: EntityIndex,
		private readonly repo: EntityRepository,
		private readonly custody: CustodyService,
	) {}

	/** Cria as notas dos vocabulários iniciais que ainda não existem (idempotente). */
	async install(): Promise<{ created: number; skipped: number }> {
		const existing = this.index.getGraph().described();
		const known = new Set<string>();
		for (const e of existing) {
			if (e.iri) known.add('iri:' + e.iri);
			const name = e.literals.get('name')?.[0];
			if (e.cls && name) known.add(`${e.cls}:${name.toLocaleLowerCase('pt-BR')}`);
		}
		let created = 0;
		let skipped = 0;
		for (const seed of SEED_VOCABULARIES) {
			const key = `${seed.cls}:${seed.name.toLocaleLowerCase('pt-BR')}`;
			if (known.has(key) || (seed.iri && known.has('iri:' + seed.iri))) {
				skipped++;
				continue;
			}
			const literals: Record<string, string[]> = {};
			if (seed.identifier) literals['identifier'] = [seed.identifier];
			if (seed.description) literals['generalDescription'] = [seed.description];
			await this.repo.createEntity({ cls: seed.cls, name: seed.name, iri: seed.iri, literals, reason: 'Instalação de vocabulário controlado inicial' });
			known.add(key);
			created++;
		}
		return { created, skipped };
	}

	// -------------------------------------------------------------------------
	// Vocabulários importados
	// -------------------------------------------------------------------------

	folder(): string {
		return normalizePath(`${this.repo.root()}/Vocabulários/Importados`);
	}

	private pathOf(code: string): string {
		return `${this.folder()}/${code}.json`;
	}

	/** Descarta a leitura anterior se o arquivo mudado for da pasta dos vocabulários. */
	invalidate(path: string): void {
		if (path.startsWith(`${this.folder()}/`)) this.cache = null;
	}

	load(): Promise<LoadedVocabularies> {
		const folder = this.folder();
		if (this.cache?.folder !== folder) this.cache = { folder, loaded: this.read(folder) };
		return this.cache.loaded;
	}

	private async read(folder: string): Promise<LoadedVocabularies> {
		const vocabularies: Vocabulary[] = [];
		const ignored: string[] = [];
		const dir = this.app.vault.getAbstractFileByPath(folder);
		const paths = dir instanceof TFolder ? dir.children.map((f) => f.path).filter((p) => p.endsWith('.json')) : [];
		for (const path of paths.sort()) {
			const file = this.app.vault.getFileByPath(path);
			if (!file) continue;
			const vocabulary = readVocabulary(await this.app.vault.read(file).catch(() => ''));
			// a cópia de conflito da sincronização tem o mesmo código, mas outro nome de arquivo
			if (vocabulary && vocabulary.code === file.basename) vocabularies.push(vocabulary);
			else ignored.push(file.name);
		}
		return { index: new VocabularyIndex(vocabularies), ignored };
	}

	/** Grava o vocabulário no cofre, substituindo o de mesmo código. */
	async save(vocabulary: Vocabulary): Promise<void> {
		const path = this.pathOf(vocabulary.code);
		await this.repo.ensureFolder(this.folder());
		const current = this.app.vault.getFileByPath(path);
		const content = serializeVocabulary(vocabulary);
		if (current) await this.app.vault.modify(current, content);
		const file = current ?? (await this.app.vault.create(path, content));
		this.cache = null;
		await this.custody.record({
			action: 'VOCABULARIO',
			file,
			details: {
				operacao: current ? 'substituição' : 'importação',
				nome: vocabulary.name,
				tipo: `rico:${vocabulary.cls}`,
				origem: vocabulary.source,
				termos: vocabulary.terms.length,
			},
		});
	}

	/** Retira o vocabulário do cofre; as notas já criadas a partir dele permanecem. */
	async remove(vocabulary: Vocabulary): Promise<void> {
		const path = this.pathOf(vocabulary.code);
		const file = this.app.vault.getFileByPath(path);
		if (!file) return;
		await this.app.fileManager.trashFile(file);
		this.cache = null;
		await this.custody.record({
			action: 'VOCABULARIO',
			path,
			details: { operacao: 'remoção', nome: vocabulary.name, tipo: `rico:${vocabulary.cls}`, termos: vocabulary.terms.length },
		});
	}

	/** Consulta das notas que já existem para os termos (mesmo tipo e mesmo nome). */
	noteLookup(): (match: TermMatch) => EntitySnapshot | null {
		const notes = new Map<string, EntitySnapshot>();
		for (const e of this.index.getGraph().described()) {
			const key = `${e.cls}:${termKey(displayName(e))}`;
			if (!notes.has(key)) notes.set(key, e);
		}
		return ({ vocabulary, term }) => notes.get(`${vocabulary.cls}:${termKey(term.term)}`) ?? null;
	}

	/** Nota do termo: a que já existe ou uma nova, com código, definição e remissivas do vocabulário. */
	async noteFor(match: TermMatch, reason: string): Promise<TFile> {
		const existing = this.noteLookup()(match);
		const file = existing && this.index.fileOf(existing.path);
		if (file) return file;
		const { vocabulary, term } = match;
		const literals: Record<string, string[]> = {};
		if (term.id) literals['identifier'] = [term.id];
		if (term.note) literals['generalDescription'] = [term.note];
		return this.repo.createEntity({
			cls: vocabulary.cls,
			name: term.term,
			literals,
			aliases: term.variants,
			reason: `${reason} (vocabulário “${vocabulary.name}”)`,
		});
	}
}
