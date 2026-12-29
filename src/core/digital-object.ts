/**
 * Objeto digital: o arquivo que uma instanciação representa. Guarda-se só o
 * endereço (caminho no computador, relativo ou não a uma raiz externa, endereço da
 * internet ou arquivo do cofre); o arquivo não é copiado nem alterado. Módulo puro.
 *
 * No RiC, o arquivo concreto é a instanciação, e não o documento (Record), que é
 * o conteúdo independentemente do suporte. Por isso o endereço pertence à
 * Instantiation, e as janelas dos recursos documentais mostram os objetos das
 * instanciações deles. Agentes, atividades, lugares, datas, normas e vocabulários
 * não têm objeto digital próprio: uma foto de pessoa ou o texto de uma lei é, ele
 * mesmo, um documento com sua instanciação.
 */
import type { Ontology } from '../ontology/ontology';
import {
	type LogicalPath,
	NO_ROOTS,
	type RootsContext,
	logicalToNote,
	nativeToNote,
	nativeToOsPath,
	nativeToUri,
	readLogicalPath,
	readNativePath,
	readPlainPath,
	relativize,
	resolveLogical,
} from './external-roots';
import { parseLink } from './frontmatter';
import type { EntityGraph } from './graph';

export type DigitalObjectKind = 'web' | 'local' | 'root' | 'vault';
export type Media = 'imagem' | 'audio' | 'video' | 'pdf' | 'texto';

export interface DigitalObject {
	/** Valor gravado na nota. */
	raw: string;
	kind: DigitalObjectKind;
	/** Texto do link: rótulo informado ou nome do arquivo. */
	label: string;
	/** Endereço completo (http, https ou file); ausente em arquivo do cofre e em raiz sem pasta neste computador. */
	uri?: string;
	/** Caminho no computador (local e raiz externa) ou caminho do link (cofre). */
	path?: string;
	/** Raiz externa e caminho relativo a ela (só em "root"). */
	logical?: LogicalPath;
	/** Tipo de visualização possível, pela extensão; null quando não há. */
	media: Media | null;
}

const EXTENSIONS: Readonly<Record<Media, readonly string[]>> = {
	imagem: ['jpg', 'jpeg', 'png', 'gif', 'webp', 'avif', 'bmp', 'svg'],
	audio: ['mp3', 'm4a', 'aac', 'oga', 'ogg', 'opus', 'wav', 'flac'],
	video: ['mp4', 'm4v', 'webm', 'ogv', 'mov', 'mkv'],
	pdf: ['pdf'],
	texto: ['txt', 'csv', 'tsv', 'xml', 'json', 'md', 'log', 'srt', 'vtt'],
};
const MEDIA_BY_EXTENSION = new Map<string, Media>(
	(Object.entries(EXTENSIONS) as Array<[Media, readonly string[]]>).flatMap(([media, list]) => list.map((e): [string, Media] => [e, media])),
);

export function mediaOf(path: string): Media | null {
	const ext = /\.([A-Za-z0-9]+)$/.exec(path)?.[1]?.toLowerCase() ?? '';
	return MEDIA_BY_EXTENSION.get(ext) ?? null;
}

/** Retira espaços e as aspas que o Windows acrescenta em "Copiar como caminho". */
export function cleanAddress(text: string): string {
	return text.trim().replace(/^(["'“”])(.*)["'“”]$/, '$2').trim();
}

function safeDecode(text: string): string {
	try {
		return decodeURIComponent(text);
	} catch {
		return text;
	}
}

function baseName(path: string): string {
	return path.replace(/[\\/]+$/, '').split(/[\\/]/).pop() || path;
}

/** Caminho do sistema (C:\…, \\servidor\…, /…) como endereço file, com %, # e ? codificados. */
function pathToUri(path: string): string | null {
	const unix = path.replace(/\\/g, '/');
	const encode = (p: string) => p.split('/').map(encodeURIComponent).join('/');
	const drive = /^([A-Za-z]:)(\/.*)$/.exec(unix);
	if (drive) return `file:///${drive[1]}${encode(drive[2] ?? '')}`;
	const share = /^\/\/([^/]+)(\/.+)$/.exec(unix);
	if (share) return `file://${share[1]}${encode(share[2] ?? '')}`;
	if (/^\/[^/]/.test(unix)) return `file://${encode(unix)}`;
	return null;
}

function parseUri(text: string): URL | null {
	try {
		return new URL(text.replace(/\\/g, '/').replace(/ /g, '%20'));
	} catch {
		return null;
	}
}

/** Caminho do sistema a partir de um endereço file. */
function uriToPath(u: URL): string {
	const path = safeDecode(u.pathname);
	if (u.host) return `\\\\${u.host}${path.replace(/\//g, '\\')}`;
	return /^\/[A-Za-z]:/.test(path) ? path.slice(1).replace(/\//g, '\\') : path;
}

/** Separa "[rótulo](endereço)" ou "[rótulo](<endereço>)"; sem essa forma, tudo é endereço. */
function splitLabel(text: string): { label: string; address: string } {
	const md = /^\[([^\]]*)\]\((?:<([^>]+)>|(.+))\)$/.exec(text);
	return md ? { label: md[1]?.trim() ?? '', address: cleanAddress(md[2] ?? md[3] ?? '') } : { label: '', address: cleanAddress(text) };
}

function withLabel(label: string, address: string): string {
	if (!label) return address;
	return /[()\s]/.test(address) ? `[${label}](<${address}>)` : `[${label}](${address})`;
}

/**
 * Interpreta o endereço informado: https://…, file:///…, C:\…, \\servidor\…,
 * /home/…, raiz:pasta/arquivo, [[arquivo do cofre]] ou qualquer deles como
 * [rótulo](endereço). O arquivo de uma raiz externa só tem `uri` e `path` se a raiz
 * tiver pasta neste computador (`roots`).
 */
export function parseDigitalObject(raw: string, roots: RootsContext = NO_ROOTS): DigitalObject | null {
	const text = cleanAddress(raw);
	if (!text) return null;
	if (/^!?\[\[/.test(text)) {
		const link = parseLink(text);
		if (!link || link.bare) return null;
		return { raw, kind: 'vault', label: link.display ?? baseName(link.linkpath), path: link.linkpath, media: mediaOf(link.linkpath) };
	}
	const { label, address } = splitLabel(text);
	if (/^https?:\/\/[^\s/]/i.test(address)) {
		const u = parseUri(address);
		if (!u) return null;
		const name = baseName(safeDecode(u.pathname));
		return { raw, kind: 'web', label: label || (name && name !== '/' ? name : u.host), uri: u.href, media: mediaOf(u.pathname) };
	}
	const logical = readLogicalPath(address) ?? readPlainPath(address, roots.defaultRoot);
	if (logical) {
		const file = resolveLogical(logical, roots);
		return {
			raw,
			kind: 'root',
			label: label || baseName(logical.path),
			uri: (file && nativeToUri(file)) ?? undefined,
			path: file ? nativeToOsPath(file) : undefined,
			logical,
			media: mediaOf(logical.path),
		};
	}
	const uri = /^file:/i.test(address) ? address : pathToUri(address);
	const u = uri ? parseUri(uri) : null;
	if (!u || u.protocol !== 'file:' || u.pathname.length < 2) return null;
	const path = uriToPath(u);
	return { raw, kind: 'local', label: label || baseName(path), uri: u.href, path, media: mediaOf(path) };
}

/**
 * Endereço como vai para a nota, com "/" em todos os caminhos: relativo à raiz externa
 * quando o arquivo está dentro de uma; senão, o caminho absoluto. Endereços da internet
 * e do cofre não mudam. null se não for um endereço.
 */
export function toNoteAddress(raw: string, roots: RootsContext = NO_ROOTS): string | null {
	const object = parseDigitalObject(raw, roots);
	if (!object) return null;
	const text = cleanAddress(raw);
	if (object.kind === 'web' || object.kind === 'vault') return text;
	const { label, address } = splitLabel(text);
	if (object.logical) return withLabel(label, logicalToNote(object.logical));
	const file = readNativePath(address);
	const inside = file && relativize(file, roots);
	if (inside) return withLabel(label, logicalToNote(inside));
	return withLabel(label, file && !/^file:/i.test(address) ? nativeToNote(file) : address.replace(/\\/g, '/'));
}

/**
 * Onde o objeto digital se aplica: "own" na instanciação; "instantiations" nos
 * recursos documentais, que mostram os de suas instanciações; null nos demais.
 */
export function digitalObjectRole(ontology: Ontology, cls: string): 'own' | 'instantiations' | null {
	if (ontology.isSubclassOf(cls, 'Instantiation')) return 'own';
	if (ontology.isSubclassOf(cls, 'RecordResource')) return 'instantiations';
	return null;
}

/** Notas das instanciações de um recurso documental, declaradas de qualquer dos lados. */
export function instantiationsOf(graph: EntityGraph, ontology: Ontology, path: string): string[] {
	const direct = new Set(ontology.descendantsOfProperty('hasOrHadInstantiation'));
	const inverse = new Set(ontology.descendantsOfProperty('isOrWasInstantiationOf'));
	const out = new Set<string>();
	for (const e of graph.outgoing(path)) if (direct.has(e.prop)) out.add(e.target);
	for (const e of graph.incoming(path)) if (inverse.has(e.prop)) out.add(e.source);
	return [...out];
}
