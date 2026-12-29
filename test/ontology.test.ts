import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getOntology } from '../src/ontology/ontology';
import { CLASS_GROUPS, PROFILES, categoryOf, profileFor } from '../src/ontology/profiles';
import { SEED_VOCABULARIES } from '../src/ontology/vocabularies';

const o = getOntology();

test('carrega as 107 classes e 75+ propriedades do RiC-O 1.1', () => {
	assert.equal(o.classes.size, 107);
	assert.ok([...o.properties.values()].filter((p) => p.kind === 'datatype').length === 75);
	assert.ok([...o.properties.values()].filter((p) => p.kind === 'object').length > 400);
});

test('hierarquia de classes (RiC-CM 2.1)', () => {
	assert.ok(o.isSubclassOf('Record', 'RecordResource'));
	assert.ok(o.isSubclassOf('CorporateBody', 'Group'));
	assert.ok(o.isSubclassOf('CorporateBody', 'Agent'));
	assert.ok(o.isSubclassOf('Activity', 'Event'));
	assert.ok(o.isSubclassOf('Mandate', 'Rule'));
	assert.ok(o.isSubclassOf('CreationRelation', 'Relation'));
	assert.ok(!o.isSubclassOf('Instantiation', 'RecordResource'));
	assert.ok(o.isRelationClass('CreationRelation'));
	assert.ok(o.isConceptClass('RecordSetType'));
	assert.ok(o.isConceptClass('Language'));
	assert.ok(!o.isConceptClass('Record'));
});

test('domínio e alcance (RiC-R027 has creator)', () => {
	assert.ok(o.domainAccepts('hasCreator', 'Record'));
	assert.ok(o.domainAccepts('hasCreator', 'Instantiation'));
	assert.ok(!o.domainAccepts('hasCreator', 'Person'));
	assert.ok(o.rangeAccepts('hasCreator', 'CorporateBody'));
	assert.ok(!o.rangeAccepts('hasCreator', 'Record'));
	assert.ok(o.domainAccepts('name', 'Place'), 'atributos de Thing valem para todas as classes');
	assert.ok(!o.domainAccepts('scopeAndContent', 'Person'));
});

test('inversas e propriedades simétricas', () => {
	assert.equal(o.inverseOf('hasCreator'), 'isCreatorOf');
	assert.equal(o.inverseOf('isCreatorOf'), 'hasCreator');
	assert.equal(o.inverseOf('includesOrIncluded'), 'isOrWasIncludedIn');
	assert.equal(o.inverseOf('hasSibling'), 'hasSibling');
});

test('correspondência atalho ↔ relação n-ária (cadeias de propriedades)', () => {
	assert.deepEqual(o.relationClassFor('hasCreator'), { rel: 'CreationRelation', dir: 'st' });
	assert.deepEqual(o.relationClassFor('isCreatorOf'), { rel: 'CreationRelation', dir: 'ts' });
	assert.deepEqual(o.relationClassFor('includesOrIncluded'), { rel: 'WholePartRelation', dir: 'st' });
	assert.deepEqual(o.relationClassFor('isOrWasIncludedIn'), { rel: 'WholePartRelation', dir: 'ts' });
	assert.deepEqual(o.relationClassFor('hasSibling'), { rel: 'SiblingRelation', dir: 'sym' });
	const creation = o.shortcutsFor('CreationRelation').map((m) => `${m.property}:${m.dir}`).sort();
	assert.deepEqual(creation, ['hasCreationDate:sd', 'hasCreator:st', 'isCreationDateOf:ds', 'isCreatorOf:ts']);
});

test('contrato: toda propriedade dos perfis existe e se aplica à classe do perfil', () => {
	for (const [cls, profile] of Object.entries(PROFILES)) {
		assert.ok(o.hasClass(cls), `classe ${cls}`);
		for (const spec of [...profile.fields, ...profile.relations]) {
			const def = o.getProperty(spec.p);
			assert.ok(def, `${cls}: propriedade rico:${spec.p} inexistente`);
			assert.ok(o.domainAccepts(spec.p, cls), `${cls}: rico:${spec.p} fora do domínio`);
		}
	}
});

test('contrato: perfis gerados para relações qualificadas são válidos', () => {
	for (const cls of o.descendants('Relation')) {
		const profile = profileFor(o, cls);
		for (const spec of [...profile.fields, ...profile.relations]) {
			assert.ok(o.getProperty(spec.p), `${cls}: rico:${spec.p}`);
			assert.ok(o.domainAccepts(spec.p, cls), `${cls}: rico:${spec.p} fora do domínio`);
		}
	}
});

test('contrato: campos de valor controlado apontam para classes de vocabulário', () => {
	for (const [cls, profile] of Object.entries(PROFILES)) {
		for (const spec of profile.fields) {
			const def = o.getProperty(spec.p);
			if (def?.kind !== 'object') continue;
			assert.ok(
				def.range.every((r) => o.isConceptClass(r)),
				`${cls}: campo rico:${spec.p} deveria ter alcance em vocabulário (${def.range.join(',')})`,
			);
		}
	}
});

test('contrato: classes dos grupos e vocabulários existem no RiC-O', () => {
	for (const g of CLASS_GROUPS) for (const c of g.classes) assert.ok(o.hasClass(c), c);
	for (const v of SEED_VOCABULARIES) assert.ok(o.isConceptClass(v.cls), v.cls);
});

test('rótulos em português para todas as classes e propriedades não avançadas', () => {
	for (const c of o.classes.values()) assert.ok(c.labels.pt, `classe ${c.name} sem rótulo pt`);
	for (const p of o.properties.values()) {
		if (p.kind === 'object' && p.advanced) continue;
		assert.ok(p.labels.pt, `propriedade ${p.name} sem rótulo pt`);
	}
});

test('categorias de relação (RiC-CM 5.2)', () => {
	assert.equal(categoryOf(o, 'hasCreator'), 'provenance');
	assert.equal(categoryOf(o, 'isCreatorOf'), 'provenance');
	assert.equal(categoryOf(o, 'includesOrIncluded'), 'wholepart');
	assert.equal(categoryOf(o, 'hasOrHadInstantiation'), 'instantiation');
	assert.equal(categoryOf(o, 'hasCreationDate'), 'dates');
	assert.equal(categoryOf(o, 'hasOrHadSubject'), 'subject');
});

// Listas de atributos por entidade do RiC-CM 1.0.1, capítulo 4
const RIC_CM_ATTRIBUTES: Record<string, string> = {
	RecordSet: 'A01 A03 A07 A08 A09 A10 A17 A21 A22 A24 A25 A26 A28 A35 A36 A38 A39 A40 A43',
	Record: 'A03 A07 A08 A09 A10 A17 A21 A22 A24 A25 A26 A28 A35 A38 A39 A40 A43',
	RecordPart: 'A03 A07 A08 A09 A10 A17 A21 A22 A24 A25 A26 A28 A35 A38 A39 A40 A43',
	Instantiation: 'A03 A04 A05 A08 A09 A21 A22 A23 A28 A31 A33 A34 A37 A40 A43',
	Agent: 'A21 A22 A25 A26 A28 A43',
	Person: 'A15 A21 A22 A25 A26 A28 A30 A43',
	Group: 'A15 A21 A22 A25 A26 A28 A43',
	Family: 'A15 A20 A21 A22 A25 A26 A28 A43',
	CorporateBody: 'A12 A15 A21 A22 A25 A26 A28 A43',
	Position: 'A21 A22 A25 A26 A28 A43',
	Mechanism: 'A21 A22 A25 A26 A28 A41 A43',
	Event: 'A18 A21 A22 A28 A43',
	Activity: 'A02 A18 A21 A22 A28 A43',
	Rule: 'A21 A22 A28 A43 A45',
	Mandate: 'A21 A22 A28 A43 A44 A45',
	Date: 'A13 A19 A22 A28 A29 A42 A43',
	Place: 'A11 A21 A22 A27 A28 A32 A43',
};
const codesOf = (cls: string): Set<string> => {
	const profile = profileFor(o, cls);
	const text = [...profile.fields, ...profile.relations].map((f) => `${f.hint ?? ''} ${o.getProperty(f.p)?.ricCm ?? ''}`).join(' ');
	return new Set([...text.matchAll(/RiC-(A\d+)/g)].map((m) => m[1] as string));
};

test('contrato: a janela de cada tipo oferece todos os atributos do RiC-CM para ele', () => {
	for (const [cls, list] of Object.entries(RIC_CM_ATTRIBUTES)) {
		const codes = codesOf(cls);
		assert.deepEqual(
			list.split(' ').filter((c) => !codes.has(c)),
			[],
			`atributos ausentes em ${cls}`,
		);
	}
});

test('contrato: a instanciação não oferece atributo exclusivo de documento ou conjunto', () => {
	const own = new Set((RIC_CM_ATTRIBUTES['Instantiation'] ?? '').split(' '));
	const exclusive = (RIC_CM_ATTRIBUTES['RecordSet'] ?? '').split(' ').filter((c) => !own.has(c));
	const codes = codesOf('Instantiation');
	assert.deepEqual(exclusive.filter((c) => codes.has(c)), []);
	for (const spec of profileFor(o, 'Instantiation').fields) assert.ok(o.domainAccepts(spec.p, 'Instantiation'), spec.p);
});

test('contrato: toda propriedade tem rótulo e definição em português', () => {
	for (const p of o.properties.values()) {
		assert.ok(p.labels.pt, `sem rótulo: ${p.name}`);
		const definition = o.definition(p.name);
		assert.ok(definition.length > 10, `sem definição: ${p.name}`);
		assert.notEqual(definition, p.comment);
		const words = definition.toLowerCase().split(/[^\p{L}]+/u);
		assert.deepEqual(words.filter((w) => ['the', 'of', 'that', 'which', 'with', 'connects', 'inverse', 'undefined'].includes(w)), [], p.name);
	}
	assert.match(o.definition('isOrWasInstantiationOf'), /Inversa de “tem ou teve instanciação”/);
});
