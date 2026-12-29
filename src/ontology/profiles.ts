/**
 * Perfis de descrição: quais atributos e relações o formulário apresenta, por
 * classe, e em que ordem. Os perfis seguem as listas de atributos do RiC-CM 1.0
 * (cap. 4), a seção "Getting started" do RiC-AG e o crosswalk ICA → RiC-CM
 * publicado no RiC-AG (as dicas ISAD(G)/ISAAR(CPF)/ISDF exibidas no formulário
 * vêm desse crosswalk). Qualquer outra propriedade aplicável do RiC-O continua
 * disponível por meio do seletor "Outra relação" e da seção "Mais atributos".
 */
import type { Ontology } from './ontology';

export interface FieldSpec {
	/** Nome local da propriedade RiC-O (datatype ou de objeto com alcance em vocabulário). */
	p: string;
	/** Correspondência em normas anteriores (dica exibida ao arquivista). */
	hint?: string;
	/** Rótulo alternativo para este perfil. */
	label?: string;
	/** Atributo recomendado (gera aviso de validação quando ausente). */
	recommended?: boolean;
	/** Atributo que também existe em outra entidade ligada a esta (seção recolhida no formulário). */
	common?: boolean;
}

export interface Profile {
	fields: FieldSpec[];
	relations: FieldSpec[];
	/** Orientação exibida no topo do formulário. */
	intro?: string;
	/** Título e orientação da seção de atributos comuns (campos com `common`). */
	common?: { title: string; desc: string };
}

export interface ClassGroup {
	id: string;
	label: string;
	folder: string;
	classes: string[];
}

export const CLASS_GROUPS: ClassGroup[] = [
	{ id: 'records', label: 'Recursos documentais', folder: 'Recursos documentais', classes: ['RecordSet', 'Record', 'RecordPart'] },
	{ id: 'instantiations', label: 'Instanciações', folder: 'Instanciações', classes: ['Instantiation'] },
	{
		id: 'agents',
		label: 'Agentes',
		folder: 'Agentes',
		classes: ['CorporateBody', 'Person', 'Family', 'Group', 'Position', 'Mechanism', 'Agent'],
	},
	{ id: 'events', label: 'Atividades e eventos', folder: 'Atividades e eventos', classes: ['Activity', 'Event'] },
	{ id: 'rules', label: 'Normas e mandatos', folder: 'Normas e mandatos', classes: ['Rule', 'Mandate'] },
	{ id: 'dates', label: 'Datas', folder: 'Datas', classes: ['Date'] },
	{ id: 'places', label: 'Lugares', folder: 'Lugares', classes: ['Place'] },
	{
		id: 'concepts',
		label: 'Vocabulários controlados',
		folder: 'Vocabulários',
		classes: [
			'RecordSetType',
			'DocumentaryFormType',
			'RecordState',
			'ContentType',
			'CarrierType',
			'RepresentationType',
			'ProductionTechniqueType',
			'Language',
			'LegalStatus',
			'ActivityType',
			'EventType',
			'CorporateBodyType',
			'FamilyType',
			'OccupationType',
			'DemographicGroup',
			'PlaceType',
			'RuleType',
			'MandateType',
			'DateType',
			'RoleType',
			'IdentifierType',
			'ExtentType',
			'UnitOfMeasurement',
			'Concept',
		],
	},
];

/** Grupo das relações n-árias (classes de relação), montado dinamicamente. */
export const RELATIONS_GROUP_ID = 'relations';
export const RELATIONS_FOLDER = 'Relações';

export function groupForClass(ontology: Ontology, cls: string): ClassGroup {
	for (const g of CLASS_GROUPS) if (g.classes.includes(cls)) return g;
	if (ontology.isRelationClass(cls)) {
		return { id: RELATIONS_GROUP_ID, label: 'Relações qualificadas', folder: RELATIONS_FOLDER, classes: [] };
	}
	if (ontology.isConceptClass(cls)) return CLASS_GROUPS.find((g) => g.id === 'concepts') as ClassGroup;
	if (ontology.isSubclassOf(cls, 'Agent')) return CLASS_GROUPS.find((g) => g.id === 'agents') as ClassGroup;
	if (ontology.isSubclassOf(cls, 'RecordResource')) return CLASS_GROUPS.find((g) => g.id === 'records') as ClassGroup;
	if (ontology.isSubclassOf(cls, 'Event')) return CLASS_GROUPS.find((g) => g.id === 'events') as ClassGroup;
	if (ontology.isSubclassOf(cls, 'Rule')) return CLASS_GROUPS.find((g) => g.id === 'rules') as ClassGroup;
	return { id: 'other', label: 'Outras entidades', folder: 'Outras entidades', classes: [] };
}

// ---------------------------------------------------------------------------
// Blocos reutilizáveis
// ---------------------------------------------------------------------------

const ID_NAME: FieldSpec[] = [
	{ p: 'identifier', hint: 'ISAD(G) 3.1.1 Código de referência · RiC-A22', recommended: true },
	{ p: 'name', hint: 'ISAD(G) 3.1.2 Título · RiC-A28', recommended: true },
];

const RECORD_RESOURCE_TAIL: FieldSpec[] = [
	{ p: 'history', hint: 'ISAD(G) 3.2.3 História arquivística / 3.2.4 Procedência · RiC-A21' },
	{ p: 'conditionsOfAccess', hint: 'ISAD(G) 3.4.1 Condições de acesso · RiC-A08' },
	{ p: 'conditionsOfUse', hint: 'ISAD(G) 3.4.2 Condições de reprodução · RiC-A09' },
	{ p: 'classification', hint: 'Código do plano de classificação · RiC-A07' },
	{ p: 'authenticityNote', hint: 'RiC-A03 Nota de autenticidade' },
	{ p: 'integrityNote', hint: 'RiC-A24 Nota de integridade' },
	{ p: 'generalDescription', hint: 'ISAD(G) 3.6.1 Notas · RiC-A43' },
];

const AGENT_HEAD: FieldSpec[] = [
	{ p: 'identifier', hint: 'ISAAR(CPF) 5.1.6 Identificadores · RiC-A22' },
	{ p: 'name', hint: 'ISAAR(CPF) 5.1.2 Forma autorizada do nome · RiC-A28', recommended: true },
	{ p: 'beginningDate', hint: 'ISAAR(CPF) 5.2.1 Datas de existência (início)' },
	{ p: 'endDate', hint: 'ISAAR(CPF) 5.2.1 Datas de existência (fim)' },
	{ p: 'history', hint: 'ISAAR(CPF) 5.2.2 História · RiC-A21' },
	{ p: 'hasOrHadLegalStatus', hint: 'ISAAR(CPF) 5.2.4 Situação jurídica · RiC-A26' },
	{ p: 'hasOrHadLanguage', hint: 'RiC-A25 Idioma' },
	{ p: 'generalDescription', hint: 'ISAAR(CPF) 5.2.7 Estruturas internas/genealogia · RiC-A43' },
];

/** RiC-CM 4.4.2: grupos (e famílias e entidades coletivas) também têm grupo demográfico. */
const GROUP_HEAD: FieldSpec[] = [...AGENT_HEAD.slice(0, -1), { p: 'hasOrHadDemographicGroup', hint: 'RiC-A15' }, ...AGENT_HEAD.slice(-1)];

const AGENT_RELATIONS: FieldSpec[] = [
	{ p: 'performsOrPerformed', hint: 'ISAAR(CPF) 5.2.5 Funções, ocupações e atividades · RiC-R060i' },
	{ p: 'authorizedBy', hint: 'ISAAR(CPF) 5.2.6 Mandatos/fontes de autoridade · RiC-R067i' },
	{ p: 'agentHasOrHadLocation', hint: 'ISAAR(CPF) 5.2.3 Lugares · RiC-R075i' },
	{ p: 'isOrWasActiveAtDate', hint: 'Datas de atividade' },
	{ p: 'hasSuccessor', hint: 'ISAAR(CPF) 5.3 Relacionamentos temporais · RiC-R016' },
	{ p: 'isSuccessorOf', hint: 'RiC-R016i' },
	{ p: 'isOrWasHolderOf', hint: 'Custódia de recursos documentais · RiC-R039' },
	{ p: 'isAgentAssociatedWithAgent', hint: 'ISAAR(CPF) 5.3 Relacionamentos · RiC-R044' },
];

const GROUP_RELATIONS: FieldSpec[] = [
	{ p: 'isOrWasSubdivisionOf', hint: 'ISAAR(CPF) 5.3 Relacionamento hierárquico · RiC-R005i' },
	{ p: 'hasOrHadSubdivision', hint: 'RiC-R005' },
	{ p: 'isOrWasSubordinateTo', hint: 'RiC-R045i' },
	{ p: 'hasOrHadSubordinate', hint: 'RiC-R045' },
	{ p: 'hasOrHadMember', hint: 'RiC-R055' },
	{ p: 'hasOrHadLeader', hint: 'RiC-R042i' },
	{ p: 'hasOrHadPosition', hint: 'RiC-R056i' },
	{ p: 'hasOrHadJurisdiction', hint: 'RiC-R076i' },
];

const EVENT_RELATIONS: FieldSpec[] = [
	{ p: 'occurredAtDate', hint: 'RiC-R084i' },
	{ p: 'hasBeginningDate', hint: 'RiC-R069i' },
	{ p: 'hasEndDate', hint: 'RiC-R071i' },
	{ p: 'isAssociatedWithPlace', hint: 'RiC-R074i' },
	{ p: 'hasOrHadParticipant', hint: 'RiC-R058' },
	{ p: 'affectsOrAffected', hint: 'RiC-R059' },
	{ p: 'resultsOrResultedIn', hint: 'RiC-R061' },
	{ p: 'isOrWasSubeventOf', hint: 'RiC-R006i' },
	{ p: 'hasOrHadSubevent', hint: 'RiC-R006' },
	{ p: 'precedesInTime', hint: 'RiC-R009' },
	{ p: 'followsInTime', hint: 'RiC-R009i' },
	{ p: 'isOrWasRegulatedBy', hint: 'ISDF 5.2.4 Legislação · RiC-R063i' },
];

const RULE_RELATIONS: FieldSpec[] = [
	{ p: 'issuedBy', hint: 'RiC-R065' },
	{ p: 'isOrWasEnforcedBy', hint: 'RiC-R066' },
	{ p: 'isOrWasExpressedBy', hint: 'Documento que expressa a norma · RiC-R064' },
	{ p: 'regulatesOrRegulated', hint: 'RiC-R063' },
	{ p: 'hasBeginningDate', hint: 'Vigência (início) · RiC-R069i' },
	{ p: 'hasEndDate', hint: 'Vigência (fim) · RiC-R071i' },
	{ p: 'isAssociatedWithPlace', hint: 'Âmbito territorial · RiC-R074i' },
];

const CONCEPT_PROFILE: Profile = {
	fields: [
		{ p: 'name', hint: 'Termo preferido · RiC-A28', recommended: true },
		{ p: 'identifier', hint: 'Código do termo no vocabulário' },
		{ p: 'generalDescription', hint: 'Nota de escopo / definição' },
	],
	relations: [{ p: 'isRelatedTo', hint: 'Termo relacionado' }],
};

// ---------------------------------------------------------------------------
// Perfis por classe
// ---------------------------------------------------------------------------

export const PROFILES: Record<string, Profile> = {
	RecordSet: {
		fields: [
			...ID_NAME,
			{ p: 'hasRecordSetType', hint: 'ISAD(G) 3.1.4 Nível de descrição · RiC-A36', recommended: true },
			{ p: 'beginningDate', hint: 'ISAD(G) 3.1.3 Datas (data-limite inicial)' },
			{ p: 'endDate', hint: 'ISAD(G) 3.1.3 Datas (data-limite final)' },
			{ p: 'recordResourceExtent', hint: 'ISAD(G) 3.1.5 Dimensão e suporte · RiC-A35' },
			{ p: 'scopeAndContent', hint: 'ISAD(G) 3.3.1 Âmbito e conteúdo · RiC-A38' },
			{ p: 'structure', hint: 'ISAD(G) 3.3.4 Sistema de arranjo · RiC-A40' },
			{ p: 'accruals', hint: 'ISAD(G) 3.3.3 Incorporações · RiC-A01' },
			{ p: 'accrualsStatus', hint: 'Aberto / fechado / desconhecido' },
			{ p: 'hasOrHadAllMembersWithLanguage', hint: 'ISAD(G) 3.4.3 Idioma · RiC-A25' },
			{ p: 'hasOrHadSomeMembersWithDocumentaryFormType', hint: 'Espécies documentais presentes · RiC-A17' },
			{ p: 'hasOrHadAllMembersWithContentType', hint: 'Texto, imagem, som… · RiC-A10' },
			{ p: 'hasOrHadAllMembersWithRecordState', hint: 'Original, minuta, cópia… · RiC-A39' },
			{ p: 'hasOrHadAllMembersWithLegalStatus', hint: 'Público, privado… · RiC-A26' },
			...RECORD_RESOURCE_TAIL,
		],
		relations: [
			{ p: 'hasCreator', hint: 'ISAD(G) 3.2.1 Nome do produtor · RiC-R027', recommended: true },
			{ p: 'hasAccumulator', hint: 'Acumulador · RiC-R028' },
			{ p: 'isOrWasIncludedIn', hint: 'Conjunto superior (hierarquia) · RiC-R024i' },
			{ p: 'includesOrIncluded', hint: 'Conjuntos ou documentos incluídos · RiC-R024' },
			{ p: 'hasOrHadInstantiation', hint: 'Instanciações do conjunto · RiC-R025' },
			{ p: 'documents', hint: 'Atividade documentada (proveniência funcional) · RiC-R033' },
			{ p: 'hasOrHadHolder', hint: 'Entidade custodiadora · RiC-R039i' },
			{ p: 'hasOrHadAllMembersWithCreationDate', hint: 'ISAD(G) 3.1.3 Datas (entidade Data) · RiC-R081i' },
			{ p: 'hasOrHadMostMembersWithCreationDate', hint: 'Datas predominantes · RiC-R083i' },
			{ p: 'hasOrHadSubject', hint: 'Assuntos · RiC-R019' },
			{ p: 'isAssociatedWithPlace', hint: 'Lugares associados · RiC-R074i' },
			{ p: 'isOrWasAffectedBy', hint: 'ISAD(G) 3.3.2 Avaliação, eliminação e temporalidade · RiC-R059i' },
			{ p: 'resultsOrResultedFrom', hint: 'ISAD(G) 3.2.4 Procedência (aquisição) · RiC-R061i' },
			{ p: 'isOrWasRegulatedBy', hint: 'Normas que regulam acesso/uso · RiC-R063i' },
			{ p: 'isOrWasDescribedBy', hint: 'ISAD(G) 3.4.5 Instrumentos de pesquisa · RiC-R021i' },
			{ p: 'hasCopy', hint: 'ISAD(G) 3.5.2 Existência e localização de cópias · RiC-R012' },
			{ p: 'isRecordResourceAssociatedWithRecordResource', hint: 'ISAD(G) 3.5.3 Unidades de descrição relacionadas · RiC-R022' },
		],
	},
	Record: {
		fields: [
			...ID_NAME,
			{ p: 'hasDocumentaryFormType', hint: 'Espécie/tipo documental · RiC-A17', recommended: true },
			{ p: 'creationDate', hint: 'ISAD(G) 3.1.3 Data de produção (forma normalizada, ex. 1890-05-12)' },
			{ p: 'hasRecordState', hint: 'Original, minuta, cópia… · RiC-A39' },
			{ p: 'hasContentOfType', hint: 'Texto, imagem, som… · RiC-A10' },
			{ p: 'hasOrHadLanguage', hint: 'ISAD(G) 3.4.3 Idioma · RiC-A25' },
			{ p: 'recordResourceExtent', hint: 'ISAD(G) 3.1.5 Dimensão (ex. 3 folhas) · RiC-A35' },
			{ p: 'scopeAndContent', hint: 'ISAD(G) 3.3.1 Âmbito e conteúdo · RiC-A38', recommended: true },
			{ p: 'recordResourceStructure', hint: 'Estrutura interna do documento · RiC-A40' },
			{ p: 'hasOrHadLegalStatus', hint: 'Público, privado… · RiC-A26' },
			...RECORD_RESOURCE_TAIL,
		],
		relations: [
			{ p: 'hasCreator', hint: 'ISAD(G) 3.2.1 Produtor · RiC-R027', recommended: true },
			{ p: 'hasAuthor', hint: 'Autor (pessoa, grupo ou cargo) · RiC-R079' },
			{ p: 'hasSender', hint: 'Remetente · RiC-R031' },
			{ p: 'hasAddressee', hint: 'Destinatário · RiC-R032' },
			{ p: 'hasReceiver', hint: 'Recebedor · RiC-R029' },
			{ p: 'isOrWasIncludedIn', hint: 'Conjunto documental a que pertence · RiC-R024i', recommended: true },
			{ p: 'hasOrHadConstituent', hint: 'Partes ou documentos constituintes · RiC-R003' },
			{ p: 'hasOrHadInstantiation', hint: 'Instanciações (papel, digital…) · RiC-R025', recommended: true },
			{ p: 'documents', hint: 'Atividade que o documento registra · RiC-R033' },
			{ p: 'hasCreationDate', hint: 'Data de produção (entidade Data) · RiC-R080i' },
			{ p: 'isAssociatedWithDate', hint: 'Outras datas associadas · RiC-R068i' },
			{ p: 'hasOrHadSubject', hint: 'Assuntos · RiC-R019' },
			{ p: 'hasOrHadMainSubject', hint: 'Assunto principal · RiC-R020' },
			{ p: 'isAssociatedWithPlace', hint: 'Lugar de produção ou mencionado · RiC-R074i' },
			{ p: 'hasCopy', hint: 'ISAD(G) 3.5.2 Cópias · RiC-R012' },
			{ p: 'isCopyOf', hint: 'RiC-R012i' },
			{ p: 'hasOriginal', hint: 'ISAD(G) 3.5.1 Originais · RiC-R010i' },
			{ p: 'hasDraft', hint: 'Minutas · RiC-R011i' },
			{ p: 'hasReply', hint: 'Resposta · RiC-R013' },
			{ p: 'isReplyTo', hint: 'É resposta a · RiC-R013i' },
			{ p: 'expressesOrExpressed', hint: 'Norma expressa pelo documento · RiC-R064i' },
			{ p: 'isOrWasRegulatedBy', hint: 'RiC-R063i' },
			{ p: 'hasOrHadHolder', hint: 'Custodiador · RiC-R039i' },
			{ p: 'isRecordResourceAssociatedWithRecordResource', hint: 'Documentos relacionados · RiC-R022' },
		],
	},
	RecordPart: {
		fields: [
			...ID_NAME,
			{ p: 'hasDocumentaryFormType', hint: 'RiC-A17' },
			{ p: 'hasRecordState', hint: 'Original, minuta, cópia… · RiC-A39' },
			{ p: 'hasContentOfType', hint: 'RiC-A10' },
			{ p: 'hasOrHadLanguage', hint: 'RiC-A25' },
			{ p: 'recordResourceExtent', hint: 'RiC-A35' },
			{ p: 'scopeAndContent', hint: 'RiC-A38' },
			{ p: 'recordResourceStructure', hint: 'RiC-A40' },
			{ p: 'hasOrHadLegalStatus', hint: 'RiC-A26' },
			...RECORD_RESOURCE_TAIL,
		],
		relations: [
			{ p: 'isOrWasConstituentOf', hint: 'Documento do qual é parte · RiC-R003i', recommended: true },
			{ p: 'hasCreator', hint: 'RiC-R027' },
			{ p: 'hasOrHadInstantiation', hint: 'RiC-R025' },
			{ p: 'hasCreationDate', hint: 'RiC-R080i' },
			{ p: 'hasOrHadSubject', hint: 'RiC-R019' },
			{ p: 'isAssociatedWithPlace', hint: 'RiC-R074i' },
		],
	},
	Instantiation: {
		intro: 'Descreva aqui só o suporte concreto (o papel, o arquivo digital, o microfilme). Conteúdo, autoria, assunto e atividade ficam na descrição do documento.',
		common: {
			title: 'Atributos que também existem no documento',
			desc: 'O RiC-CM prevê estes atributos nas duas entidades. Preencha apenas o que valer só para esta instanciação, como uma restrição de acesso ao original em papel.',
		},
		fields: [
			{ p: 'identifier', hint: 'Notação, cota ou nome do arquivo digital · RiC-A22', recommended: true },
			{ p: 'name', hint: 'Ex.: “original em papel”, “cópia digital” · RiC-A28', recommended: true },
			{ p: 'hasCarrierType', hint: 'ISAD(G) 3.1.5 Suporte · RiC-A05', recommended: true },
			{ p: 'hasRepresentationType', hint: 'Textual, visual, sonoro… · RiC-A37' },
			{ p: 'carrierExtent', hint: 'ISAD(G) 3.1.5 Medida do suporte (ex. 21 x 30 cm) · RiC-A04' },
			{ p: 'instantiationExtent', hint: 'Extensão (ex. 4 folhas, 2,3 MB) · RiC-A23' },
			{ p: 'productionTechnique', hint: 'Manuscrito, datilografado, digitalizado… · RiC-A33' },
			{ p: 'creationDate', label: 'Data de produção da instanciação', hint: 'Ex.: data da digitalização ou da cópia, não a do documento' },
			{ p: 'physicalCharacteristicsNote', hint: 'ISAD(G) 3.4.4 Características físicas e requisitos técnicos · RiC-A31' },
			{ p: 'qualityOfRepresentationNote', hint: 'Legibilidade, resolução, perdas · RiC-A34' },
			{ p: 'instantiationStructure', hint: 'RiC-A40' },
			{ p: 'conditionsOfAccess', hint: 'Desta instanciação · RiC-A08', common: true },
			{ p: 'conditionsOfUse', hint: 'Desta instanciação · RiC-A09', common: true },
			{ p: 'authenticityNote', hint: 'Desta instanciação · RiC-A03', common: true },
			{ p: 'history', hint: 'Histórico de custódia desta instanciação · RiC-A21', common: true },
			{ p: 'generalDescription', hint: 'Desta instanciação · RiC-A43', common: true },
		],
		relations: [
			{ p: 'isOrWasInstantiationOf', hint: 'Recurso documental instanciado · RiC-R025i', recommended: true },
			{ p: 'isOrWasDerivedFromInstantiation', hint: 'Derivada de (ex. digitalização do original) · RiC-R014i' },
			{ p: 'hasOrHadDerivedInstantiation', hint: 'RiC-R014' },
			{ p: 'migratedFrom', hint: 'RiC-R015i' },
			{ p: 'migratedInto', hint: 'RiC-R015' },
			{ p: 'isOrWasComponentOf', hint: 'RiC-R004i' },
			{ p: 'hasOrHadComponent', hint: 'RiC-R004' },
			{ p: 'hasOrHadLocation', hint: 'Localização (depósito, servidor) · RiC-R075i' },
			{ p: 'hasOrHadHolder', hint: 'Custodiador desta instanciação · RiC-R039i' },
			{ p: 'hasCreator', label: 'foi produzida por', hint: 'Quem digitalizou, copiou ou microfilmou · RiC-R027' },
			{ p: 'hasCreationDate', label: 'foi produzida na data', hint: 'Data como entidade · RiC-R080i' },
			{ p: 'isFunctionallyEquivalentTo', hint: 'RiC-R035' },
		],
	},
	Agent: { fields: AGENT_HEAD, relations: AGENT_RELATIONS },
	Person: {
		fields: [
			...AGENT_HEAD.filter((f) => f.p !== 'beginningDate' && f.p !== 'endDate'),
			{ p: 'birthDate', hint: 'ISAAR(CPF) 5.2.1 Data de nascimento' },
			{ p: 'deathDate', hint: 'ISAAR(CPF) 5.2.1 Data de falecimento' },
			{ p: 'hasOrHadOccupationOfType', hint: 'ISAAR(CPF) 5.2.5 Ocupação · RiC-A30' },
			{ p: 'hasOrHadDemographicGroup', hint: 'RiC-A15' },
		],
		relations: [
			{ p: 'occupiesOrOccupied', hint: 'Cargos ocupados · RiC-R054' },
			{ p: 'isOrWasMemberOf', hint: 'RiC-R055i' },
			{ p: 'hasOrHadEmployer', hint: 'Empregador' },
			{ p: 'hasBirthPlace', hint: 'Local de nascimento' },
			{ p: 'hasDeathPlace', hint: 'Local de falecimento' },
			{ p: 'hasBirthDate', hint: 'Data de nascimento (entidade Data) · RiC-R070i' },
			{ p: 'hasDeathDate', hint: 'Data de falecimento (entidade Data) · RiC-R072i' },
			{ p: 'isChildOf', hint: 'RiC-R018i' },
			{ p: 'hasChild', hint: 'RiC-R018' },
			{ p: 'hasOrHadSpouse', hint: 'RiC-R049' },
			{ p: 'hasSibling', hint: 'RiC-R048' },
			{ p: 'hasOrHadCorrespondent', hint: 'RiC-R052' },
			{ p: 'knows', hint: 'RiC-R051' },
			...AGENT_RELATIONS,
		],
	},
	CorporateBody: {
		fields: [
			...GROUP_HEAD.slice(0, 2),
			{ p: 'hasOrHadCorporateBodyType', hint: 'ISAAR(CPF) 5.1.1 Tipo de entidade · RiC-A12' },
			...GROUP_HEAD.slice(2),
		],
		relations: [
			...GROUP_RELATIONS,
			{ p: 'resultedFromTheMergerOf', hint: 'Fusão' },
			{ p: 'wasMergedInto', hint: 'Incorporação' },
			{ p: 'resultedFromTheSplitOf', hint: 'Cisão' },
			{ p: 'wasSplitInto', hint: 'Desmembramento' },
			...AGENT_RELATIONS,
		],
	},
	Family: {
		fields: [...GROUP_HEAD.slice(0, 2), { p: 'hasFamilyType', hint: 'RiC-A20' }, ...GROUP_HEAD.slice(2)],
		relations: [{ p: 'hasOrHadMember', hint: 'RiC-R055' }, ...AGENT_RELATIONS],
	},
	Group: { fields: GROUP_HEAD, relations: [...GROUP_RELATIONS, ...AGENT_RELATIONS] },
	Position: {
		fields: AGENT_HEAD,
		relations: [
			{ p: 'existsOrExistedIn', hint: 'Grupo/entidade em que o cargo existe · RiC-R056', recommended: true },
			{ p: 'isOrWasOccupiedBy', hint: 'Ocupantes · RiC-R054i' },
			{ p: 'isOrWasSubordinateTo', hint: 'RiC-R045i' },
			...AGENT_RELATIONS,
		],
	},
	Mechanism: {
		fields: [...AGENT_HEAD.slice(0, 2), { p: 'technicalCharacteristics', hint: 'RiC-A41' }, ...AGENT_HEAD.slice(2)],
		relations: [
			{ p: 'hasOrHadController', hint: 'Agente que controla o mecanismo · RiC-R041i' },
			{ p: 'performsOrPerformed', hint: 'RiC-R060i' },
			{ p: 'isCreatorOf', hint: 'Recursos produzidos · RiC-R027i' },
		],
	},
	Event: {
		fields: [
			{ p: 'identifier', hint: 'RiC-A22' },
			{ p: 'name', hint: 'RiC-A28', recommended: true },
			{ p: 'hasEventType', hint: 'RiC-A18' },
			{ p: 'beginningDate', hint: 'Data inicial' },
			{ p: 'endDate', hint: 'Data final' },
			{ p: 'history', hint: 'RiC-A21' },
			{ p: 'generalDescription', hint: 'RiC-A43' },
		],
		relations: EVENT_RELATIONS,
	},
	Activity: {
		fields: [
			{ p: 'identifier', hint: 'RiC-A22' },
			{ p: 'name', hint: 'ISDF 5.1.2 Forma autorizada do nome · RiC-A28', recommended: true },
			{ p: 'hasActivityType', hint: 'ISDF 5.1.1 Tipo (função, atividade, ação) · RiC-A02' },
			{ p: 'hasEventType', hint: 'RiC-A18' },
			{ p: 'beginningDate', hint: 'ISDF 5.2.1 Datas' },
			{ p: 'endDate', hint: 'ISDF 5.2.1 Datas' },
			{ p: 'generalDescription', hint: 'ISDF 5.2.2 Descrição · RiC-A43' },
			{ p: 'history', hint: 'ISDF 5.2.3 História · RiC-A21' },
		],
		relations: [
			{ p: 'isOrWasPerformedBy', hint: 'Agente executor · RiC-R060', recommended: true },
			{ p: 'documentedBy', hint: 'Recursos que documentam a atividade · RiC-R033i' },
			...EVENT_RELATIONS,
		],
	},
	Rule: {
		fields: [
			{ p: 'identifier', hint: 'Número do ato normativo · RiC-A22' },
			{ p: 'name', hint: 'RiC-A28', recommended: true },
			{ p: 'hasOrHadRuleType', hint: 'Lei, decreto, portaria… · RiC-A45' },
			{ p: 'beginningDate', hint: 'Início da vigência' },
			{ p: 'endDate', hint: 'Fim da vigência' },
			{ p: 'history', hint: 'RiC-A21' },
			{ p: 'generalDescription', hint: 'Ementa · RiC-A43' },
		],
		relations: RULE_RELATIONS,
	},
	Mandate: {
		fields: [
			{ p: 'identifier', hint: 'RiC-A22' },
			{ p: 'name', hint: 'RiC-A28', recommended: true },
			{ p: 'hasOrHadMandateType', hint: 'RiC-A44' },
			{ p: 'hasOrHadRuleType', hint: 'RiC-A45' },
			{ p: 'beginningDate', hint: 'Início da vigência' },
			{ p: 'endDate', hint: 'Fim da vigência' },
			{ p: 'history', hint: 'RiC-A21' },
			{ p: 'generalDescription', hint: 'RiC-A43' },
		],
		relations: [{ p: 'authorizes', hint: 'Agentes autorizados · RiC-R067', recommended: true }, ...RULE_RELATIONS],
	},
	Date: {
		fields: [
			{ p: 'expressedDate', hint: 'Forma expressa: "c. 1650", "década de 1920" · RiC-A19', recommended: true },
			{ p: 'normalizedDateValue', hint: 'ISO 8601/EDTF: 1650~, 1920/1929, 1975-11-19 · RiC-A29', recommended: true },
			{ p: 'dateQualifier', hint: 'Circa, aproximada, incerta… · RiC-A13' },
			{ p: 'hasDateType', hint: 'Data única, período, data de criação… · RiC-A42' },
			{ p: 'name', hint: 'Nome da data (ex. "Proclamação da República") · RiC-A28' },
			{ p: 'identifier', hint: 'RiC-A22' },
			{ p: 'generalDescription', hint: 'RiC-A43' },
		],
		relations: [
			{ p: 'isWithin', hint: 'Está contida em outra data · RiC-R085' },
			{ p: 'hasWithin', hint: 'RiC-R085i' },
			{ p: 'intersects', hint: 'RiC-R086' },
			{ p: 'isDateOfOccurrenceOf', hint: 'Eventos ocorridos nesta data · RiC-R084' },
		],
	},
	Place: {
		fields: [
			{ p: 'name', hint: 'RiC-A28', recommended: true },
			{ p: 'identifier', hint: 'Código (IBGE, GeoNames…) · RiC-A22' },
			{ p: 'hasOrHadPlaceType', hint: 'Município, estado, edifício… · RiC-A32' },
			{ p: 'geographicalCoordinates', hint: 'Latitude, longitude · RiC-A11' },
			{ p: 'location', hint: 'Endereço ou descrição da localização · RiC-A27' },
			{ p: 'history', hint: 'RiC-A21' },
			{ p: 'generalDescription', hint: 'RiC-A43' },
		],
		relations: [
			{ p: 'isOrWasContainedBy', hint: 'Lugar maior que o contém · RiC-R007i' },
			{ p: 'containsOrContained', hint: 'RiC-R007' },
			{ p: 'isOrWasAdjacentTo', hint: 'RiC-R077' },
			{ p: 'overlapsOrOverlapped', hint: 'RiC-R078' },
			{ p: 'isOrWasJurisdictionOf', hint: 'RiC-R076' },
		],
	},
};

/**
 * Atributos modelados como entidade no RiC-O (dimensão, denominação, coordenadas,
 * localização física). O plugin usa os atributos textuais equivalentes; estes
 * perfis só entram em uso com a opção de propriedades técnicas ligada.
 */
Object.assign(PROFILES, {
	Extent: {
		fields: [{ p: 'name', hint: 'RiC-A28' }, { p: 'quantity' }, { p: 'unitOfMeasurement' }, { p: 'textualValue' }],
		relations: [],
	},
	Appellation: {
		fields: [{ p: 'textualValue', recommended: true }, { p: 'normalizedValue' }, { p: 'usedFromDate' }, { p: 'usedToDate' }],
		relations: [],
	},
	Coordinates: {
		fields: [{ p: 'name', hint: 'RiC-A28' }, { p: 'latitude' }, { p: 'longitude' }, { p: 'altitude' }, { p: 'geodesicSystem' }],
		relations: [],
	},
	PhysicalLocation: {
		fields: [{ p: 'name', hint: 'RiC-A28', recommended: true }, { p: 'identifier', hint: 'RiC-A22' }, { p: 'generalDescription', hint: 'RiC-A43' }],
		relations: [],
	},
} satisfies Record<string, Profile>);

/**
 * Nome dos atributos de valor controlado quando aparecem entre os atributos: o
 * nome do atributo no RiC-CM, e não o do verbo da propriedade no RiC-O.
 */
const ATTRIBUTE_LABELS: Record<string, string> = {
	hasRecordSetType: 'Tipo de conjunto documental',
	hasOrHadAllMembersWithLanguage: 'Idioma (todos os membros)',
	hasOrHadSomeMembersWithDocumentaryFormType: 'Espécies documentais (alguns membros)',
	hasOrHadAllMembersWithContentType: 'Tipo de conteúdo (todos os membros)',
	hasOrHadAllMembersWithRecordState: 'Estado dos documentos (todos os membros)',
	hasOrHadAllMembersWithLegalStatus: 'Situação jurídica (todos os membros)',
	hasDocumentaryFormType: 'Espécie ou tipo documental',
	hasRecordState: 'Estado do documento',
	hasContentOfType: 'Tipo de conteúdo',
	hasOrHadLanguage: 'Idioma',
	hasOrHadLegalStatus: 'Situação jurídica',
	hasCarrierType: 'Tipo de suporte',
	hasRepresentationType: 'Tipo de representação',
	hasOrHadOccupationOfType: 'Tipo de ocupação',
	hasOrHadDemographicGroup: 'Grupo demográfico',
	hasOrHadCorporateBodyType: 'Tipo de entidade coletiva',
	hasFamilyType: 'Tipo de família',
	hasEventType: 'Tipo de evento',
	hasActivityType: 'Tipo de atividade',
	hasOrHadRuleType: 'Tipo de norma',
	hasOrHadMandateType: 'Tipo de mandato',
	hasDateType: 'Tipo de data',
	hasOrHadPlaceType: 'Tipo de lugar',
};
for (const profile of Object.values(PROFILES)) {
	profile.fields = profile.fields.map((f) => (f.label || !ATTRIBUTE_LABELS[f.p] ? f : { ...f, label: ATTRIBUTE_LABELS[f.p] }));
}

/** Atributos das relações (RiC-CM 5.5) disponíveis em toda relação qualificada. */
const RELATION_FIELDS: FieldSpec[] = [
	{ p: 'relationCertainty', hint: 'RiC-RA01 Certeza da relação (certa, incerta, desconhecida)' },
	{ p: 'beginningDate', hint: 'RiC-RA02 Data da relação (início)' },
	{ p: 'endDate', hint: 'RiC-RA02 Data da relação (fim)' },
	{ p: 'generalDescription', hint: 'RiC-RA03 Descrição da relação' },
	{ p: 'identifier', hint: 'RiC-RA04 Identificador da relação' },
	{ p: 'relationSource', hint: 'RiC-RA05 Fonte da relação' },
	{ p: 'relationState', hint: 'Estado da relação (ex. proposta, validada)' },
];

const RELATION_CONTEXT: Record<string, FieldSpec[]> = {
	CreationRelation: [{ p: 'creationWithRole', hint: 'Papel do criador (ex. redator, signatário)' }],
	AuthorshipRelation: [{ p: 'creationWithRole', hint: 'Papel do autor' }],
	MandateRelation: [
		{ p: 'asConcernsActivity', hint: 'Atividade autorizada' },
		{ p: 'authorizingAgent', hint: 'Agente que confere o mandato' },
	],
	AgentTemporalRelation: [{ p: 'asConcernsActivity', hint: 'Atividade transferida ao sucessor' }],
	LeadershipRelation: [{ p: 'leadershipWithPosition', hint: 'Cargo no qual a liderança é exercida' }],
	MembershipRelation: [{ p: 'membershipWithPosition', hint: 'Cargo do membro' }],
};

/** Perfil de uma classe; classes sem perfil próprio herdam o da superclasse mais próxima. */
export function profileFor(ontology: Ontology, cls: string): Profile {
	if (PROFILES[cls]) return PROFILES[cls];
	if (ontology.isRelationClass(cls)) {
		const symmetric = ontology.shortcutsFor(cls).some((s) => s.dir === 'sym');
		const ends: FieldSpec[] = symmetric
			? [{ p: 'relationConnects', hint: 'Entidades ligadas pela relação (simétrica)', recommended: true }]
			: [
					{ p: 'relationHasSource', hint: 'Origem da relação', recommended: true },
					{ p: 'relationHasTarget', hint: 'Alvo da relação', recommended: true },
				];
		const ctx: FieldSpec[] = [];
		for (const anc of ontology.ancestors(cls)) ctx.push(...(RELATION_CONTEXT[anc] ?? []));
		return {
			fields: RELATION_FIELDS,
			relations: [
				...ends,
				{ p: 'relationHasDate', hint: 'RiC-RA02 Data da relação (entidade Data)' },
				{ p: 'relationHasContext', hint: 'RiC-RA06 Lugar ou outro contexto da relação' },
				{ p: 'isEvidencedBy', hint: 'RiC-RA05 Recurso documental que evidencia a relação' },
				...ctx,
			],
		};
	}
	if (ontology.isConceptClass(cls)) return CONCEPT_PROFILE;
	// herda o perfil da superclasse mais próxima que tenha perfil
	let best: { cls: string; depth: number } | null = null;
	for (const anc of ontology.ancestors(cls)) {
		if (!PROFILES[anc]) continue;
		const depth = ontology.ancestors(anc).size;
		if (!best || depth > best.depth) best = { cls: anc, depth };
	}
	return best ? (PROFILES[best.cls] as Profile) : { fields: ID_NAME, relations: [] };
}

// ---------------------------------------------------------------------------
// Categorias de relação (RiC-CM 5.2), usadas no painel de contexto
// ---------------------------------------------------------------------------

export interface RelationCategory {
	id: string;
	label: string;
	/** Propriedades-raiz (e respectivas inversas) que caracterizam a categoria. */
	roots: string[];
}

export const RELATION_CATEGORIES: RelationCategory[] = [
	{ id: 'provenance', label: 'Proveniência', roots: ['hasOrganicOrFunctionalProvenance', 'isOrganicOrFunctionalProvenanceOf'] },
	{ id: 'instantiation', label: 'Instanciações', roots: ['hasOrHadInstantiation', 'isOrWasInstantiationOf', 'isInstantiationAssociatedWithInstantiation'] },
	{ id: 'wholepart', label: 'Todo e partes', roots: ['hasOrHadPart', 'isOrWasPartOf', 'hasPartTransitive', 'isPartOfTransitive'] },
	{ id: 'management', label: 'Custódia, gestão e autoridade', roots: ['hasOrHadAuthorityOver', 'isOrWasUnderAuthorityOf'] },
	{ id: 'subject', label: 'Assuntos', roots: ['hasOrHadSubject', 'isOrWasSubjectOf'] },
	{ id: 'records', label: 'Recursos documentais relacionados', roots: ['isRecordResourceAssociatedWithRecordResource'] },
	{ id: 'agents', label: 'Relações entre agentes', roots: ['isAgentAssociatedWithAgent'] },
	{ id: 'events', label: 'Atividades e eventos', roots: ['isAssociatedWithEvent', 'isEventAssociatedWith'] },
	{ id: 'rules', label: 'Normas e mandatos', roots: ['isAssociatedWithRule', 'isRuleAssociatedWith'] },
	{ id: 'dates', label: 'Datas', roots: ['isAssociatedWithDate', 'isDateAssociatedWith'] },
	{ id: 'places', label: 'Lugares', roots: ['isAssociatedWithPlace', 'isPlaceAssociatedWith'] },
	{ id: 'sequence', label: 'Sequência', roots: ['precedesOrPreceded', 'followsOrFollowed'] },
	{ id: 'types', label: 'Tipos e vocabulários', roots: ['hasOrHadType', 'isOrWasTypeOf', 'hasOrHadLanguage', 'isOrWasLanguageOf'] },
	{ id: 'nary', label: 'Estrutura da relação qualificada', roots: ['relationConnects', 'thingIsConnectedToRelation', 'evidences', 'isEvidencedBy'] },
];

const categoryCache = new Map<string, string>();

/** Categoria (RiC-CM 5.2) de uma propriedade de objeto, pela ancestralidade de superpropriedades. */
export function categoryOf(ontology: Ontology, prop: string): string {
	const cached = categoryCache.get(prop);
	if (cached) return cached;
	const ancestry = new Set<string>([prop]);
	const stack = [prop];
	while (stack.length) {
		const cur = stack.pop() as string;
		for (const sup of ontology.getProperty(cur)?.superProperties ?? []) {
			if (!ancestry.has(sup)) {
				ancestry.add(sup);
				stack.push(sup);
			}
		}
	}
	let found = 'other';
	for (const cat of RELATION_CATEGORIES) {
		if (cat.roots.some((r) => ancestry.has(r))) {
			found = cat.id;
			break;
		}
	}
	categoryCache.set(prop, found);
	return found;
}

export function categoryLabel(id: string): string {
	return RELATION_CATEGORIES.find((c) => c.id === id)?.label ?? 'Outras relações';
}
