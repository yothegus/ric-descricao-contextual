/**
 * Validação de datas normalizadas (RiC-A29). Aceita ISO 8601 e o subconjunto
 * dos níveis 0 e 1 do EDTF (Extended Date/Time Format, ISO 8601-2) mais usado
 * em descrição arquivística: datas incertas (?), aproximadas (~), ambas (%),
 * dígitos não especificados (X), intervalos (/) e extremos abertos (..).
 */

const YEAR = '(?:-?\\d{4}|Y-?\\d{5,})';
const DIGITS_X = '(?:\\d{2}XX|\\d{3}X|XXXX)';
const MONTH = '(?:0[1-9]|1[0-2]|2[1-4]|XX)';
const DAY = '(?:0[1-9]|[12]\\d|3[01]|XX)';
const QUAL = '[?~%]?';
const DATE = `(?:(?:${YEAR}|${DIGITS_X})${QUAL}(?:-${MONTH}${QUAL}(?:-${DAY}${QUAL})?)?)`;
const TIME = '(?:T\\d{2}:\\d{2}(?::\\d{2})?(?:Z|[+-]\\d{2}:\\d{2})?)?';
const SINGLE = `${DATE}${TIME}`;
const INTERVAL = `(?:${SINGLE}|\\.\\.)?\\/(?:${SINGLE}|\\.\\.)?`;
const EDTF_RE = new RegExp(`^(?:${SINGLE}|${INTERVAL})$`);

export function isNormalizedDate(value: string): boolean {
	const v = value.trim();
	if (!v || v === '/') return false;
	if (!EDTF_RE.test(v)) return false;
	// rejeita datas de calendário impossíveis (ex. 1890-02-31)
	const m = /^(-?\d{4})-(\d{2})-(\d{2})$/.exec(v);
	if (m) {
		const y = Number(m[1]);
		const mo = Number(m[2]);
		const d = Number(m[3]);
		const date = new Date(Date.UTC(y, mo - 1, d));
		if (date.getUTCMonth() !== mo - 1 || date.getUTCDate() !== d) return false;
	}
	return true;
}

/** Tipo XSD apropriado para um literal de data, quando ele for estritamente ISO 8601 simples. */
export function xsdTypeForDate(value: string): string | null {
	const v = value.trim();
	if (/^\d{4}-\d{2}-\d{2}$/.test(v) && isNormalizedDate(v)) return 'date';
	if (/^\d{4}-(0[1-9]|1[0-2])$/.test(v)) return 'gYearMonth';
	if (/^\d{4}$/.test(v)) return 'gYear';
	if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?(Z|[+-]\d{2}:\d{2})?$/.test(v)) return 'dateTime';
	return null;
}
