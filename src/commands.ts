import { MarkdownView, Notice, type TFile } from 'obsidian';
import { digitalObjectRole } from './core/digital-object';
import type RicPlugin from './main';

/** Registro dos comandos (IDs estáveis; sem atalhos padrão, conforme as diretrizes do Obsidian). */
export function registerCommands(plugin: RicPlugin): void {
	const c = plugin.controller;
	const active = (): TFile | null => {
		const f = plugin.app.workspace.getActiveFile();
		return f && f.extension === 'md' ? f : null;
	};
	const whenEntity = (fn: (f: TFile) => void) => (checking: boolean) => {
		const f = active();
		if (!f || !plugin.index.isEntity(f)) return false;
		if (!checking) fn(f);
		return true;
	};
	const whenRecordResource = (fn: (f: TFile) => void) => (checking: boolean) => {
		const f = active();
		if (!f) return false;
		const cls = plugin.index.snapshotOf(f).cls;
		if (!cls || !plugin.ontology.hasClass(cls) || !plugin.ontology.isSubclassOf(cls, 'RecordResource')) return false;
		if (!checking) fn(f);
		return true;
	};

	plugin.addCommand({ id: 'nova-entidade', name: 'Nova entidade RiC…', callback: () => void c.newEntity() });
	plugin.addCommand({ id: 'novo-documento', name: 'Novo documento (item documental)', callback: () => void c.newEntity(['Record']) });
	plugin.addCommand({ id: 'novo-conjunto', name: 'Novo conjunto documental', callback: () => void c.newEntity(['RecordSet']) });
	plugin.addCommand({
		id: 'novo-agente',
		name: 'Novo agente (entidade coletiva, pessoa, família…)',
		callback: () => void c.newEntity(['CorporateBody', 'Person', 'Family', 'Group', 'Position', 'Mechanism']),
	});
	plugin.addCommand({
		id: 'nova-instanciacao',
		name: 'Nova instanciação do recurso documental atual',
		checkCallback: whenRecordResource((f) => void c.newInstantiation(f)),
	});
	plugin.addCommand({
		id: 'adicionar-objeto-digital',
		name: 'Adicionar objeto digital (caminho do computador ou endereço da internet)',
		checkCallback: (checking) => {
			const f = active();
			const cls = f ? plugin.index.snapshotOf(f).cls : null;
			if (!f || !cls || !plugin.ontology.hasClass(cls) || !digitalObjectRole(plugin.ontology, cls)) return false;
			if (!checking) void c.attachObject(f, true);
			return true;
		},
	});
	plugin.addCommand({ id: 'visualizar', name: 'Visualizar entidade atual (janela)', checkCallback: whenEntity((f) => c.view(f)) });
	plugin.addCommand({ id: 'descrever', name: 'Descrever entidade atual (formulário)', checkCallback: whenEntity((f) => c.describe(f)) });
	plugin.addCommand({
		id: 'adicionar-relacao',
		name: 'Adicionar relação contextual à entidade atual',
		checkCallback: whenEntity((f) => void c.addRelation(f)),
	});
	plugin.addCommand({
		id: 'classificar-nota',
		name: 'Classificar nota atual como entidade RiC',
		checkCallback: (checking) => {
			const f = active();
			if (!f || plugin.index.isEntity(f)) return false;
			if (!checking) void c.classify(f);
			return true;
		},
	});
	plugin.addCommand({ id: 'abrir-painel', name: 'Abrir painel de contexto', callback: () => void plugin.activateContextView() });
	plugin.addCommand({
		id: 'inserir-ficha',
		name: 'Inserir ficha contextual na nota',
		editorCheckCallback: (checking, editor, ctx) => {
			if (!(ctx instanceof MarkdownView) || !plugin.index.isEntity(ctx.file)) return false;
			if (checking) return true;
			if (/^```ric-ficha\b/m.test(editor.getValue())) new Notice('A nota já tem a ficha contextual.');
			else editor.replaceSelection('```ric-ficha\n```\n');
			return true;
		},
	});
	plugin.addCommand({ id: 'validar-nota', name: 'Validar entidade atual', checkCallback: whenEntity((f) => void c.validateFile(f)) });
	plugin.addCommand({ id: 'validar-acervo', name: 'Validar todo o acervo', callback: () => void c.validateAll() });
	plugin.addCommand({ id: 'exportar-turtle', name: 'Exportar acervo em RiC-O (Turtle)', callback: () => void c.exportRdf('turtle') });
	plugin.addCommand({ id: 'exportar-jsonld', name: 'Exportar acervo em RiC-O (JSON-LD)', callback: () => void c.exportRdf('jsonld') });
	plugin.addCommand({
		id: 'exportar-entorno',
		name: 'Exportar entidade atual e seu entorno (Turtle)',
		checkCallback: whenEntity((f) => void c.exportRdf('turtle', f)),
	});
	plugin.addCommand({
		id: 'instalar-vocabularios',
		name: 'Instalar vocabulários controlados iniciais',
		callback: async () => {
			try {
				const r = await plugin.vocabularies.install();
				new Notice(`Vocabulários: ${r.created} termo(s) criado(s), ${r.skipped} já existente(s).`);
			} catch (err) {
				new Notice(`Falha ao instalar vocabulários: ${err instanceof Error ? err.message : String(err)}`);
			}
		},
	});
	plugin.addCommand({ id: 'importar-descricoes', name: 'Importar descrições (EAD, EAC-CPF ou planilha CSV)', callback: () => c.importDescriptions() });
	plugin.addCommand({ id: 'gerar-modelo-importacao', name: 'Gerar modelo de planilha para importação', callback: () => void c.importTemplate() });
	plugin.addCommand({ id: 'importar-vocabulario', name: 'Importar vocabulário controlado de uma planilha', callback: () => c.importVocabulary() });
	plugin.addCommand({ id: 'verificar-custodia', name: 'Verificar cadeia de custódia', callback: () => void c.verifyCustody() });
	plugin.addCommand({ id: 'selar-acervo', name: 'Selar estado atual do acervo (cadeia de custódia)', callback: () => void c.seal() });
	plugin.addCommand({ id: 'gerar-catalogo-bases', name: 'Gerar catálogo do acervo (Bases)', callback: () => void c.generate('bases') });
	plugin.addCommand({ id: 'gerar-painel-dataview', name: 'Gerar painel de consultas (Dataview e Tasks)', callback: () => void c.generate('painel') });
	plugin.addCommand({ id: 'gerar-quadro-kanban', name: 'Gerar quadro do fluxo de descrição (Kanban)', callback: () => void c.generate('quadro') });
}
