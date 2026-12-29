/**
 * Serviço de ontologia: consulta à hierarquia de classes do RiC-O 1.1, aos
 * domínios e alcances das propriedades, às inversas e às correspondências entre
 * propriedades-atalho e classes de relação n-ária. Módulo puro (sem Obsidian).
 */
import { ADVANCED_LABELS_PT, DATATYPE_COMMENTS_PT, OBJECT_COMMENTS_PT } from './comments-pt';
import { CLASS_LABELS_PT, DATATYPE_LABELS_PT, OBJECT_LABELS_PT } from './labels-pt';
import { RICO_CLASSES, RICO_DATATYPE_PROPERTIES, RICO_OBJECT_PROPERTIES } from './rico-data';
import type {
	ChainDirection,
	LiteralKind,
	OntologyClass,
	OntologyDatatypeProperty,
	OntologyObjectProperty,
	OntologyProperty,
} from './types';

export const RICO_NS = 'https://www.ica.org/standards/RiC/ontology#';

const LONG_TEXT = new Set([
	'accruals',
	'authenticityNote',
	'generalDescription',
	'history',
	'integrityNote',
	'note',
	'physicalCharacteristicsNote',
	'qualityOfRepresentationNote',
	'scopeAndContent',
	'sentimentOrEmotionExpressed',
	'structure',
	'recordResourceStructure',
	'instantiationStructure',
	'technicalCharacteristics',
	'conditionsOfAccess',
	'conditionsOfUse',
	'relationSource',
	'recordResourceSourceOfInformation',
]);

const CODE_VALUES = new Set([
	'identifier',
	'classification',
	'geographicalCoordinates',
	'normalizedValue',
	'referenceSystem',
	'geodesicSystem',
	'altimetricSystem',
]);

const NUMBER_VALUES = new Set(['quantity', 'altitude', 'latitude', 'longitude', 'height', 'width', 'length', 'measure']);
const INTEGER_VALUES = new Set(['rankInHierarchy', 'rankInSequence']);

const ADVANCED_PROPERTY = /(^proxy|Proxy|Transitive$|^thingIs|^relationConnects$|^relationHasContext$)/;

function literalKindFor(name: string): LiteralKind {
	if (LONG_TEXT.has(name)) return 'longtext';
	if (CODE_VALUES.has(name)) return 'code';
	if (INTEGER_VALUES.has(name)) return 'integer';
	if (NUMBER_VALUES.has(name)) return 'number';
	if (name === 'normalizedDateValue' || name === 'date' || /Date$/.test(name)) return 'date';
	return 'text';
}

export interface ShortcutMapping {
	property: string;
	dir: ChainDirection;
}

export class Ontology {
	readonly classes = new Map<string, OntologyClass>();
	readonly properties = new Map<string, OntologyProperty>();
	private readonly ancestorsCache = new Map<string, Set<string>>();
	private readonly descendantsCache = new Map<string, string[]>();
	private readonly inverseMap = new Map<string, string>();
	private readonly shortcutsByRelation = new Map<string, ShortcutMapping[]>();
	private readonly subPropertyCache = new Map<string, string[]>();

	constructor() {
		for (const c of RICO_CLASSES) {
			this.classes.set(c.n, {
				name: c.n,
				label: CLASS_LABELS_PT[c.n] ?? c.en,
				labels: { en: c.en, fr: c.fr, es: c.es, pt: CLASS_LABELS_PT[c.n] ?? '' },
				comment: c.c,
				ricCm: c.cm,
				superClasses: c.sup,
				isRelation: false,
				isConcept: false,
			});
		}
		for (const cls of this.classes.values()) {
			const anc = this.ancestors(cls.name);
			cls.isRelation = anc.has('Relation');
			cls.isConcept = !cls.isRelation && (anc.has('Type') || anc.has('Concept'));
		}
		for (const p of RICO_DATATYPE_PROPERTIES) {
			const prop: OntologyDatatypeProperty = {
				kind: 'datatype',
				name: p.n,
				label: DATATYPE_LABELS_PT[p.n] ?? p.en,
				labels: { en: p.en, fr: p.fr, es: p.es, pt: DATATYPE_LABELS_PT[p.n] ?? '' },
				comment: p.c,
				ricCm: p.cm,
				superProperties: p.sup,
				domain: p.dom,
				range: p.rng,
				literal: literalKindFor(p.n),
			};
			this.properties.set(p.n, prop);
		}
		for (const p of RICO_OBJECT_PROPERTIES) {
			const prop: OntologyObjectProperty = {
				kind: 'object',
				name: p.n,
				label: OBJECT_LABELS_PT[p.n] ?? ADVANCED_LABELS_PT[p.n] ?? p.en,
				labels: { en: p.en, fr: p.fr, es: p.es, pt: OBJECT_LABELS_PT[p.n] ?? ADVANCED_LABELS_PT[p.n] ?? '' },
				comment: p.c,
				ricCm: p.cm,
				superProperties: p.sup,
				domain: p.dom,
				range: p.rng,
				inverse: p.inv,
				symmetric: (p.chr ?? []).includes('SymmetricProperty'),
				transitive: (p.chr ?? []).includes('TransitiveProperty'),
				chain: p.chain,
				advanced: ADVANCED_PROPERTY.test(p.n),
			};
			this.properties.set(p.n, prop);
			if (p.inv) {
				this.inverseMap.set(p.n, p.inv);
				if (!this.inverseMap.has(p.inv)) this.inverseMap.set(p.inv, p.n);
			}
			if (p.chain) {
				const list = this.shortcutsByRelation.get(p.chain.rel) ?? [];
				list.push({ property: p.n, dir: p.chain.dir });
				this.shortcutsByRelation.set(p.chain.rel, list);
			}
		}
	}

	hasClass(name: string): boolean {
		return this.classes.has(name);
	}

	getClass(name: string): OntologyClass | undefined {
		return this.classes.get(name);
	}

	getProperty(name: string): OntologyProperty | undefined {
		return this.properties.get(name);
	}

	getObjectProperty(name: string): OntologyObjectProperty | undefined {
		const p = this.properties.get(name);
		return p && p.kind === 'object' ? p : undefined;
	}

	getDatatypeProperty(name: string): OntologyDatatypeProperty | undefined {
		const p = this.properties.get(name);
		return p && p.kind === 'datatype' ? p : undefined;
	}

	classLabel(name: string): string {
		return this.classes.get(name)?.label ?? name;
	}

	propertyLabel(name: string): string {
		return this.properties.get(name)?.label ?? name;
	}

	/**
	 * Definição em português de uma propriedade, exibida ao passar o mouse. Para as
	 * que o RiC-O define só como "inversa de X", explica a relação X.
	 */
	definition(name: string): string {
		const own = DATATYPE_COMMENTS_PT[name] ?? OBJECT_COMMENTS_PT[name];
		if (own) return own;
		const inverse = this.inverseOf(name);
		const base = inverse ? OBJECT_COMMENTS_PT[inverse] : undefined;
		return inverse && base ? `Inversa de “${this.propertyLabel(inverse)}”. A relação de origem: ${base.charAt(0).toLowerCase()}${base.slice(1)}` : '';
	}

	/** Conjunto de superclasses (transitivo), incluindo a própria classe. */
	ancestors(name: string): Set<string> {
		const cached = this.ancestorsCache.get(name);
		if (cached) return cached;
		const out = new Set<string>([name]);
		const stack = [name];
		while (stack.length) {
			const cur = stack.pop() as string;
			for (const sup of this.classes.get(cur)?.superClasses ?? []) {
				if (!out.has(sup)) {
					out.add(sup);
					stack.push(sup);
				}
			}
		}
		if (name !== 'Thing' && this.classes.has(name)) out.add('Thing');
		this.ancestorsCache.set(name, out);
		return out;
	}

	isSubclassOf(name: string, ancestor: string): boolean {
		return this.ancestors(name).has(ancestor);
	}

	/** Subclasses (transitivas) de uma classe, incluindo ela mesma. */
	descendants(name: string): string[] {
		const cached = this.descendantsCache.get(name);
		if (cached) return cached;
		const out: string[] = [];
		for (const cls of this.classes.keys()) {
			if (this.isSubclassOf(cls, name)) out.push(cls);
		}
		this.descendantsCache.set(name, out);
		return out;
	}

	/** Verdadeiro se uma instância de `cls` pode ser sujeito da propriedade. */
	domainAccepts(propName: string, cls: string): boolean {
		const p = this.properties.get(propName);
		if (!p) return false;
		if (p.domain.length === 0) return true;
		const anc = this.ancestors(cls);
		return p.domain.some((d) => anc.has(d));
	}

	/** Verdadeiro se uma instância de `cls` pode ser objeto da propriedade de objeto. */
	rangeAccepts(propName: string, cls: string): boolean {
		const p = this.getObjectProperty(propName);
		if (!p) return false;
		if (p.range.length === 0) return true;
		const anc = this.ancestors(cls);
		return p.range.some((r) => anc.has(r));
	}

	/** Classes concretas aceitas no alcance de uma propriedade de objeto. */
	rangeClasses(propName: string): string[] {
		const p = this.getObjectProperty(propName);
		if (!p) return [];
		const set = new Set<string>();
		for (const r of p.range.length ? p.range : ['Thing']) {
			for (const d of this.descendants(r)) set.add(d);
		}
		return [...set];
	}

	datatypePropertiesFor(cls: string): OntologyDatatypeProperty[] {
		const out: OntologyDatatypeProperty[] = [];
		for (const p of this.properties.values()) {
			if (p.kind === 'datatype' && this.domainAccepts(p.name, cls)) out.push(p);
		}
		return out.sort((a, b) => a.label.localeCompare(b.label, 'pt-BR'));
	}

	objectPropertiesFor(cls: string, includeAdvanced = false): OntologyObjectProperty[] {
		const out: OntologyObjectProperty[] = [];
		for (const p of this.properties.values()) {
			if (p.kind !== 'object') continue;
			if (!includeAdvanced && p.advanced) continue;
			if (this.domainAccepts(p.name, cls)) out.push(p);
		}
		return out.sort((a, b) => a.label.localeCompare(b.label, 'pt-BR'));
	}

	inverseOf(propName: string): string | undefined {
		const p = this.getObjectProperty(propName);
		if (p?.symmetric) return propName;
		return this.inverseMap.get(propName);
	}

	/** Propriedades-atalho derivadas de uma classe de relação n-ária. */
	shortcutsFor(relationClass: string): ShortcutMapping[] {
		return this.shortcutsByRelation.get(relationClass) ?? [];
	}

	/**
	 * Classe de relação n-ária que corresponde a uma propriedade-atalho, com a
	 * direção (sujeito como origem, como alvo, ou relação simétrica). Quando a
	 * própria propriedade não declara cadeia, herda a da superpropriedade mais
	 * próxima que a declare.
	 */
	relationClassFor(propName: string, seen = new Set<string>()): { rel: string; dir: 'st' | 'ts' | 'sym' } | undefined {
		if (seen.has(propName)) return undefined;
		seen.add(propName);
		const p = this.getObjectProperty(propName);
		if (!p) return undefined;
		if (p.chain && (p.chain.dir === 'st' || p.chain.dir === 'ts' || p.chain.dir === 'sym')) {
			return { rel: p.chain.rel, dir: p.chain.dir };
		}
		for (const sup of p.superProperties) {
			const found = this.relationClassFor(sup, seen);
			if (found) return found;
		}
		return undefined;
	}

	/** Subpropriedades (transitivas) de uma propriedade, incluindo ela mesma. */
	descendantsOfProperty(name: string): string[] {
		const cached = this.subPropertyCache.get(name);
		if (cached) return cached;
		const out = new Set<string>([name]);
		let grew = true;
		while (grew) {
			grew = false;
			for (const p of this.properties.values()) {
				if (out.has(p.name)) continue;
				if (p.superProperties.some((s) => out.has(s))) {
					out.add(p.name);
					grew = true;
				}
			}
		}
		const list = [...out];
		this.subPropertyCache.set(name, list);
		return list;
	}

	isRelationClass(cls: string): boolean {
		return this.classes.get(cls)?.isRelation ?? false;
	}

	isConceptClass(cls: string): boolean {
		return this.classes.get(cls)?.isConcept ?? false;
	}

	iri(localName: string): string {
		return RICO_NS + localName;
	}
}

let singleton: Ontology | null = null;

/** Instância única (a construção indexa ~600 componentes; é feita sob demanda). */
export function getOntology(): Ontology {
	if (!singleton) singleton = new Ontology();
	return singleton;
}
