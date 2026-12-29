/**
 * Modelo de dados das entidades RiC no cofre (vault).
 *
 * Convenção de armazenamento (uma nota Markdown por entidade):
 *   ric_class   classe RiC-O (nome local, ex. "Record")           — obrigatório
 *   ric_id      UUID persistente da entidade                        — obrigatório, imutável
 *   ric_iri     IRI externo opcional (substitui o IRI gerado)
 *   ric_status  estado do fluxo de descrição (metadado de controle, não exportado)
 *   ric_objetos_digitais  endereços dos arquivos de uma instanciação (só ela)
 *   rico_<p>    valor da propriedade RiC-O <p> (literal ou lista de links [[...]])
 *
 * As chaves `rico_` correspondem 1:1 às propriedades do RiC-O 1.1, o que torna a
 * tradução para triplas direta e mantém as notas legíveis por Dataview e Bases.
 */

export const KEY_CLASS = 'ric_class';
export const KEY_ID = 'ric_id';
export const KEY_IRI = 'ric_iri';
export const KEY_STATUS = 'ric_status';
/** Endereços do objeto digital: controle local; só os da internet são exportados (rdfs:seeAlso). */
export const KEY_OBJECTS = 'ric_objetos_digitais';
export const PROP_PREFIX = 'rico_';

export const DESCRIPTION_STATUSES = ['rascunho', 'em descrição', 'em revisão', 'aprovada', 'publicada'] as const;

export function propKey(prop: string): string {
	return PROP_PREFIX + prop;
}

export function propFromKey(key: string): string | null {
	return key.startsWith(PROP_PREFIX) && key.length > PROP_PREFIX.length ? key.slice(PROP_PREFIX.length) : null;
}

export interface LinkRef {
	/** Valor original gravado no frontmatter. */
	raw: string;
	/** Caminho do link (sem alias nem subcaminho). */
	linkpath: string;
	display?: string;
	/** true quando o valor não estava escrito como link ([[...]]). */
	bare: boolean;
	/** Caminho da nota de destino resolvida, ou null se não resolvida. */
	targetPath: string | null;
}

export interface EntitySnapshot {
	path: string;
	basename: string;
	cls: string | null;
	id: string | null;
	iri: string | null;
	status: string | null;
	/** Endereços de objetos digitais, como gravados na nota. */
	objects: string[];
	/** Propriedades de dados (datatype): nome local → valores. */
	literals: Map<string, string[]>;
	/** Propriedades de objeto: nome local → links. */
	links: Map<string, LinkRef[]>;
	/** Chaves rico_* que não correspondem a nenhuma propriedade do RiC-O. */
	unknownKeys: string[];
	/** Propriedades de dados gravadas como link, ou de objeto gravadas como texto. */
	kindMismatches: string[];
}

export function displayName(e: EntitySnapshot): string {
	const name = e.literals.get('name')?.[0] ?? e.literals.get('title')?.[0] ?? e.literals.get('expressedDate')?.[0];
	return name && name.trim() ? name : e.basename;
}
