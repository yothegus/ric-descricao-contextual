/**
 * Vocabulários controlados importados de planilha. Módulo puro: conversão do CSV,
 * formato do arquivo no cofre, consulta e busca. O formato da planilha é o mesmo do
 * plugin Descrição Arquivística.
 */
import { parseCsv } from './text';

export const VOCABULARY_FORMAT = 'ric-descricao-contextual/vocabulario';

export interface VocabularyTerm {
	/** Código do termo na planilha; vazio se não houver. */
	id: string;
	/** Termo preferido. */
	term: string;
	/** Remissivas: formas que levam ao termo preferido (UF/UP). */
	variants: string[];
	/** Termos genéricos (BT/TG). */
	broader: string[];
	/** Termos relacionados (RT/TR). */
	related: string[];
	/** Definição ou nota de escopo. */
	note: string;
}

export interface Vocabulary {
	/** Nome do arquivo, sem extensão: identifica o vocabulário no cofre. */
	code: string;
	name: string;
	/** Classe RiC-O das notas criadas a partir dos termos. */
	cls: string;
	/** Nome da planilha de origem. */
	source: string;
	/** Data da importação (AAAA-MM-DD). */
	imported: string;
	terms: VocabularyTerm[];
}

export interface ImportReport {
	terms: number;
	variants: number;
	/** Linhas de termos repetidos, unidas numa só. */
	merged: number;
	/** Linhas com status diferente de vigente. */
	inactive: number;
	/** Remissivas que são também termo preferido, ou que levariam a dois termos. */
	ambiguous: number;
	/** Referências a termos que não estão na planilha. */
	unresolved: number;
}

/** Falha que o usuário pode corrigir na planilha. */
export class VocabularyError extends Error {}

/** Colunas reconhecidas, sem diferença de maiúsculas; só Termo é obrigatória. */
export const CSV_COLUMNS = [
	'ID',
	'Termo',
	'Status',
	'Termos_Nao_Preferenciais_UF',
	'Termos_Especificos_NT',
	'Termos_Genericos_BT',
	'Termos_Relacionados_RT',
	'Definicao_Notas',
] as const;

const ACTIVE = new Set(['ativo', 'aceito', 'aprovado', 'active', 'accepted', 'approved']);

const tidy = (text: string) => text.normalize('NFC').replace(/\s+/g, ' ').trim();

/** Chave de comparação: sem diferença de maiúsculas nem de espaços, mas com os acentos. */
export function termKey(text: string): string {
	return tidy(text).toLocaleLowerCase('pt-BR');
}

/** Chave de busca: também sem acentos ("Ananás" → "ananas"). */
export function searchKey(text: string): string {
	return termKey(text).normalize('NFD').replace(/\p{Diacritic}/gu, '');
}

/** Nome de arquivo do vocabulário: minúsculas sem acento, números e hífen. */
export function vocabularyCode(name: string): string {
	return searchKey(name)
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '')
		.slice(0, 60);
}

interface Draft {
	id: string;
	term: string;
	weight: number;
	variants: Map<string, string>;
	narrower: Map<string, string>;
	broader: Map<string, string>;
	related: Map<string, string>;
	note: string;
}

/** Acrescenta os itens da célula, separados por "|", sem repetir. */
function collect(into: Map<string, string>, cell: string): number {
	let added = 0;
	for (const part of cell.split('|')) {
		const text = tidy(part);
		const key = termKey(text);
		if (!key || into.has(key)) continue;
		into.set(key, text);
		added++;
	}
	return added;
}

/** Lê a planilha: une termos repetidos, completa os genéricos e descarta referências sem termo. */
export function convertCsv(text: string): { terms: VocabularyTerm[]; report: ImportReport } {
	const [header, ...rows] = parseCsv(text);
	if (!header) throw new VocabularyError('O arquivo está vazio.');
	const position = new Map(header.map((h, i) => [tidy(h).toLowerCase(), i]));
	const cell = (row: string[], column: (typeof CSV_COLUMNS)[number]) => row[position.get(column.toLowerCase()) ?? -1] ?? '';
	if (!position.has('termo')) {
		const seen = header.map(tidy).filter(Boolean).slice(0, 8).join(', ');
		throw new VocabularyError(`A planilha precisa de uma coluna chamada “Termo”. Colunas encontradas: ${seen || 'nenhuma'}.`);
	}

	const drafts = new Map<string, Draft>();
	const report: ImportReport = { terms: 0, variants: 0, merged: 0, inactive: 0, ambiguous: 0, unresolved: 0 };
	for (const row of rows) {
		const term = tidy(cell(row, 'Termo'));
		if (!term) continue;
		const status = termKey(cell(row, 'Status'));
		if (status && !ACTIVE.has(status)) {
			report.inactive++;
			continue;
		}
		const key = termKey(term);
		let draft = drafts.get(key);
		if (draft) report.merged++;
		else {
			draft = { id: '', term, weight: -1, variants: new Map(), narrower: new Map(), broader: new Map(), related: new Map(), note: '' };
			drafts.set(key, draft);
		}
		const weight =
			collect(draft.variants, cell(row, 'Termos_Nao_Preferenciais_UF')) +
			collect(draft.narrower, cell(row, 'Termos_Especificos_NT')) +
			collect(draft.broader, cell(row, 'Termos_Genericos_BT')) +
			collect(draft.related, cell(row, 'Termos_Relacionados_RT'));
		draft.note ||= tidy(cell(row, 'Definicao_Notas'));
		// entre linhas repetidas, a que tem mais dados define o código e a grafia
		if (weight > draft.weight) {
			draft.weight = weight;
			draft.id = tidy(cell(row, 'ID'));
			draft.term = term;
		}
	}
	if (!drafts.size) throw new VocabularyError('Nenhum termo vigente foi encontrado na planilha.');

	const known = (refs: Map<string, string>) => {
		const out: string[] = [];
		for (const key of refs.keys()) {
			const target = drafts.get(key);
			if (target) out.push(target.term);
			else report.unresolved++;
		}
		return out;
	};
	for (const draft of drafts.values()) {
		for (const key of draft.narrower.keys()) {
			const narrower = drafts.get(key);
			if (narrower) narrower.broader.set(termKey(draft.term), draft.term);
			else report.unresolved++;
		}
	}

	const owners = new Map<string, Set<Draft>>();
	for (const draft of drafts.values()) {
		for (const key of draft.variants.keys()) owners.set(key, (owners.get(key) ?? new Set()).add(draft));
	}
	const terms = [...drafts.values()].map((draft): VocabularyTerm => {
		const variants = [...draft.variants].filter(([key]) => !drafts.has(key) && owners.get(key)?.size === 1).map(([, text]) => text);
		report.variants += variants.length;
		report.ambiguous += draft.variants.size - variants.length;
		return { id: draft.id, term: draft.term, variants, broader: known(draft.broader), related: known(draft.related), note: draft.note };
	});
	report.terms = terms.length;
	return { terms, report };
}

/** Arquivo do vocabulário no cofre: um termo por linha, para o histórico do Git mostrar só o que mudou. */
export function serializeVocabulary(v: Vocabulary): string {
	const { terms, ...meta } = v;
	const lines = terms.map((t) => {
		const entries = Object.entries(t).filter(([, value]) => (value as string | string[]).length > 0);
		return JSON.stringify(Object.fromEntries(entries));
	});
	const head = JSON.stringify({ format: VOCABULARY_FORMAT, version: 1, ...meta }).slice(0, -1);
	return `${head},"terms":[\n${lines.join(',\n')}\n]}\n`;
}

const text = (v: unknown) => (typeof v === 'string' ? v : '');
const texts = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []);

/** Lê um arquivo de vocabulário; null se não estiver no formato do plugin. */
export function readVocabulary(source: string): Vocabulary | null {
	let data: unknown;
	try {
		data = JSON.parse(source);
	} catch {
		return null;
	}
	if (typeof data !== 'object' || data === null) return null;
	const v = data as Record<string, unknown>;
	if (v['format'] !== VOCABULARY_FORMAT || !text(v['code']) || !text(v['cls']) || !Array.isArray(v['terms'])) return null;
	const terms: VocabularyTerm[] = [];
	for (const item of v['terms'] as unknown[]) {
		if (typeof item !== 'object' || item === null) continue;
		const t = item as Record<string, unknown>;
		const term = text(t['term']);
		if (term) terms.push({ id: text(t['id']), term, variants: texts(t['variants']), broader: texts(t['broader']), related: texts(t['related']), note: text(t['note']) });
	}
	const code = text(v['code']);
	return { code, name: text(v['name']) || code, cls: text(v['cls']), source: text(v['source']), imported: text(v['imported']), terms };
}

/** Termo encontrado, com a remissiva que levou a ele (null se foi o próprio termo). */
export interface TermMatch {
	vocabulary: Vocabulary;
	term: VocabularyTerm;
	variant: string | null;
}

interface SearchEntry {
	key: string;
	match: TermMatch;
}

/** Vocabulários do cofre, prontos para consulta por classe e busca por parte do termo. */
export class VocabularyIndex {
	private readonly exact = new Map<string, TermMatch>();
	private readonly entries: SearchEntry[] = [];

	constructor(readonly vocabularies: Vocabulary[]) {
		// o termo preferido de um vocabulário vence a remissiva de outro da mesma classe
		for (const vocabulary of vocabularies) for (const term of vocabulary.terms) this.add(term.term, { vocabulary, term, variant: null });
		for (const vocabulary of vocabularies) {
			for (const term of vocabulary.terms) for (const variant of term.variants) this.add(variant, { vocabulary, term, variant });
		}
	}

	private add(form: string, match: TermMatch): void {
		const key = `${match.vocabulary.cls}:${termKey(form)}`;
		if (!this.exact.has(key)) this.exact.set(key, match);
		this.entries.push({ key: searchKey(form), match });
	}

	/** Termo da classe com exatamente este nome, como forma preferida ou remissiva. */
	find(cls: string, name: string): TermMatch | null {
		return this.exact.get(`${cls}:${termKey(name)}`) ?? null;
	}

	/** Termos cuja forma preferida ou remissiva contém a consulta; começo de termo e de palavra primeiro. */
	search(query: string, accepts: (cls: string) => boolean, limit: number): TermMatch[] {
		const q = searchKey(query);
		if (q.length < 2) return [];
		const accepted = new Set(this.vocabularies.filter((v) => accepts(v.cls)));
		const wordStart = new RegExp(`(?:^|[^\\p{L}\\p{N}])${q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'u');
		const ranked: Array<{ rank: number; entry: SearchEntry }> = [];
		for (const entry of this.entries) {
			if (!accepted.has(entry.match.vocabulary) || !entry.key.includes(q)) continue;
			ranked.push({ rank: entry.key === q ? 0 : entry.key.startsWith(q) ? 1 : wordStart.test(entry.key) ? 2 : 3, entry });
		}
		ranked.sort(
			(a, b) =>
				a.rank - b.rank ||
				Number(a.entry.match.variant !== null) - Number(b.entry.match.variant !== null) ||
				a.entry.key.length - b.entry.key.length ||
				(a.entry.key < b.entry.key ? -1 : 1),
		);
		const seen = new Set<VocabularyTerm>();
		const out: TermMatch[] = [];
		for (const { entry } of ranked) {
			if (seen.has(entry.match.term)) continue;
			seen.add(entry.match.term);
			out.push(entry.match);
			if (out.length >= limit) break;
		}
		return out;
	}
}
