/**
 * Validação das descrições contra o RiC-O 1.1 (classes, domínios e alcances) e
 * contra as recomendações do RiC-CM/RiC-AG. Módulo puro.
 */
import { categoryOf, profileFor } from '../ontology/profiles';
import type { Ontology } from '../ontology/ontology';
import { isNormalizedDate } from './dates';
import { digitalObjectRole, parseDigitalObject } from './digital-object';
import { type RootsContext, readRootDir } from './external-roots';
import type { EntityGraph } from './graph';
import { isUuid } from './ids';
import { type EntitySnapshot, KEY_CLASS, KEY_ID, KEY_OBJECTS, displayName, propKey } from './model';

export type Severity = 'erro' | 'aviso' | 'info';

export interface Issue {
	severity: Severity;
	code: string;
	path: string;
	prop?: string;
	message: string;
}

const DATE_LITERAL_PROPS = new Set(['normalizedDateValue']);

/**
 * Propriedades diretas que as relações qualificadas (n-árias) ligadas a esta
 * entidade já expressam, pelas cadeias de propriedades do RiC-O. Ex.: uma
 * rico:CreationRelation com origem no documento equivale a rico:hasCreator.
 */
export function qualifiedProperties(path: string, graph: EntityGraph, ontology: Ontology): Set<string> {
	const out = new Set<string>();
	for (const edge of graph.incoming(path)) {
		const cls = graph.get(edge.source)?.cls;
		if (!cls || !ontology.isRelationClass(cls)) continue;
		const dir = edge.prop === 'relationHasSource' ? 'st' : edge.prop === 'relationHasTarget' ? 'ts' : edge.prop === 'relationConnects' ? 'sym' : null;
		if (dir) for (const m of ontology.shortcutsFor(cls)) if (m.dir === dir) out.add(m.property);
	}
	return out;
}

/**
 * `roots` é o que este computador sabe das raízes externas; sem ele, não se avisa de
 * raiz sem pasta (a nota está certa, falta só configurar o computador).
 */
export function validateEntity(e: EntitySnapshot, graph: EntityGraph, ontology: Ontology, roots?: RootsContext): Issue[] {
	const issues: Issue[] = [];
	const push = (severity: Severity, code: string, message: string, prop?: string) =>
		issues.push({ severity, code, path: e.path, prop, message });

	if (!e.cls) {
		push('erro', 'E001', `Classe RiC ausente (propriedade ${KEY_CLASS}).`);
		return issues;
	}
	if (!ontology.hasClass(e.cls)) {
		push('erro', 'E001', `Classe "${e.cls}" não existe no RiC-O 1.1.`);
		return issues;
	}
	const cls = e.cls;
	const clsLabel = ontology.classLabel(cls);
	if (!e.id) push('erro', 'E002', `Identificador persistente ausente (propriedade ${KEY_ID}).`);
	else if (!isUuid(e.id)) push('aviso', 'E002', `O identificador persistente "${e.id}" não é um UUID.`);

	for (const key of e.unknownKeys) push('aviso', 'E010', `"${propKey(key)}" não corresponde a nenhuma propriedade do RiC-O 1.1.`, key);
	for (const prop of new Set(e.kindMismatches)) {
		const def = ontology.getProperty(prop);
		if (def?.kind === 'datatype') push('aviso', 'E016', `"${def.label}" é um atributo textual, mas contém um link.`, prop);
		else if (def) push('aviso', 'E016', `"${def.label}" é uma relação: o valor deveria ser um link [[...]].`, prop);
	}

	for (const prop of e.literals.keys()) {
		const def = ontology.getDatatypeProperty(prop);
		if (!def) continue;
		if (!ontology.domainAccepts(prop, cls)) {
			push('erro', 'E011', `O atributo "${def.label}" (rico:${prop}) não se aplica a ${clsLabel}.`, prop);
		}
		if (def.literal === 'date' || DATE_LITERAL_PROPS.has(prop)) {
			for (const v of e.literals.get(prop) ?? []) {
				if (!isNormalizedDate(v)) {
					push('aviso', 'E020', `"${v}" em "${def.label}" não está em forma normalizada (ISO 8601/EDTF, ex. 1890-05-12, 1920/1929, 1650~). Use "Data expressa" para formas livres.`, prop);
				}
			}
		}
		if (def.literal === 'number' || def.literal === 'integer') {
			for (const v of e.literals.get(prop) ?? []) {
				const ok = def.literal === 'integer' ? /^-?\d+$/.test(v.trim()) : !Number.isNaN(Number(v.replace(',', '.')));
				if (!ok) push('aviso', 'E021', `"${v}" em "${def.label}" deveria ser numérico.`, prop);
			}
		}
	}

	for (const [prop, refs] of e.links) {
		const def = ontology.getObjectProperty(prop);
		if (!def) continue;
		if (!ontology.domainAccepts(prop, cls)) {
			push('erro', 'E012', `A relação "${def.label}" (rico:${prop}) não se aplica a ${clsLabel}.`, prop);
		}
		for (const ref of refs) {
			if (!ref.targetPath) {
				push('aviso', 'E013', `Link não resolvido em "${def.label}": ${ref.raw}.`, prop);
				continue;
			}
			const target = graph.get(ref.targetPath);
			if (!target?.cls) {
				push('aviso', 'E014', `"${ref.linkpath}" (em "${def.label}") não é uma entidade RiC descrita.`, prop);
				continue;
			}
			if (!ontology.hasClass(target.cls)) continue;
			if (!ontology.rangeAccepts(prop, target.cls)) {
				const expected = def.range.map((r) => ontology.classLabel(r)).join(' ou ');
				push('erro', 'E015', `"${displayName(target)}" é ${ontology.classLabel(target.cls)}, mas "${def.label}" exige ${expected}.`, prop);
			}
		}
	}

	if (e.objects.length && digitalObjectRole(ontology, cls) !== 'own') {
		push('aviso', 'E030', `Objeto digital informado em ${clsLabel}: no RiC, o arquivo pertence à instanciação do documento.`, KEY_OBJECTS);
	}
	const missingRoots = new Set<string>();
	for (const raw of e.objects) {
		const object = parseDigitalObject(raw, roots);
		if (!object) push('aviso', 'E031', `Endereço de objeto digital não reconhecido: ${raw}.`, KEY_OBJECTS);
		else if (roots && object.logical && !readRootDir(roots.dirs.get(object.logical.root))) missingRoots.add(object.logical.root);
	}
	if (missingRoots.size) {
		push('aviso', 'E032', `Raiz externa sem pasta neste computador: ${[...missingRoots].join(', ')}. A nota está certa; informe a pasta nas configurações do plugin.`, KEY_OBJECTS);
	}

	// Recomendações do perfil (RiC-AG: nome e identificador são especialmente úteis)
	const profile = profileFor(ontology, cls);
	const qualified = qualifiedProperties(e.path, graph, ontology);
	for (const spec of [...profile.fields, ...profile.relations]) {
		if (!spec.recommended) continue;
		const has = e.literals.has(spec.p) || e.links.has(spec.p) || qualified.has(spec.p);
		if (has) continue;
		const def = ontology.getProperty(spec.p);
		if (!def) continue;
		if (def.kind === 'object') {
			const inv = ontology.inverseOf(spec.p);
			if (inv && graph.incoming(e.path).some((edge) => edge.prop === inv)) continue;
		}
		push('info', 'R001', `Recomendado: "${spec.label ?? def.label}".`, spec.p);
	}

	// RiC-AG: todo documento ou parte de documento tem ou teve ao menos uma instanciação
	if (cls === 'Record' || cls === 'RecordPart') {
		const instProps = ontology.descendantsOfProperty('hasOrHadInstantiation');
		const instInverse = ontology.descendantsOfProperty('isOrWasInstantiationOf');
		if (!graph.hasEdge(e.path, instProps, instInverse) && !instProps.some((p) => qualified.has(p))) {
			push('info', 'R002', 'Nenhuma instanciação ligada (RiC-AG: todo documento tem ou teve ao menos uma instanciação).');
		}
	}

	// Proveniência dos recursos documentais
	if (ontology.isSubclassOf(cls, 'RecordResource')) {
		const out = [...e.links.keys()].some((p) => categoryOf(ontology, p) === 'provenance');
		const inc = graph.incoming(e.path).some((edge) => categoryOf(ontology, edge.prop) === 'provenance');
		const viaSet = [...(e.links.get('isOrWasIncludedIn') ?? []), ...(e.links.get('isOrWasConstituentOf') ?? [])].length > 0;
		const viaQualified = [...qualified].some((p) => categoryOf(ontology, p) === 'provenance' || p === 'isOrWasIncludedIn');
		if (!out && !inc && !viaSet && !viaQualified) {
			push('info', 'R003', 'Sem proveniência: nenhum produtor, acumulador ou atividade relacionada, nem conjunto superior.');
		}
	}

	// Relações qualificadas: extremidades obrigatórias
	if (ontology.isRelationClass(cls)) {
		const sym = ontology.shortcutsFor(cls).some((s) => s.dir === 'sym');
		if (sym) {
			if ((e.links.get('relationConnects') ?? []).length < 2) push('erro', 'R005', 'Relação simétrica deve ligar ao menos duas entidades.');
		} else {
			if (!e.links.has('relationHasSource')) push('erro', 'R005', 'Relação qualificada sem origem (relação tem origem).');
			if (!e.links.has('relationHasTarget')) push('erro', 'R005', 'Relação qualificada sem alvo (relação tem alvo).');
		}
	}
	return issues;
}

export function validateGraph(graph: EntityGraph, ontology: Ontology, roots?: RootsContext): Issue[] {
	const issues: Issue[] = [];
	for (const [id, list] of graph.duplicates()) {
		for (const e of list) {
			issues.push({
				severity: 'erro',
				code: 'E003',
				path: e.path,
				message: `Identificador persistente ${id} repetido em ${list.length} notas (provável cópia de nota).`,
			});
		}
	}
	for (const e of graph.described()) issues.push(...validateEntity(e, graph, ontology, roots));
	return issues;
}

export function countBySeverity(issues: Issue[]): Record<Severity, number> {
	const out: Record<Severity, number> = { erro: 0, aviso: 0, info: 0 };
	for (const i of issues) out[i.severity]++;
	return out;
}
