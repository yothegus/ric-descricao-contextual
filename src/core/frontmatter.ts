/**
 * Conversão entre o frontmatter de uma nota e o instantâneo (snapshot) da
 * entidade RiC. Módulo puro: a resolução de links é injetada pelo chamador.
 */
import type { Ontology } from '../ontology/ontology';
import { type EntitySnapshot, KEY_CLASS, KEY_ID, KEY_IRI, KEY_OBJECTS, KEY_STATUS, type LinkRef, propFromKey } from './model';

const WIKILINK = /^!?\[\[([^\]|#^]*)(?:[#^][^\]|]*)?(?:\|([^\]]*))?\]\]$/;
const MDLINK = /^\[([^\]]*)\]\(([^)]+)\)$/;

export interface ParsedLink {
	linkpath: string;
	display?: string;
	bare: boolean;
}

/** Interpreta um valor de propriedade como link do Obsidian. */
export function parseLink(value: string): ParsedLink | null {
	const v = value.trim();
	if (!v) return null;
	const wiki = WIKILINK.exec(v);
	if (wiki) {
		const linkpath = (wiki[1] ?? '').trim();
		if (!linkpath) return null;
		return { linkpath, display: wiki[2]?.trim() || undefined, bare: false };
	}
	const md = MDLINK.exec(v);
	if (md) {
		let target = (md[2] ?? '').trim();
		try {
			target = decodeURI(target);
		} catch {
			/* mantém o valor original */
		}
		target = target.replace(/\.md$/i, '').split('#')[0] ?? '';
		return target ? { linkpath: target, display: md[1] || undefined, bare: false } : null;
	}
	return { linkpath: v, bare: true };
}

export function isLinkValue(value: string): boolean {
	const p = parseLink(value);
	return !!p && !p.bare;
}

/** Normaliza um valor YAML (escalar, lista, data) em lista de strings. */
export function toStringList(value: unknown): string[] {
	if (value === null || value === undefined) return [];
	if (Array.isArray(value)) return value.flatMap((v) => toStringList(v));
	if (value instanceof Date) return [value.toISOString().slice(0, 10)];
	if (typeof value === 'string') return value.trim() ? [value] : [];
	if (typeof value === 'number' || typeof value === 'boolean') return [String(value)];
	return [];
}

export function toSingleString(value: unknown): string | null {
	return toStringList(value)[0]?.trim() || null;
}

export type LinkResolver = (linkpath: string, sourcePath: string) => string | null;

export function snapshotFromFrontmatter(
	path: string,
	basename: string,
	fm: Record<string, unknown> | null | undefined,
	ontology: Ontology,
	resolve: LinkResolver,
): EntitySnapshot {
	const snap: EntitySnapshot = {
		path,
		basename,
		cls: null,
		id: null,
		iri: null,
		status: null,
		objects: [],
		literals: new Map(),
		links: new Map(),
		unknownKeys: [],
		kindMismatches: [],
	};
	if (!fm) return snap;
	snap.cls = toSingleString(fm[KEY_CLASS]);
	snap.id = toSingleString(fm[KEY_ID]);
	snap.iri = toSingleString(fm[KEY_IRI]);
	snap.status = toSingleString(fm[KEY_STATUS]);
	snap.objects = toStringList(fm[KEY_OBJECTS]);

	for (const [key, raw] of Object.entries(fm)) {
		const prop = propFromKey(key);
		if (!prop) continue;
		const def = ontology.getProperty(prop);
		const values = toStringList(raw);
		if (!def) {
			snap.unknownKeys.push(prop);
			continue;
		}
		if (values.length === 0) continue;
		if (def.kind === 'datatype') {
			if (values.some((v) => isLinkValue(v))) snap.kindMismatches.push(prop);
			snap.literals.set(prop, values);
		} else {
			const refs: LinkRef[] = [];
			for (const v of values) {
				const parsed = parseLink(v);
				if (!parsed) continue;
				if (parsed.bare) snap.kindMismatches.push(prop);
				refs.push({ raw: v, linkpath: parsed.linkpath, display: parsed.display, bare: parsed.bare, targetPath: resolve(parsed.linkpath, path) });
			}
			if (refs.length) snap.links.set(prop, refs);
		}
	}
	return snap;
}

/** Serializa uma lista de valores para gravação no frontmatter (escalar quando há um só valor literal). */
export function toFrontmatterValue(values: string[], asList: boolean): string | string[] | undefined {
	const clean = values.map((v) => v.trim()).filter((v) => v.length > 0);
	if (clean.length === 0) return undefined;
	if (asList) return clean;
	return clean.length === 1 ? clean[0] : clean;
}
