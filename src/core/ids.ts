/** Identificadores persistentes e nomes de arquivo. Módulo puro. */

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isUuid(value: string): boolean {
	return UUID_RE.test(value.trim());
}

/** UUID versão 4 (aleatório), via Web Crypto. */
export function newUuid(): string {
	const c: Crypto = crypto;
	if (typeof c.randomUUID === 'function') return c.randomUUID();
	const bytes = new Uint8Array(16);
	c.getRandomValues(bytes);
	bytes[6] = ((bytes[6] ?? 0) & 0x0f) | 0x40;
	bytes[8] = ((bytes[8] ?? 0) & 0x3f) | 0x80;
	const hex = [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
	return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

/** IRI da entidade: IRI explícito (ric_iri) ou base institucional + UUID. */
export function entityIri(baseIri: string, id: string, explicitIri?: string | null): string {
	if (explicitIri && explicitIri.trim()) return explicitIri.trim();
	return baseIri + id;
}

/** Nome de arquivo seguro para o Obsidian em todas as plataformas. */
export function safeFileName(name: string, fallback = 'Sem título'): string {
	const noControl = [...name].map((ch) => (ch.charCodeAt(0) < 32 ? ' ' : ch)).join('');
	const cleaned = noControl
		.replace(/[\\/:*?"<>|#^[\]]/g, ' ')
		.replace(/\s+/g, ' ')
		.trim()
		.replace(/^\.+/, '')
		.slice(0, 120)
		.trim();
	return cleaned || fallback;
}
