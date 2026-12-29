import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { RDFS_NS, XSD_NS, buildTriples, toJsonLd, toTurtle } from '../src/core/rdf';
import { RICO_NS, getOntology } from '../src/ontology/ontology';
import { buildGraph } from './fixtures';

const o = getOntology();
const BASE = 'https://arquivo.exemplo.br/id/';
const opts = { baseIri: BASE, lang: 'pt-BR', includeInverses: true, deriveShortcuts: true, includeLabels: true };
const iri = (n: number) => `${BASE}00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;

function has(triples: ReturnType<typeof buildTriples>['triples'], s: string, p: string, ov: string) {
	return triples.some((t) => t.s === s && t.p === p && t.o.v === ov);
}

test('triplas básicas: tipo, atributos com idioma, datas tipadas, relações', () => {
	const { triples, warnings, entityCount } = buildTriples(buildGraph(), o, opts);
	assert.deepEqual(warnings, []);
	assert.equal(entityCount, 18);
	const doc = iri(12);
	assert.ok(has(triples, doc, 'http://www.w3.org/1999/02/22-rdf-syntax-ns#type', RICO_NS + 'Record'));
	assert.ok(has(triples, doc, RICO_NS + 'hasCreator', iri(20)));
	const name = triples.find((t) => t.s === doc && t.p === RICO_NS + 'name');
	assert.equal(name?.o.t === 'lit' && name.o.lang, 'pt-BR');
	assert.ok(triples.some((t) => t.s === doc && t.p === RDFS_NS + 'label'));
	const cd = triples.find((t) => t.s === doc && t.p === RICO_NS + 'creationDate');
	assert.equal(cd?.o.t === 'lit' && cd.o.dt, XSD_NS + 'date');
	const ident = triples.find((t) => t.s === doc && t.p === RICO_NS + 'identifier');
	assert.equal(ident?.o.t === 'lit' && ident.o.lang, undefined, 'identificadores não levam etiqueta de idioma');
});

test('IRIs externos de vocabulário são preservados', () => {
	const { triples } = buildTriples(buildGraph(), o, opts);
	assert.ok(has(triples, iri(10), RICO_NS + 'hasRecordSetType', 'https://www.ica.org/standards/RiC/vocabularies/recordSetTypes#Fonds'));
	assert.ok(has(triples, iri(12), RICO_NS + 'hasOrHadLanguage', 'http://id.loc.gov/vocabulary/iso639-2/por'));
});

test('inversas são emitidas quando solicitadas', () => {
	const { triples } = buildTriples(buildGraph(), o, opts);
	assert.ok(has(triples, iri(20), RICO_NS + 'isCreatorOf', iri(12)));
	assert.ok(has(triples, iri(10), RICO_NS + 'includesOrIncluded', iri(11)));
	const sem = buildTriples(buildGraph(), o, { ...opts, includeInverses: false }).triples;
	assert.ok(!has(sem, iri(20), RICO_NS + 'isCreatorOf', iri(12)));
});

test('relação qualificada gera n-ária e atalhos derivados (cadeias do RiC-O)', () => {
	const { triples } = buildTriples(buildGraph(), o, opts);
	const rel = iri(60);
	assert.ok(has(triples, rel, 'http://www.w3.org/1999/02/22-rdf-syntax-ns#type', RICO_NS + 'CreationRelation'));
	assert.ok(has(triples, rel, RICO_NS + 'relationHasSource', iri(12)));
	assert.ok(has(triples, rel, RICO_NS + 'relationHasTarget', iri(21)));
	assert.ok(has(triples, iri(12), RICO_NS + 'hasCreator', iri(21)), 'atalho hasCreator derivado');
	assert.ok(has(triples, iri(21), RICO_NS + 'isCreatorOf', iri(12)), 'inverso derivado');
	assert.ok(has(triples, iri(12), RICO_NS + 'hasCreationDate', iri(50)), 'data da relação → hasCreationDate');
	assert.ok(has(triples, rel, RICO_NS + 'creationWithRole', iri(6)));
});

test('Turtle e JSON-LD são gerados (validação externa com rdflib em scripts/validar_rdf.py)', () => {
	const { triples } = buildTriples(buildGraph(), o, opts);
	const ttl = toTurtle(triples, ['Teste']);
	assert.ok(ttl.includes('@prefix rico: <https://www.ica.org/standards/RiC/ontology#> .'));
	assert.ok(ttl.includes('"Solicita verba para o \\"conserto\\" da ponte.\\nInclui orçamento anexo."@pt-BR'));
	const jsonld = JSON.parse(toJsonLd(triples)) as { '@graph': unknown[] };
	assert.equal(jsonld['@graph'].length, new Set(triples.map((t) => t.s)).size);
	const dir = join(process.cwd(), 'test', 'out');
	mkdirSync(dir, { recursive: true });
	writeFileSync(join(dir, 'acervo-exemplo.ttl'), ttl);
	writeFileSync(join(dir, 'acervo-exemplo.jsonld'), toJsonLd(triples));
});
