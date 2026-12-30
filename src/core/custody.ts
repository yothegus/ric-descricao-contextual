/**
 * Cadeia de custódia da descrição: registro append-only, encadeado por hash
 * SHA-256 (cada entrada contém o hash da anterior), de toda ação sobre as
 * entidades — quem, quando, o quê, por quê e o hash do conteúdo resultante.
 * Qualquer alteração, remoção ou inserção de entradas quebra o encadeamento e é
 * detectada na verificação. Módulo puro: a função de hash é injetada.
 */

export type CustodyAction =
	| 'GENESE'
	| 'CRIACAO'
	| 'CLASSIFICACAO'
	| 'DESCRICAO'
	| 'RELACAO_ADICIONADA'
	| 'RELACAO_QUALIFICADA'
	| 'EDICAO_DIRETA'
	| 'RENOMEACAO'
	| 'EXCLUSAO'
	| 'SELO'
	| 'VOCABULARIO'
	| 'IMPORTACAO'
	| 'EXPORTACAO'
	| 'VERIFICACAO';

export const ACTION_LABELS: Record<CustodyAction, string> = {
	GENESE: 'Início da cadeia de custódia',
	CRIACAO: 'Criação de entidade',
	CLASSIFICACAO: 'Classificação de nota existente como entidade',
	DESCRICAO: 'Descrição (formulário)',
	RELACAO_ADICIONADA: 'Relação adicionada',
	RELACAO_QUALIFICADA: 'Relação qualificada',
	EDICAO_DIRETA: 'Edição direta da nota',
	RENOMEACAO: 'Renomeação ou movimentação',
	EXCLUSAO: 'Exclusão',
	SELO: 'Selo do estado atual',
	VOCABULARIO: 'Vocabulário controlado',
	IMPORTACAO: 'Importação de descrições',
	EXPORTACAO: 'Exportação RiC-O',
	VERIFICACAO: 'Verificação de integridade',
};

export type DetailValue = string | number | boolean | string[];

export interface CustodyEntryBody {
	seq: number;
	ts: string;
	actor: string;
	action: CustodyAction;
	entityId?: string;
	entityClass?: string;
	path?: string;
	contentHash?: string;
	reason?: string;
	details?: Record<string, DetailValue>;
	prevHash: string;
}

export interface CustodyEntry extends CustodyEntryBody {
	hash: string;
}

export type HashFn = (text: string) => Promise<string>;

export const GENESIS_HASH = '0'.repeat(64);

/** JSON canônico: chaves ordenadas, sem espaços, sem valores indefinidos. */
export function canonicalJson(value: unknown): string {
	if (value === null || typeof value !== 'object') return JSON.stringify(value);
	if (Array.isArray(value)) return '[' + value.map((v) => canonicalJson(v === undefined ? null : v)).join(',') + ']';
	const obj = value as Record<string, unknown>;
	const keys = Object.keys(obj)
		.filter((k) => obj[k] !== undefined)
		.sort();
	return '{' + keys.map((k) => JSON.stringify(k) + ':' + canonicalJson(obj[k])).join(',') + '}';
}

export async function sealEntry(body: CustodyEntryBody, hashFn: HashFn): Promise<CustodyEntry> {
	const hash = await hashFn(canonicalJson(body));
	return { ...body, hash };
}

export type NewEntry = Omit<CustodyEntryBody, 'seq' | 'prevHash' | 'ts'> & { ts?: string };

/** Estado do fim da cadeia, usado para encadear novas entradas. */
export class CustodyChain {
	constructor(
		private readonly hashFn: HashFn,
		public lastSeq = 0,
		public lastHash = GENESIS_HASH,
	) {}

	async append(entry: NewEntry): Promise<CustodyEntry> {
		const body: CustodyEntryBody = {
			...entry,
			ts: entry.ts ?? new Date().toISOString(),
			seq: this.lastSeq + 1,
			prevHash: this.lastHash,
		};
		const sealed = await sealEntry(body, this.hashFn);
		this.lastSeq = sealed.seq;
		this.lastHash = sealed.hash;
		return sealed;
	}
}

export interface LogParseResult {
	entries: CustodyEntry[];
	errors: Array<{ line: number; message: string }>;
}

export function parseLog(text: string): LogParseResult {
	const entries: CustodyEntry[] = [];
	const errors: Array<{ line: number; message: string }> = [];
	const lines = text.split(/\r?\n/);
	lines.forEach((line, i) => {
		if (!line.trim()) return;
		try {
			const obj = JSON.parse(line) as CustodyEntry;
			if (typeof obj.seq !== 'number' || typeof obj.hash !== 'string' || typeof obj.prevHash !== 'string') {
				errors.push({ line: i + 1, message: 'Entrada sem campos obrigatórios (seq, hash, prevHash).' });
				return;
			}
			entries.push(obj);
		} catch {
			errors.push({ line: i + 1, message: 'Linha não é JSON válido.' });
		}
	});
	return { entries, errors };
}

export function serializeEntry(entry: CustodyEntry): string {
	return canonicalJson(entry) + '\n';
}

export interface ChainProblem {
	seq?: number;
	line?: number;
	kind: 'hash' | 'link' | 'seq' | 'parse' | 'anchor';
	message: string;
}

export interface ChainReport {
	ok: boolean;
	count: number;
	lastSeq: number;
	lastHash: string;
	problems: ChainProblem[];
}

/**
 * Verifica a integridade da cadeia: recálculo de cada hash, encadeamento com a
 * entrada anterior, continuidade da numeração e, opcionalmente, coincidência
 * com a âncora (última entrada conhecida, guardada fora do registro), o que
 * detecta truncamento do final do arquivo.
 */
export async function verifyChain(
	parsed: LogParseResult,
	hashFn: HashFn,
	anchor?: { seq: number; hash: string } | null,
): Promise<ChainReport> {
	const problems: ChainProblem[] = parsed.errors.map((e) => ({ line: e.line, kind: 'parse' as const, message: e.message }));
	let prevHash = GENESIS_HASH;
	let expectedSeq = 1;
	for (const entry of parsed.entries) {
		const { hash, ...body } = entry;
		const recomputed = await hashFn(canonicalJson(body));
		if (recomputed !== hash) {
			problems.push({ seq: entry.seq, kind: 'hash', message: `Conteúdo da entrada ${entry.seq} foi alterado (hash não confere).` });
		}
		if (entry.prevHash !== prevHash) {
			problems.push({ seq: entry.seq, kind: 'link', message: `Entrada ${entry.seq} não se encadeia à anterior (entrada removida, inserida ou reordenada).` });
		}
		if (entry.seq !== expectedSeq) {
			problems.push({ seq: entry.seq, kind: 'seq', message: `Numeração descontínua: esperado ${expectedSeq}, encontrado ${entry.seq}.` });
		}
		prevHash = hash;
		expectedSeq = entry.seq + 1;
	}
	const last = parsed.entries[parsed.entries.length - 1];
	const lastSeq = last?.seq ?? 0;
	const lastHash = last?.hash ?? GENESIS_HASH;
	if (anchor && anchor.seq > 0) {
		const atAnchor = parsed.entries.find((e) => e.seq === anchor.seq);
		if (!atAnchor) {
			problems.push({ kind: 'anchor', message: `A âncora registra a entrada ${anchor.seq}, ausente do registro (possível truncamento).` });
		} else if (atAnchor.hash !== anchor.hash) {
			problems.push({ kind: 'anchor', message: `O hash da entrada ${anchor.seq} difere do guardado na âncora.` });
		}
	}
	return { ok: problems.length === 0, count: parsed.entries.length, lastSeq, lastHash, problems };
}

/** Última entrada com hash de conteúdo, por identificador de entidade (ou caminho, na falta dele). */
export function latestContentHashes(entries: CustodyEntry[]): Map<string, CustodyEntry> {
	const out = new Map<string, CustodyEntry>();
	for (const e of entries) {
		if (!e.contentHash) continue;
		if (e.entityId) out.set('id:' + e.entityId, e);
		if (e.path) out.set('path:' + e.path, e);
	}
	return out;
}
