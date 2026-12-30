/**
 * Leitura de EAD 2002 e EAC-CPF com o DOMParser do Obsidian, sem rede: a DTD e
 * o esquema não são baixados. Módulo puro.
 */
import { findLevel } from './import-csv';
import {
	type AgentClass,
	type AgentRelationKind,
	type ImportBatch,
	ImportError,
	type ImportedAgent,
	type ImportedDescription,
	type NameRef,
	addSection,
	addValue,
	emptyDescription,
	identifierKey,
	normalizeCode,
	toIsoDate,
} from './import-model';
import { CARRIERS, GENRES } from './nobrade';
import type { LevelId } from './import-model';
import { searchKey } from './vocabulary';

const XLINK = 'http://www.w3.org/1999/xlink';
const MAX_SIZE = 50 * 1024 * 1024;

const CLASS_BY_ELEMENT: Record<string, AgentClass> = { persname: 'Person', corpname: 'CorporateBody', famname: 'Family', name: 'Agent' };
const CLASS_BY_EAC: Record<string, AgentClass> = { person: 'Person', corporateBody: 'CorporateBody', family: 'Family' };

const LEVEL_BY_ATTRIBUTE: Record<string, LevelId> = {
	fonds: 'fundo',
	recordgrp: 'fundo',
	collection: 'colecao',
	subfonds: 'secao',
	subgrp: 'secao',
	series: 'serie',
	subseries: 'subserie',
	file: 'dossie',
	item: 'item',
};

const RELATION_BY_TYPE: Record<string, AgentRelationKind> = {
	'hierarchical-parent': 'superior',
	'hierarchical-child': 'subordinado',
	'temporal-earlier': 'predecessor',
	'temporal-later': 'sucessor',
	family: 'familiar',
};

/** Elemento da EAD → seção da NOBRADE. */
const SECTION_BY_ELEMENT: Record<string, string> = {
	custodhist: '2.3',
	acqinfo: '2.4',
	scopecontent: '3.1',
	appraisal: '3.2',
	accruals: '3.3',
	arrangement: '3.4',
	userestrict: '4.2',
	phystech: '4.4',
	otherfindaid: '4.5',
	fileplan: '4.5',
	originalsloc: '5.1',
	altformavail: '5.2',
	relatedmaterial: '5.3',
	separatedmaterial: '5.3',
	bibliography: '5.4',
	note: '6.2',
	prefercite: '6.2',
};

/** Elementos que só agrupam texto e podem aparecer uns dentro dos outros. */
const CONTAINERS = new Set([
	...Object.keys(SECTION_BY_ELEMENT),
	...['bioghist', 'odd', 'accessrestrict', 'processinfo', 'descgrp', 'abstract', 'descriptiveNote', 'biogHist', 'mandate', 'mandates', 'structureOrGenealogy', 'generalContext', 'div'],
]);

/** Dados de controle do AtoM que não descrevem o documento. */
const ATOM_CONTROL = new Set(['publicationStatus', 'levelOfDetail', 'statusDescription']);

const COMPONENT = /^c(0[1-9]|1[0-2])?$/;

// ---------------------------------------------------------------------------
// DOM, sem depender de namespace
// ---------------------------------------------------------------------------

const children = (el: Element | null | undefined, ...names: string[]) => (el ? Array.from(el.children).filter((c) => names.includes(c.localName)) : []);
const child = (el: Element | null | undefined, name: string) => children(el, name)[0] ?? null;
const descendants = (el: Element | null | undefined, name: string) => (el ? Array.from(el.getElementsByTagNameNS('*', name)) : []);
const textOf = (el: Element | null | undefined) => (el?.textContent ?? '').replace(/\s+/g, ' ').trim();
const attr = (el: Element | null | undefined, name: string) => (el?.getAttribute(name) ?? '').trim();
const xlink = (el: Element, name: string) => (el.getAttribute(name) || el.getAttributeNS(XLINK, name) || el.getAttribute(`xlink:${name}`) || '').trim();
const filled = (list: string[]) => list.filter(Boolean);

function inline(node: Node): string {
	if (node.nodeType === 3) return (node.nodeValue ?? '').replace(/\s+/g, ' ');
	if (node.nodeType !== 1) return '';
	const el = node as Element;
	if (el.localName === 'lb') return '\n';
	const inside = Array.from(el.childNodes).map(inline).join('');
	const target = xlink(el, 'href');
	return /^https?:\/\//i.test(target) && !inside.includes(target) ? `${inside.trim()} (${target})` : inside;
}

const clean = (text: string) =>
	filled(text.split('\n').map((l) => l.replace(/[ \t\u00a0]+/g, ' ').trim())).join('\n');

function chronology(el: Element): string {
	return children(el, 'chronitem', 'chronItem')
		.map((item) => {
			const when = textOf(child(item, 'date') ?? child(item, 'dateRange') ?? child(item, 'dateSet'));
			const events = [...children(item, 'event'), ...descendants(child(item, 'eventgrp'), 'event')].map((e) => clean(inline(e)));
			return `- ${filled([when, events.join('; '), textOf(child(item, 'placeEntry'))]).join(': ')}`;
		})
		.join('\n');
}

/** Parágrafos de um elemento de texto, com listas, cronologias e tabelas em linhas. */
function blocks(el: Element): string[] {
	const out: string[] = [];
	let loose = '';
	const push = (text: string) => {
		const pending = clean(loose);
		loose = '';
		out.push(...filled([pending, text]));
	};
	for (const node of Array.from(el.childNodes)) {
		if (node.nodeType !== 1) {
			loose += inline(node);
			continue;
		}
		const e = node as Element;
		switch (e.localName) {
			case 'head':
			case 'dao':
			case 'daogrp':
				break;
			case 'p':
			case 'citation':
			case 'sourceEntry':
			case 'term':
			case 'blockquote':
				push(clean(inline(e)));
				break;
			case 'list':
				push(
					children(e, 'item', 'defitem')
						.map((i) => `- ${filled([textOf(child(i, 'label')), clean(inline(child(i, 'item') ?? i)).replace(/\n/g, ' ')]).join(': ')}`)
						.join('\n'),
				);
				break;
			case 'chronlist':
			case 'chronList':
				push(chronology(e));
				break;
			case 'table':
				push(
					descendants(e, 'row')
						.map((r) => children(r, 'entry').map(textOf).join(' | '))
						.filter((l) => /[^|\s]/.test(l))
						.join('\n'),
				);
				break;
			default:
				if (CONTAINERS.has(e.localName)) {
					push('');
					out.push(...blocks(e));
				} else loose += inline(e);
		}
	}
	push('');
	return out;
}

const prose = (el: Element | null | undefined) => (el ? blocks(el).join('\n\n') : '');

// ---------------------------------------------------------------------------
// EAD 2002
// ---------------------------------------------------------------------------

function nameRef(el: Element): NameRef {
	return { name: textOf(el), cls: CLASS_BY_ELEMENT[el.localName] ?? 'Agent', identifier: attr(el, 'authfilenumber') };
}

/** Nomes de um elemento; sem marcação interna, o próprio texto é o nome. */
function namesIn(el: Element): NameRef[] {
	const marked = children(el, 'persname', 'corpname', 'famname', 'name');
	return (marked.length ? marked.map(nameRef) : [{ name: textOf(el), cls: 'Agent' as const, identifier: '' }]).filter((n) => n.name);
}

interface Parent {
	id: string;
	/** Código completo e como estava no arquivo. */
	code: string;
	rawCode: string;
	holder: string;
}

/** O código do filho já traz o do pai (ou o mesmo começo): é completo, e não um complemento. */
function isFullCode(raw: string, parentRaw: string): boolean {
	if (!parentRaw) return false;
	if (new RegExp(`^${parentRaw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[^\\p{L}\\p{N}]`, 'u').test(raw)) return true;
	let same = 0;
	while (same < raw.length && raw[same] === parentRaw[same]) same++;
	return same >= 4;
}

class EadReader {
	private readonly batch: ImportBatch;
	private readonly notes = new Map<string, number>();
	private eadid: Element | null = null;
	private rootTitle = '';
	private count = 0;

	constructor(fileName: string) {
		this.batch = { fileName, format: 'EAD 2002', descriptions: [], agents: [], warnings: [] };
	}

	read(root: Element): ImportBatch {
		const header = child(root, 'eadheader');
		this.eadid = child(header, 'eadid');
		this.rootTitle = textOf(child(child(child(header, 'filedesc'), 'titlestmt'), 'titleproper'));
		const archdesc = child(root, 'archdesc');
		if (!archdesc) throw new ImportError(`${this.batch.fileName}: o EAD não tem descrição (<archdesc>).`);
		const top = this.component(archdesc, null);
		addSection(top.sections, '7.2', children(child(header, 'profiledesc'), 'descrules').map(prose).join('\n\n'));
		// avisos repetidos em muitos componentes viram um só, com a contagem
		for (const [text, n] of this.notes) this.batch.warnings.push(n > 1 ? `${text} (${n.toLocaleString('pt-BR')} vezes)` : text);
		return this.batch;
	}

	private warn(text: string): void {
		this.notes.set(text, (this.notes.get(text) ?? 0) + 1);
	}

	private level(el: Element): LevelId | null {
		const other = attr(el, 'otherlevel');
		const known = LEVEL_BY_ATTRIBUTE[attr(el, 'level')] ?? findLevel(other)?.id;
		if (known) return known;
		const given = other || attr(el, 'level');
		this.warn(`${given ? `Nível “${given}” não reconhecido` : 'Componente sem nível de descrição'}: importado como conjunto documental sem tipo`);
		return null;
	}

	/** Código completo: como está no arquivo, com país e repositório, ou composto com o do nível superior. */
	private code(did: Element | null, parent: Parent | null): { code: string; raw: string } {
		const ids = children(did, 'unitid');
		const unitid = ids.find((u) => !/alternativ/i.test(attr(u, 'type'))) ?? null;
		const raw = normalizeCode(textOf(unitid));
		if (!raw || /^[A-Z]{2}[\s-]/.test(raw)) return { code: raw, raw };
		if (parent?.code && !isFullCode(raw, parent.rawCode)) return { code: `${parent.code}.${raw}`, raw };
		const country = attr(unitid, 'countrycode') || attr(this.eadid, 'countrycode');
		const repository = (attr(unitid, 'repositorycode') || attr(this.eadid, 'mainagencycode')).replace(new RegExp(`^${country}-`), '');
		return { code: /^[A-Z]{2}$/.test(country) && repository ? `${country} ${repository} ${raw}` : raw, raw };
	}

	private component(el: Element, parent: Parent | null): ImportedDescription {
		const did = child(el, 'did');
		const { code, raw } = this.code(did, parent);
		const title = textOf(child(did, 'unittitle')) || (parent ? '' : this.rootTitle);
		const d = emptyDescription(`c${++this.count}`, `<${el.localName}> “${title || code || 'sem título'}”`);
		d.parent = parent && { local: parent.id };
		d.level = this.level(el);
		addValue(d.fields, 'reference_code', code);
		addValue(d.fields, 'titulo', title);
		if (did) this.identification(did, d, parent);
		this.descriptive(el, d);
		for (const dao of [...children(did, 'dao', 'daogrp'), ...children(el, 'dao', 'daogrp')]) {
			for (const one of dao.localName === 'daogrp' ? children(dao, 'daoloc') : [dao]) addValue(d.fields, 'objetos_digitais', xlink(one, 'href'));
		}
		this.batch.descriptions.push(d);

		const own: Parent = { id: d.id, code, rawCode: raw, holder: d.holder?.name ?? parent?.holder ?? '' };
		const nested = el.localName === 'archdesc' ? children(el, 'dsc').flatMap((dsc) => Array.from(dsc.children)) : Array.from(el.children);
		for (const c of nested) if (COMPONENT.test(c.localName)) this.component(c, own);
		return d;
	}

	/** Área de identificação e contexto: o conteúdo de <did>. */
	private identification(did: Element, d: ImportedDescription, parent: Parent | null): void {
		const begins: string[] = [];
		const ends: string[] = [];
		for (const date of descendants(did, 'unitdate')) {
			const kind = searchKey(attr(date, 'datechar'));
			if (/accumulation|acumulacao/.test(kind)) addValue(d.fields, 'data_acumulacao', textOf(date));
			else if (/subject|assunto/.test(kind)) addValue(d.fields, 'data_assunto', textOf(date));
			else {
				addValue(d.fields, 'datas', textOf(date));
				const [from = '', to = from] = attr(date, 'normal').split('/').map(toIsoDate);
				begins.push(from);
				ends.push(to);
			}
		}
		addValue(d.fields, 'data_inicial', filled(begins).sort()[0] ?? '');
		addValue(d.fields, 'data_final', filled(ends).sort().pop() ?? '');

		for (const phys of children(did, 'physdesc')) this.extent(phys, d);

		for (const o of children(did, 'origination')) {
			const list = /colecionador|collector/.test(searchKey(attr(o, 'label'))) ? d.collectors : d.creators;
			list.push(...namesIn(o));
		}
		const repository = child(did, 'repository');
		if (repository) {
			const named = children(repository, 'corpname', 'name')[0];
			const name = textOf(named ?? repository);
			// o AtoM repete o repositório em cada nível: basta no mais alto
			if (name && name !== parent?.holder) d.holder = { name, cls: 'CorporateBody', identifier: attr(named, 'authfilenumber') };
		}
		for (const material of children(did, 'langmaterial')) {
			const languages = children(material, 'language');
			for (const l of languages) {
				const code = attr(l, 'langcode');
				const script = attr(l, 'scriptcode');
				if (/^[a-z]{3}$/.test(code)) addValue(d.fields, 'idiomas', code);
				else if (!script) addSection(d.sections, '4.3', textOf(l));
				addValue(d.fields, 'escritas', script);
			}
			if (!languages.length) addSection(d.sections, '4.3', prose(material));
		}
		for (const n of children(did, 'note')) {
			const label = searchKey(attr(n, 'label'));
			if (label === 'data topica') addValue(d.fields, 'data_topica', textOf(n));
			else if (label === 'indicacao de responsabilidade') for (const p of children(n, 'p')) addValue(d.fields, 'indicacao_responsabilidade', textOf(p));
			else addSection(d.sections, '6.2', prose(n));
		}
		for (const a of children(did, 'abstract')) addSection(d.sections, '3.1', prose(a));
		for (const m of children(did, 'materialspec')) addSection(d.sections, '4.4', prose(m));
		for (const p of children(did, 'physloc')) d.location.push(...filled([textOf(p)]));
		for (const c of children(did, 'container')) d.location.push(...filled([filled([attr(c, 'type'), textOf(c)]).join(' ')]));
	}

	/** Dimensão e suporte: suportes e gêneros reconhecidos viram valores; o resto, texto. */
	private extent(phys: Element, d: ImportedDescription): void {
		const parts: string[] = [];
		let loose = '';
		for (const node of Array.from(phys.childNodes)) {
			if (node.nodeType !== 1) {
				loose += inline(node);
				continue;
			}
			const e = node as Element;
			const text = textOf(e);
			const unit = attr(e, 'unit');
			if (e.localName === 'extent' && unit) parts.push(/^dura/i.test(unit) ? `duração ${text}` : `${text} ${unit}`);
			else if (e.localName === 'genreform' && genreOf(text)) addValue(d.fields, 'generos_documentais', text);
			else if (e.localName === 'physfacet' && CARRIERS.some((c) => searchKey(c) === searchKey(text))) addValue(d.fields, 'suportes', text);
			else parts.push(text);
		}
		addValue(d.fields, 'dimensao_suporte', filled([...parts, clean(loose).replace(/\n/g, ' ')]).join('; '));
	}

	private descriptive(el: Element, d: ImportedDescription): void {
		for (const e of Array.from(el.children)) {
			const section = SECTION_BY_ELEMENT[e.localName];
			if (section) addSection(d.sections, section, prose(e));
			else if (e.localName === 'bioghist') d.biographies.push(...filled([prose(e)]));
			else if (e.localName === 'accessrestrict') addValue(d.fields, 'condicoes_acesso', prose(e));
			else if (e.localName === 'processinfo') this.control(e, d);
			else if (e.localName === 'controlaccess') this.accessPoints(e, d);
			else if (e.localName === 'descgrp') this.descriptive(e, d);
			else if (e.localName === 'odd' && !ATOM_CONTROL.has(attr(e, 'type'))) addSection(d.sections, attr(e, 'type') === 'conservacao' ? '6.1' : '6.2', prose(e));
		}
	}

	/** Área de controle: reconhece as datas e as regras gravadas pelo plugin Descrição Arquivística. */
	private control(el: Element, d: ImportedDescription): void {
		for (const block of blocks(el)) {
			const date = /^Data da (descrição|revisão):\s*(.+)$/.exec(block);
			const rules = /^Regras ou convenções:\s*([\s\S]+)$/.exec(block);
			if (date) addValue(d.fields, date[1] === 'descrição' ? 'data_descricao' : 'data_revisao', date[2] ?? '');
			else if (rules) addSection(d.sections, '7.2', rules[1] ?? '');
			else addSection(d.sections, '7.1', block);
		}
	}

	private accessPoints(el: Element, d: ImportedDescription): void {
		for (const e of Array.from(el.children)) {
			const text = textOf(e);
			switch (e.localName) {
				case 'controlaccess':
					this.accessPoints(e, d);
					break;
				case 'subject': {
					const kind = attr(e, 'altrender');
					addValue(d.fields, kind === 'evento' ? 'pa_eventos' : kind === 'periodo' ? 'pa_periodos' : 'pa_assuntos', text);
					break;
				}
				case 'geogname':
					addValue(d.fields, 'pa_lugares', text);
					break;
				case 'function':
					addValue(d.fields, 'funcoes', text);
					break;
				case 'genreform':
					if (genreOf(text)) addValue(d.fields, 'generos_documentais', text);
					else if (text) d.forms.push(text);
					break;
				case 'persname':
				case 'corpname':
				case 'famname':
				case 'name':
					if (text) d.subjects.push(nameRef(e));
					break;
				case 'head':
				case 'p':
					break;
				default:
					if (text) this.warn(`Ponto de acesso <${e.localName}> sem correspondência no RiC: não importado`);
			}
		}
	}
}

export function genreOf(text: string): (typeof GENRES)[number] | null {
	const key = searchKey(text);
	return GENRES.find((g) => g.forms.some((f) => searchKey(f) === key)) ?? null;
}

// ---------------------------------------------------------------------------
// EAC-CPF
// ---------------------------------------------------------------------------

const entryName = (entry: Element) => {
	const parts = filled(children(entry, 'part').map(textOf));
	return parts.length ? parts.join(', ') : textOf(entry);
};

const terms = (parent: Element | null, name: string) => filled(descendants(parent, name).map((e) => textOf(child(e, 'term') ?? child(e, 'placeEntry'))));

function existence(description: Element | null): ImportedAgent['dates'] {
	const el = child(description, 'existDates');
	const range = child(el, 'dateRange') ?? child(child(el, 'dateSet'), 'dateRange');
	const single = child(el, 'date');
	const from = child(range, 'fromDate') ?? single;
	const to = child(range, 'toDate');
	return {
		text: textOf(child(el, 'descriptiveNote')) || (range ? filled([textOf(from), textOf(to)]).join(' – ') : textOf(single)),
		begin: toIsoDate(attr(from, 'standardDate')),
		end: toIsoDate(attr(to, 'standardDate')),
	};
}

function readEac(root: Element, fileName: string): ImportBatch {
	const batch: ImportBatch = { fileName, format: 'EAC-CPF', descriptions: [], agents: [], warnings: [] };
	const control = child(root, 'control');
	const cpf = child(root, 'cpfDescription');
	const identity = child(cpf, 'identity');
	const description = child(cpf, 'description');

	const entries = Array.from(identity?.children ?? []).flatMap((e) => (e.localName === 'nameEntryParallel' ? children(e, 'nameEntry') : e.localName === 'nameEntry' ? [e] : []));
	const authorized = entries.find((e) => child(e, 'authorizedForm') || child(e.parentElement, 'authorizedForm')) ?? entries[0];
	const name = authorized ? entryName(authorized) : '';
	if (!name) throw new ImportError(`${fileName}: o EAC-CPF não tem nome (<nameEntry>).`);

	// o identificador original pode estar em otherRecordId, quando recordId não aceita os seus caracteres
	const recordId = textOf(child(control, 'recordId'));
	const others = filled(children(control, 'otherRecordId').map(textOf));
	const original = others.find((o) => identifierKey(o) === identifierKey(recordId));
	const identifiers = [...new Set(filled([original ?? recordId, ...others, ...children(identity, 'entityId').map(textOf)]))];

	const agent: ImportedAgent = {
		cls: CLASS_BY_EAC[textOf(child(identity, 'entityType'))] ?? 'Agent',
		name,
		identifiers,
		variants: [...new Set(filled(entries.map(entryName)))].filter((n) => n !== name),
		dates: existence(description),
		places: [...new Set(filled(descendants(description, 'place').map((p) => textOf(child(p, 'placeEntry')))))],
		legalStatus: terms(description, 'legalStatus'),
		functions: terms(description, 'function'),
		occupations: terms(description, 'occupation'),
		history: children(description, 'biogHist').map(prose).join('\n\n'),
		mandate: [...children(description, 'mandates'), ...children(description, 'mandate')].map(prose).join('\n\n'),
		rules: filled(children(control, 'conventionDeclaration').map((c) => prose(child(c, 'citation')))).join('\n\n'),
		notes: [],
		relations: [],
		origin: `<eac-cpf> “${name}”`,
	};
	const note = (label: string, text: string) => {
		if (text.trim()) agent.notes.push([label, text.trim()]);
	};
	const functionNotes = [...children(description, 'functions'), ...children(description, 'function')].flatMap((f) => [f, ...children(f, 'function')]).flatMap((f) => children(f, 'descriptiveNote', 'p'));
	note('Funções, ocupações e atividades', functionNotes.map(prose).join('\n\n'));
	note('Estruturas internas/Genealogia', prose(child(description, 'structureOrGenealogy')));
	note('Contexto geral', prose(child(description, 'generalContext')));

	const relations = child(cpf, 'relations');
	for (const r of children(relations, 'cpfRelation')) {
		const target = textOf(child(r, 'relationEntry'));
		const type = attr(r, 'cpfRelationType');
		if (!target) continue;
		if (type === 'identity') {
			note('Mesma entidade em outra base', filled([target, xlink(r, 'href')]).join(', '));
			continue;
		}
		const dates = child(r, 'dateRange') ?? child(r, 'date') ?? child(r, 'dateSet');
		const when = filled([textOf(child(dates, 'fromDate')), textOf(child(dates, 'toDate'))]).join(' – ') || textOf(dates);
		const text = prose(child(r, 'descriptiveNote')).replace(/^@\w+@$/, '');
		const href = xlink(r, 'href');
		agent.relations.push({
			kind: RELATION_BY_TYPE[type] ?? 'associativo',
			target: { name: target, cls: 'Agent', identifier: /[:/]/.test(href) ? '' : href },
			note: filled([text, when && `(${when})`]).join(' '),
		});
	}
	for (const r of children(relations, 'functionRelation')) agent.functions.push(...filled([textOf(child(r, 'relationEntry'))]));
	agent.functions = [...new Set(agent.functions)];
	if (child(relations, 'resourceRelation')) batch.warnings.push('As relações com documentos não são importadas do EAC-CPF: eles se ligam ao agente quando a EAD é importada.');

	note('Fontes', descendants(child(control, 'sources'), 'source').map((s) => `- ${filled([prose(child(s, 'sourceEntry')), prose(child(s, 'descriptiveNote'))]).join(' ')}`).join('\n'));
	note('Instituição responsável pelo registro', textOf(child(child(control, 'maintenanceAgency'), 'agencyName')).replace(/^Instituição responsável não informada$/, ''));
	note(
		'Notas de manutenção',
		filled(descendants(child(control, 'maintenanceHistory'), 'maintenanceEvent').filter((e) => textOf(child(e, 'agentType')) === 'human').map((e) => prose(child(e, 'eventDescription')))).join('\n\n'),
	);
	batch.agents.push(agent);
	return batch;
}

/** Lê um XML: EAD 2002 (descrições) ou EAC-CPF (agente). */
export function readXml(text: string, fileName: string): ImportBatch {
	if (text.length > MAX_SIZE) throw new ImportError(`${fileName}: o arquivo tem mais de 50 MB.`);
	// entidades declaradas no próprio arquivo podem se expandir sem limite
	if (/<!ENTITY/i.test(text)) throw new ImportError(`${fileName}: o XML declara entidades próprias (<!ENTITY>). Retire a declaração e tente de novo.`);
	const doc = new DOMParser().parseFromString(text.replace(/^\ufeff/, ''), 'application/xml');
	const problem = doc.getElementsByTagName('parsererror')[0];
	if (problem) {
		const at = /line (\d+)(?: at)? column (\d+)/.exec(problem.textContent ?? '');
		throw new ImportError(`${fileName}: o XML está malformado${at ? `, na linha ${at[1]}, coluna ${at[2]}` : ''}.`);
	}
	const root = doc.documentElement;
	if (root.localName === 'eac-cpf') return readEac(root, fileName);
	if (root.localName !== 'ead') throw new ImportError(`${fileName}: o arquivo não é EAD 2002 nem EAC-CPF (elemento <${root.localName}>).`);
	if (/ead3/i.test(root.namespaceURI ?? '') || child(root, 'control')) throw new ImportError(`${fileName}: o arquivo está em EAD3. Exporte em EAD 2002.`);
	return new EadReader(fileName).read(root);
}
