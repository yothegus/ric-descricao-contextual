import { type TFile, setIcon } from 'obsidian';
import { digitalObjectRole, instantiationsOf } from '../core/digital-object';
import { type EntitySnapshot, displayName } from '../core/model';
import { validateEntity } from '../core/validation';
import type RicPlugin from '../main';
import { RELATION_CATEGORIES, categoryLabel, categoryOf, profileFor } from '../ontology/profiles';

export interface RenderOptions {
	/** Mostra os botões de ação (painel lateral). */
	actions: boolean;
	/** Mostra os atributos textuais (a ficha no corpo da nota já os exibe). */
	attributes: boolean;
	/** Mostra o botão "Abrir em janela" (ficha no corpo da nota). */
	openButton?: boolean;
}

const SEVERITY_ICON: Record<string, string> = { erro: 'x-circle', aviso: 'alert-triangle', info: 'info' };

/**
 * Visão contextual de uma entidade: atributos, relações declaradas, relações
 * recebidas (inversas, calculadas a partir de todo o cofre), relações
 * qualificadas e diagnóstico de validação. Compartilhada pelo painel lateral e
 * pela ficha ```ric-ficha```.
 */
export function renderEntityContext(plugin: RicPlugin, el: HTMLElement, file: TFile, opts: RenderOptions): void {
	el.empty();
	el.addClass('ric-context');
	const ontology = plugin.ontology;
	const graph = plugin.index.getGraph();
	const snap: EntitySnapshot = graph.get(file.path) ?? plugin.index.snapshotOf(file);

	if (!snap.cls) {
		el.createDiv({ cls: 'ric-muted', text: 'Esta nota não é uma entidade RiC.' });
		if (opts.actions) {
			const btn = el.createEl('button', { text: 'Classificar como entidade RiC' });
			btn.addEventListener('click', () => void plugin.controller.classify(file));
		}
		return;
	}
	const cls = snap.cls;
	const clsDef = ontology.getClass(cls);

	const head = el.createDiv({ cls: 'ric-context-head' });
	head.createDiv({ cls: 'ric-context-title', text: displayName(snap) });
	const meta = head.createDiv({ cls: 'ric-context-meta' });
	meta.createSpan({ cls: 'ric-badge', text: clsDef?.label ?? cls });
	const ident = snap.literals.get('identifier')?.[0];
	if (ident) meta.createSpan({ cls: 'ric-ident', text: ident });
	if (snap.status) meta.createSpan({ cls: 'ric-status', text: snap.status });
	if (opts.openButton) {
		const open = meta.createEl('button', { cls: 'ric-action ric-open-window', attr: { 'aria-label': 'Abrir em janela' } });
		setIcon(open, 'app-window');
		open.createSpan({ text: 'Abrir em janela' });
		open.addEventListener('click', () => plugin.controller.view(file));
	}

	if (opts.actions) {
		const bar = el.createDiv({ cls: 'ric-actions' });
		const action = (icon: string, label: string, fn: () => void) => {
			const b = bar.createEl('button', { cls: 'ric-action', attr: { 'aria-label': label } });
			setIcon(b, icon);
			b.createSpan({ text: label });
			b.addEventListener('click', fn);
		};
		action('app-window', 'Visualizar', () => plugin.controller.view(file));
		action('pencil', 'Descrever', () => plugin.controller.describe(file));
		action('link', 'Relação', () => void plugin.controller.addRelation(file));
		if (ontology.isSubclassOf(cls, 'RecordResource')) action('copy-plus', 'Instanciação', () => void plugin.controller.newInstantiation(file));
		if (digitalObjectRole(ontology, cls)) action('file-plus', 'Objeto digital', () => void plugin.controller.attachObject(file, true));
		action('download', 'Exportar entorno', () => void plugin.controller.exportRdf('turtle', file));
	}

	if (opts.attributes) {
		const profileOrder = profileFor(ontology, cls).fields.map((f) => f.p);
		const keys = [...snap.literals.keys()].sort((a, b) => {
			const ia = profileOrder.indexOf(a);
			const ib = profileOrder.indexOf(b);
			return (ia < 0 ? 999 : ia) - (ib < 0 ? 999 : ib);
		});
		if (keys.length) {
			const sec = section(el, 'Atributos');
			const dl = sec.createEl('dl', { cls: 'ric-attrs' });
			for (const k of keys) {
				dl.createEl('dt', { text: ontology.propertyLabel(k), attr: { title: ontology.definition(k) } });
				for (const v of snap.literals.get(k) ?? []) dl.createEl('dd', { text: v });
			}
		}
	}

	// Relações declaradas e recebidas, agrupadas pelas categorias do RiC-CM 5.2
	const out = graph.outgoing(file.path);
	const inc = graph.incoming(file.path);
	const unresolved = [...snap.links.entries()].flatMap(([prop, refs]) => refs.filter((r) => !r.targetPath).map((r) => ({ prop, raw: r.raw })));
	const groups = new Map<string, Array<{ label: string; prop: string; other: string; dir: 'out' | 'in' }>>();
	const add = (cat: string, item: { label: string; prop: string; other: string; dir: 'out' | 'in' }) => {
		const list = groups.get(cat) ?? [];
		list.push(item);
		groups.set(cat, list);
	};
	for (const e of out) add(categoryOf(ontology, e.prop), { label: ontology.propertyLabel(e.prop), prop: e.prop, other: e.target, dir: 'out' });
	for (const e of inc) {
		const inv = ontology.inverseOf(e.prop);
		const label = inv ? ontology.propertyLabel(inv) : `(inversa de) ${ontology.propertyLabel(e.prop)}`;
		add(categoryOf(ontology, inv ?? e.prop), { label, prop: e.prop, other: e.source, dir: 'in' });
	}

	const order = [...RELATION_CATEGORIES.map((c) => c.id), 'other'];
	const nary = groups.get('nary');
	groups.delete('nary');
	if (groups.size || unresolved.length) {
		const sec = section(el, 'Contexto');
		for (const cat of order) {
			const items = groups.get(cat);
			if (!items?.length) continue;
			sec.createDiv({ cls: 'ric-cat', text: categoryLabel(cat) });
			const byLabel = new Map<string, typeof items>();
			for (const it of items) byLabel.set(it.label, [...(byLabel.get(it.label) ?? []), it]);
			for (const [label, list] of byLabel) {
				const row = sec.createDiv({ cls: 'ric-rel' });
				const shownProp = list[0]?.dir === 'in' ? ontology.inverseOf(list[0].prop) : list[0]?.prop;
				row.createSpan({ cls: 'ric-rel-label', text: label, attr: { title: shownProp ? ontology.definition(shownProp) : '' } });
				const targets = row.createSpan({ cls: 'ric-rel-targets' });
				for (const it of list) {
					entityLink(plugin, targets, it.other, file.path, it.dir === 'in');
					if (opts.actions && ontology.relationClassFor(it.prop)) {
						const q = targets.createSpan({ cls: 'ric-qualify', attr: { 'aria-label': 'Qualificar relação (certeza, datas, fonte)' } });
						setIcon(q, 'sliders-horizontal');
						const [src, tgt] = it.dir === 'out' ? [file.path, it.other] : [it.other, file.path];
						q.addEventListener('click', () => void plugin.controller.qualify(src, it.prop, tgt));
					}
				}
			}
		}
		for (const u of unresolved) {
			const row = sec.createDiv({ cls: 'ric-rel ric-unresolved' });
			row.createSpan({ cls: 'ric-rel-label', text: ontology.propertyLabel(u.prop) });
			row.createSpan({ text: `${u.raw} (não resolvido)` });
		}
	}

	if (nary?.length) {
		const sec = section(el, 'Relações qualificadas');
		for (const it of nary.filter((x) => x.dir === 'out')) {
			const row = sec.createDiv({ cls: 'ric-rel' });
			row.createSpan({ cls: 'ric-rel-label', text: it.label });
			entityLink(plugin, row.createSpan({ cls: 'ric-rel-targets' }), it.other, file.path, false);
		}
		for (const it of nary.filter((x) => x.dir === 'in')) {
			const rel = graph.get(it.other);
			const row = sec.createDiv({ cls: 'ric-rel' });
			row.createSpan({ cls: 'ric-rel-label', text: rel?.cls ? ontology.classLabel(rel.cls) : 'Relação' });
			const targets = row.createSpan({ cls: 'ric-rel-targets' });
			entityLink(plugin, targets, it.other, file.path, false);
			const certainty = rel?.literals.get('relationCertainty')?.[0];
			if (certainty) targets.createSpan({ cls: 'ric-muted', text: ` (${certainty})` });
		}
	}

	const issues = validateEntity(snap, graph, ontology, plugin.roots.context());
	if (issues.length) {
		const sec = section(el, `Diagnóstico (${issues.length})`);
		for (const i of issues) {
			const row = sec.createDiv({ cls: `ric-issue ric-issue-${i.severity}` });
			const ic = row.createSpan({ cls: 'ric-issue-icon' });
			setIcon(ic, SEVERITY_ICON[i.severity] ?? 'info');
			row.createSpan({ text: `${i.message} [${i.code}]` });
		}
	}
}

/**
 * Endereços de objetos digitais a mostrar para uma entidade: os da própria
 * instanciação ou, num recurso documental, os de suas instanciações.
 */
export function digitalObjectsFor(plugin: RicPlugin, file: TFile): Array<{ path: string; values: string[] }> {
	const { ontology } = plugin;
	const graph = plugin.index.getGraph();
	const snap = graph.get(file.path);
	const role = snap?.cls ? digitalObjectRole(ontology, snap.cls) : null;
	if (!snap || !role) return [];
	const paths = role === 'own' ? [file.path] : instantiationsOf(graph, ontology, file.path);
	return paths.map((path) => ({ path, values: graph.get(path)?.objects ?? [] })).filter((o) => o.values.length > 0);
}

function section(parent: HTMLElement, title: string): HTMLElement {
	const sec = parent.createDiv({ cls: 'ric-section' });
	sec.createDiv({ cls: 'ric-section-title', text: title });
	return sec;
}

function entityLink(plugin: RicPlugin, parent: HTMLElement, path: string, sourcePath: string, incoming: boolean): void {
	const e = plugin.index.getGraph().get(path);
	const a = parent.createEl('a', { cls: 'internal-link ric-link', text: e ? displayName(e) : path, href: path });
	if (incoming) a.addClass('ric-link-in');
	if (e?.cls) a.setAttr('title', `${plugin.ontology.classLabel(e.cls)} · ${path}`);
	a.addEventListener('click', (ev: MouseEvent) => {
		ev.preventDefault();
		const modifier = ev.ctrlKey || ev.metaKey;
		const target = plugin.index.fileOf(path);
		if (!modifier && target && e?.cls && plugin.settings.viewOnClick) {
			plugin.controller.view(target);
			return;
		}
		if (target) plugin.suppressAutoView(target.path);
		void plugin.app.workspace.openLinkText(path, sourcePath, modifier);
	});
}

