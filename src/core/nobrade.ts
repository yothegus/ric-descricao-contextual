/**
 * Níveis, colunas e seções da NOBRADE usados na importação. O modelo de
 * planilha é o mesmo do plugin Descrição Arquivística. Módulo puro.
 */
import type { LevelId } from './import-model';

export interface LevelDef {
	id: LevelId;
	label: string;
	/** Número na norma. */
	code: string;
	/** Tipo do conjunto documental no RiC; null para o item, que é um documento. */
	recordSetType: string | null;
	/** Outras formas aceitas na planilha e em otherlevel. */
	aliases?: string[];
}

export const LEVELS: LevelDef[] = [
	{ id: 'acervo', label: 'Acervo', code: '0', recordSetType: 'Acervo', aliases: ['acervo da entidade custodiadora'] },
	{ id: 'acervo_subunidade', label: 'Acervo de subunidade', code: '0,5', recordSetType: 'Acervo', aliases: ['acervo da subunidade', 'acervo da subunidade custodiadora'] },
	{ id: 'fundo', label: 'Fundo', code: '1', recordSetType: 'Fundo' },
	{ id: 'colecao', label: 'Coleção', code: '1', recordSetType: 'Coleção' },
	{ id: 'secao', label: 'Seção', code: '2', recordSetType: 'Seção', aliases: ['subfundo', 'grupo'] },
	{ id: 'subsecao', label: 'Subseção', code: '2,5', recordSetType: 'Subseção' },
	{ id: 'serie', label: 'Série', code: '3', recordSetType: 'Série' },
	{ id: 'subserie', label: 'Subsérie', code: '3,5', recordSetType: 'Subsérie' },
	{ id: 'dossie', label: 'Dossiê', code: '4', recordSetType: 'Dossiê ou processo', aliases: ['dossie ou processo', 'dossie/processo', 'dossie / processo'] },
	{ id: 'processo', label: 'Processo', code: '4', recordSetType: 'Dossiê ou processo' },
	{ id: 'item', label: 'Item', code: '5', recordSetType: null, aliases: ['item documental', 'documento', 'peca', 'parte'] },
];

export type ColumnKind = 'texto' | 'lista' | 'data' | 'numero' | 'nivel';

export interface ColumnDef {
	/** Marcador entre colchetes no cabeçalho. */
	key: string;
	header: string;
	kind: ColumnKind;
	/** Para onde o valor vai no RiC. */
	target: string;
	help: string;
}

const col = (key: string, header: string, kind: ColumnKind, target: string, help: string): ColumnDef => ({ key, header: `${header} [${key}]`, kind, target, help });

const NAME_HELP = 'Forma autorizada do nome. Sem agente com esse nome no cofre, um registro mínimo é criado.';
const LIST = 'Vários valores separados por |.';
const DATE = 'AAAA, AAAA-MM ou AAAA-MM-DD (também DD/MM/AAAA).';

/** Colunas na ordem do modelo do plugin Descrição Arquivística. */
export const COLUMNS: ColumnDef[] = [
	col('reference_code', '1.1 Código de referência', 'texto', 'identificador', 'Identifica a descrição: uma linha cujo código já existe no cofre é pulada.'),
	col('level', '1.4 Nível de descrição', 'nivel', 'classe e tipo de conjunto documental', `Obrigatório. ${LEVELS.map((l) => l.label).join(', ')}, ou o número da NOBRADE.`),
	col('parent_id', '1.4 Nível superior', 'texto', 'está ou esteve incluído em', 'Código de referência do nível superior: de outra linha ou de uma descrição que já está no cofre.'),
	col('titulo', '1.2 Título', 'texto', 'nome', 'Título da unidade de descrição.'),
	col('indicacao_responsabilidade', '1.2 Indicação de responsabilidade', 'lista', 'descrição geral', LIST),
	col('datas', '1.3 Data(s) de produção', 'texto', 'datas inicial e final, ou data de produção do item', 'Como aparecem na descrição: 1890-1930, c. 1950. Se não couberem numa data normalizada, o texto vai para a descrição geral.'),
	col('data_inicial', '1.3 Data inicial (ISO 8601)', 'data', 'data inicial', DATE),
	col('data_final', '1.3 Data final (ISO 8601)', 'data', 'data final', DATE),
	col('data_acumulacao', '1.3 Data(s) de acumulação', 'texto', 'descrição geral', 'Texto livre.'),
	col('data_assunto', '1.3 Data(s)-assunto', 'texto', 'descrição geral', 'Texto livre.'),
	col('data_topica', '1.3 Data tópica', 'texto', 'está associado ao lugar', 'Lugar de produção.'),
	col('generos_documentais', '1.5 Gêneros documentais', 'lista', 'tipo de conteúdo', `textual, iconográfico, cartográfico, filmográfico, sonoro… ${LIST}`),
	col('dimensao_quantidade', '1.5 Quantidade', 'numero', 'extensão do recurso documental', 'Número (2 ou 2,5).'),
	col('dimensao_unidade', '1.5 Unidade de medida', 'texto', 'extensão do recurso documental', 'fotografia, metro linear (textual), fita videomagnética…'),
	col('suportes', '1.5 Suportes', 'lista', 'instanciação: tipo de suporte', `papel, acetato, vidro… ${LIST}`),
	col('dimensao_formato', '1.5 Formato', 'texto', 'extensão do recurso documental', 'VHS, 35 mm, MP4…'),
	col('dimensao_codec', '1.5 Codec', 'lista', 'extensão do recurso documental', LIST),
	col('dimensao_duracao', '1.5 Duração (HH:MM:SS)', 'texto', 'extensão do recurso documental', 'HH:MM:SS.'),
	col('dimensao_suporte', '1.5 Dimensão e suporte', 'texto', 'extensão do recurso documental', 'Texto do elemento, se preferir escrevê-lo por extenso.'),
	col('entidade_custodiadora', '1.1 Entidade custodiadora', 'texto', 'tem ou teve custodiador', 'Nome da instituição. Sem registro no cofre, um mínimo é criado.'),
	col('produtores', '2.1 Nome(s) do(s) produtor(es)', 'lista', 'tem criador', `${NAME_HELP} ${LIST}`),
	col('colecionador', '2.3 Colecionador', 'texto', 'tem colecionador', NAME_HELP),
	col('condicoes_acesso', '4.1 Condições de acesso', 'texto', 'condições de acesso', 'Texto livre.'),
	col('idiomas', '4.3 Idioma (ISO 639-2)', 'lista', 'idioma', `Códigos de três letras: por, spa, fre. ${LIST}`),
	col('escritas', '4.3 Sistema de escrita (ISO 15924)', 'lista', 'descrição geral', `Códigos de quatro letras: Latn. ${LIST}`),
	col('objetos_digitais', 'Objetos digitais (endereços)', 'lista', 'instanciação: objetos digitais', `Endereço da web, caminho de arquivo ou raiz externa. ${LIST}`),
	col('funcoes', 'Funções relacionadas (ISDF)', 'lista', 'documenta (atividade)', LIST),
	col('pa_assuntos', '8.1 Ponto de acesso: assunto tópico', 'lista', 'tem ou teve assunto (conceito)', `Remissivas dos vocabulários importados levam ao termo preferido. ${LIST}`),
	col('pa_lugares', '8.1 Ponto de acesso: área geográfica', 'lista', 'está associado ao lugar', LIST),
	col('pa_nomes', '8.1 Ponto de acesso: entidade', 'lista', 'tem ou teve assunto (agente)', `${NAME_HELP} ${LIST}`),
	col('pa_eventos', '8.1 Ponto de acesso: evento', 'lista', 'está associado ao evento', LIST),
	col('pa_periodos', '8.1 Ponto de acesso: período', 'lista', 'tem ou teve assunto (conceito)', LIST),
	col('data_descricao', '7.3 Data da descrição', 'data', 'descrição geral', DATE),
	col('data_revisao', '7.3 Data da última revisão', 'data', 'descrição geral', DATE),
];

export interface SectionDef {
	number: string;
	title: string;
	target: string;
}

export const SECTIONS: SectionDef[] = [
	{ number: '2.2', title: 'História administrativa/Biografia', target: 'história do produtor' },
	{ number: '2.3', title: 'História arquivística', target: 'história' },
	{ number: '2.4', title: 'Procedência', target: 'história' },
	{ number: '3.1', title: 'Âmbito e conteúdo', target: 'âmbito e conteúdo' },
	{ number: '3.2', title: 'Avaliação, eliminação e temporalidade', target: 'descrição geral' },
	{ number: '3.3', title: 'Incorporações', target: 'acréscimos' },
	{ number: '3.4', title: 'Sistema de arranjo', target: 'estrutura' },
	{ number: '4.2', title: 'Condições de reprodução', target: 'condições de uso' },
	{ number: '4.3', title: 'Idioma', target: 'descrição geral' },
	{ number: '4.4', title: 'Características físicas e requisitos técnicos', target: 'instanciação: características físicas' },
	{ number: '4.5', title: 'Instrumentos de pesquisa', target: 'descrição geral' },
	{ number: '5.1', title: 'Existência e localização dos originais', target: 'descrição geral' },
	{ number: '5.2', title: 'Existência e localização de cópias', target: 'descrição geral' },
	{ number: '5.3', title: 'Unidades de descrição relacionadas', target: 'descrição geral' },
	{ number: '5.4', title: 'Nota sobre publicação', target: 'descrição geral' },
	{ number: '6.1', title: 'Notas sobre conservação', target: 'instanciação: características físicas' },
	{ number: '6.2', title: 'Notas gerais', target: 'descrição geral' },
	{ number: '7.1', title: 'Nota do arquivista', target: 'descrição geral' },
	{ number: '7.2', title: 'Regras ou convenções', target: 'norma seguida' },
];

export const sectionHeader = (s: SectionDef) => `${s.number} ${s.title} [secao ${s.number}]`;

/** Suportes da NOBRADE 1.5.9, para reconhecer o suporte num texto da EAD. */
export const CARRIERS = [
	'acetato', 'aço', 'algodão', 'alumínio', 'bronze', 'cera', 'cerâmica', 'cobre', 'couro', 'diacetato', 'ferro', 'gesso', 'latão', 'linho', 'louça',
	'madeira', 'mármore', 'metal', 'nitrato', 'ouro', 'papel', 'pedra', 'pergaminho', 'plástico', 'poliéster', 'prata', 'seda', 'triacetato', 'vidro', 'vinil',
];

/** Gênero documental (NOBRADE 1.5.1), no singular ou no plural, e o tipo de conteúdo correspondente. */
export const GENRES: Array<{ forms: string[]; contentType: string | null }> = [
	{ forms: ['textual', 'textuais'], contentType: 'Texto' },
	{ forms: ['bibliográfico', 'bibliográficos'], contentType: 'Texto' },
	{ forms: ['iconográfico', 'iconográficos'], contentType: 'Imagem fixa' },
	{ forms: ['cartográfico', 'cartográficos'], contentType: 'Imagem cartográfica' },
	{ forms: ['filmográfico', 'filmográficos'], contentType: 'Imagem em movimento' },
	{ forms: ['sonoro', 'sonoros'], contentType: 'Som' },
	{ forms: ['tridimensional', 'tridimensionais'], contentType: 'Forma tridimensional' },
	// dizem respeito ao suporte, e não ao conteúdo
	{ forms: ['eletrônico', 'eletrônicos'], contentType: null },
	{ forms: ['micrográfico', 'micrográficos'], contentType: null },
];
