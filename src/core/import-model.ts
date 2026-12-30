/**
 * Estrutura comum entre o arquivo lido (EAD, EAC-CPF ou planilha) e as
 * entidades RiC. Módulo puro.
 */
import { isNormalizedDate } from './dates';
import { searchKey } from './vocabulary';

export type AgentClass = 'Person' | 'CorporateBody' | 'Family' | 'Agent';

/** Nome citado na fonte. "Agent" quando ela não diz se é pessoa, família ou entidade coletiva. */
export interface NameRef {
	name: string;
	cls: AgentClass;
	/** Identificador do registro de autoridade, se a fonte o informar. */
	identifier: string;
}

export type LevelId =
	| 'acervo'
	| 'acervo_subunidade'
	| 'fundo'
	| 'colecao'
	| 'secao'
	| 'subsecao'
	| 'serie'
	| 'subserie'
	| 'dossie'
	| 'processo'
	| 'item';

/** Nível superior: outra descrição do mesmo arquivo ou, pelo código, uma do cofre. */
export type ParentRef = { local: string } | { code: string };

export interface ImportedDescription {
	/** Único no arquivo. */
	id: string;
	parent: ParentRef | null;
	/** null quando a fonte não informa um nível reconhecível. */
	level: LevelId | null;
	/** Valores pela chave do modelo de planilha (reference_code, titulo, suportes…). */
	fields: Map<string, string[]>;
	/** Texto por número de seção da NOBRADE (3.1, 6.2…). */
	sections: Map<string, string>;
	creators: NameRef[];
	collectors: NameRef[];
	subjects: NameRef[];
	holder: NameRef | null;
	/** História administrativa ou biografia: uma por produtor, ou uma só. */
	biographies: string[];
	/** Espécies e tipos documentais (genreform da EAD). */
	forms: string[];
	/** Localização e acondicionamento, próprios do suporte físico. */
	location: string[];
	/** Onde está na fonte, para o relatório. */
	origin: string;
}

export type AgentRelationKind = 'superior' | 'subordinado' | 'predecessor' | 'sucessor' | 'familiar' | 'associativo';

export interface ImportedAgent {
	cls: AgentClass;
	name: string;
	identifiers: string[];
	variants: string[];
	dates: { text: string; begin: string; end: string };
	places: string[];
	legalStatus: string[];
	functions: string[];
	occupations: string[];
	/** Textos por área: history, mandate, rules e, com o próprio rótulo, os demais. */
	history: string;
	mandate: string;
	rules: string;
	notes: Array<[label: string, text: string]>;
	relations: Array<{ kind: AgentRelationKind; target: NameRef; note: string }>;
	origin: string;
}

export interface ImportBatch {
	fileName: string;
	format: 'EAD 2002' | 'EAC-CPF' | 'Planilha CSV';
	descriptions: ImportedDescription[];
	agents: ImportedAgent[];
	warnings: string[];
}

/** Arquivo que não pode ser importado; a mensagem vai para o usuário. */
export class ImportError extends Error {}

export function emptyDescription(id: string, origin: string): ImportedDescription {
	return {
		id,
		parent: null,
		level: null,
		fields: new Map(),
		sections: new Map(),
		creators: [],
		collectors: [],
		subjects: [],
		holder: null,
		biographies: [],
		forms: [],
		location: [],
		origin,
	};
}

/** Acrescenta um valor à lista de um campo, sem repetir. */
export function addValue(fields: Map<string, string[]>, key: string, value: string): void {
	const v = value.trim();
	if (!v) return;
	const list = fields.get(key) ?? [];
	if (!list.includes(v)) list.push(v);
	fields.set(key, list);
}

/** Acrescenta texto a uma seção, separado por linha em branco. */
export function addSection(sections: Map<string, string>, number: string, text: string): void {
	const v = text.trim();
	if (!v) return;
	const current = sections.get(number);
	sections.set(number, current ? `${current}\n\n${v}` : v);
}

/** Data em ISO 8601: aceita DD/MM/AAAA (Excel) e AAAAMMDD; vazio se não for data. */
export function toIsoDate(text: string): string {
	const t = text.trim();
	const br = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(t);
	const basic = /^(\d{4})(\d{2})(\d{2})$/.exec(t);
	const iso = br ? `${br[3]}-${br[2]?.padStart(2, '0')}-${br[1]?.padStart(2, '0')}` : basic ? `${basic[1]}-${basic[2]}-${basic[3]}` : t;
	return !iso.includes('/') && isNormalizedDate(iso) ? iso : '';
}

/** Código de referência com espaços reduzidos, para comparar e gravar. */
export function normalizeCode(code: string): string {
	return code.replace(/\s+/g, ' ').trim();
}

/** Chave de identificadores de autoridade: "BR-RJANRIO" e "BR RJANRIO" são o mesmo. */
export function identifierKey(id: string): string {
	return searchKey(id).replace(/[^\p{L}\p{N}]+/gu, '');
}
