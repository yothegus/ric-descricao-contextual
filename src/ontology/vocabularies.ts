/**
 * Vocabulários controlados iniciais. Os termos com `iri` pertencem aos
 * vocabulários SKOS publicados pelo ICA/EGAD com o RiC-O 1.1
 * (recordSetTypes e documentaryFormTypes) ou à lista ISO 639-2 da Library of
 * Congress; na exportação, esses IRIs são usados como identificadores. Os demais
 * termos são locais (recebem IRI da instituição) e seguem os exemplos do RiC-CM
 * 1.0 (atributos A05, A10, A13, A37, A39, A42) e a prática arquivística brasileira.
 */

export interface SeedConcept {
	cls: string;
	name: string;
	iri?: string;
	identifier?: string;
	description?: string;
}

const RST = 'https://www.ica.org/standards/RiC/vocabularies/recordSetTypes#';
const DFT = 'https://www.ica.org/standards/RiC/vocabularies/documentaryFormTypes#';
const ISO639 = 'http://id.loc.gov/vocabulary/iso639-2/';

export const SEED_VOCABULARIES: SeedConcept[] = [
	// Tipos de conjunto documental (RiC-A36)
	{ cls: 'RecordSetType', name: 'Fundo', iri: RST + 'Fonds', description: 'Conjunto de documentos de uma mesma proveniência (ICA: Fonds).' },
	{ cls: 'RecordSetType', name: 'Série', iri: RST + 'Series', description: 'ICA: Series.' },
	{ cls: 'RecordSetType', name: 'Dossiê ou processo', iri: RST + 'File', description: 'Unidade documental composta (ICA: File).' },
	{ cls: 'RecordSetType', name: 'Coleção', iri: RST + 'Collection', description: 'Conjunto reunido artificialmente (ICA: Collection).' },
	{ cls: 'RecordSetType', name: 'Seção', description: 'Subdivisão do fundo (NOBRADE, nível 2).' },
	{ cls: 'RecordSetType', name: 'Subseção' },
	{ cls: 'RecordSetType', name: 'Subsérie' },

	// Tipos de forma documental / espécies (RiC-A17)
	{ cls: 'DocumentaryFormType', name: 'Instrumento de pesquisa', iri: DFT + 'FindingAid' },
	{ cls: 'DocumentaryFormType', name: 'Registro de autoridade', iri: DFT + 'AuthorityRecord' },
	{ cls: 'DocumentaryFormType', name: 'Manifesto IIIF', iri: DFT + 'IIIFManifest' },
	{ cls: 'DocumentaryFormType', name: 'Ata' },
	{ cls: 'DocumentaryFormType', name: 'Carta' },
	{ cls: 'DocumentaryFormType', name: 'Certidão' },
	{ cls: 'DocumentaryFormType', name: 'Decreto' },
	{ cls: 'DocumentaryFormType', name: 'Fotografia' },
	{ cls: 'DocumentaryFormType', name: 'Mapa' },
	{ cls: 'DocumentaryFormType', name: 'Memorando' },
	{ cls: 'DocumentaryFormType', name: 'Ofício' },
	{ cls: 'DocumentaryFormType', name: 'Portaria' },
	{ cls: 'DocumentaryFormType', name: 'Relatório' },
	{ cls: 'DocumentaryFormType', name: 'Requerimento' },
	{ cls: 'DocumentaryFormType', name: 'Telegrama' },

	// Estado do documento (RiC-A39)
	{ cls: 'RecordState', name: 'Minuta' },
	{ cls: 'RecordState', name: 'Minuta final' },
	{ cls: 'RecordState', name: 'Original' },
	{ cls: 'RecordState', name: 'Cópia simples' },
	{ cls: 'RecordState', name: 'Cópia autenticada' },

	// Tipo de conteúdo (RiC-A10)
	{ cls: 'ContentType', name: 'Texto' },
	{ cls: 'ContentType', name: 'Imagem fixa' },
	{ cls: 'ContentType', name: 'Imagem em movimento' },
	{ cls: 'ContentType', name: 'Imagem cartográfica' },
	{ cls: 'ContentType', name: 'Música notada' },
	{ cls: 'ContentType', name: 'Palavra falada gravada' },

	// Tipo de suporte (RiC-A05)
	{ cls: 'CarrierType', name: 'Papel' },
	{ cls: 'CarrierType', name: 'Pergaminho' },
	{ cls: 'CarrierType', name: 'Filme' },
	{ cls: 'CarrierType', name: 'Microfilme' },
	{ cls: 'CarrierType', name: 'Fita magnética' },
	{ cls: 'CarrierType', name: 'Disco magnético' },
	{ cls: 'CarrierType', name: 'Disco óptico' },
	{ cls: 'CarrierType', name: 'Disco de vinil' },

	// Tipo de representação (RiC-A37)
	{ cls: 'RepresentationType', name: 'Textual analógico' },
	{ cls: 'RepresentationType', name: 'Textual digital' },
	{ cls: 'RepresentationType', name: 'Visual analógico' },
	{ cls: 'RepresentationType', name: 'Visual digital' },
	{ cls: 'RepresentationType', name: 'Audiovisual digital' },
	{ cls: 'RepresentationType', name: 'Sonoro analógico' },
	{ cls: 'RepresentationType', name: 'Sonoro digital' },

	// Tipo de data (RiC-A42)
	{ cls: 'DateType', name: 'Data única' },
	{ cls: 'DateType', name: 'Período' },
	{ cls: 'DateType', name: 'Conjunto de datas' },
	{ cls: 'DateType', name: 'Ano' },
	{ cls: 'DateType', name: 'Século' },

	// Idiomas (RiC-A25) — ISO 639-2
	{ cls: 'Language', name: 'Português', iri: ISO639 + 'por', identifier: 'por' },
	{ cls: 'Language', name: 'Espanhol', iri: ISO639 + 'spa', identifier: 'spa' },
	{ cls: 'Language', name: 'Inglês', iri: ISO639 + 'eng', identifier: 'eng' },
	{ cls: 'Language', name: 'Francês', iri: ISO639 + 'fre', identifier: 'fre' },
	{ cls: 'Language', name: 'Italiano', iri: ISO639 + 'ita', identifier: 'ita' },
	{ cls: 'Language', name: 'Alemão', iri: ISO639 + 'ger', identifier: 'ger' },
	{ cls: 'Language', name: 'Latim', iri: ISO639 + 'lat', identifier: 'lat' },
	{ cls: 'Language', name: 'Tupi', iri: ISO639 + 'tup', identifier: 'tup' },

	// Tipo de entidade coletiva (RiC-A12)
	{ cls: 'CorporateBodyType', name: 'Órgão público' },
	{ cls: 'CorporateBodyType', name: 'Empresa privada' },
	{ cls: 'CorporateBodyType', name: 'Associação' },
	{ cls: 'CorporateBodyType', name: 'Instituição religiosa' },

	// Tipo de norma (RiC-A45)
	{ cls: 'RuleType', name: 'Lei' },
	{ cls: 'RuleType', name: 'Decreto' },
	{ cls: 'RuleType', name: 'Portaria' },
	{ cls: 'RuleType', name: 'Resolução' },
	{ cls: 'RuleType', name: 'Regimento' },

	// Tipo de atividade (RiC-A02, ISDF 5.1.1)
	{ cls: 'ActivityType', name: 'Função' },
	{ cls: 'ActivityType', name: 'Subfunção' },
	{ cls: 'ActivityType', name: 'Atividade' },
	{ cls: 'ActivityType', name: 'Ação' },
	{ cls: 'ActivityType', name: 'Transação' },
];

/** Valores sugeridos para o atributo RiC-RA01 (certeza da relação). */
export const RELATION_CERTAINTY_VALUES = ['certa', 'incerta', 'desconhecida'];

/** Valores sugeridos para o qualificador de data (RiC-A13). */
export const DATE_QUALIFIER_VALUES = ['circa', 'aproximada', 'fim desconhecido', 'início desconhecido', 'presumida'];
