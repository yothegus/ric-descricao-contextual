/** Data e hora locais para nomes de arquivo e relatórios (toISOString daria o dia em UTC). */
const pad = (n: number) => String(n).padStart(2, '0');

export function localDay(d = new Date()): string {
	return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function localStamp(d = new Date()): string {
	return `${localDay(d)} ${pad(d.getHours())}h${pad(d.getMinutes())}`;
}
