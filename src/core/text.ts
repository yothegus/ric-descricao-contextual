/** Leitura de texto de arquivos externos. Módulo puro. */

/** UTF-8, com ou sem marca; UTF-16 com marca; senão, a codificação antiga do Windows (planilhas do Excel). */
export function decodeText(data: ArrayBuffer): string {
	const head = new Uint8Array(data.slice(0, 2));
	if (head[0] === 0xff && head[1] === 0xfe) return new TextDecoder('utf-16le').decode(data);
	try {
		return new TextDecoder('utf-8', { fatal: true }).decode(data);
	} catch {
		return new TextDecoder('windows-1252').decode(data);
	}
}

const SEPARATORS = [',', ';', '\t'];

/** Separador mais frequente na primeira linha: vírgula, ponto e vírgula (Excel em português) ou tabulação. */
export function detectSeparator(text: string): string {
	const first = text.slice(0, text.search(/\r?\n|$/));
	let best = ',';
	let max = 0;
	for (const s of SEPARATORS) {
		const n = first.split(s).length - 1;
		if (n > max) {
			max = n;
			best = s;
		}
	}
	return best;
}

/**
 * Lê CSV conforme a RFC 4180: campos entre aspas podem conter separador, quebras de
 * linha e aspas dobradas (""). Ignora a marca inicial e as linhas vazias.
 */
export function parseCsv(source: string, separator?: string): string[][] {
	const text = source.charCodeAt(0) === 0xfeff ? source.slice(1) : source;
	const sep = separator ?? detectSeparator(text);
	const rows: string[][] = [];
	let row: string[] = [];
	let cell = '';
	let quoted = false;
	const endRow = () => {
		row.push(cell);
		if (row.some((c) => c.trim() !== '')) rows.push(row);
		row = [];
		cell = '';
	};
	for (let i = 0; i < text.length; i++) {
		const c = text[i] as string;
		if (quoted) {
			if (c !== '"') cell += c;
			else if (text[i + 1] === '"') {
				cell += '"';
				i++;
			} else quoted = false;
		} else if (c === '"' && cell === '') quoted = true;
		else if (c === sep) {
			row.push(cell);
			cell = '';
		} else if (c === '\n' || c === '\r') {
			if (c === '\r' && text[i + 1] === '\n') i++;
			endRow();
		} else cell += c;
	}
	if (cell !== '' || row.length > 0) endRow();
	return rows;
}
