import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { DOMParser } from '@xmldom/xmldom';
import { csvTemplate, findLevel, readSpreadsheet, templateInstructions } from '../src/core/import-csv';
import { ImportError, identifierKey, toIsoDate } from '../src/core/import-model';
import { type PlannedDescription, type PlannedEntity, agentRelation, dateSpan, planAgent, planDescription } from '../src/core/import-ric';
import { readXml } from '../src/core/import-xml';
import { getOntology } from '../src/ontology/ontology';

(globalThis as unknown as { DOMParser: unknown }).DOMParser = DOMParser;

const ontology = getOntology();
const sample = (name: string) => readFileSync(join(import.meta.dirname, 'dados', 'importacao', name), 'utf8');
const refs = (e: PlannedEntity, prop: string) => e.refs.filter((r) => r.prop === prop).map((r) => r.target.name);
const plans = (batch: ReturnType<typeof readXml>, warnings: string[] = []): PlannedDescription[] =>
	batch.descriptions.map((d) => planDescription(d, ontology, (raw) => (raw.includes(' ') ? null : raw), (w) => warnings.push(w)));
const one = (list: PlannedDescription[], code: string) => {
	const found = list.find((p) => p.code === code);
	assert.ok(found, code);
	return found;
};
const ead = (inner: string, header = '<eadid countrycode="BR" mainagencycode="BR-GMM">x</eadid>') => `<ead><eadheader>${header}</eadheader>${inner}</ead>`;

/** Toda propriedade planejada precisa ser aceita pela classe, e todo destino, pelo alcance. */
function conforms(e: PlannedEntity): void {
	for (const prop of Object.keys(e.literals)) assert.ok(ontology.getDatatypeProperty(prop) && ontology.domainAccepts(prop, e.cls), `${e.cls}.${prop}`);
	for (const { prop, target } of e.refs) assert.ok(ontology.domainAccepts(prop, e.cls) && ontology.rangeAccepts(prop, target.cls), `${e.cls}.${prop} → ${target.cls}`);
}

test('EAD do plugin Descrição Arquivística: hierarquia, medidas, produtor, colecionador e objeto digital', () => {
	const batch = readXml(sample('ead-colecao.xml'), 'ead-colecao.xml');
	const list = plans(batch);
	assert.equal(list.length, 5);
	assert.deepEqual(batch.warnings, []);
	const [colecao] = list;
	assert.ok(colecao);
	assert.equal(colecao.entity.cls, 'RecordSet');
	assert.deepEqual(refs(colecao.entity, 'hasRecordSetType'), ['Coleção']);
	assert.deepEqual([colecao.entity.literals['beginningDate'], colecao.entity.literals['endDate']], [['1979'], ['2005']]);
	assert.deepEqual(refs(colecao.entity, 'hasCreator'), ['Emissora de Exemplo']);
	assert.deepEqual(refs(colecao.entity, 'hasCollector'), ['Silva, Maria da, 1950-']);
	assert.deepEqual(refs(colecao.entity, 'hasOrHadHolder'), ['Centro de Documentação de Exemplo']);
	assert.deepEqual(refs(colecao.entity, 'hasOrHadSubject'), ['Televisão', 'Entrevistas']);
	assert.deepEqual(refs(colecao.entity, 'hasOrHadAllMembersWithContentType'), ['Imagem em movimento']);
	assert.match(colecao.entity.literals['recordResourceExtent']?.[0] ?? '', /^1 fitas videomagnéticas \(VHS\);.*duração 03:15:40$/);
	assert.match(colecao.entity.literals['generalDescription']?.[0] ?? '', /Data\(s\) de acumulação: 1979-2010/);
	assert.match(colecao.entity.literals['ruleFollowed']?.[0] ?? '', /NOBRADE/);

	const fita = one(list, 'BR EXEMPLO CAE.ENT.19790312');
	assert.deepEqual([fita.entity.literals['beginningDate'], /Data\(s\) de produção/.test(fita.entity.literals['generalDescription']?.[0] ?? '')], [['1979-03-12'], false]);
	assert.deepEqual(fita.instantiations.map((i) => [i.name, refs(i, 'hasCarrierType')]), [['Edição de 12 mar. 1979 — suporte físico', ['Poliéster']]]);
	const digital = one(list, 'BR EXEMPLO CAE.ENT.20051102');
	assert.deepEqual(digital.instantiations.map((i) => [i.name, i.objects.length]), [['Edição de 2 nov. 2005 — objeto digital', 1]]);
	assert.match(digital.instantiations[0]?.literals['physicalCharacteristicsNote']?.[0] ?? '', /nato-digital/, 'os requisitos técnicos ficam no objeto digital');
	for (const p of list) for (const e of [p.entity, ...p.instantiations]) conforms(e);
});

test('EAD: item vira documento; o que não cabe na classe vai com rótulo para a descrição geral', () => {
	const batch = readXml(
		ead(`<archdesc level="fonds"><did><unitid>FP</unitid><unittitle>Fundo</unittitle></did><dsc><c level="item"><did><unitid>1</unitid><unittitle>Telegrama</unittitle>
		<unitdate normal="1893-09-06">6 set. 1893</unitdate><langmaterial><language langcode="por">Português</language></langmaterial><container type="caixa">12</container></did>
		<accruals><p>Não há.</p></accruals><arrangement><p>Folha única.</p></arrangement><controlaccess><genreform>telegrama</genreform><persname>Mello, Custódio de</persname><occupation>militar</occupation></controlaccess></c></dsc></archdesc>`),
		'x.xml',
	);
	const item = one(plans(batch), 'BR GMM FP.1');
	assert.equal(item.entity.cls, 'Record');
	assert.deepEqual(item.entity.literals['creationDate'], ['1893-09-06']);
	assert.deepEqual(item.entity.literals['recordResourceStructure'], ['Folha única.']);
	assert.equal(item.entity.literals['generalDescription']?.[0], 'Incorporações: Não há.');
	assert.deepEqual(refs(item.entity, 'hasDocumentaryFormType'), ['Telegrama']);
	assert.deepEqual(refs(item.entity, 'hasOrHadLanguage'), ['por']);
	assert.equal(item.instantiations[0]?.literals['generalDescription']?.[0], 'Localização: caixa 12');
	assert.match(batch.warnings.join(), /<occupation> sem correspondência/);
	conforms(item.entity);
});

test('EAD: códigos com país, compostos, completos e repetidos', () => {
	const codes = (root: string, child: string, attrs = '') =>
		readXml(ead(`<archdesc level="fonds"><did><unitid>${root}</unitid></did><dsc><c level="series"><did><unitid ${attrs}>${child}</unitid></did></c></dsc></archdesc>`), 'x.xml').descriptions.map((d) => d.fields.get('reference_code')?.[0]);
	assert.deepEqual(codes('AV', 'TUP'), ['BR GMM AV', 'BR GMM AV.TUP']);
	assert.deepEqual(codes('BR GMM AV', 'BR GMM AV.TUP'), ['BR GMM AV', 'BR GMM AV.TUP']);
	assert.deepEqual(codes('T-WYL', 'T-WYL/1', 'countrycode="GB" repositorycode="249"'), ['BR GMM T-WYL', 'GB 249 T-WYL/1'], 'AtoM: o código do filho já é completo');
	assert.deepEqual(codes('20050382/1-20050382/43', '20050382/2'), ['BR GMM 20050382/1-20050382/43', 'BR GMM 20050382/2']);
});

test('EAD: nível desconhecido não é inventado, e o aviso repetido vira um só', () => {
	const batch = readXml(ead('<archdesc level="fonds"><did/><dsc><c><did><unittitle>A</unittitle></did></c><c><did><unittitle>B</unittitle></did></c><c level="otherlevel" otherlevel="Dossiê/Processo"><did/></c></dsc></archdesc>'), 'x.xml');
	assert.deepEqual(batch.descriptions.map((d) => d.level), ['fundo', null, null, 'dossie']);
	assert.equal(batch.warnings.length, 1);
	assert.match(batch.warnings[0] ?? '', /sem nível.*\(2 vezes\)/);
	assert.deepEqual(plans(batch)[1]?.entity.refs, []);
});

test('EAD: cada biografia vai para o produtor correspondente', () => {
	const [d] = plans(readXml(ead('<archdesc level="fonds"><did><origination><persname>Ana</persname><corpname>Liga</corpname></origination></did><bioghist><p>Sobre Ana.</p></bioghist><bioghist><note><p>Sobre a Liga.</p></note></bioghist></archdesc>'), 'x.xml'));
	assert.deepEqual(d?.biographies.map((b) => [b.creator?.name, b.creator?.cls, b.text]), [['Ana', 'Person', 'Sobre Ana.'], ['Liga', 'CorporateBody', 'Sobre a Liga.']]);
	const [two] = plans(readXml(ead('<archdesc level="fonds"><did><origination><persname>Ana</persname><persname>Bia</persname></origination></did><bioghist><p>Das duas.</p></bioghist></archdesc>'), 'x.xml'));
	assert.deepEqual(two?.biographies, [{ creator: null, text: 'Das duas.' }]);
});

test('textos: parágrafos, listas, cronologia, links e quebras', () => {
	const [d] = readXml(
		ead('<archdesc level="fonds"><did/><scopecontent><head>Âmbito</head><p>Um<lb/>dois <emph render="bold">três</emph>.</p><list><item>a</item><item>b</item></list><chronlist><chronitem><date>1900</date><event>Criação</event></chronitem></chronlist><p>Ver <extref href="https://exemplo.br">o site</extref>.</p></scopecontent></archdesc>'),
		'x.xml',
	).descriptions;
	assert.equal(d?.sections.get('3.1'), 'Um\ndois três.\n\n- a\n- b\n\n- 1900: Criação\n\nVer o site (https://exemplo.br).');
});

test('XML recusado: outro formato, EAD3 e entidades próprias', () => {
	const fails = (xml: string, message: RegExp) => assert.throws(() => readXml(xml, 'x.xml'), (e) => e instanceof ImportError && message.test(e.message));
	fails('<mets/>', /não é EAD 2002 nem EAC-CPF/);
	fails('<ead xmlns="http://ead3.archivists.org/schema/"><control/></ead>', /EAD3/);
	fails('<!DOCTYPE ead [<!ENTITY a "aaaa">]><ead/>', /ENTITY/);
	fails('<ead><eadheader/></ead>', /não tem descrição/);
});

test('EAC-CPF: nome, datas, história, relações e identificadores', () => {
	const batch = readXml(sample('eac-peixoto.xml'), 'eac-peixoto.xml');
	const agent = batch.agents[0];
	assert.ok(agent);
	const e = planAgent(agent, ontology);
	assert.equal(e.cls, 'Person');
	assert.equal(e.name, 'Peixoto, Floriano Vieira, 1839-1895');
	assert.match(e.literals['birthDate']?.[0] ?? '', /^1839/);
	assert.match(e.literals['deathDate']?.[0] ?? '', /^1895/);
	assert.ok(e.literals['identifier']?.[0]);
	assert.ok(agent.relations.length > 0);
	conforms(e);
	const eac = (inner: string) => `<eac-cpf><control><recordId>BR-1</recordId></control><cpfDescription><identity><entityType>corporateBody</entityType><nameEntry><part>Liga</part></nameEntry></identity>${inner}</cpfDescription></eac-cpf>`;
	const other = readXml(eac('<description><existDates><dateRange><fromDate standardDate="1976-01-29">29 jan. 1976</fromDate></dateRange></existDates></description><relations><cpfRelation cpfRelationType="identity" href="http://viaf.org/1"><relationEntry>Liga (VIAF)</relationEntry></cpfRelation><cpfRelation cpfRelationType="hierarchical-parent" href="FR_1"><relationEntry>Ministério</relationEntry><descriptiveNote><p>@isPartOf@</p></descriptiveNote></cpfRelation></relations>'), 'x.xml').agents[0];
	assert.ok(other);
	assert.deepEqual(other.relations, [{ kind: 'superior', target: { name: 'Ministério', cls: 'Agent', identifier: 'FR_1' }, note: '' }]);
	const liga = planAgent(other, ontology);
	assert.deepEqual([liga.literals['beginningDate'], liga.literals['endDate']], [['1976-01-29'], undefined], 'sem data final, a entidade segue existindo');
	assert.match(liga.literals['generalDescription']?.[0] ?? '', /Mesma entidade em outra base: Liga \(VIAF\), http:\/\/viaf.org\/1/);
});

test('relação entre agentes respeita as classes', () => {
	assert.equal(agentRelation('familiar', 'Person', 'Person', ontology), 'hasFamilyAssociationWith');
	assert.equal(agentRelation('familiar', 'Person', 'CorporateBody', ontology), 'isAgentAssociatedWithAgent');
	assert.equal(agentRelation('superior', 'CorporateBody', 'Agent', ontology), 'isOrWasSubordinateTo');
});

test('datas: normaliza sem perder o que o texto diz a mais', () => {
	const cases: Array<[string, string, string, boolean, string, string, string]> = [
		['1995-1997', '1995-01-01', '1997-12-31', true, '1995', '1997', ''],
		['1890 a 1930', '', '', true, '1890', '1930', ''],
		['c. 1950', '', '', true, '1950~', '1950~', ''],
		['1950', '', '', true, '1950', '1950', ''],
		['1950', '', '', false, '1950', '', ''],
		['1890-05/1891', '', '', true, '1890-05', '1891', ''],
		['12 de março de 1979', '1979-03-12', '1979-03-12', true, '1979-03-12', '1979-03-12', ''],
		['13 Oct 2014', '2014', '2014', true, '2014', '2014', '13 Oct 2014'],
		['1901-1910', '1890', '1910', true, '1890', '1910', '1901-1910'],
		['década de 1920', '', '', true, '', '', 'década de 1920'],
	];
	for (const [text, a, b, closed, begin, end, leftover] of cases) assert.deepEqual(dateSpan(text, a, b, closed), { begin, end, leftover }, text);
	assert.deepEqual(['06/09/1893', '18930906', '1893-09', '31/02/1890', 'ontem'].map(toIsoDate), ['1893-09-06', '1893-09-06', '1893-09', '', '']);
	assert.equal(identifierKey('BR-RJANRIO'), identifierKey('BR RJANRIO'));
});

test('planilha: modelo, instruções e leitura', () => {
	assert.match(csvTemplate(), /^\ufeff1\.1 Código de referência \[reference_code\];1\.4 Nível de descrição \[level\];/);
	assert.match(templateInstructions('m.csv', '[[m.csv]]'), /\| 2\.1 Nome\(s\) do\(s\) produtor\(es\) \[produtores\] \| tem criador \|/);
	const text = [
		'Código de referência;Nível de descrição [level];[parent_id];Título;1.3 Data inicial (ISO 8601) [data_inicial];produtores;Suportes;[secao 3.1];Coluna minha;1.5 Quantidade [dimensao_quantidade];1.5 Unidade de medida [dimensao_unidade]',
		'BR X F.1;Série;BR X  F;Atas;01/02/1950;;papel|vidro;"Um.',
		'',
		'Dois.";;12;fotografia (iconográfico)',
		'BR X F;1;;Fundo X;ontem;Ana|Liga;;;;;',
		'BR X F.2;Pasta;;Sem nível;;;;;;;',
	].join('\r\n');
	const batch = readSpreadsheet(text, 'p.csv');
	assert.deepEqual(batch.descriptions.map((d) => [d.fields.get('titulo')?.[0], d.level, d.parent]), [['Atas', 'serie', { local: 'linha 3' }], ['Fundo X', 'fundo', null]]);
	assert.deepEqual(batch.warnings.map((w) => w.slice(0, 24)), ['Coluna “Coluna minha” nã', 'linha 3: 1.3 Data inicia', 'linha 4: nível de descri']);
	const [atas, fundo] = plans(batch);
	assert.deepEqual([atas?.entity.literals['beginningDate'], atas?.entity.literals['scopeAndContent'], atas?.entity.literals['recordResourceExtent']], [['1950-02-01'], ['Um.\n\nDois.'], ['12 fotografia']]);
	assert.deepEqual(atas && refs(atas.instantiations[0] as PlannedEntity, 'hasCarrierType'), ['Papel', 'Vidro']);
	assert.deepEqual(fundo && refs(fundo.entity, 'hasCreator'), ['Ana', 'Liga']);
	assert.match(fundo?.entity.literals['generalDescription']?.[0] ?? '', /Data inicial: ontem/, 'a data não reconhecida não se perde');
	assert.throws(() => readSpreadsheet('Título\nx', 'p.csv'), /nível de descrição/);
	assert.deepEqual(['0,5', 'item documental', 'SÉRIE', 'dossie/processo', 'pasta'].map((t) => findLevel(t)?.id ?? null), ['acervo_subunidade', 'item', 'serie', 'dossie', null]);
});

test('objeto digital com endereço não reconhecido gera aviso', () => {
	const warnings: string[] = [];
	const [d] = plans(readXml(ead('<archdesc level="item"><did><unittitle>Foto</unittitle><dao href="um endereço ruim"/></did></archdesc>'), 'x.xml'), warnings);
	assert.deepEqual([d?.instantiations.length, warnings.length], [0, 1]);
});
