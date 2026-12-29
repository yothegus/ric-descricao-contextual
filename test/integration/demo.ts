/**
 * Gera o cofre de exemplo (acervo fictício) usando o próprio plugin sobre o
 * simulador da API, e grava os arquivos no diretório informado.
 * Todos os nomes de pessoas, órgãos e lugares são fictícios.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { App, TFolder, type TFile } from './obsidian-mock';
import RicPlugin from '../../src/main';

(globalThis as unknown as { window: typeof globalThis }).window = globalThis;

async function main(outDir: string): Promise<void> {
	const app = new App();
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	const plugin = new RicPlugin(app as any, { version: '0.4.1', id: 'ric-descricao-contextual' } as any);
	await plugin.onload();
	plugin.settings.actor = 'Equipe de descrição (exemplo)';
	plugin.settings.custodyEnabled = false;
	app.workspace.fireLayoutReady();
	const repo = plugin.repo;
	const f = (name: string) => app.vault.getMarkdownFiles().find((x) => x.basename === name) as TFile;
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	const R = repo as any;

	await plugin.vocabularies.install();
	const signatario = await R.createEntity({ cls: 'RoleType', name: 'Signatário', folder: 'RiC/Vocabulários/Tipo de papel' });
	await R.createEntity({ cls: 'PlaceType', name: 'Município', folder: 'RiC/Vocabulários/Tipo de lugar' });

	const lugar = await R.createEntity({
		cls: 'Place',
		name: 'Vila Esperança',
		literals: { geographicalCoordinates: ['-22.10, -47.20'], history: ['Município fictício, elevado a vila em 1854.'] },
		links: { hasOrHadPlaceType: [f('Município')] },
	});
	const camara = await R.createEntity({
		cls: 'CorporateBody',
		name: 'Câmara Municipal de Vila Esperança',
		literals: {
			identifier: ['BR XX CMVE'],
			beginningDate: ['1854'],
			history: ['Órgão legislativo e administrativo municipal instalado em 1854, responsável pela correspondência oficial com o governo provincial.'],
		},
		links: { hasOrHadCorporateBodyType: [f('Órgão público')], agentHasOrHadLocation: [lugar], hasOrHadJurisdiction: [lugar] },
	});
	const governo = await R.createEntity({
		cls: 'CorporateBody',
		name: 'Governo da Província de Nova Aurora',
		literals: { beginningDate: ['1822'], endDate: ['1889'] },
		links: { hasOrHadCorporateBodyType: [f('Órgão público')] },
	});
	const cargo = await R.createEntity({ cls: 'Position', name: 'Presidente da Câmara Municipal de Vila Esperança', links: { existsOrExistedIn: [camara] } });
	const pessoa = await R.createEntity({
		cls: 'Person',
		name: 'Joaquim Mendes de Almeida',
		literals: { birthDate: ['1841'], deathDate: ['1902'], history: ['Comerciante; presidiu a Câmara Municipal entre 1888 e 1892.'] },
		links: { occupiesOrOccupied: [cargo] },
	});
	const atividade = await R.createEntity({
		cls: 'Activity',
		name: 'Correspondência oficial com o governo provincial',
		links: { hasActivityType: [f('Atividade')], isOrWasPerformedBy: [camara] },
	});
	const regimento = await R.createEntity({
		cls: 'Rule',
		name: 'Regimento Interno da Câmara Municipal de Vila Esperança',
		literals: { identifier: ['Regimento de 1855'], beginningDate: ['1855'] },
		links: { hasOrHadRuleType: [f('Regimento')], issuedBy: [camara], regulatesOrRegulated: [atividade] },
	});
	const data = await R.createEntity({
		cls: 'Date',
		name: '12 de maio de 1890',
		literals: { expressedDate: ['12 de maio de 1890'], normalizedDateValue: ['1890-05-12'] },
		links: { hasDateType: [f('Data única')] },
	});

	const fundo = await R.createEntity({
		cls: 'RecordSet',
		name: 'Fundo Câmara Municipal de Vila Esperança',
		literals: {
			identifier: ['BR XX CMVE'],
			beginningDate: ['1854'],
			endDate: ['1930'],
			recordResourceExtent: ['18 metros lineares de documentos textuais'],
			scopeAndContent: ['Atas, correspondência, livros de registro e processos produzidos e acumulados pela Câmara no exercício de suas funções legislativas e administrativas.'],
			structure: ['Organizado em séries por função: correspondência expedida, correspondência recebida, atas.'],
			conditionsOfAccess: ['Acesso livre, salvo documentos em mau estado de conservação.'],
			accrualsStatus: ['fechado'],
		},
		links: { hasRecordSetType: [f('Fundo')], hasCreator: [camara], hasOrHadAllMembersWithLanguage: [f('Português')] },
	});
	const expedida = await R.createEntity({
		cls: 'RecordSet',
		name: 'Correspondência expedida',
		literals: { identifier: ['BR XX CMVE.01'], beginningDate: ['1854'], endDate: ['1930'] },
		links: { hasRecordSetType: [f('Série')], isOrWasIncludedIn: [fundo], documents: [atividade] },
	});
	const recebida = await R.createEntity({
		cls: 'RecordSet',
		name: 'Correspondência recebida',
		literals: { identifier: ['BR XX CMVE.02'] },
		links: { hasRecordSetType: [f('Série')], isOrWasIncludedIn: [fundo], documents: [atividade] },
	});
	const oficio = await R.createEntity({
		cls: 'Record',
		name: 'Ofício nº 12 ao Governo da Província solicitando verba para a ponte do Ribeirão Claro',
		literals: {
			identifier: ['BR XX CMVE.01.012'],
			creationDate: ['1890-05-12'],
			scopeAndContent: ['A Câmara solicita ao Governo da Província recursos para a reconstrução da ponte sobre o Ribeirão Claro, danificada pelas chuvas, e anexa orçamento do mestre de obras.'],
			recordResourceExtent: ['2 folhas'],
		},
		links: {
			hasDocumentaryFormType: [f('Ofício')],
			hasRecordState: [f('Original')],
			hasContentOfType: [f('Texto')],
			hasOrHadLanguage: [f('Português')],
			hasCreator: [camara],
			hasAuthor: [pessoa],
			hasAddressee: [governo],
			isOrWasIncludedIn: [expedida],
			documents: [atividade],
			hasCreationDate: [data],
			isAssociatedWithPlace: [lugar],
		},
	});
	const resposta = await R.createEntity({
		cls: 'Record',
		name: 'Ofício do Governo da Província em resposta ao pedido de verba',
		literals: { identifier: ['BR XX CMVE.02.047'], creationDate: ['1890-06-03'], scopeAndContent: ['Comunica a liberação parcial da verba e solicita prestação de contas.'] },
		links: {
			hasDocumentaryFormType: [f('Ofício')],
			hasCreator: [governo],
			hasAddressee: [camara],
			hasReceiver: [camara],
			isReplyTo: [oficio],
			isOrWasIncludedIn: [recebida],
		},
	});
	const original = await R.createEntity({
		cls: 'Instantiation',
		name: 'Ofício nº 12 — original em papel',
		literals: { identifier: ['Caixa 03, documento 12'], carrierExtent: ['21 x 31 cm'], instantiationExtent: ['2 folhas'], productionTechnique: ['manuscrito a tinta ferrogálica'] },
		links: { isOrWasInstantiationOf: [oficio], hasCarrierType: [f('Papel')], hasRepresentationType: [f('Textual analógico')], hasOrHadHolder: [camara] },
	});
	await R.createEntity({
		cls: 'Instantiation',
		name: 'Ofício nº 12 — representante digital',
		literals: { identifier: ['CMVE-01-012.tif'], creationDate: ['2025-08-20'], instantiationExtent: ['2 arquivos TIFF, 48 MB'], qualityOfRepresentationNote: ['400 ppp, 24 bits, captura com escala de cor.'] },
		links: { isOrWasInstantiationOf: [oficio], hasRepresentationType: [f('Visual digital')], isOrWasDerivedFromInstantiation: [original] },
		objects: ['[[Ofício 12 - folha 1.png|Folha 1 (imagem fictícia)]]'],
	});
	await R.createEntity({
		cls: 'AuthorshipRelation',
		name: 'Relação de autoria — Ofício nº 12 → Joaquim Mendes de Almeida',
		literals: { relationCertainty: ['certa'], relationSource: ['Assinatura autógrafa no fecho da folha 2.'] },
		links: { relationHasSource: [oficio], relationHasTarget: [pessoa], relationHasDate: [data], creationWithRole: [signatario] },
	});

	const status: Array<[TFile, string]> = [
		[fundo, 'em revisão'],
		[expedida, 'aprovada'],
		[recebida, 'em descrição'],
		[oficio, 'em descrição'],
		[resposta, 'rascunho'],
		[camara, 'aprovada'],
		[regimento, 'rascunho'],
	];
	for (const [file, st] of status) await repo.applyEdit(file, { literals: new Map(), links: new Map(), status: st });

	await plugin.catalog.write('bases');
	await plugin.catalog.write('painel');
	await plugin.catalog.write('quadro');
	plugin.settings.baseIri = 'https://arquivo.exemplo.br/id/';
	await plugin.controller.exportRdf('turtle');

	for (const [path, item] of app.vault.files) {
		const target = join(outDir, path);
		if (item instanceof TFolder) {
			mkdirSync(target, { recursive: true });
			continue;
		}
		mkdirSync(dirname(target), { recursive: true });
		writeFileSync(target, app.vault.contents.get(path) ?? '');
	}
	console.log(`Cofre de exemplo: ${app.vault.getMarkdownFiles().length} notas em ${outDir}`);
}

main(process.argv[2] ?? 'cofre-exemplo').catch((err) => {
	console.error(err);
	process.exit(1);
});
