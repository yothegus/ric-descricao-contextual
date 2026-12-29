import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isNormalizedDate, xsdTypeForDate } from '../src/core/dates';
import { parseLink, toStringList } from '../src/core/frontmatter';
import { isUuid, newUuid, safeFileName } from '../src/core/ids';
import { validateGraph } from '../src/core/validation';
import { getOntology } from '../src/ontology/ontology';
import { NOTES, type Note, buildGraph } from './fixtures';

const o = getOntology();

test('datas normalizadas ISO 8601 / EDTF', () => {
	for (const ok of ['1890', '1890-05', '1890-05-12', '1650~', '1920/1929', '19XX', '1890-05-12?', '../1930', '1850/..', '2024-03-01T10:00:00Z']) {
		assert.ok(isNormalizedDate(ok), ok);
	}
	for (const bad of ['c. 1650', '12/05/1890', '1890-02-31', '1890-13', 'década de 1920', '/']) {
		assert.ok(!isNormalizedDate(bad), bad);
	}
	assert.equal(xsdTypeForDate('1890-05-12'), 'date');
	assert.equal(xsdTypeForDate('1890'), 'gYear');
	assert.equal(xsdTypeForDate('1650~'), null);
});

test('links do frontmatter', () => {
	assert.deepEqual(parseLink('[[Fundo X|Fundo]]'), { linkpath: 'Fundo X', display: 'Fundo', bare: false });
	assert.deepEqual(parseLink('[[Pasta/Nota#Seção]]'), { linkpath: 'Pasta/Nota', display: undefined, bare: false });
	assert.deepEqual(parseLink('[Nota](Pasta/Nota%20A.md)'), { linkpath: 'Pasta/Nota A', display: 'Nota', bare: false });
	assert.equal(parseLink('texto livre')?.bare, true);
	assert.deepEqual(toStringList(['a', 1890, null, ['b']]), ['a', '1890', 'b']);
});

test('identificadores e nomes de arquivo', () => {
	const u = newUuid();
	assert.ok(isUuid(u), u);
	assert.equal(safeFileName('Ofício nº 12: "verba" / ponte?'), 'Ofício nº 12 verba ponte');
	assert.equal(safeFileName('   '), 'Sem título');
});

test('acervo de exemplo não tem erros', () => {
	const issues = validateGraph(buildGraph(), o);
	const errors = issues.filter((i) => i.severity === 'erro');
	assert.deepEqual(errors, []);
});

test('documento com instanciação ligada apenas pelo lado da instanciação não gera R002', () => {
	const issues = validateGraph(buildGraph(), o).filter((i) => i.code === 'R002');
	assert.deepEqual(issues, []);
});

test('erros de domínio, alcance, classe, data e duplicidade são detectados', () => {
	const bad: Note[] = [
		...NOTES,
		{
			path: 'RiC/Agentes/Maria.md',
			fm: {
				ric_class: 'Person',
				ric_id: NOTES[11]?.fm['ric_id'],
				rico_name: 'Maria',
				rico_scopeAndContent: 'atributo de recurso documental em pessoa',
				rico_birthDate: '12/05/1890',
				rico_hasCreator: ['[[Câmara Municipal de Exemplo]]'],
				rico_inexistente: 'x',
			},
		},
		{
			path: 'RiC/Recursos documentais/Doc sem nada.md',
			fm: { ric_class: 'Record', rico_hasCreator: ['[[Ofício nº 12]]', '[[Nota que não existe]]'], rico_hasOrHadSubject: 'texto sem link' },
		},
		{ path: 'RiC/x.md', fm: { ric_class: 'Documento', ric_id: '1' } },
	];
	const issues = validateGraph(buildGraph(bad), o);
	const codes = (path: string) => issues.filter((i) => i.path === path).map((i) => i.code);
	const maria = codes('RiC/Agentes/Maria.md');
	for (const c of ['E003', 'E010', 'E011', 'E012', 'E020']) assert.ok(maria.includes(c), `Maria deveria ter ${c}: ${maria.join(',')}`);
	const doc = codes('RiC/Recursos documentais/Doc sem nada.md');
	for (const c of ['E002', 'E013', 'E015', 'E016', 'R001', 'R002']) assert.ok(doc.includes(c), `Doc deveria ter ${c}: ${doc.join(',')}`);
	assert.ok(codes('RiC/x.md').includes('E001'));
});

test('relação qualificada sem extremidades é erro', () => {
	const notes: Note[] = [{ path: 'r.md', fm: { ric_class: 'CreationRelation', ric_id: newUuid() } }];
	const issues = validateGraph(buildGraph(notes), o).filter((i) => i.code === 'R005');
	assert.equal(issues.length, 2);
});
