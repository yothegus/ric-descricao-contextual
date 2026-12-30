/**
 * Passagem das descrições importadas (NOBRADE, ISAAR) para entidades RiC. Segue
 * as correspondências com a ISAD(G) dos perfis de descrição do plugin e os
 * exemplos de conversão de EAD publicados com o RiC-O. Módulo puro.
 */
import type { Ontology } from '../ontology/ontology';
import { isNormalizedDate } from './dates';
import type { AgentRelationKind, ImportedAgent, ImportedDescription, NameRef } from './import-model';
import { LEVELS, SECTIONS } from './nobrade';
import { genreOf } from './import-xml';

/** Entidade a ligar pelo nome: usa a que já existe no cofre ou cria uma. */
export interface TargetRef {
	cls: string;
	name: string;
	identifier?: string;
}

export interface PlannedEntity {
	cls: string;
	name: string;
	literals: Record<string, string[]>;
	refs: Array<{ prop: string; target: TargetRef }>;
	aliases: string[];
	objects: string[];
}

export interface PlannedDescription {
	code: string;
	entity: PlannedEntity;
	/** Suporte físico e objeto digital, quando a fonte traz dados deles. */
	instantiations: PlannedEntity[];
	/** História do produtor: vai para o agente, ou para a descrição se ele já existir. */
	biographies: Array<{ creator: NameRef | null; text: string }>;
}

const labelled = (label: string, text: string) => `${label}: ${text}`;
const join = (parts: Array<string | undefined>) => parts.filter(Boolean).join('\n\n');
const capital = (text: string) => text.charAt(0).toLocaleUpperCase('pt-BR') + text.slice(1);

/** Monta uma entidade sem perder dados: o que a classe não aceita vai, com rótulo, para a descrição geral. */
class Draft {
	readonly refs: PlannedEntity['refs'] = [];
	private readonly literals = new Map<string, string[]>();
	private readonly notes: string[] = [];

	constructor(
		private readonly ontology: Ontology,
		readonly cls: string,
		readonly name: string,
	) {}

	set(prop: string, values: string | string[] | undefined, label: string): void {
		const list = (Array.isArray(values) ? values : [values ?? '']).filter(Boolean);
		if (!list.length) return;
		if (this.ontology.domainAccepts(prop, this.cls)) this.literals.set(prop, [...(this.literals.get(prop) ?? []), ...list]);
		else this.note(label, list.join('; '));
	}

	note(label: string, text: string | undefined): void {
		if (text) this.notes.push(labelled(label, text));
	}

	ref(prop: string, target: TargetRef): void {
		if (target.name && !this.refs.some((r) => r.prop === prop && r.target.cls === target.cls && r.target.name === target.name)) this.refs.push({ prop, target });
	}

	get empty(): boolean {
		return !this.literals.size && !this.notes.length && !this.refs.length;
	}

	build(extra: Partial<PlannedEntity> = {}): PlannedEntity {
		const literals = Object.fromEntries(this.literals);
		// um só texto, em parágrafos, para o formulário mostrar inteiro
		if (this.notes.length) literals['generalDescription'] = [this.notes.join('\n\n')];
		return { cls: this.cls, name: this.name, literals, refs: this.refs, aliases: [], objects: [], ...extra };
	}
}

export interface DateSpan {
	begin: string;
	end: string;
	/** Texto original, quando diz mais do que as datas normalizadas. */
	leftover: string;
}

/** Datas normalizadas a partir do texto e das datas ISO da fonte. `closed`: um ano sozinho é também o fim. */
export function dateSpan(text: string, begin: string, end: string, closed: boolean): DateSpan {
	const t = text.trim();
	const years = /^(ca?\.?\s*)?(\d{4})(?:\s*(?:-|–|—|\/|a|à|to)\s*(\d{4}))?$/i.exec(t);
	const from = years?.[2] ?? '';
	const to = years?.[3] ?? (end || (closed && !begin) ? from : '');
	const agrees = !begin || (begin.startsWith(from) && (!end || !to || end.startsWith(to)));
	if (years && agrees) {
		const mark = years[1] ? '~' : '';
		return { begin: from + mark, end: to && to + mark, leftover: '' };
	}
	if (!begin && !end && isNormalizedDate(t)) {
		const [a = '', b = closed ? a : ''] = t.split('/');
		return { begin: a === '..' ? '' : a, end: b === '..' ? '' : b, leftover: '' };
	}
	// "12 mar. 1979" ou "12 de março de 1979" não diz mais do que 1979-03-12
	const day = /^(\d{1,2})º?\s+(?:de\s+)?\p{L}+\.?\s+(?:de\s+)?(\d{4})$/u.exec(t);
	const written = !!day && (!end || end === begin) && begin.startsWith(`${day[2]}-`) && begin.endsWith(`-${day[1]?.padStart(2, '0')}`);
	const same = written || [begin, end, `${begin}/${end}`].includes(t);
	return { begin, end, leftover: same ? '' : t };
}

/** Data única ou intervalo EDTF, para o documento. */
function singleDate({ begin, end }: DateSpan): string {
	if (!begin && !end) return '';
	if (!end || begin === end) return begin;
	return `${begin || '..'}/${end}`;
}

function measures(field: (key: string) => string, list: (key: string) => string[]): string {
	const unit = field('dimensao_unidade').replace(/\s*\([^)]*\)$/, '');
	const detail = [field('dimensao_formato'), list('dimensao_codec').join(', ')].filter(Boolean).join(': ');
	const main = [field('dimensao_quantidade'), unit].filter(Boolean).join(' ');
	const duration = field('dimensao_duracao');
	return [[main, detail && `(${detail})`].filter(Boolean).join(' '), duration && `duração ${duration}`].filter(Boolean).join('; ');
}

const agentTarget = (n: NameRef): TargetRef => ({ cls: n.cls, name: n.name, identifier: n.identifier });

export function planDescription(d: ImportedDescription, ontology: Ontology, address: (raw: string) => string | null, warn: (text: string) => void): PlannedDescription {
	const level = LEVELS.find((l) => l.id === d.level);
	const isItem = d.level === 'item';
	const list = (key: string) => d.fields.get(key) ?? [];
	const field = (key: string) => list(key).join('; ');
	const section = (number: string) => d.sections.get(number);
	const code = field('reference_code');
	const name = field('titulo') || code || `${level?.label ?? 'Conjunto documental'} sem título`;
	const e = new Draft(ontology, isItem ? 'Record' : 'RecordSet', name);

	// 1. Identificação
	e.set('identifier', code, 'Código de referência');
	if (level?.recordSetType) e.ref('hasRecordSetType', { cls: 'RecordSetType', name: level.recordSetType });
	const valid = (key: string) => {
		const v = field(key);
		return isNormalizedDate(v) ? v : '';
	};
	const span = dateSpan(field('datas'), valid('data_inicial'), valid('data_final'), true);
	if (isItem) e.set('creationDate', singleDate(span), 'Data de produção');
	else {
		e.set('beginningDate', span.begin, 'Data inicial');
		e.set('endDate', span.end, 'Data final');
	}
	e.note('Data(s) de produção', span.leftover);
	for (const [key, label] of [
		['data_inicial', 'Data inicial'],
		['data_final', 'Data final'],
	] as const) if (!valid(key)) e.note(label, field(key));
	e.note('Data(s) de acumulação', field('data_acumulacao'));
	e.note('Data(s)-assunto', field('data_assunto'));
	for (const place of list('data_topica')) e.ref('isAssociatedWithPlace', { cls: 'Place', name: place });
	e.note('Indicação de responsabilidade', field('indicacao_responsabilidade'));

	const extent = field('dimensao_suporte');
	const measured = measures((k) => field(k), list);
	e.set('recordResourceExtent', extent || measured, 'Dimensão');
	if (extent && measured && !extent.includes(measured)) e.note('Medidas', measured);

	const contentTypes = new Set<string>();
	for (const genre of list('generos_documentais')) {
		const type = genreOf(genre)?.contentType;
		if (type) contentTypes.add(type);
		else e.note('Gênero documental', genre);
	}
	const forMembers = (prop: string, size: number) => (isItem ? '' : `hasOrHad${size > 1 ? 'Some' : 'All'}MembersWith${prop}`);
	for (const type of contentTypes) e.ref(forMembers('ContentType', contentTypes.size) || 'hasContentOfType', { cls: 'ContentType', name: type });
	for (const form of d.forms) e.ref(isItem ? 'hasDocumentaryFormType' : 'hasOrHadSomeMembersWithDocumentaryFormType', { cls: 'DocumentaryFormType', name: capital(form) });

	// 2. Contexto
	for (const n of d.creators) e.ref('hasCreator', agentTarget(n));
	for (const n of d.collectors) e.ref('hasCollector', agentTarget(n));
	if (d.holder) e.ref('hasOrHadHolder', agentTarget(d.holder));
	const origin = section('2.4');
	e.set('history', join([section('2.3'), origin && labelled('Procedência', origin)]), 'História arquivística');
	for (const f of list('funcoes')) e.ref('documents', { cls: 'Activity', name: f });

	// 3. Conteúdo e estrutura
	e.set('scopeAndContent', section('3.1'), 'Âmbito e conteúdo');
	e.set('accruals', section('3.3'), 'Incorporações');
	e.set(isItem ? 'recordResourceStructure' : 'structure', section('3.4'), 'Sistema de arranjo');

	// 4. Acesso e uso
	e.set('conditionsOfAccess', list('condicoes_acesso').join('\n\n'), 'Condições de acesso');
	e.set('conditionsOfUse', section('4.2'), 'Condições de reprodução');
	const languages = list('idiomas');
	for (const l of languages) e.ref(forMembers('Language', languages.length) || 'hasOrHadLanguage', { cls: 'Language', name: l, identifier: l });
	e.note('Sistema de escrita', field('escritas'));

	// 5 a 8. Fontes relacionadas, notas, controle e pontos de acesso
	for (const number of ['3.2', '4.3', '4.5', '5.1', '5.2', '5.3', '5.4', '6.2', '7.1']) e.note(SECTIONS.find((s) => s.number === number)?.title ?? number, section(number));
	e.note('Data da descrição', field('data_descricao'));
	e.note('Data da última revisão', field('data_revisao'));
	e.set('ruleFollowed', section('7.2'), 'Regras ou convenções');
	for (const s of [...list('pa_assuntos'), ...list('pa_periodos')]) e.ref('hasOrHadSubject', { cls: 'Concept', name: s });
	for (const n of d.subjects) e.ref('hasOrHadSubject', agentTarget(n));
	for (const p of list('pa_lugares')) e.ref('isAssociatedWithPlace', { cls: 'Place', name: p });
	for (const ev of list('pa_eventos')) e.ref('isAssociatedWithEvent', { cls: 'Event', name: ev });

	const objects: string[] = [];
	for (const raw of list('objetos_digitais')) {
		const good = address(raw);
		if (good) objects.push(good);
		else warn(`${d.origin}: objeto digital com endereço não reconhecido (${raw}); não importado.`);
	}

	const paired = d.biographies.length === d.creators.length;
	const only = d.creators.length === 1 ? (d.creators[0] ?? null) : null;
	return {
		code,
		entity: e.build(),
		instantiations: planInstantiations(d, ontology, name, objects),
		biographies: d.biographies.map((text, i) => ({ creator: (paired ? d.creators[i] : only) ?? null, text })),
	};
}

/** Suporte físico e objeto digital são instanciações distintas; só existem se a fonte disser algo deles. */
function planInstantiations(d: ImportedDescription, ontology: Ontology, name: string, objects: string[]): PlannedEntity[] {
	const physical = new Draft(ontology, 'Instantiation', `${name} — suporte físico`);
	for (const c of d.fields.get('suportes') ?? []) physical.ref('hasCarrierType', { cls: 'CarrierType', name: capital(c) });
	physical.note('Localização', d.location.join('; '));
	const digital = new Draft(ontology, 'Instantiation', `${name} — objeto digital`);
	// sem nenhum outro sinal do suporte físico, os requisitos técnicos são do objeto digital
	const technical = physical.empty && objects.length ? digital : physical;
	const conservation = d.sections.get('6.1');
	technical.set('physicalCharacteristicsNote', join([d.sections.get('4.4'), conservation && labelled('Conservação', conservation)]), 'Características físicas');
	return [...(physical.empty ? [] : [physical.build()]), ...(objects.length ? [digital.build({ objects })] : [])];
}

export function planAgent(a: ImportedAgent, ontology: Ontology): PlannedEntity {
	const e = new Draft(ontology, a.cls, a.name);
	const isPerson = a.cls === 'Person';
	e.set('identifier', a.identifiers, 'Identificadores');
	const span = dateSpan(a.dates.text, a.dates.begin, a.dates.end, false);
	e.set(isPerson ? 'birthDate' : 'beginningDate', span.begin, 'Data inicial');
	e.set(isPerson ? 'deathDate' : 'endDate', span.end, 'Data final');
	e.note('Datas de existência', span.leftover);
	e.set('history', a.history, 'História');
	e.set('authorizingMandate', a.mandate, 'Mandatos/Fontes de autoridade');
	e.set('ruleFollowed', a.rules, 'Regras ou convenções');
	for (const [label, text] of a.notes) e.note(label, text);
	for (const s of a.legalStatus) e.ref('hasOrHadLegalStatus', { cls: 'LegalStatus', name: capital(s) });
	for (const p of a.places) e.ref('agentHasOrHadLocation', { cls: 'Place', name: p });
	for (const f of a.functions) e.ref('performsOrPerformed', { cls: 'Activity', name: f });
	if (isPerson) for (const o of a.occupations) e.ref('hasOrHadOccupationOfType', { cls: 'OccupationType', name: capital(o) });
	else e.note('Ocupações', a.occupations.join('; '));
	for (const r of a.relations) e.note(`Relação com ${r.target.name}`, r.note);
	return e.build({ aliases: a.variants });
}

const RELATION_PROP: Record<AgentRelationKind, string> = {
	superior: 'isOrWasSubordinateTo',
	subordinado: 'hasOrHadSubordinate',
	predecessor: 'isSuccessorOf',
	sucessor: 'hasSuccessor',
	familiar: 'hasFamilyAssociationWith',
	associativo: 'isAgentAssociatedWithAgent',
};

/** Relação entre agentes admitida pelas duas classes; na dúvida, a associação genérica. */
export function agentRelation(kind: AgentRelationKind, source: string, target: string, ontology: Ontology): string {
	const prop = RELATION_PROP[kind];
	return ontology.domainAccepts(prop, source) && ontology.rangeAccepts(prop, target) ? prop : 'isAgentAssociatedWithAgent';
}
