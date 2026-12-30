/**
 * Teste de integração ponta a ponta do plugin sobre o simulador da API do
 * Obsidian: instala vocabulários, descreve um pequeno fundo, cria relações e
 * relação qualificada, renderiza painel e formulário, valida, verifica a cadeia
 * de custódia (inclusive adulterações), exporta RiC-O e sincroniza o quadro
 * Kanban do fluxo de descrição.
 */
import { DOMParser } from '@xmldom/xmldom';
import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { App, FakeEl, type Modal, type TFile, notices, openedModals } from './obsidian-mock';
import { parseLog } from '../../src/core/custody';
import { parseDigitalObject, toNoteAddress } from '../../src/core/digital-object';
import { validateGraph } from '../../src/core/validation';
import { readSpreadsheet } from '../../src/core/import-csv';
import { readXml } from '../../src/core/import-xml';
import { type VocabularyTerm, convertCsv } from '../../src/core/vocabulary';
import RicPlugin from '../../src/main';
import { SEED_VOCABULARIES } from '../../src/ontology/vocabularies';
import { renderEntityContext } from '../../src/ui/context-render';
import { EntityModal } from '../../src/ui/entity-modal';

(globalThis as unknown as { window: typeof globalThis }).window = globalThis;
(globalThis as unknown as { DOMParser: unknown }).DOMParser = DOMParser;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const closeAll = () => {
	for (const m of openedModals) {
		(m as unknown as { resetEditState?: () => void }).resetEditState?.();
		m.close();
	}
	openedModals.length = 0;
};
const lastModal = () => openedModals[openedModals.length - 1] as unknown as EntityModal & Modal & { contentEl: FakeEl; title: string };
const button = (root: FakeEl, text: string) => {
	const found = root.find('mod-button').find((b) => b.text === text);
	assert.ok(found, `botão “${text}” não encontrado`);
	return found;
};
let step = 0;
const ok = (msg: string) => console.log(`  ✔ ${++step}. ${msg}`);

/** Importação de EAD, EAC-CPF e planilha sobre o cofre do cenário. */
async function importScenario(app: App, plugin: RicPlugin, vocabularyName: string, terms: VocabularyTerm[]): Promise<void> {
	const fm = (f: TFile) => (app.metadataCache.getFileCache(f)?.frontmatter ?? {}) as Record<string, unknown>;
	// importação dos arquivos exportados pelo plugin Descrição Arquivística
	const dados = (name: string) => readFileSync(join(process.cwd(), 'test', 'dados', 'importacao', name), 'utf8');
	const lote = () => ['ead-colecao.xml', 'ead-fundo.xml', 'eac-emissora.xml', 'eac-peixoto.xml', 'eac-fonseca.xml'].map((n) => readXml(dados(n), n));
	const seqBefore = (await plugin.custody.entries()).length;
	const progress: number[] = [];
	const imported = await plugin.imports.run(lote(), { folder: 'Teste', onProgress: (n) => progress.push(n) });
	assert.equal(imported.resources.length, 12);
	assert.equal(progress.length, 15);
	assert.deepEqual(imported.agents.map((f) => f.basename).sort(), ['Emissora de Exemplo', 'Fonseca, Manuel Deodoro da, 1827-1892', 'Peixoto, Floriano Vieira, 1839-1895']);
	const serie = imported.resources.find((f) => fm(f)['rico_identifier'] === 'BR EXEMPLO CAE.ENT') as TFile;
	assert.equal(serie.path, 'RiC/Recursos documentais/Teste/Programa de entrevistas.md');
	assert.deepEqual(fm(serie)['rico_isOrWasIncludedIn'], ['[[Coleção audiovisual de exemplo]]']);
	const colecao = app.vault.getFileByPath('RiC/Recursos documentais/Teste/Coleção audiovisual de exemplo.md') as TFile;
	assert.deepEqual(fm(colecao)['rico_hasCreator'], ['[[Emissora de Exemplo]]'], 'o produtor é o agente do EAC, e não uma cópia');
	const floriano = app.metadataCache.getFirstLinkpathDest('Peixoto, Floriano Vieira, 1839-1895', '') as TFile;
	assert.deepEqual([fm(floriano)['rico_isSuccessorOf'], fm(floriano)['aliases']], [['[[Fonseca, Manuel Deodoro da, 1827-1892]]'], ['Floriano Peixoto', 'Marechal de Ferro']]);
	assert.equal(fm(floriano)['rico_deathDate'], '1895-06-29');
	const digital = imported.instantiations.find((f) => f.basename.includes('objeto digital')) as TFile;
	assert.deepEqual([fm(digital)['rico_isOrWasInstantiationOf'], (fm(digital)['ric_objetos_digitais'] as string[]).length], [['[[Edição de 2 nov. 2005]]'], 1]);
	assert.equal(app.vault.getMarkdownFiles().filter((f) => f.basename.startsWith('Português')).length, 1, 'o idioma já instalado é reaproveitado');
	assert.ok((await plugin.custody.entries()).length > seqBefore + 30, 'cada nota criada tem registro');
	const importReport = await plugin.reports.importReport(imported);
	await plugin.imports.record(imported, importReport);
	assert.match(app.vault.contents.get(importReport.path) ?? '', /## Agentes só citados/);
	const custody = await plugin.custody.verify(plugin.index.getGraph());
	assert.deepEqual([custody.chain.ok, custody.untracked.length], [true, 0]);
	const imports = validateGraph(plugin.index.getGraph(), plugin.ontology).filter((i) => i.severity === 'erro' && [...imported.resources, ...imported.instantiations, ...imported.agents, ...imported.cited, ...imported.others].some((f) => f.path === i.path));
	assert.deepEqual(imports, [], 'nenhuma entidade importada com erro');
	const total = app.vault.getMarkdownFiles().length;
	const again = await plugin.imports.run(lote(), { folder: 'Teste' });
	assert.deepEqual([again.resources.length, again.agents.length, again.skipped.length, app.vault.getMarkdownFiles().length], [0, 0, 15, total], 'importar de novo não duplica nada');
	ok('importação de EAD e EAC-CPF: hierarquia, agentes, instanciações, custódia, relatório e reimportação sem duplicar');

	// planilha: nível superior já existente, homônimos, remissiva de vocabulário e interrupção
	await plugin.vocabularies.save({ code: 'assuntos', name: vocabularyName, cls: 'Concept', source: 'vocabulario-assuntos.csv', imported: '2026-12-29', terms });
	const planilha = readSpreadsheet(
		['[reference_code];[level];[parent_id];[titulo];[pa_assuntos];[produtores];[secao 2.2]', 'BR EXEMPLO CAE.ENT.X;item;BR EXEMPLO CAE.ENT;Edição especial;Ab;;', 'BR N 1;fundo;;Fundo novo;Coronavírus 2019;Família Souza;Criada em 1900.', 'BR N 1.2;serie;BR N 1;Atas;;;', 'BR N 1.1;serie;BR N 1;Atas;;Família Souza;Outra história.', 'BR N 2;serie;BR NADA;Solta;;;'].join('\n'),
		'p.csv',
	);
	const novos = await plugin.imports.run([planilha], { folder: '' });
	const novo = (code: string) => novos.resources.find((f) => fm(f)['rico_identifier'] === code) as TFile;
	assert.deepEqual(fm(novo('BR EXEMPLO CAE.ENT.X'))['rico_isOrWasIncludedIn'], ['[[Programa de entrevistas]]']);
	assert.deepEqual(fm(novo('BR N 1'))['rico_hasOrHadSubject'], ['[[Covid-19]]'], 'a remissiva leva ao termo preferido');
	assert.deepEqual([novo('BR N 1.2').basename, novo('BR N 1.1').basename], ['Atas', 'Atas (BR N 1.1)'], 'o código distingue os homônimos');
	const souza = app.metadataCache.getFirstLinkpathDest('Família Souza', '') as TFile;
	assert.equal(fm(souza)['rico_history'], 'Criada em 1900.');
	assert.match(String(fm(novo('BR N 1.1'))['rico_generalDescription']), /História de Família Souza: Outra história\./, 'agente que já existe não é alterado');
	assert.match(novos.warnings.join(), /nível superior “BR NADA” não encontrado/);
	const parcial = await plugin.imports.run([readSpreadsheet('[level];[titulo]\nfundo;P1\nfundo;P2\nfundo;P3', 'q.csv')], { folder: '', shouldStop: () => true });
	assert.deepEqual([parcial.stopped, parcial.resources.length], [true, 1]);
	const resto = await plugin.imports.run([readSpreadsheet('[level];[titulo]\nfundo;P1\nfundo;P2\nfundo;P3', 'q.csv')], { folder: '' });
	assert.deepEqual([resto.skipped.length, resto.resources.length], [1, 2], 'retoma de onde parou, mesmo sem código');
	assert.equal((await plugin.custody.verify(plugin.index.getGraph())).chain.ok, true);
	ok('importação de planilha: nível superior do cofre, homônimos, remissivas, agente existente preservado e retomada');
}

async function main(): Promise<void> {
	const app = new App();
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	const plugin = new RicPlugin(app as any, { version: '0.4.1', id: 'ric-descricao-contextual' } as any);
	await plugin.onload();
	plugin.settings.actor = 'Arquivista de Teste';
	plugin.settings.baseIri = 'https://arquivo.exemplo.br/id/';
	app.workspace.fireLayoutReady();
	const fm = (f: TFile) => app.metadataCache.getFileCache(f)?.frontmatter ?? {};
	const byName = (name: string) => app.vault.getMarkdownFiles().find((f) => f.basename === name) as TFile;

	const pluginCmds = (plugin as unknown as { commands: Map<string, Record<string, unknown>> }).commands;
	assert.ok(pluginCmds.size >= 20);
	ok(`plugin carregado: ${pluginCmds.size} comandos, painel e bloco ric-ficha registrados`);

	const v1 = await plugin.vocabularies.install();
	assert.equal(v1.created, SEED_VOCABULARIES.length);
	const v2 = await plugin.vocabularies.install();
	assert.equal(v2.created, 0);
	assert.equal(fm(byName('Fundo'))['ric_iri'], 'https://www.ica.org/standards/RiC/vocabularies/recordSetTypes#Fonds');
	ok(`vocabulários instalados (${v1.created} termos) e reinstalação idempotente`);

	const camara = await plugin.repo.createEntity({ cls: 'CorporateBody', name: 'Câmara Municipal de Exemplo', literals: { beginningDate: ['1850'] } });
	const fundo = await plugin.repo.createEntity({
		cls: 'RecordSet',
		name: 'Fundo Câmara Municipal de Exemplo',
		literals: { identifier: ['BR SPEX CME'], beginningDate: ['1850'], endDate: ['1930'] },
		links: { hasCreator: [camara], hasRecordSetType: [byName('Fundo')] },
	});
	const serie = await plugin.repo.createEntity({
		cls: 'RecordSet',
		name: 'Correspondência expedida',
		links: { isOrWasIncludedIn: [fundo], hasRecordSetType: [byName('Série')] },
	});
	const doc = await plugin.repo.createEntity({ cls: 'Record', name: 'Ofício nº 12 ao Presidente da Província' });
	assert.match(String(fm(doc)['ric_id']), /^[0-9a-f-]{36}$/);
	assert.ok(doc.path.startsWith('RiC/Recursos documentais/'));
	assert.deepEqual(fm(doc)['tags'], ['ric/Record']);
	ok('entidades criadas com UUID, pasta por grupo e etiqueta de classe');

	const changed = await plugin.repo.applyEdit(
		doc,
		{
			literals: new Map([
				['identifier', ['BR SPEX CME.01.012']],
				['creationDate', ['1890-05-12']],
				['scopeAndContent', ['Solicita verba para o conserto da ponte.']],
			]),
			links: new Map([
				['isOrWasIncludedIn', [plugin.repo.wikilink(serie, doc.path)]],
				['hasDocumentaryFormType', [plugin.repo.wikilink(byName('Ofício'), doc.path)]],
				['hasOrHadLanguage', [plugin.repo.wikilink(byName('Português'), doc.path)]],
			]),
			status: 'em descrição',
		},
		'Descrição inicial',
	);
	assert.equal(changed.length, 7);
	assert.ok(await plugin.repo.addLink(doc, 'hasCreator', camara));
	assert.equal(await plugin.repo.addLink(doc, 'hasCreator', camara), false, 'link duplicado não é gravado');
	const inst = await plugin.repo.createEntity({ cls: 'Instantiation', name: 'Ofício nº 12 (original em papel)', links: { hasCarrierType: [byName('Papel')] } });
	await plugin.repo.addLink(doc, 'hasOrHadInstantiation', inst);
	await assert.rejects(plugin.repo.addLink(doc, 'naoExiste', inst));
	ok('descrição aplicada (7 propriedades), relações sem duplicidade, propriedade inexistente rejeitada');

	const loose = await app.vault.create('Notas soltas.md', 'Nota sem frontmatter');
	await plugin.repo.classify(loose, 'Person');
	assert.equal(fm(loose)['ric_class'], 'Person');
	ok('nota existente classificada como Pessoa');

	await plugin.controller.qualify(doc.path, 'hasCreator', camara.path);
	const rel = app.vault.getMarkdownFiles().find((f) => fm(f)['ric_class'] === 'CreationRelation') as TFile;
	assert.ok(rel, 'relação qualificada criada');
	assert.deepEqual(fm(rel)['rico_relationHasSource'], [`[[${doc.basename}]]`]);
	assert.deepEqual(fm(rel)['rico_relationHasTarget'], [`[[${camara.basename}]]`]);
	assert.equal(lastModal().currentMode, 'edit', 'qualificação abre a janela no modo Editar');
	closeAll();
	await plugin.repo.applyEdit(rel, { literals: new Map([['relationCertainty', ['certa']]]), links: new Map() });
	ok('relação qualificada (rico:CreationRelation) criada a partir de rico:hasCreator e janela aberta em modo Editar');

	const issues = validateGraph(plugin.index.getGraph(), plugin.ontology);
	assert.deepEqual(
		issues.filter((i) => i.severity === 'erro'),
		[],
	);
	ok(`validação do acervo sem erros (${issues.length} avisos/recomendações)`);

	const panel = new FakeEl();
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	renderEntityContext(plugin, panel as any, camara, { actions: true, attributes: true });
	const panelText = panel.allText();
	assert.ok(panelText.includes('é criador (produtor) de'), 'relação inversa calculada');
	assert.ok(panelText.includes('Ofício nº 12'), panelText);
	assert.ok(panelText.includes('Relações qualificadas'));
	const docPanel = new FakeEl();
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	renderEntityContext(plugin, docPanel as any, doc, { actions: true, attributes: true });
	assert.ok(docPanel.allText().includes('Proveniência'));
	assert.ok(docPanel.allText().includes('Instanciações'));
	assert.ok(docPanel.find('ric-qualify').length > 0);
	ok('painel de contexto: relações declaradas, recebidas (inversas) e qualificadas');

	closeAll();
	plugin.controller.view(camara);
	const win = lastModal();
	assert.equal(win.currentMode, 'view');
	let text = win.contentEl.allText();
	for (const t of ['Visualizar', 'Editar', 'Atributos', 'Relações recebidas', 'é criador (produtor) de', 'Relações qualificadas', 'Data inicial', '1850']) {
		assert.ok(text.includes(t), `janela (visualizar) sem “${t}”`);
	}
	assert.ok(!text.includes('Salvar descrição'));
	assert.ok(text.includes('não informado (recomendado)') || !text.includes('não informado'), 'campos vazios recomendados sinalizados');
	ok('janela em modo Visualizar: atributos, relações recebidas e qualificadas');

	const chipDoc = win.contentEl.find('ric-chip-link').find((c) => c.allText().includes('Ofício nº 12'));
	assert.ok(chipDoc);
	chipDoc.click();
	assert.equal(win.currentFile.path, doc.path);
	assert.equal(win.title, 'Ofício nº 12 ao Presidente da Província');
	text = win.contentEl.allText();
	assert.ok(text.includes('Solicita verba para o conserto da ponte.'));
	assert.ok(text.includes('Português'));
	const backBtn = win.contentEl.find('ric-back')[0];
	assert.ok(backBtn && backBtn.allText().includes('Câmara Municipal de Exemplo'));
	backBtn.click();
	assert.equal(win.currentFile.path, camara.path);
	ok('navegação entre entidades dentro da janela, com botão Voltar');

	const editTab = win.contentEl.find('ric-tab').find((t) => t.allText().includes('Editar'));
	assert.ok(editTab);
	editTab.click();
	assert.equal(win.currentMode, 'edit');
	assert.ok(win.contentEl.allText().includes('Salvar descrição'));
	const internals = win as unknown as { literals: Map<string, string[]>; dirty: Set<string> };
	internals.literals.set('history', ['Instalada em 1850 por provisão do governo provincial.']);
	internals.dirty.add('history');
	button(win.contentEl, 'Salvar descrição').click();
	await sleep(50);
	assert.equal(win.currentMode, 'view', 'após salvar, a janela volta ao modo Visualizar');
	assert.equal(fm(camara)['rico_history'], 'Instalada em 1850 por provisão do governo provincial.');
	assert.ok(win.contentEl.allText().includes('Instalada em 1850'));
	button(win.contentEl, 'Editar').click();
	internals.literals.set('history', ['texto descartado']);
	internals.dirty.add('history');
	button(win.contentEl, 'Cancelar').click();
	assert.equal(win.currentMode, 'view');
	assert.equal(fm(camara)['rico_history'], 'Instalada em 1850 por provisão do governo provincial.');
	closeAll();
	ok('abas Visualizar/Editar: salvar volta à visualização atualizada; cancelar descarta');

	await app.workspace.getLeaf(false).openFile(doc);
	assert.equal(openedModals.length, 1, 'abrir uma entidade abre a janela');
	assert.equal(lastModal().currentFile.path, doc.path);
	closeAll();
	await app.workspace.getLeaf(false).openFile(doc);
	assert.equal(openedModals.length, 0, 'reativar a mesma nota na mesma aba não reabre a janela');
	await app.workspace.getLeaf(false).openFile(camara);
	assert.equal(openedModals.length, 1);
	closeAll();
	await plugin.controller.openNote(inst, false);
	assert.equal(openedModals.length, 0, '“Abrir nota” não reabre a janela');
	await app.workspace.getLeaf(false).openFile(app.vault.getFileByPath(plugin.custody.logPath()) as TFile);
	assert.equal(openedModals.length, 0, 'arquivo que não é entidade não abre a janela');
	plugin.settings.viewOnFileOpen = false;
	await app.workspace.getLeaf(false).openFile(serie);
	assert.equal(openedModals.length, 0, 'opção desligada');
	plugin.settings.viewOnFileOpen = true;
	ok('janela aberta automaticamente ao abrir entidade (sem repetir na mesma aba, respeitando a opção)');

	let result = await plugin.custody.verify(plugin.index.getGraph());
	assert.equal(result.chain.ok, true, JSON.stringify(result.chain.problems));
	assert.equal(result.untracked.length, 0);
	ok(`cadeia de custódia íntegra (${result.chain.count} entradas encadeadas por SHA-256)`);

	plugin.settings.trackDirectEdits = false;
	const raw = await app.vault.read(doc);
	await app.vault.modify(doc, raw.replace('conserto da ponte', 'conserto da estrada'));
	result = await plugin.custody.verify(plugin.index.getGraph());
	assert.deepEqual(
		result.untracked.map((u) => u.path),
		[doc.path],
	);
	ok('alteração feita sem registro detectada pela verificação');

	await plugin.custody.seal(plugin.index.getGraph(), 'Linha de base após revisão');
	result = await plugin.custody.verify(plugin.index.getGraph());
	assert.equal(result.untracked.length, 0);
	ok('selo registra nova linha de base');

	plugin.settings.trackDirectEdits = true;
	await app.vault.modify(camara, (await app.vault.read(camara)).replace('"1850"', '"1851"'));
	await sleep(5300);
	const entries = await plugin.custody.entries();
	assert.equal(entries[entries.length - 1]?.action, 'EDICAO_DIRETA');
	ok('edição direta registrada automaticamente após o intervalo de estabilização');

	const logFile = app.vault.getFileByPath(plugin.custody.logPath()) as TFile;
	const logText = await app.vault.read(logFile);
	const parsed = parseLog(logText);
	const target = parsed.entries[3];
	assert.ok(target);
	await app.vault.modify(logFile, logText.replace(JSON.stringify(target.actor), JSON.stringify('Outra pessoa')));
	result = await plugin.custody.verify(plugin.index.getGraph());
	assert.equal(result.chain.ok, false);
	await app.vault.modify(logFile, logText);
	const lines = logText.trim().split('\n');
	await app.vault.modify(logFile, lines.slice(0, -2).join('\n') + '\n');
	result = await plugin.custody.verify(plugin.index.getGraph());
	assert.ok(result.chain.problems.some((p) => p.kind === 'anchor'), 'truncamento detectado pela âncora');
	await app.vault.modify(logFile, logText);
	ok('adulteração e truncamento do registro de custódia detectados');

	const objetos = ['https://acervo.exemplo.br/oficio 12.jpg', 'C:\\Acervo\\oficio 12.tif'];
	await plugin.repo.applyEdit(inst, { literals: new Map(), links: new Map(), objects: objetos });
	assert.deepEqual(fm(inst)['ric_objetos_digitais'], objetos);
	plugin.controller.view(doc);
	assert.ok(lastModal().contentEl.allText().includes('oficio 12.jpg'), 'o documento mostra o objeto digital da instanciação');
	closeAll();
	ok('objeto digital gravado na instanciação e mostrado na janela do documento');

	// raízes externas: a mesma nota em três computadores, e nenhuma pasta fora do armazenamento local
	const secret = 'PASTA_SO_DESTE_COMPUTADOR';
	plugin.roots.setDir('acervo', `Z:\\${secret}\\Acervo`);
	plugin.roots.setDir('matriz', `Z:\\${secret}\\Acervo\\Matrizes`);
	await plugin.roots.declare('acervo');
	await plugin.roots.declare('matriz');
	const chosen = toNoteAddress(`Z:\\${secret}\\Acervo\\Matrizes\\Lote 01 (Original)\\Ofício nº 12.tif`, plugin.roots.context());
	assert.equal(chosen, 'matriz:Lote 01 (Original)/Ofício nº 12.tif');
	await plugin.repo.applyEdit(inst, { literals: new Map(), links: new Map(), objects: [...objetos, chosen ?? ''] });
	const noteText = await app.vault.read(inst);
	const uriNow = () => parseDigitalObject(chosen ?? '', plugin.roots.context())?.uri;
	assert.equal(uriNow(), `file:///Z:/${secret}/Acervo/Matrizes/Lote%2001%20(Original)/Of%C3%ADcio%20n%C2%BA%2012.tif`);
	plugin.roots.setDir('matriz', `\\\\SERVIDOR\\${secret}`);
	assert.equal(uriNow(), `file://servidor/${secret}/Lote%2001%20(Original)/Of%C3%ADcio%20n%C2%BA%2012.tif`);
	assert.equal(await app.vault.read(inst), noteText, 'a nota não muda com a pasta');
	ok('raízes externas: arquivo convertido para caminho relativo e resolvido em outra pasta sem mudar a nota');

	// vocabulário importado de planilha: fica em arquivo, e o termo só vira nota quando é usado
	const sheet = convertCsv(readFileSync(join(process.cwd(), 'test', 'dados', 'vocabulario-assuntos.csv'), 'utf8'));
	const notesBefore = app.vault.getMarkdownFiles().length;
	const tesauro = { code: 'assuntos', name: 'Assuntos', cls: 'Concept', source: 'vocabulario-assuntos.csv', imported: '2026-12-29', terms: sheet.terms };
	await plugin.vocabularies.save(tesauro);
	const vocabFile = app.vault.getFileByPath('RiC/Vocabulários/Importados/assuntos.json') as TFile;
	assert.ok(vocabFile);
	assert.equal(app.vault.getMarkdownFiles().length, notesBefore, 'a importação não cria notas');
	const ananas = (await plugin.vocabularies.load()).index.find('Concept', 'ananás');
	assert.ok(ananas);
	const abacaxi = await plugin.vocabularies.noteFor(ananas, 'Criada como destino de rico:hasOrHadSubject');
	assert.equal(abacaxi.path, 'RiC/Vocabulários/Conceito/Abacaxi.md');
	assert.deepEqual(
		[fm(abacaxi)['ric_class'], fm(abacaxi)['rico_name'], fm(abacaxi)['rico_identifier'], fm(abacaxi)['aliases']],
		['Concept', 'Abacaxi', '2', ['Ananás']],
	);
	assert.equal((await plugin.vocabularies.noteFor(ananas, 'de novo')).path, abacaxi.path, 'o termo não ganha segunda nota');
	assert.ok(await plugin.repo.addLink(doc, 'hasOrHadSubject', abacaxi));
	await plugin.vocabularies.save({ ...tesauro, terms: tesauro.terms.slice(0, 3) });
	assert.equal((await plugin.vocabularies.load()).index.vocabularies[0]?.terms.length, 3, 'importar de novo substitui');
	await app.vault.create('RiC/Vocabulários/Importados/assuntos.sync-conflict-20261229.json', await app.vault.read(vocabFile));
	await app.vault.create('RiC/Vocabulários/Importados/outro.json', '{"format":');
	const loaded = await plugin.vocabularies.load();
	assert.equal(loaded.index.vocabularies.length, 1);
	assert.deepEqual(loaded.ignored, ['assuntos.sync-conflict-20261229.json', 'outro.json'], 'arquivo recebido de fora é lido e o defeituoso, apontado');
	await plugin.vocabularies.remove(tesauro);
	assert.equal((await plugin.vocabularies.load()).index.vocabularies.length, 0);
	assert.ok(app.vault.getFileByPath(abacaxi.path), 'a nota criada continua no cofre');
	const vocabLog = (await plugin.custody.entries()).filter((e) => e.action === 'VOCABULARIO');
	assert.deepEqual(vocabLog.map((e) => e.details?.['operacao']), ['importação', 'substituição', 'remoção']);
	assert.equal((await plugin.custody.verify(plugin.index.getGraph())).chain.ok, true);
	ok('vocabulário de planilha: importado, usado por remissiva, substituído e removido, com registro na custódia');

	await importScenario(app, plugin, tesauro.name, sheet.terms);

	await plugin.controller.validateAll();
	await plugin.controller.exportRdf('turtle');
	await plugin.controller.exportRdf('jsonld');
	const exports = [...app.vault.files.keys()].filter((p) => p.startsWith('RiC/Exportações/'));
	assert.equal(exports.length, 2);
	const outDir = join(process.cwd(), 'test', 'out');
	mkdirSync(outDir, { recursive: true });
	for (const p of exports) {
		const ext = p.endsWith('.ttl') ? 'ttl' : 'jsonld';
		writeFileSync(join(outDir, `integracao.${ext}`), app.vault.contents.get(p) ?? '');
	}
	const ttl = app.vault.contents.get(exports.find((p) => p.endsWith('.ttl')) ?? '') ?? '';
	assert.ok(ttl.includes('rdfs:seeAlso <https://acervo.exemplo.br/oficio%2012.jpg>'));
	assert.ok(!ttl.includes('C:'), 'caminho do computador não é exportado');
	assert.ok(ttl.includes('a rico:Concept') && !ttl.includes('Ananás'), 'o termo usado é exportado; a remissiva fica só na nota');
	assert.ok(ttl.includes('"matriz:Lote 01 (Original)/Ofício nº 12.tif"'), 'raiz externa exportada como texto');
	ok(`exportação RiC-O gerada: ${exports.join(', ')}`);

	await plugin.catalog.write('bases');
	await plugin.catalog.write('painel');
	const board = await plugin.catalog.write('quadro');
	let boardText = await app.vault.read(board);
	assert.ok(boardText.includes('kanban-plugin: board'));
	assert.ok(boardText.includes('## em descrição'));
	const card = boardText.split('\n').find((l) => l.includes(doc.basename)) as string;
	boardText = boardText.replace(card + '\n', '').replace('## em revisão\n\n', `## em revisão\n\n${card}\n`);
	await app.vault.modify(board, boardText);
	await sleep(50);
	assert.equal(fm(doc)['ric_status'], 'em revisão');
	ok('quadro Kanban gerado e movimentação de cartão sincronizada com ric_status');

	// a posição de um cartão só vale para a nota quando é ele que se move
	const status = (f: TFile) => fm(f)['ric_status'];
	const lane = async (name: string) => {
		let current = '';
		for (const line of (await app.vault.read(board)).split('\n')) {
			if (line.startsWith('## ')) current = line.slice(3);
			if (line.startsWith('- ') && line.includes(name)) return current;
		}
		return null;
	};
	const drag = async (name: string, to: string) => {
		const text = await app.vault.read(board);
		const line = text.split('\n').find((l) => l.startsWith('- ') && l.includes(name)) as string;
		await app.vault.modify(board, text.replace(line + '\n', '').replace(`## ${to}\n\n`, `## ${to}\n\n${line}\n`));
		await sleep(60);
	};
	app.workspace.activeFile = serie;
	await plugin.repo.applyEdit(serie, { literals: new Map(), links: new Map(), status: 'aprovada' });
	await sleep(60);
	assert.equal(await lane(serie.basename), 'rascunho', 'com o quadro fechado, o arquivo dele não é regravado');
	await drag(doc.basename, 'aprovada');
	assert.equal(status(doc), 'aprovada', 'o cartão movido muda a nota');
	assert.equal(status(serie), 'aprovada', 'o estado mudado pelo formulário não é desfeito');
	assert.equal(await lane(serie.basename), 'aprovada', 'e o cartão desatualizado vai para a coluna certa');

	await app.workspace.getLeaf(false).openFile(board);
	await plugin.repo.applyEdit(serie, { literals: new Map(), links: new Map(), status: 'publicada' });
	await sleep(700);
	assert.equal(await lane(serie.basename), 'publicada', 'com o quadro aberto, o cartão acompanha a nota');
	await app.vault.modify(board, (await app.vault.read(board)).replace('## rascunho\n\n', `## rascunho\n\n- [ ] [[${loose.basename}]]\n- [ ] [[Lembrete]]\n`));
	const reminder = await app.vault.create('Lembrete.md', 'Nota comum, sem propriedades');
	await drag('Lembrete', 'em revisão');
	assert.equal(await app.vault.read(reminder), 'Nota comum, sem propriedades', 'nota que não é entidade RiC não é alterada');
	const seen = (await plugin.custody.entries()).filter((e) => e.reason === 'Movido no quadro do fluxo de descrição');
	assert.deepEqual([...new Set(seen.map((e) => e.path))], [doc.path], 'só a nota do cartão movido entra na custódia');
	closeAll();
	ok('quadro e notas em dia nos dois sentidos: mover um cartão não desfaz estados mudados em outras notas');

	app.workspace.activeFile = doc;
	const check = (id: string) => (pluginCmds.get(id)?.['checkCallback'] as (c: boolean) => boolean)(true);
	assert.equal(check('descrever'), true);
	assert.equal(check('nova-instanciacao'), true);
	assert.equal(check('adicionar-objeto-digital'), true);
	assert.equal(check('classificar-nota'), false);
	app.workspace.activeFile = camara;
	assert.equal(check('nova-instanciacao'), false);
	assert.equal(check('adicionar-objeto-digital'), false);
	ok('disponibilidade contextual dos comandos');

	await plugin.saveSettings();
	const shared = JSON.stringify((plugin as unknown as { data: unknown }).data);
	assert.ok(shared.includes('"externalRoots":["acervo","matriz"]'));
	assert.ok(!shared.includes(secret), 'data.json não leva a pasta');
	const leaked = [...app.vault.contents].filter(([path, text]) => path.includes(secret) || text.includes(secret)).map(([path]) => path);
	assert.deepEqual(leaked, [], 'nenhum arquivo do cofre leva a pasta (notas, relatórios, exportações e custódia)');
	assert.ok([...app.local.values()].some((v) => v.includes(secret)));
	await plugin.loadSettings();
	assert.deepEqual(plugin.settings.externalRoots, ['acervo', 'matriz']);
	ok(`isolamento: a pasta não aparece em data.json nem em nenhum dos ${app.vault.contents.size} arquivos do cofre`);

	const actions = new Map<string, number>();
	for (const e of await plugin.custody.entries()) actions.set(e.action, (actions.get(e.action) ?? 0) + 1);
	console.log('\nAções registradas na cadeia de custódia:', Object.fromEntries(actions));
	console.log('Avisos exibidos:', notices.length);
	console.log(`\nIntegração: ${step} verificações aprovadas.`);
}

main().catch((err) => {
	console.error(err);
	process.exit(1);
});
