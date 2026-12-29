import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { decodeText, detectSeparator, parseCsv } from '../src/core/text';
import {
	type Vocabulary,
	VocabularyError,
	VocabularyIndex,
	convertCsv,
	readVocabulary,
	serializeVocabulary,
	vocabularyCode,
} from '../src/core/vocabulary';
import { SEED_VOCABULARIES } from '../src/ontology/vocabularies';

const SHEET = readFileSync(join(import.meta.dirname, 'dados', 'vocabulario-assuntos.csv'), 'utf8');
const vocabulary = (csv: string, cls = 'Concept', name = 'Tesauro de teste'): Vocabulary => ({
	code: vocabularyCode(name),
	name,
	cls,
	source: 'vocabulario-assuntos.csv',
	imported: '2026-12-29',
	terms: convertCsv(csv).terms,
});
const termOf = (v: Vocabulary, term: string) => {
	const found = v.terms.find((t) => t.term === term);
	assert.ok(found, `termo ${term}`);
	return found;
};

test('CSV: aspas, separadores, quebras de linha e linhas vazias', () => {
	assert.deepEqual(parseCsv('a,b\r\n"1,5","diz ""oi""\nfim"\r\n\r\n,\r\nx,'), [['a', 'b'], ['1,5', 'diz "oi"\nfim'], ['x', '']]);
	assert.equal(detectSeparator('ID;Termo;Status\n1;a,b,c,d;'), ';');
	assert.equal(detectSeparator('Termo\nAbacaxi, fruta'), ',');
	assert.deepEqual(parseCsv('\ufeffTermo;Nota\nAta;x'), [['Termo', 'Nota'], ['Ata', 'x']]);
	assert.deepEqual(parseCsv(''), []);
});

test('codificações: UTF-8 com marca, Windows (Excel) e UTF-16', () => {
	const bytes = (list: number[]) => new Uint8Array(list).buffer;
	assert.equal(decodeText(bytes([0xef, 0xbb, 0xbf, 0x41, 0xc3, 0xa7])), 'Aç');
	assert.equal(decodeText(bytes([0x41, 0xe7, 0xe3, 0x6f])), 'Ação');
	assert.equal(decodeText(bytes([0xff, 0xfe, 0x41, 0x00, 0xe7, 0x00])), 'Aç');
	assert.equal(decodeText(bytes([])), '');
});

test('planilha: repetidos, genéricos, remissivas ambíguas, inativos e referências sem termo', () => {
	const { terms, report } = convertCsv(SHEET);
	assert.deepEqual(report, { terms: 13, variants: 6, merged: 1, inactive: 1, ambiguous: 3, unresolved: 1 });
	const v = vocabulary(SHEET);
	assert.equal(terms.length, 13);
	assert.deepEqual(termOf(v, 'Abacaxi').broader, ['Fruta']);
	assert.deepEqual(termOf(v, 'Covid-19'), {
		id: '1',
		term: 'Covid-19',
		variants: ['COVID19', 'Coronavírus 2019'],
		broader: ['Pandemia'],
		related: ['Pandemia'],
		note: 'Doença causada pelo SARS-CoV-2.',
	});
	assert.equal(termOf(v, 'Autenticação de dois fatores').id, '6', 'a linha com mais dados define o código');
	assert.deepEqual(termOf(v, 'Revogação').variants, ['Revogação total'], 'remissiva de dois termos não leva a nenhum');
	assert.deepEqual(termOf(v, 'Anulação').variants, [], 'remissiva que é termo preferido é descartada');
	assert.match(termOf(v, 'Revolta da Armada (1893-1894), Rio de Janeiro').note, /Marinha contra o governo\. Ver também "Revolução Federalista"\.$/);
});

test('planilha: colunas sem diferença de maiúsculas, só Termo é obrigatória, BT e status em inglês', () => {
	const { terms, report } = convertCsv('TERMO;termos_genericos_bt;Status\nPapel;Suporte;active\nSuporte;;Approved\nPergaminho;Suporte;rejected');
	assert.deepEqual(terms.map((t) => [t.term, t.id, t.broader]), [['Papel', '', ['Suporte']], ['Suporte', '', []]]);
	assert.equal(report.inactive, 1);
	assert.equal(convertCsv('Termo\nAta\nAta\n ata ').terms.length, 1);
	assert.equal(convertCsv('Termo\nAca\u0303o\nAcão').terms.length, 1, 'acentos compostos e decompostos são o mesmo termo');
});

test('planilha com defeito: mensagem que o usuário consegue resolver', () => {
	const fails = (csv: string, message: RegExp) => assert.throws(() => convertCsv(csv), (e) => e instanceof VocabularyError && message.test(e.message));
	fails('', /vazio/);
	fails('Nome;Código\nAta;1', /“Termo”.*Nome, Código/);
	fails('Termo;Status\nAta;Inativo', /Nenhum termo vigente/);
	fails('Termo', /Nenhum termo vigente/);
});

test('arquivo do cofre: ida e volta, um termo por linha, e recusa do que não é vocabulário', () => {
	const v = vocabulary(SHEET);
	const text = serializeVocabulary(v);
	assert.deepEqual(readVocabulary(text), v);
	assert.equal(text.trimEnd().split('\n').length, v.terms.length + 2);
	assert.equal(readVocabulary('{'), null);
	assert.equal(readVocabulary('null'), null);
	assert.equal(readVocabulary('{"termos":[]}'), null);
	assert.deepEqual(readVocabulary(text.replace('"terms":[\n', '"terms":[null,{"id":"9"},'))?.terms, v.terms, 'itens inválidos são ignorados');
	assert.equal(vocabularyCode('  Tesauro do TJ/GO: Assuntos (2026) '), 'tesauro-do-tj-go-assuntos-2026');
	assert.equal(vocabularyCode('!!!'), '');
});

test('busca: remissiva leva ao termo preferido, sem acento, por começo de palavra', () => {
	const index = new VocabularyIndex([vocabulary(SHEET), vocabulary('Termo\nPapel\nFruta seca', 'CarrierType', 'Suportes')]);
	const find = (q: string, cls = 'Concept') => index.search(q, (c) => c === cls, 60).map((m) => (m.variant ? `${m.term.term} < ${m.variant}` : m.term.term));
	assert.deepEqual(find('ANANAS'), ['Abacaxi < Ananás']);
	assert.deepEqual(find('direito'), ['Direito', 'Direito civil', 'Direito penal', 'Direito de família']);
	assert.deepEqual(find('dois fat'), ['Autenticação de dois fatores']);
	assert.deepEqual(find('covid'), ['Covid-19'], 'termo e remissiva iguais na busca aparecem uma vez');
	assert.deepEqual(find('(1893'), ['Revolta da Armada (1893-1894), Rio de Janeiro']);
	assert.deepEqual(find('a'), [], 'uma letra é pouco');
	assert.deepEqual(find('fruta', 'CarrierType'), ['Fruta seca']);
	assert.equal(index.search('ão', () => true, 2).length, 2);
});

test('consulta exata: por tipo, sem diferença de maiúsculas, com preferência ao termo preferido', () => {
	const outro = vocabulary('Termo;Termos_Nao_Preferenciais_UF\nBromélia;Abacaxi', 'Concept', 'Botânica');
	const index = new VocabularyIndex([outro, vocabulary(SHEET)]);
	assert.equal(index.find('Concept', 'abacaxi')?.variant, null, 'termo preferido vence a remissiva de outro vocabulário');
	assert.equal(index.find('Concept', ' ANANÁS ')?.term.term, 'Abacaxi');
	assert.equal(index.find('Concept', 'Ananas'), null, 'sem o acento, não é o mesmo nome');
	assert.equal(index.find('Place', 'Abacaxi'), null);
});

test('vocabulário inicial: seção é o nível 2 da NOBRADE', () => {
	assert.match(SEED_VOCABULARIES.find((s) => s.name === 'Seção')?.description ?? '', /nível 2/);
});
