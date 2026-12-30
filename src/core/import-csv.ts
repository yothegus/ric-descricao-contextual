/** Planilha de descrições: modelo, instruções e leitura. Módulo puro. */
import { type ImportBatch, ImportError, type NameRef, addSection, emptyDescription, normalizeCode, toIsoDate } from './import-model';
import { COLUMNS, type ColumnDef, LEVELS, type LevelDef, SECTIONS, sectionHeader } from './nobrade';
import { parseCsv } from './text';
import { searchKey } from './vocabulary';

const quote = (text: string) => (/[";\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text);

/** Modelo vazio: ponto e vírgula e marca UTF-8, como o Excel em português espera. */
export function csvTemplate(): string {
	return `\ufeff${[...COLUMNS.map((c) => c.header), ...SECTIONS.map(sectionHeader)].map(quote).join(';')}\r\n`;
}

const cell = (text: string) => text.replace(/\|/g, '\\|');

/** Nota de instruções que acompanha o modelo. */
export function templateInstructions(fileName: string, link: string): string {
	return [
		'---',
		'tags: [ric/relatorio]',
		'---',
		'',
		'# Instruções do modelo de importação',
		'',
		`Modelo: ${link} (o clique abre a planilha no programa padrão).`,
		'',
		`Preencha \`${fileName}\` no Excel, no LibreOffice ou no Google Planilhas e importe-o pelo comando *Importar descrições (EAD, EAC-CPF ou planilha CSV)*. O modelo é o mesmo do plugin Descrição Arquivística.`,
		'',
		'- Uma linha por descrição, em qualquer ordem. A hierarquia vem da coluna do nível superior.',
		'- O cabeçalho não pode ser alterado, mas colunas sem uso podem ser apagadas. Só a do nível de descrição é obrigatória.',
		'- Vários valores na mesma célula são separados por `|`, como em `papel|vidro`.',
		'- Os textos das seções podem ter mais de um parágrafo dentro da célula.',
		'- Uma linha cujo código de referência já existe no cofre é pulada e aparece no relatório.',
		'',
		'| Coluna | No RiC | Como preencher |',
		'|---|---|---|',
		...COLUMNS.map((c) => `| ${cell(c.header)} | ${c.target} | ${cell(c.help)} |`),
		...SECTIONS.map((s) => `| ${cell(sectionHeader(s))} | ${s.target} | Texto livre. |`),
		'',
	].join('\n');
}

const levelKey = (text: string) => searchKey(text).replace(/[\s_-]+/g, ' ');

/** Nível pelo identificador, nome ou número da NOBRADE. */
export function findLevel(text: string): LevelDef | null {
	const key = levelKey(text);
	if (!key) return null;
	return LEVELS.find((l) => [l.id, l.label, l.code, ...(l.aliases ?? [])].some((v) => levelKey(v) === key)) ?? null;
}

type Column = { field: ColumnDef } | { section: string } | null;

/** Coluna pelo marcador entre colchetes ou, sem ele, pelo nome. */
function columnOf(header: string): Column {
	const marker = /\[([^\]]+)\]\s*$/.exec(header)?.[1]?.trim();
	const number = marker && /^secao\s+(\S+)$/i.exec(marker)?.[1];
	if (number && SECTIONS.some((s) => s.number === number)) return { section: number };
	const byKey = marker && COLUMNS.find((c) => c.key === marker);
	if (byKey) return { field: byKey };
	const plain = (text: string) => searchKey(text.replace(/\s*\[[^\]]*\]\s*$/, ''));
	const key = plain(header);
	if (!key) return null;
	const matches = (text: string) => plain(text) === key || plain(text).replace(/^\d[\d.]*\s+/, '') === key;
	const field = COLUMNS.find((c) => c.key === key || matches(c.header));
	if (field) return { field };
	const section = SECTIONS.find((s) => matches(sectionHeader(s)));
	return section ? { section: section.number } : null;
}

const items = (text: string) =>
	text
		.split('|')
		.map((t) => t.trim())
		.filter(Boolean);

const agent = (name: string): NameRef => ({ name, cls: 'Agent', identifier: '' });

export function readSpreadsheet(text: string, fileName: string): ImportBatch {
	const [header, ...rows] = parseCsv(text);
	if (!header) throw new ImportError(`${fileName}: a planilha está vazia.`);
	const batch: ImportBatch = { fileName, format: 'Planilha CSV', descriptions: [], agents: [], warnings: [] };
	const columns = header.map((h) => {
		const column = columnOf(h);
		if (!column && h.trim()) batch.warnings.push(`Coluna “${h.trim()}” não reconhecida; ignorada.`);
		return column;
	});
	const at = (key: string) => columns.findIndex((c) => c && 'field' in c && c.field.key === key);
	const levelAt = at('level');
	if (levelAt < 0) throw new ImportError(`${fileName}: falta a coluna do nível de descrição, “1.4 Nível de descrição [level]”. Use o modelo gerado pelo plugin.`);

	const codeAt = at('reference_code');
	const rowByCode = new Map<string, string>();
	rows.forEach((row, i) => {
		const code = normalizeCode(row[codeAt] ?? '');
		if (code && !rowByCode.has(code)) rowByCode.set(code, `linha ${i + 2}`);
	});

	rows.forEach((row, i) => {
		const id = `linha ${i + 2}`;
		const level = findLevel(row[levelAt] ?? '');
		if (!level) {
			batch.warnings.push(`${id}: nível de descrição “${(row[levelAt] ?? '').trim()}” não reconhecido; linha não importada.`);
			return;
		}
		const d = emptyDescription(id, id);
		d.level = level.id;
		columns.forEach((column, j) => {
			const value = (row[j] ?? '').replace(/\r\n?/g, '\n').trim();
			if (!column || !value) return;
			if ('section' in column) {
				if (column.section === '2.2') d.biographies.push(value);
				else addSection(d.sections, column.section, value);
				return;
			}
			const { key, kind } = column.field;
			if (key === 'level') return;
			if (key === 'parent_id') {
				const code = normalizeCode(value);
				const local = rowByCode.get(code);
				d.parent = local && local !== id ? { local } : { code };
			} else if (key === 'produtores') d.creators = items(value).map(agent);
			else if (key === 'colecionador') d.collectors = [agent(value)];
			else if (key === 'pa_nomes') d.subjects = items(value).map(agent);
			else if (key === 'entidade_custodiadora') d.holder = { name: value, cls: 'CorporateBody', identifier: '' };
			else if (kind === 'data') {
				const date = toIsoDate(value);
				d.fields.set(key, [date || value]);
				if (!date) batch.warnings.push(`${id}: ${column.field.header.replace(/ \[.*/, '')} “${value}” não é uma data reconhecida; foi para a descrição geral.`);
			} else d.fields.set(key, kind === 'lista' ? items(value) : [value]);
		});
		const code = d.fields.get('reference_code')?.[0];
		if (code) d.fields.set('reference_code', [normalizeCode(code)]);
		batch.descriptions.push(d);
	});
	if (!batch.descriptions.length && !batch.warnings.length) batch.warnings.push('Nenhuma linha preenchida.');
	return batch;
}
