/**
 * Acervo fictício usado nos testes: um fundo municipal com série, documento,
 * instanciações, agentes, atividade, lugar, data e uma relação qualificada.
 */
import { snapshotFromFrontmatter } from '../src/core/frontmatter';
import { EntityGraph } from '../src/core/graph';
import type { EntitySnapshot } from '../src/core/model';
import { getOntology } from '../src/ontology/ontology';

export type Note = { path: string; fm: Record<string, unknown> };

const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;

export const NOTES: Note[] = [
	{
		path: 'RiC/Vocabulários/Fundo.md',
		fm: { ric_class: 'RecordSetType', ric_id: id(1), ric_iri: 'https://www.ica.org/standards/RiC/vocabularies/recordSetTypes#Fonds', rico_name: 'Fundo' },
	},
	{ path: 'RiC/Vocabulários/Série.md', fm: { ric_class: 'RecordSetType', ric_id: id(2), rico_name: 'Série' } },
	{ path: 'RiC/Vocabulários/Ofício.md', fm: { ric_class: 'DocumentaryFormType', ric_id: id(3), rico_name: 'Ofício' } },
	{
		path: 'RiC/Vocabulários/Português.md',
		fm: { ric_class: 'Language', ric_id: id(4), ric_iri: 'http://id.loc.gov/vocabulary/iso639-2/por', rico_name: 'Português', rico_identifier: 'por' },
	},
	{ path: 'RiC/Vocabulários/Papel.md', fm: { ric_class: 'CarrierType', ric_id: id(5), rico_name: 'Papel' } },
	{ path: 'RiC/Vocabulários/Signatário.md', fm: { ric_class: 'RoleType', ric_id: id(6), rico_name: 'Signatário' } },
	{
		path: 'RiC/Recursos documentais/Fundo Câmara Municipal de Exemplo.md',
		fm: {
			ric_class: 'RecordSet',
			ric_id: id(10),
			ric_status: 'em revisão',
			rico_identifier: 'BR SPEX CME',
			rico_name: 'Fundo Câmara Municipal de Exemplo',
			rico_hasRecordSetType: ['[[Fundo]]'],
			rico_beginningDate: '1850',
			rico_endDate: '1930',
			rico_recordResourceExtent: '12,5 metros lineares',
			rico_hasCreator: ['[[Câmara Municipal de Exemplo]]'],
		},
	},
	{
		path: 'RiC/Recursos documentais/Correspondência expedida.md',
		fm: {
			ric_class: 'RecordSet',
			ric_id: id(11),
			rico_identifier: 'BR SPEX CME.01',
			rico_name: 'Correspondência expedida',
			rico_hasRecordSetType: '[[Série]]',
			rico_isOrWasIncludedIn: ['[[Fundo Câmara Municipal de Exemplo]]'],
		},
	},
	{
		path: 'RiC/Recursos documentais/Ofício nº 12.md',
		fm: {
			ric_class: 'Record',
			ric_id: id(12),
			ric_status: 'rascunho',
			rico_identifier: 'BR SPEX CME.01.012',
			rico_name: 'Ofício nº 12 ao Presidente da Província',
			rico_hasDocumentaryFormType: ['[[Ofício]]'],
			rico_hasOrHadLanguage: ['[[Português]]'],
			rico_creationDate: '1890-05-12',
			rico_scopeAndContent: 'Solicita verba para o "conserto" da ponte.\nInclui orçamento anexo.',
			rico_recordResourceExtent: '2 folhas',
			rico_hasCreator: ['[[Câmara Municipal de Exemplo]]'],
			rico_isOrWasIncludedIn: ['[[Correspondência expedida]]'],
			rico_hasOrHadInstantiation: ['[[Ofício nº 12 (original em papel)]]'],
			rico_documents: ['[[Correspondência oficial]]'],
			rico_hasCreationDate: ['[[1890-05-12]]'],
		},
	},
	{
		path: 'RiC/Instanciações/Ofício nº 12 (original em papel).md',
		fm: {
			ric_class: 'Instantiation',
			ric_id: id(13),
			rico_identifier: 'CX 3, doc. 12',
			rico_name: 'Ofício nº 12 (original em papel)',
			rico_hasCarrierType: ['[[Papel]]'],
			rico_carrierExtent: '21 x 31 cm',
		},
	},
	{
		path: 'RiC/Instanciações/Ofício nº 12 (digitalização).md',
		fm: {
			ric_class: 'Instantiation',
			ric_id: id(14),
			rico_name: 'Ofício nº 12 (digitalização)',
			rico_isOrWasInstantiationOf: ['[[Ofício nº 12]]'],
			rico_isOrWasDerivedFromInstantiation: ['[[Ofício nº 12 (original em papel)]]'],
			rico_instantiationExtent: '2,4 MB',
			rico_creationDate: '2024-03-01',
		},
	},
	{
		path: 'RiC/Agentes/Câmara Municipal de Exemplo.md',
		fm: {
			ric_class: 'CorporateBody',
			ric_id: id(20),
			rico_name: 'Câmara Municipal de Exemplo',
			rico_beginningDate: '1850',
			rico_agentHasOrHadLocation: ['[[Exemplo (SP)]]'],
			rico_performsOrPerformed: ['[[Correspondência oficial]]'],
		},
	},
	{
		path: 'RiC/Agentes/João da Silva.md',
		fm: { ric_class: 'Person', ric_id: id(21), rico_name: 'João da Silva', rico_occupiesOrOccupied: ['[[Presidente da Câmara]]'] },
	},
	{
		path: 'RiC/Agentes/Presidente da Câmara.md',
		fm: { ric_class: 'Position', ric_id: id(22), rico_name: 'Presidente da Câmara', rico_existsOrExistedIn: ['[[Câmara Municipal de Exemplo]]'] },
	},
	{
		path: 'RiC/Atividades e eventos/Correspondência oficial.md',
		fm: { ric_class: 'Activity', ric_id: id(30), rico_name: 'Correspondência oficial' },
	},
	{
		path: 'RiC/Lugares/Exemplo (SP).md',
		fm: { ric_class: 'Place', ric_id: id(40), rico_name: 'Exemplo (SP)', rico_geographicalCoordinates: '-23.5, -46.6' },
	},
	{
		path: 'RiC/Datas/1890-05-12.md',
		fm: { ric_class: 'Date', ric_id: id(50), rico_expressedDate: '12 de maio de 1890', rico_normalizedDateValue: '1890-05-12' },
	},
	{
		path: 'RiC/Relações/Criação do Ofício nº 12 por João da Silva.md',
		fm: {
			ric_class: 'CreationRelation',
			ric_id: id(60),
			rico_relationHasSource: ['[[Ofício nº 12]]'],
			rico_relationHasTarget: ['[[João da Silva]]'],
			rico_relationHasDate: ['[[1890-05-12]]'],
			rico_creationWithRole: ['[[Signatário]]'],
			rico_relationCertainty: 'certa',
			rico_relationSource: 'Assinatura no verso da folha 2.',
		},
	},
];

export function makeResolver(notes: Note[]) {
	const byName = new Map<string, string>();
	for (const n of notes) {
		const base = n.path.split('/').pop()?.replace(/\.md$/, '') ?? n.path;
		byName.set(base, n.path);
		byName.set(n.path.replace(/\.md$/, ''), n.path);
	}
	return (linkpath: string): string | null => byName.get(linkpath) ?? null;
}

export function buildGraph(notes: Note[] = NOTES): EntityGraph {
	const ontology = getOntology();
	const resolve = makeResolver(notes);
	const snaps: EntitySnapshot[] = notes.map((n) =>
		snapshotFromFrontmatter(n.path, n.path.split('/').pop()?.replace(/\.md$/, '') ?? n.path, n.fm, ontology, resolve),
	);
	return new EntityGraph(snaps);
}
