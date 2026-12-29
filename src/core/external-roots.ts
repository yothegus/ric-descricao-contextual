/**
 * Raízes externas: a nota guarda "acervo:Fotos/1970/catedral.jpg", e cada computador
 * informa em que pasta está "acervo". Módulo puro: lê, compara e monta caminhos do
 * Windows (unidade e rede), do macOS e do Linux, sem acessar o disco. As regras de nome
 * e de caminho são as mesmas do plugin Descrição Arquivística.
 */

/** Caminho absoluto do sistema: Z:\Pasta, \\SERVIDOR\Pasta ou /pasta. */
export interface NativePath {
	readonly kind: 'drive' | 'unc' | 'posix';
	/** "Z:", "SERVIDOR" ou "" (macOS e Linux). */
	readonly base: string;
	readonly parts: readonly string[];
}

/** Caminho gravado na nota, relativo a uma raiz externa. */
export interface LogicalPath {
	readonly root: string;
	/** Com "/" e sem codificação: o nome como está no disco. */
	readonly path: string;
}

/** O que este computador sabe sobre as raízes externas. */
export interface RootsContext {
	/** Raiz → pasta neste computador, como o usuário a escreveu. */
	readonly dirs: ReadonlyMap<string, string>;
	/** Raiz dos caminhos simples (sem prefixo); ausente, eles não são aceitos. */
	readonly defaultRoot?: string | null;
}

export const NO_ROOTS: RootsContext = { dirs: new Map(), defaultRoot: null };

const ROOT_NAME = /^[a-z][a-z0-9_-]{1,30}$/;

// Esquemas de endereço conhecidos: não podem ser nome de raiz (uma letra só é unidade do Windows).
const RESERVED: ReadonlySet<string> = new Set(
	'http https file ftp ftps sftp smb nfs ws wss mailto tel sms data blob about javascript app capacitor obsidian vscode zotero urn doi hdl ark info isbn issn'.split(' '),
);

export function isValidRootName(name: string): boolean {
	return ROOT_NAME.test(name) && !RESERVED.has(name);
}

/** Pastas e arquivo do caminho, sem vazios nem "."; null se houver "..", que poderia sair da raiz. */
function splitPath(path: string): string[] | null {
	const parts = path.split('/').filter((p) => p !== '' && p !== '.');
	return parts.includes('..') ? null : parts;
}

function fromFileUri(text: string): NativePath | null {
	try {
		const u = new URL(text.replace(/ /g, '%20'));
		// com "?" ou "#" soltos não dá para saber se são do nome do arquivo
		if (u.protocol !== 'file:' || u.search || u.hash || u.pathname.startsWith('//')) return null;
		const parts = splitPath(decodeURIComponent(u.pathname));
		if (!parts) return null;
		if (u.host) return { kind: 'unc', base: decodeURIComponent(u.host), parts };
		return /^[A-Za-z]:$/.test(parts[0] ?? '') ? { kind: 'drive', base: parts[0] ?? '', parts: parts.slice(1) } : { kind: 'posix', base: '', parts };
	} catch {
		return null;
	}
}

/** Lê um caminho absoluto do sistema (com \ ou /) ou um endereço file://. */
export function readNativePath(raw: string): NativePath | null {
	const text = raw.trim().replace(/\\/g, '/');
	if (/^file:/i.test(text)) return fromFileUri(text);
	const drive = /^([A-Za-z]:)(?:\/(.*))?$/.exec(text);
	if (drive) {
		const parts = splitPath(drive[2] ?? '');
		return parts && { kind: 'drive', base: drive[1] ?? '', parts };
	}
	// "//./" e "//?/" são caminhos de dispositivo do Windows, não servidores
	const unc = /^\/\/([^/\s?#%:]+)\/(.+)$/.exec(text);
	if (unc) {
		const parts = splitPath(unc[2] ?? '');
		return parts?.length && unc[1] !== '.' ? { kind: 'unc', base: unc[1] ?? '', parts } : null;
	}
	if (!/^\/[^/]/.test(text)) return null;
	const parts = splitPath(text);
	return parts?.length ? { kind: 'posix', base: '', parts } : null;
}

/** Endereço file:// do caminho, com espaços, acentos, %, # e ? codificados. */
export function nativeToUri(p: NativePath): string | null {
	const start = p.kind === 'unc' ? `file://${p.base}/` : p.kind === 'drive' ? `file:///${p.base}/` : 'file:///';
	try {
		return new URL(start + p.parts.map(encodeURIComponent).join('/')).href;
	} catch {
		return null;
	}
}

/** Caminho como o sistema operacional o escreve, para abrir e ler o arquivo. */
export function nativeToOsPath(p: NativePath): string {
	if (p.kind === 'posix') return '/' + p.parts.join('/');
	return `${p.kind === 'unc' ? '\\\\' : ''}${p.base}\\${p.parts.join('\\')}`;
}

/** Caminho absoluto com "/", como vai para a nota. */
export function nativeToNote(p: NativePath): string {
	return `${p.kind === 'unc' ? '//' : ''}${p.base}/${p.parts.join('/')}`;
}

/** Lê "raiz:pasta/arquivo" (com \ ou /); null se não for essa a forma ou se o caminho tiver "..". */
export function readLogicalPath(text: string): LogicalPath | null {
	const m = /^([A-Za-z][A-Za-z0-9_-]*):(\S.*)$/.exec(text.trim());
	const root = m?.[1]?.toLowerCase() ?? '';
	const path = (m?.[2] ?? '').replace(/\\/g, '/');
	if (!isValidRootName(root) || path.startsWith('//')) return null;
	return logicalPath(root, path);
}

function logicalPath(root: string, path: string): LogicalPath | null {
	const parts = splitPath(path);
	if (!parts?.length || nativeToUri({ kind: 'posix', base: '', parts }) === null) return null;
	return { root, path: parts.join('/') };
}

/** Lê "pasta/arquivo.ext", sem prefixo, como relativo à raiz padrão. */
export function readPlainPath(text: string, defaultRoot: string | null | undefined): LogicalPath | null {
	if (!defaultRoot || !isValidRootName(defaultRoot)) return null;
	const path = text.trim().replace(/\\/g, '/');
	// precisa parecer arquivo: ter pasta ou extensão, e não ser caminho absoluto nem endereço
	if (path.startsWith('/') || /^[A-Za-z][A-Za-z0-9+.-]*:/.test(path) || !(path.includes('/') || /\.[A-Za-z0-9]{1,8}$/.test(path))) return null;
	return logicalPath(defaultRoot, path);
}

export function logicalToNote(l: LogicalPath): string {
	return `${l.root}:${l.path}`;
}

/** Pasta de uma raiz neste computador; null se não houver ou se o texto não for caminho absoluto. */
export function readRootDir(text: string | undefined): NativePath | null {
	const dir = text ? readNativePath(text) : null;
	return dir && nativeToUri(dir) !== null ? dir : null;
}

/** Arquivo de um caminho lógico neste computador; null se a raiz não tiver pasta aqui. */
export function resolveLogical(l: LogicalPath, roots: RootsContext): NativePath | null {
	const dir = readRootDir(roots.dirs.get(l.root));
	return dir && { ...dir, parts: [...dir.parts, ...l.path.split('/')] };
}

/** Partes do arquivo abaixo da pasta, ou null se ele estiver fora dela. */
function partsBelow(file: NativePath, dir: NativePath): readonly string[] | null {
	if (file.kind !== dir.kind || file.parts.length <= dir.parts.length) return null;
	// Windows e rede não diferenciam maiúsculas; NFC iguala acentos compostos e decompostos (macOS)
	const fold = (t: string) => (dir.kind === 'posix' ? t.normalize('NFC') : t.normalize('NFC').toLowerCase());
	if (fold(file.base) !== fold(dir.base)) return null;
	return dir.parts.every((p, i) => fold(p) === fold(file.parts[i] ?? '')) ? file.parts.slice(dir.parts.length) : null;
}

/** Caminho relativo à raiz que contém o arquivo; entre raízes aninhadas, a mais próxima dele. */
export function relativize(file: NativePath, roots: RootsContext): LogicalPath | null {
	let best: { root: string; parts: readonly string[] } | null = null;
	for (const [root, text] of roots.dirs) {
		const dir = readRootDir(text);
		const parts = dir && partsBelow(file, dir);
		if (parts && (!best || parts.length < best.parts.length)) best = { root, parts };
	}
	if (!best) return null;
	const logical: LogicalPath = { root: best.root, path: best.parts.join('/') };
	// relê o resultado: nome que não volta igual fica com o caminho absoluto
	return readLogicalPath(logicalToNote(logical))?.path === logical.path ? logical : null;
}

/** Nomes de raiz válidos e sem repetição, a partir de um valor lido de data.json. */
export function cleanRootNames(value: unknown): string[] {
	if (!Array.isArray(value)) return [];
	return [...new Set(value.filter((n): n is string => typeof n === 'string' && isValidRootName(n)))];
}

/** Endereço que a página carrega em <img>, <audio> e <video>; null em pasta de rede, que esse caminho não alcança. */
export function resourceAddress(fileUri: string, prefix: string): string | null {
	const u = new URL(fileUri);
	return u.host ? null : prefix + u.pathname.replace(/^\/+/, '');
}
