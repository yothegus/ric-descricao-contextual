/**
 * Motor semântico: tradução das entidades do cofre em triplas RiC-O 1.1 e
 * serialização em Turtle e JSON-LD. Módulo puro (sem dependências externas).
 */
import { RICO_NS, type Ontology } from '../ontology/ontology';
import { xsdTypeForDate } from './dates';
import { parseDigitalObject } from './digital-object';
import { logicalToNote } from './external-roots';
import type { EntityGraph } from './graph';
import { entityIri } from './ids';
import type { EntitySnapshot } from './model';

export const RDF_NS = 'http://www.w3.org/1999/02/22-rdf-syntax-ns#';
export const RDFS_NS = 'http://www.w3.org/2000/01/rdf-schema#';
export const XSD_NS = 'http://www.w3.org/2001/XMLSchema#';
export const OWL_NS = 'http://www.w3.org/2002/07/owl#';

export type Term = { t: 'iri'; v: string } | { t: 'lit'; v: string; lang?: string; dt?: string };

export interface Triple {
	s: string;
	p: string;
	o: Term;
}

export interface RdfOptions {
	/** Base para IRIs das entidades (ex. "urn:uuid:" ou "https://arquivo.exemplo.br/id/"). */
	baseIri: string;
	/** Etiqueta de idioma (BCP 47) dos textos descritivos, ex. "pt-BR". Vazio = sem etiqueta. */
	lang: string;
	/** Emitir também as triplas inversas declaradas no RiC-O. */
	includeInverses: boolean;
	/** Derivar as propriedades-atalho a partir das relações qualificadas (n-árias). */
	deriveShortcuts: boolean;
	/** Emitir rdfs:label a partir do nome da entidade. */
	includeLabels: boolean;
	/** Raiz externa dos caminhos simples (sem prefixo) dos objetos digitais. */
	defaultRoot?: string | null;
}

export interface ExportResult {
	triples: Triple[];
	entityCount: number;
	warnings: ExportWarning[];
}

export interface ExportWarning {
	/** Nota que originou o aviso; ausente quando o aviso é geral. */
	path?: string;
	message: string;
}

const LANG_RE = /^[A-Za-z]{2,8}(-[A-Za-z0-9]{1,8})*$/;

function literalFor(value: string, kind: string, lang: string): Term {
	const v = value.trim();
	switch (kind) {
		case 'text':
		case 'longtext':
			return lang ? { t: 'lit', v, lang } : { t: 'lit', v };
		case 'date': {
			const dt = xsdTypeForDate(v);
			return dt ? { t: 'lit', v, dt: XSD_NS + dt } : { t: 'lit', v };
		}
		case 'number': {
			const n = v.replace(',', '.');
			return /^-?\d+(\.\d+)?$/.test(n) ? { t: 'lit', v: n, dt: XSD_NS + 'decimal' } : { t: 'lit', v };
		}
		case 'integer':
			return /^-?\d+$/.test(v) ? { t: 'lit', v, dt: XSD_NS + 'int' } : { t: 'lit', v };
		default:
			return { t: 'lit', v };
	}
}

function termKey(t: Term): string {
	return t.t === 'iri' ? `<${t.v}>` : `"${t.v}"@${t.lang ?? ''}^^${t.dt ?? ''}`;
}

class TripleSet {
	readonly triples: Triple[] = [];
	private readonly keys = new Set<string>();
	add(s: string, p: string, o: Term): void {
		const k = `${s} ${p} ${termKey(o)}`;
		if (this.keys.has(k)) return;
		this.keys.add(k);
		this.triples.push({ s, p, o });
	}
}

export function buildTriples(graph: EntityGraph, ontology: Ontology, opts: RdfOptions, scope?: Set<string>): ExportResult {
	const out = new TripleSet();
	const warnings: ExportWarning[] = [];
	const lang = opts.lang && LANG_RE.test(opts.lang) ? opts.lang : '';
	if (opts.lang && !lang) warnings.push({ message: `Etiqueta de idioma inválida ("${opts.lang}"): textos exportados sem idioma.` });

	const iriOf = (e: EntitySnapshot | undefined): string | null => {
		if (!e?.cls || !e.id || !ontology.hasClass(e.cls)) return null;
		return entityIri(opts.baseIri, e.id, e.iri);
	};

	let entityCount = 0;
	let localObjects = 0;
	for (const e of graph.described()) {
		if (scope && !scope.has(e.path)) continue;
		const cls = e.cls as string;
		if (!ontology.hasClass(cls)) {
			warnings.push({ path: e.path, message: `classe "${cls}" inexistente no RiC-O; entidade não exportada.` });
			continue;
		}
		const s = iriOf(e);
		if (!s) {
			warnings.push({ path: e.path, message: `sem identificador persistente (ric_id); entidade não exportada.` });
			continue;
		}
		entityCount++;
		out.add(s, RDF_NS + 'type', { t: 'iri', v: RICO_NS + cls });

		for (const [prop, values] of e.literals) {
			const def = ontology.getDatatypeProperty(prop);
			if (!def) continue;
			if (!ontology.domainAccepts(prop, cls)) {
				warnings.push({ path: e.path, message: `atributo rico:${prop} fora do domínio de rico:${cls}; omitido.` });
				continue;
			}
			for (const v of values) {
				if (!v.trim()) continue;
				out.add(s, RICO_NS + prop, literalFor(v, def.literal, lang));
			}
			if (opts.includeLabels && prop === 'name') {
				for (const v of values) if (v.trim()) out.add(s, RDFS_NS + 'label', literalFor(v, 'text', lang));
			}
		}

		for (const [prop, refs] of e.links) {
			const def = ontology.getObjectProperty(prop);
			if (!def) continue;
			if (!ontology.domainAccepts(prop, cls)) {
				warnings.push({ path: e.path, message: `relação rico:${prop} fora do domínio de rico:${cls}; omitida.` });
				continue;
			}
			for (const ref of refs) {
				const target = ref.targetPath ? graph.get(ref.targetPath) : undefined;
				const o = iriOf(target);
				if (!o || !target?.cls) {
					warnings.push({ path: e.path, message: `destino "${ref.linkpath}" de rico:${prop} não é entidade RiC exportável; omitido.` });
					continue;
				}
				if (!ontology.rangeAccepts(prop, target.cls)) {
					warnings.push({ path: e.path, message: `"${ref.linkpath}" (rico:${target.cls}) fora do alcance de rico:${prop}; omitido.` });
					continue;
				}
				out.add(s, RICO_NS + prop, { t: 'iri', v: o });
				if (opts.includeInverses) {
					const inv = ontology.inverseOf(prop);
					if (inv) out.add(o, RICO_NS + inv, { t: 'iri', v: s });
				}
			}
		}

		// Objeto digital: o RiC-O não tem propriedade para o endereço do arquivo. Os da
		// internet saem como rdfs:seeAlso. O de uma raiz externa identifica o arquivo no
		// acervo (RiC-A22) e sai como texto, porque "acervo:" não é um esquema de IRI. As
		// pastas do computador nem são passadas a esta função: nada delas pode sair.
		for (const raw of e.objects) {
			const object = parseDigitalObject(raw, { dirs: new Map(), defaultRoot: opts.defaultRoot });
			if (object?.kind === 'web' && object.uri) out.add(s, RDFS_NS + 'seeAlso', { t: 'iri', v: object.uri });
			else if (object?.logical) out.add(s, RICO_NS + 'identifier', { t: 'lit', v: logicalToNote(object.logical) });
			else if (object) localObjects++;
		}

		if (opts.deriveShortcuts && ontology.isRelationClass(cls)) deriveShortcuts(e, cls, graph, ontology, opts, iriOf, out);
	}
	if (localObjects) warnings.push({ message: `${localObjects} objeto(s) digital(is) no computador ou no cofre não exportado(s): só endereços da internet e de raízes externas entram no RDF.` });
	return { triples: out.triples, entityCount, warnings };
}

function deriveShortcuts(
	e: EntitySnapshot,
	cls: string,
	graph: EntityGraph,
	ontology: Ontology,
	opts: RdfOptions,
	iriOf: (e: EntitySnapshot | undefined) => string | null,
	out: TripleSet,
): void {
	const ends = (prop: string): string[] =>
		(e.links.get(prop) ?? []).map((r) => (r.targetPath ? iriOf(graph.get(r.targetPath)) : null)).filter((x): x is string => !!x);
	const sources = ends('relationHasSource');
	const targets = ends('relationHasTarget');
	const connected = ends('relationConnects');
	const dates = ends('relationHasDate');
	for (const m of ontology.shortcutsFor(cls)) {
		const p = RICO_NS + m.property;
		const iri = (v: string): Term => ({ t: 'iri', v });
		switch (m.dir) {
			case 'st':
				for (const s of sources) for (const t of targets) out.add(s, p, iri(t));
				break;
			case 'ts':
				if (opts.includeInverses) for (const s of sources) for (const t of targets) out.add(t, p, iri(s));
				break;
			case 'sym':
				for (const a of connected) for (const b of connected) if (a !== b) out.add(a, p, iri(b));
				break;
			case 'sd':
				for (const s of sources) for (const d of dates) out.add(s, p, iri(d));
				break;
			case 'td':
				for (const t of targets) for (const d of dates) out.add(t, p, iri(d));
				break;
			case 'ds':
				if (opts.includeInverses) for (const s of sources) for (const d of dates) out.add(d, p, iri(s));
				break;
			case 'dt':
				if (opts.includeInverses) for (const t of targets) for (const d of dates) out.add(d, p, iri(t));
				break;
		}
	}
}

// ---------------------------------------------------------------------------
// Turtle
// ---------------------------------------------------------------------------

const PREFIXES: Array<[string, string]> = [
	['rico', RICO_NS],
	['rdf', RDF_NS],
	['rdfs', RDFS_NS],
	['xsd', XSD_NS],
	['owl', OWL_NS],
];

const PN_LOCAL = /^[A-Za-z_][A-Za-z0-9_-]*$/;

const IRI_FORBIDDEN = new Set(['<', '>', '"', '{', '}', '|', '^', '`', '\\']);

/** Codifica em %XX os caracteres não permitidos em IRIREF (Turtle). */
function escapeIri(iri: string): string {
	let out = '';
	for (const ch of iri) {
		if (ch.charCodeAt(0) <= 0x20 || IRI_FORBIDDEN.has(ch)) {
			for (const b of new TextEncoder().encode(ch)) out += '%' + b.toString(16).toUpperCase().padStart(2, '0');
		} else out += ch;
	}
	return out;
}

function iriToTurtle(iri: string): string {
	if (iri === RDF_NS + 'type') return 'a';
	for (const [prefix, ns] of PREFIXES) {
		if (iri.startsWith(ns)) {
			const local = iri.slice(ns.length);
			if (PN_LOCAL.test(local)) return `${prefix}:${local}`;
		}
	}
	return `<${escapeIri(iri)}>`;
}

function escapeString(s: string): string {
	return s.replace(/[\\"\n\r\t\b\f]/g, (ch) => {
		switch (ch) {
			case '\\':
				return '\\\\';
			case '"':
				return '\\"';
			case '\n':
				return '\\n';
			case '\r':
				return '\\r';
			case '\t':
				return '\\t';
			case '\b':
				return '\\b';
			default:
				return '\\f';
		}
	});
}

function termToTurtle(t: Term): string {
	if (t.t === 'iri') return iriToTurtle(t.v);
	const body = `"${escapeString(t.v)}"`;
	if (t.lang) return `${body}@${t.lang}`;
	if (t.dt) return `${body}^^${iriToTurtle(t.dt)}`;
	return body;
}

function groupBySubject(triples: Triple[]): Map<string, Map<string, Term[]>> {
	const bySubject = new Map<string, Map<string, Term[]>>();
	for (const tr of triples) {
		let preds = bySubject.get(tr.s);
		if (!preds) {
			preds = new Map();
			bySubject.set(tr.s, preds);
		}
		const objs = preds.get(tr.p) ?? [];
		objs.push(tr.o);
		preds.set(tr.p, objs);
	}
	return bySubject;
}

function predicateOrder(a: string, b: string): number {
	const rank = (p: string) => (p === RDF_NS + 'type' ? 0 : p === RDFS_NS + 'label' ? 1 : p === RICO_NS + 'name' ? 2 : 3);
	return rank(a) - rank(b) || a.localeCompare(b);
}

export function toTurtle(triples: Triple[], header: string[] = []): string {
	const lines: string[] = header.map((h) => `# ${h}`);
	if (lines.length) lines.push('');
	for (const [prefix, ns] of PREFIXES) lines.push(`@prefix ${prefix}: <${ns}> .`);
	lines.push('');
	for (const [s, preds] of groupBySubject(triples)) {
		const parts: string[] = [];
		for (const p of [...preds.keys()].sort(predicateOrder)) {
			const objs = (preds.get(p) ?? []).map(termToTurtle);
			parts.push(`    ${iriToTurtle(p)} ${objs.join(' ,\n        ')}`);
		}
		lines.push(`${iriToTurtle(s)}\n${parts.join(' ;\n')} .`);
		lines.push('');
	}
	return lines.join('\n');
}

// ---------------------------------------------------------------------------
// JSON-LD
// ---------------------------------------------------------------------------

function compactIri(iri: string): string {
	for (const [prefix, ns] of PREFIXES) {
		if (iri.startsWith(ns) && PN_LOCAL.test(iri.slice(ns.length))) return `${prefix}:${iri.slice(ns.length)}`;
	}
	return iri;
}

export function toJsonLd(triples: Triple[]): string {
	const context: Record<string, string> = {};
	for (const [prefix, ns] of PREFIXES) context[prefix] = ns;
	const nodes: Array<Record<string, unknown>> = [];
	for (const [s, preds] of groupBySubject(triples)) {
		const node: Record<string, unknown> = { '@id': s };
		for (const p of [...preds.keys()].sort(predicateOrder)) {
			const objs = preds.get(p) ?? [];
			if (p === RDF_NS + 'type') {
				node['@type'] = objs.map((o) => compactIri(o.v));
				continue;
			}
			node[compactIri(p)] = objs.map((o) => {
				if (o.t === 'iri') return { '@id': o.v };
				const lit: Record<string, string> = { '@value': o.v };
				if (o.lang) lit['@language'] = o.lang;
				else if (o.dt) lit['@type'] = compactIri(o.dt);
				return lit;
			});
		}
		nodes.push(node);
	}
	return JSON.stringify({ '@context': context, '@graph': nodes }, null, 2) + '\n';
}
