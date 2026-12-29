/**
 * Tipos dos dados brutos gerados a partir do RiC-O 1.1 e das estruturas
 * derivadas usadas pelo plugin. Este módulo não depende da API do Obsidian.
 */

/** Direção de uma propriedade-atalho em relação à classe de Relação n-ária. */
export type ChainDirection =
	| 'st' // sujeito = origem, objeto = alvo
	| 'ts' // sujeito = alvo, objeto = origem
	| 'sym' // relação simétrica (relationConnects)
	| 'sd' // sujeito = origem, objeto = data da relação
	| 'td' // sujeito = alvo, objeto = data da relação
	| 'ds' // sujeito = data, objeto = origem
	| 'dt'; // sujeito = data, objeto = alvo

export interface RawClass {
	n: string;
	en: string;
	fr: string;
	es: string;
	c: string;
	cm: string;
	sup: string[];
}

export interface RawDatatypeProperty {
	n: string;
	en: string;
	fr: string;
	es: string;
	c: string;
	cm: string;
	sup: string[];
	dom: string[];
	rng: string;
}

export interface RawObjectProperty {
	n: string;
	en: string;
	fr: string;
	es: string;
	c: string;
	cm: string;
	sup: string[];
	dom: string[];
	rng: string[];
	inv?: string;
	chr?: string[];
	chain?: { rel: string; dir: ChainDirection };
}

/** Natureza do valor literal, usada no formulário e na serialização RDF. */
export type LiteralKind = 'text' | 'longtext' | 'code' | 'date' | 'number' | 'integer';

export interface OntologyClass {
	name: string;
	label: string;
	labels: Record<string, string>;
	comment: string;
	ricCm: string;
	superClasses: string[];
	/** true para subclasses de rico:Relation (relações n-árias). */
	isRelation: boolean;
	/** true para subclasses de rico:Type / rico:Concept (valores controlados). */
	isConcept: boolean;
}

export interface OntologyDatatypeProperty {
	kind: 'datatype';
	name: string;
	label: string;
	labels: Record<string, string>;
	comment: string;
	ricCm: string;
	superProperties: string[];
	domain: string[];
	range: string;
	literal: LiteralKind;
}

export interface OntologyObjectProperty {
	kind: 'object';
	name: string;
	label: string;
	labels: Record<string, string>;
	comment: string;
	ricCm: string;
	superProperties: string[];
	domain: string[];
	range: string[];
	inverse?: string;
	symmetric: boolean;
	transitive: boolean;
	chain?: { rel: string; dir: ChainDirection };
	/** Propriedades de uso técnico (proxies, transitivas, internas das relações n-árias). */
	advanced: boolean;
}

export type OntologyProperty = OntologyDatatypeProperty | OntologyObjectProperty;
