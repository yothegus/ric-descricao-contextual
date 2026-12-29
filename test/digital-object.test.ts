import assert from 'node:assert/strict';
import { test } from 'node:test';
import { digitalObjectRole, instantiationsOf, mediaOf, parseDigitalObject } from '../src/core/digital-object';
import { snapshotFromFrontmatter } from '../src/core/frontmatter';
import { EntityGraph } from '../src/core/graph';
import { buildTriples, toTurtle } from '../src/core/rdf';
import { validateEntity } from '../src/core/validation';
import { getOntology } from '../src/ontology/ontology';
import { type Note, buildGraph, makeResolver } from './fixtures';

const o = getOntology();
const RECORD = 'RiC/Recursos documentais/Carta.md';
const INST = 'RiC/Instanciações/Carta (digital).md';
const notes = (objects: unknown, cls = 'Instantiation'): Note[] => [
	{ path: RECORD, fm: { ric_class: 'Record', ric_id: '00000000-0000-4000-8000-0000000000a1', rico_name: 'Carta' } },
	{
		path: INST,
		fm: { ric_class: cls, ric_id: '00000000-0000-4000-8000-0000000000a2', rico_name: 'Carta (digital)', rico_isOrWasInstantiationOf: ['[[Carta]]'], ric_objetos_digitais: objects },
	},
];
const graphOf = (list: Note[]): EntityGraph => buildGraph(list);

test('endereços aceitos: Windows, rede, Linux/macOS, file, internet e cofre', () => {
	const uri = (t: string) => parseDigitalObject(t)?.uri;
	assert.equal(uri('C:\\Acervo\\Ofício 12.jpg'), 'file:///C:/Acervo/Of%C3%ADcio%2012.jpg');
	assert.equal(uri('"C:\\Acervo\\foto #1 100%.jpg"'), 'file:///C:/Acervo/foto%20%231%20100%25.jpg', 'aspas do Windows, # e %');
	assert.equal(uri('\\\\servidor\\fotos\\a b.png'), 'file://servidor/fotos/a%20b.png');
	assert.equal(uri('/home/ana/a?.pdf'), 'file:///home/ana/a%3F.pdf');
	assert.equal(uri('file:///D:/Acervo/v%C3%ADdeo.mp4'), 'file:///D:/Acervo/v%C3%ADdeo.mp4');
	assert.equal(uri('https://acervo.exemplo.br/a b.jpg?x=1'), 'https://acervo.exemplo.br/a%20b.jpg?x=1');
	assert.equal(parseDigitalObject('[Frente](C:\\A\\f (1).jpg)')?.label, 'Frente');
	assert.equal(parseDigitalObject('file:///D:/Acervo/v%C3%ADdeo.mp4')?.path, 'D:\\Acervo\\vídeo.mp4');
	assert.deepEqual(
		[parseDigitalObject('[[digital/ofício.pdf|Ofício]]')].map((d) => [d?.kind, d?.path, d?.label, d?.media]),
		[['vault', 'digital/ofício.pdf', 'Ofício', 'pdf']],
	);
	for (const bad of ['', 'oficio.pdf', 'https://', 'C:foo', 'javascript:alert(1)', '..\\foto.jpg']) assert.equal(parseDigitalObject(bad), null, bad);
});

test('formatos com visualização', () => {
	assert.equal(mediaOf('a.JPG'), 'imagem');
	assert.equal(mediaOf('a.pdf'), 'pdf');
	assert.equal(mediaOf('a.webm'), 'video');
	assert.equal(mediaOf('a.wav'), 'audio');
	assert.equal(mediaOf('a.xml'), 'texto');
	for (const none of ['a.tif', 'a.html', 'a.exe', 'a']) assert.equal(mediaOf(none), null, none);
});

test('contrato: só instanciação guarda o objeto; só recursos documentais o mostram a partir dela', () => {
	const own: string[] = [];
	const via: string[] = [];
	for (const cls of o.classes.keys()) {
		const role = digitalObjectRole(o, cls);
		if (role === 'own') own.push(cls);
		if (role === 'instantiations') via.push(cls);
	}
	assert.deepEqual(own, ['Instantiation']);
	assert.deepEqual(via.sort(), ['Record', 'RecordPart', 'RecordResource', 'RecordSet']);
	const graph = graphOf(notes(['https://acervo.exemplo.br/a.jpg']));
	assert.deepEqual(instantiationsOf(graph, o, RECORD), [INST]);
});

test('exportação: internet como rdfs:seeAlso; computador e cofre ficam de fora', () => {
	const graph = graphOf(notes(['https://acervo.exemplo.br/a.jpg', 'C:\\Users\\ana\\a.jpg', '[[a.jpg]]']));
	const result = buildTriples(graph, o, { baseIri: 'urn:uuid:', lang: 'pt-BR', includeInverses: true, deriveShortcuts: true, includeLabels: true });
	const ttl = toTurtle(result.triples);
	assert.match(ttl, /rdfs:seeAlso <https:\/\/acervo\.exemplo\.br\/a\.jpg>/);
	assert.doesNotMatch(ttl, /Users|\[\[/);
	assert.ok(result.warnings.some((w) => w.message.startsWith('2 objeto(s) digital(is)')));
});

test('validação: endereço inválido e objeto fora da instanciação geram aviso', () => {
	const codes = (list: Note[]) => {
		const graph = graphOf(list);
		const e = graph.get(INST);
		assert.ok(e);
		return validateEntity(e, graph, o).map((i) => i.code);
	};
	assert.ok(codes(notes('sem caminho.jpg')).includes('E031'));
	assert.ok(codes(notes(['https://acervo.exemplo.br/a.jpg'], 'Person')).includes('E030'));
	assert.ok(!codes(notes(['https://acervo.exemplo.br/a.jpg'])).some((c) => c.startsWith('E03')));
});

test('um só endereço escrito como texto também é lido', () => {
	const list = notes('https://acervo.exemplo.br/a.jpg');
	const snap = snapshotFromFrontmatter(INST, 'Carta (digital)', list[1]?.fm, o, makeResolver(list));
	assert.deepEqual(snap.objects, ['https://acervo.exemplo.br/a.jpg']);
});
