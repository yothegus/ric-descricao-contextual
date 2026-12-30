/**
 * Bancada de teste em navegador: reproduz a parte da API do Obsidian usada pelo
 * plugin com DOM real, YAML real e, sobretudo, com a mesma ordem de eventos do
 * aplicativo — cache de metadados e "file-open" assíncronos, janelas fechadas
 * por Esc, pelo X ou por clique fora. Não substitui o teste no Obsidian.
 */
import YAML from 'yaml';

type L = (...args: any[]) => any;
type ElOpts = { cls?: string | string[]; text?: string; attr?: Record<string, string | number | boolean | null>; href?: string; type?: string; value?: string; title?: string } | string;

const proto = HTMLElement.prototype as any;
function make(parent: HTMLElement | null, tag: string, o?: ElOpts, cb?: L): HTMLElement {
	const el = document.createElement(tag);
	if (typeof o === 'string') el.className = o;
	else if (o) {
		if (o.cls) el.className = Array.isArray(o.cls) ? o.cls.join(' ') : o.cls;
		if (o.text !== undefined) el.textContent = o.text;
		if (o.href) (el as HTMLAnchorElement).setAttribute('href', o.href);
		if (o.type) el.setAttribute('type', o.type);
		if (o.value !== undefined) (el as HTMLInputElement).value = o.value;
		if (o.title) el.title = o.title;
		for (const [k, v] of Object.entries(o.attr ?? {})) if (v !== null) el.setAttribute(k, String(v));
	}
	parent?.appendChild(el);
	cb?.(el);
	return el;
}
proto.createEl = function (this: HTMLElement, tag: string, o?: ElOpts, cb?: L) { return make(this, tag, o, cb); };
proto.createDiv = function (this: HTMLElement, o?: ElOpts, cb?: L) { return make(this, 'div', o, cb); };
proto.createSpan = function (this: HTMLElement, o?: ElOpts, cb?: L) { return make(this, 'span', o, cb); };
proto.empty = function (this: HTMLElement) { this.replaceChildren(); };
proto.addClass = function (this: HTMLElement, ...c: string[]) { this.classList.add(...c.flatMap((x) => x.split(' '))); };
proto.removeClass = function (this: HTMLElement, ...c: string[]) { this.classList.remove(...c); };
proto.toggleClass = function (this: HTMLElement, c: string, on: boolean) { this.classList.toggle(c, on); };
proto.setAttr = function (this: HTMLElement, k: string, v: string) { this.setAttribute(k, String(v)); };
proto.setText = function (this: HTMLElement, t: string) { this.textContent = t; };

/** Atrasos (ms): gravação em disco, indexação da nota e evento file-open. */
export const lab = { ioDelay: 4, cacheDelay: 60, openDelay: 15, notices: [] as string[], opened: [] as string[], openedPaths: [] as string[], folder: '', requests: [] as string[], vaultUrl: '', errors: [] as string[], app: null as any };

export class Events {
	private h = new Map<string, L[]>();
	on(name: string, cb: L) { this.h.set(name, [...(this.h.get(name) ?? []), cb]); return { name, cb }; }
	offref(ref: { name: string; cb: L }) { this.h.set(ref.name, (this.h.get(ref.name) ?? []).filter((x) => x !== ref.cb)); }
	trigger(name: string, ...a: unknown[]) { for (const cb of [...(this.h.get(name) ?? [])]) cb(...a); }
}

export class TAbstractFile { path = ''; name = ''; parent: any = null; }
export class TFile extends TAbstractFile {
	basename = ''; extension = ''; stat = { ctime: Date.now(), mtime: Date.now(), size: 0 };
	constructor(p: string) { super(); this.setPath(p); }
	setPath(p: string) { this.path = p; this.name = p.split('/').pop()!; const d = this.name.lastIndexOf('.'); this.basename = d > 0 ? this.name.slice(0, d) : this.name; this.extension = d > 0 ? this.name.slice(d + 1) : ''; }
}
export class TFolder extends TAbstractFile { children: any[] = []; constructor(p: string) { super(); this.path = p; this.name = p.split('/').pop()!; } }

export const normalizePath = (p: string) => p.replace(/[\\/]+/g, '/').replace(/^\/+|\/+$/g, '').replace(/\u00a0/g, ' ').normalize();
export const stringifyYaml = (o: unknown) => YAML.stringify(o, { lineWidth: 0 });
export const parseYaml = (t: string) => YAML.parse(t);
export function debounce<T extends unknown[]>(cb: (...a: T) => unknown, wait = 0, reset = false) {
	let timer: any = null; let last: T;
	const f: any = (...a: T) => { last = a; if (timer && !reset) return; if (timer) clearTimeout(timer); timer = setTimeout(() => { timer = null; void cb(...last); }, wait); };
	f.cancel = () => clearTimeout(timer); f.run = () => cb(...last);
	return f;
}
export function prepareFuzzySearch(q: string) {
	const words = q.toLowerCase().split(/\s+/).filter(Boolean);
	return (t: string) => { const s = t.toLowerCase(); return words.every((w) => s.includes(w)) ? { score: -s.indexOf(words[0] ?? ''), matches: [] } : null; };
}
export function setIcon(el: HTMLElement, icon: string) { const i = make(el, 'span', { cls: 'svg-icon', attr: { 'data-icon': icon } }); i.textContent = ({ x: '×', plus: '+', 'arrow-left': '←', 'trash-2': '🗑' } as Record<string, string>)[icon] ?? ''; }

const io = () => new Promise((r) => setTimeout(r, lab.ioDelay));
const FM = /^---\r?\n([\s\S]*?)\r?\n?---(?:\r?\n|$)/;

class Vault extends Events {
	files = new Map<string, TAbstractFile>(); data = new Map<string, string>();
	constructor(private cache: MetadataCache) { super(); }
	getAbstractFileByPath(p: string) { return this.files.get(normalizePath(p)) ?? null; }
	getFileByPath(p: string) { const f = this.getAbstractFileByPath(p); return f instanceof TFile ? f : null; }
	getFiles() { return [...this.files.values()].filter((f): f is TFile => f instanceof TFile); }
	getResourcePath(f: TFile) { return lab.vaultUrl + encodeURI(f.path); }
	async readBinary(f: TFile) { return new TextEncoder().encode(this.data.get(f.path) ?? '').buffer; }
	getConfig(k: string) { return k === 'showUnsupportedFiles' ? false : undefined; }
	getMarkdownFiles() { return [...this.files.values()].filter((f): f is TFile => f instanceof TFile && f.extension === 'md'); }
	async createFolder(p: string) { const n = normalizePath(p); if (this.files.has(n)) throw new Error('Folder already exists.'); const f = new TFolder(n); this.attach(f); return f; }
	private folderOf(p: string) { return this.files.get(p.split('/').slice(0, -1).join('/')) as TFolder | undefined; }
	private attach(f: TAbstractFile) { this.files.set(f.path, f); this.folderOf(f.path)?.children.push(f); }
	private touch(f: TFile, d: string) { this.data.set(f.path, d); f.stat = { ...f.stat, mtime: Date.now() + Math.random(), size: d.length }; }
	async create(p: string, d: string) {
		const n = normalizePath(p); if (this.files.has(n)) throw new Error('File already exists.');
		const dir = n.split('/').slice(0, -1).join('/'); if (dir && !this.files.has(dir)) throw new Error(`ENOENT: ${dir}`);
		await io(); const f = new TFile(n); this.attach(f); this.touch(f, d); this.trigger('create', f); this.cache.schedule(f); return f;
	}
	async read(f: TFile) { await io(); return this.data.get(f.path) ?? ''; }
	cachedRead(f: TFile) { return this.read(f); }
	async modify(f: TFile, d: string) { await io(); this.touch(f, d); this.trigger('modify', f); this.cache.schedule(f); }
	async append(f: TFile, d: string) { await io(); await this.modify(f, (this.data.get(f.path) ?? '') + d); }
	async process(f: TFile, fn: (d: string) => string) { const o = fn(this.data.get(f.path) ?? ''); await this.modify(f, o); return o; }
	/** Alteração feita fora do Obsidian (sincronização, outro editor). */
	external(p: string, d: string) { const f = this.getFileByPath(p)!; this.touch(f, d); this.trigger('modify', f); this.cache.schedule(f); }
	remove(p: string) { const f = this.getFileByPath(p)!; const prev = this.cache.getFileCache(f); this.files.delete(p); this.data.delete(p); const dir = this.folderOf(p); if (dir) dir.children = dir.children.filter((x) => x !== f); this.cache.drop(p); this.trigger('delete', f); this.cache.trigger('deleted', f, prev); }
}

class MetadataCache extends Events {
	private e = new Map<string, any>(); vault!: Vault;
	schedule(f: TFile) {
		if (f.extension !== 'md') return;
		const run = () => {
			const d = this.vault.data.get(f.path); if (d === undefined) return;
			const m = FM.exec(d); const c: any = {};
			if (m) try { c.frontmatter = YAML.parse(m[1]!) ?? undefined; } catch { /* YAML inválido */ }
			this.e.set(f.path, c); this.trigger('changed', f, d, c); this.trigger('resolved');
		};
		if (lab.cacheDelay) setTimeout(run, lab.cacheDelay); else run();
	}
	drop(p: string) { this.e.delete(p); }
	getFileCache(f: TFile) { return this.e.get(f.path) ?? null; }
	getFirstLinkpathDest(lp: string, src: string): TFile | null {
		const any = this.vault.getFiles().find((f) => f.extension !== 'md' && ('/' + f.path).endsWith('/' + lp)); if (any) return any;
		const p = lp.replace(/\.md$/, ''); const md = this.vault.getMarkdownFiles(); const low = p.toLowerCase();
		const exact = md.find((f) => f.path.toLowerCase() === low + '.md'); if (exact) return exact;
		const c = md.filter((f) => ('/' + f.path.toLowerCase()).endsWith('/' + low + '.md')); if (!c.length) return null;
		const dir = src.split('/').slice(0, -1).join('/');
		return c.find((f) => f.path.split('/').slice(0, -1).join('/') === dir) ?? c.sort((a, b) => a.path.length - b.path.length)[0]!;
	}
	fileToLinktext(f: TFile, _s: string, omit = true) { const same = this.vault.getMarkdownFiles().filter((x) => x.basename.toLowerCase() === f.basename.toLowerCase()); const full = omit ? f.path.replace(/\.md$/, '') : f.path; return f.extension !== 'md' ? f.path : same.length > 1 ? full : f.basename; }
}

class FileManager {
	constructor(private vault: Vault) {}
	async trashFile(f: TFile) { await io(); this.vault.remove(f.path); }
	async processFrontMatter(f: TFile, fn: (fm: any) => void) {
		await this.vault.process(f, (d) => { const m = FM.exec(d); const fm = (m ? YAML.parse(m[1]!) : {}) ?? {}; fn(fm); const body = m ? d.slice(m[0].length) : d; return `---\n${stringifyYaml(fm)}---\n${body}`; });
	}
}

class Leaf {
	view: any = null; file: TFile | null = null;
	constructor(private ws: Workspace, private el: HTMLElement) {}
	async openFile(f: TFile) {
		this.file = f; this.ws.activeFile = f; this.ws.active = this; await Promise.resolve();
		setTimeout(() => this.ws.trigger('file-open', f), lab.openDelay);
		this.ws.renderNote(f);
	}
	async setViewState(s: { type: string }) { this.view = lab.app.plugin.views.get(s.type)(this); (this as any).type = s.type; this.el.empty(); this.el.appendChild(this.view.contentEl); this.view.load(); await this.view.onOpen(); }
}
class Workspace extends Events {
	activeFile: TFile | null = null; opened: string[] = []; private ready: L[] = []; layoutReady = false;
	main: Leaf; active: Leaf; right: Leaf; noteChildren: any[] = [];
	constructor() { super(); this.main = new Leaf(this, document.getElementById('note')!); this.active = this.main; this.right = new Leaf(this, document.getElementById('side')!); }
	onLayoutReady(cb: L) { if (this.layoutReady) cb(); else this.ready.push(cb); }
	fireLayoutReady() { this.layoutReady = true; this.ready.forEach((c) => c()); }
	getActiveFile() { return this.activeFile; }
	getMostRecentLeaf() { return this.active; }
	getLeaf(n?: boolean) { return n ? new Leaf(this, document.getElementById('note')!) : this.main; }
	iterateAllLeaves(cb: L) { cb({ getViewState: () => ({ state: { file: this.activeFile?.path } }) }); }
	getLeavesOfType(t: string) { return (this.right as any).type === t ? [this.right] : []; }
	getRightLeaf() { return this.right; }
	async revealLeaf() {}
	async openLinkText(p: string, src: string, n?: boolean) { const f = lab.app.vault.getFileByPath(p) ?? lab.app.metadataCache.getFirstLinkpathDest(p, src); if (f) await this.getLeaf(n).openFile(f); }
	/** Modo de leitura mínimo: executa os blocos ```ric-ficha``` da nota. */
	renderNote(f: TFile) {
		const el = document.getElementById('note')!; el.empty(); this.opened.push(f.path);
		make(el, 'h1', { text: f.basename });
		const d: string = lab.app.vault.data.get(f.path) ?? '';
		if (d.includes('```ric-ficha')) { const box = make(el, 'div'); lab.app.plugin.blocks.get('ric-ficha')?.('', box, { sourcePath: f.path, addChild: (c: any) => c.load() }); }
		else make(el, 'pre', { text: d.slice(0, 4000) });
	}
}
export class App {
	metadataCache = new MetadataCache(); vault = new Vault(this.metadataCache); fileManager = new FileManager(this.vault); workspace = new Workspace(); plugin: any = null;
	local = new Map<string, string>();
	loadLocalStorage(k: string) { const v = this.local.get(k); return v === undefined ? null : JSON.parse(v); }
	saveLocalStorage(k: string, d: unknown) { if (d === null) this.local.delete(k); else this.local.set(k, JSON.stringify(d)); }
	setting = { open: () => {}, openTabById: () => openSettingsTab(), openModern: () => openModernSettings() };
	plugins = { enabledPlugins: new Set<string>(['ric-descricao-contextual']) };
	constructor() { this.metadataCache.vault = this.vault; lab.app = this; }
}

// ------------------------------------------------------------------ interface
class Comp {
	constructor(public el: HTMLElement) {}
	then = undefined;
	setDisabled() { return this; }
}
class Text extends Comp { inputEl: any; constructor(el: HTMLElement, tag = 'input') { super(el); this.inputEl = make(el, tag, tag === 'input' ? { attr: { type: 'text' } } : {}); } setValue(v: string) { this.inputEl.value = v; return this; } getValue() { return this.inputEl.value; } setPlaceholder(t: string) { this.inputEl.placeholder = t; return this; } onChange(cb: L) { this.inputEl.addEventListener('input', () => cb(this.inputEl.value)); return this; } }
class Button extends Comp { buttonEl: HTMLElement; constructor(el: HTMLElement) { super(el); this.buttonEl = make(el, 'button'); } setDisabled(v = true) { (this.buttonEl as HTMLButtonElement).disabled = v; return this; } setButtonText(t: string) { this.buttonEl.textContent = t; return this; } setCta() { this.buttonEl.classList.add('mod-cta'); return this; } setWarning() { this.buttonEl.classList.add('mod-warning'); return this; } setTooltip(t: string) { this.buttonEl.title = t; return this; } onClick(cb: L) { this.buttonEl.addEventListener('click', cb); return this; } }
class Extra extends Comp { extraSettingsEl: HTMLElement; constructor(el: HTMLElement) { super(el); this.extraSettingsEl = make(el, 'div', { cls: 'clickable-icon extra-setting-button' }); } setIcon(i: string) { this.extraSettingsEl.empty(); setIcon(this.extraSettingsEl, i); return this; } setTooltip(t: string) { this.extraSettingsEl.setAttribute('aria-label', t); return this; } onClick(cb: L) { this.extraSettingsEl.addEventListener('click', cb); return this; } }
class Drop extends Comp { selectEl: any; constructor(el: HTMLElement) { super(el); this.selectEl = make(el, 'select', 'dropdown'); } addOption(v: string, t: string) { make(this.selectEl, 'option', { text: t, attr: { value: v } }); return this; } setValue(v: string) { this.selectEl.value = v; return this; } onChange(cb: L) { this.selectEl.addEventListener('change', () => cb(this.selectEl.value)); return this; } }
class Toggle extends Comp { toggleEl: any; constructor(el: HTMLElement) { super(el); this.toggleEl = make(el, 'input', { attr: { type: 'checkbox' } }); } setValue(v: boolean) { this.toggleEl.checked = v; return this; } onChange(cb: L) { this.toggleEl.addEventListener('change', () => cb(this.toggleEl.checked)); return this; } }

export class Setting {
	settingEl; infoEl; nameEl; descEl; controlEl;
	constructor(c: HTMLElement) { this.settingEl = make(c, 'div', 'setting-item'); this.infoEl = make(this.settingEl, 'div', 'setting-item-info'); this.nameEl = make(this.infoEl, 'div', 'setting-item-name'); this.descEl = make(this.infoEl, 'div', 'setting-item-description'); this.controlEl = make(this.settingEl, 'div', 'setting-item-control'); }
	setName(t: string) { this.nameEl.textContent = t; return this; }
	setDesc(t: string) { this.descEl.textContent = t; return this; }
	setHeading() { this.settingEl.classList.add('setting-item-heading'); return this; }
	setClass(c: string) { this.settingEl.classList.add(c); return this; }
	addText(cb: L) { cb(new Text(this.controlEl)); return this; }
	addTextArea(cb: L) { cb(new Text(this.controlEl, 'textarea')); return this; }
	addButton(cb: L) { cb(new Button(this.controlEl)); return this; }
	addExtraButton(cb: L) { cb(new Extra(this.controlEl)); return this; }
	addDropdown(cb: L) { cb(new Drop(this.controlEl)); return this; }
	addToggle(cb: L) { cb(new Toggle(this.controlEl)); return this; }
}
export class Notice { constructor(m: string) { lab.notices.push(m); const n = make(document.getElementById('notices')!, 'div', { cls: 'notice', text: m }); setTimeout(() => n.remove(), 6000); } }
export class Component {
	private kids: any[] = []; private undo: L[] = []; private loaded = false;
	registerEvent() {} register(cb: L) { this.undo.push(cb); } registerInterval() {} registerDomEvent(el: any, ev: string, cb: L) { el.addEventListener(ev, cb); }
	addChild(c: any) { this.kids.push(c); if (this.loaded) c.load(); return c; }
	removeChild(c: any) { this.kids = this.kids.filter((k) => k !== c); c.unload(); return c; }
	load() { if (this.loaded) return; this.loaded = true; (this as any).onload?.(); for (const k of this.kids) k.load(); }
	unload() { if (!this.loaded) return; this.loaded = false; for (const k of this.kids) k.unload(); this.kids = []; for (const u of this.undo) u(); this.undo = []; (this as any).onunload?.(); }
}
const stack: Modal[] = [];
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') stack[stack.length - 1]?.close(); });
export class Modal {
	containerEl: HTMLElement; modalEl: HTMLElement; titleEl: HTMLElement; contentEl: HTMLElement; protected isShown = false;
	constructor(public app: App) {
		this.containerEl = make(null, 'div', 'modal-container mod-dim'); const bg = make(this.containerEl, 'div', 'modal-bg'); bg.addEventListener('click', () => this.close());
		this.modalEl = make(this.containerEl, 'div', 'modal'); const x = make(this.modalEl, 'div', { cls: 'modal-close-button', text: '×' }); x.addEventListener('click', () => this.close());
		this.titleEl = make(make(this.modalEl, 'div', 'modal-header'), 'div', 'modal-title'); this.contentEl = make(this.modalEl, 'div', 'modal-content');
	}
	setTitle(t: string) { this.titleEl.textContent = t; return this; }
	setContent(t: string) { this.contentEl.textContent = t; return this; }
	open() { if (this.isShown) return; this.isShown = true; document.body.appendChild(this.containerEl); stack.push(this); void (this as any).onOpen?.(); }
	close() { if (!this.isShown) return; this.isShown = false; stack.splice(stack.indexOf(this), 1); this.containerEl.remove(); (this as any).onClose?.(); }
	onOpen(): any {} onClose(): any {}
}
export abstract class SuggestModal<T> extends Modal {
	limit = 100; emptyStateText = 'Nenhum resultado encontrado.'; inputEl: HTMLInputElement; resultContainerEl: HTMLElement;
	constructor(app: App) { super(app); this.modalEl.className = 'prompt'; this.modalEl.empty(); this.inputEl = make(this.modalEl, 'input', { cls: 'prompt-input', attr: { type: 'text' } }) as HTMLInputElement; this.resultContainerEl = make(this.modalEl, 'div', 'prompt-results'); this.inputEl.addEventListener('input', () => void this.refresh()); }
	setPlaceholder(t: string) { this.inputEl.placeholder = t; }
	setInstructions(list: { command: string; purpose: string }[]) { const el = make(this.modalEl, 'div', 'prompt-instructions'); for (const i of list) { const d = make(el, 'div', 'prompt-instruction'); make(d, 'span', { cls: 'prompt-instruction-command', text: i.command }); make(d, 'span', { text: i.purpose }); } }
	abstract getSuggestions(q: string): T[] | Promise<T[]>; abstract renderSuggestion(v: T, el: HTMLElement): void; abstract onChooseSuggestion(v: T, e: any): void;
	async refresh() { const list = (await this.getSuggestions(this.inputEl.value)).slice(0, this.limit); this.resultContainerEl.empty(); if (!list.length) make(this.resultContainerEl, 'div', { cls: 'suggestion-empty', text: this.emptyStateText }); for (const v of list) { const el = make(this.resultContainerEl, 'div', 'suggestion-item'); this.renderSuggestion(v, el); el.addEventListener('click', (e) => { this.close(); this.onChooseSuggestion(v, e); }); } }
	open() { super.open(); void this.refresh(); this.inputEl.focus(); }
}
export abstract class FuzzySuggestModal<T> extends SuggestModal<{ item: T; match: any }> {
	abstract getItems(): T[]; abstract getItemText(i: T): string; abstract onChooseItem(i: T, e: any): void;
	getSuggestions(q: string) { const f = prepareFuzzySearch(q); return this.getItems().map((item) => ({ item, match: q ? f(this.getItemText(item)) : { score: 0, matches: [] } })).filter((x) => x.match); }
	renderSuggestion(v: any, el: HTMLElement) { el.textContent = this.getItemText(v.item); }
	onChooseSuggestion(v: any, e: any) { this.onChooseItem(v.item, e); }
}
export class ItemView extends Component { app: App; contentEl = make(null, 'div', 'view-content'); constructor(public leaf: any) { super(); this.app = lab.app; } }
export class MarkdownRenderChild extends Component { constructor(public containerEl: HTMLElement) { super(); } }
export class MarkdownView { file: TFile | null = null; }
export class PluginSettingTab { containerEl = make(null, 'div'); constructor(public app: App, public plugin: any) {} }
export class Plugin extends Component {
	commands = new Map<string, any>(); views = new Map<string, L>(); blocks = new Map<string, L>(); tab: any = null; stored: any = null;
	constructor(public app: App, public manifest: any) { super(); app.plugin = this; }
	addCommand(c: any) { this.commands.set(c.id, c); return c; }
	registerView(t: string, f: L) { this.views.set(t, f); }
	registerMarkdownCodeBlockProcessor(l: string, f: L) { this.blocks.set(l, f); }
	addRibbonIcon() { return make(null, 'div'); }
	addSettingTab(t: any) { this.tab = t; }
	async loadData() { return this.stored; }
	async saveData(d: unknown) { this.stored = JSON.parse(JSON.stringify(d)); }
}

// ------------------------------------------------------------------ objetos digitais
export const Platform = { isDesktopApp: true, isMobileApp: false, resourcePathPrefix: 'file:///' };
export const requireApiVersion = () => true;
const toBuffer = (b64: string) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)).buffer;
export class FileSystemAdapter { static async readLocalFile(p: string): Promise<ArrayBuffer> { return toBuffer(await (window as any).lerArquivoLocal(p)); } }
export async function requestUrl(o: { url: string }) { lab.requests.push(o.url); const r = await fetch(o.url); if (!r.ok) throw new Error(`Request failed, status ${r.status}`); return { arrayBuffer: await r.arrayBuffer() }; }
export async function loadPdfJs() { return (window as any).pdfjsLib; }
export class MarkdownRenderer {
	/** Só o necessário: um link [texto](endereço), como o Obsidian desenha. */
	static async render(_a: App, md: string, el: HTMLElement) {
		const m = /^\[((?:\\.|[^\]])*)\]\(([^)]*)\)$/.exec(md); const p = make(el, 'p');
		if (!m) { p.textContent = md; return; }
		const a = make(p, 'a', { cls: 'external-link', text: m[1]!.replace(/\\(.)/g, '$1'), attr: { href: m[2]!, target: '_blank', rel: 'noopener nofollow' } });
		a.addEventListener('click', (e) => { e.preventDefault(); lab.opened.push(m[2]!); });
	}
}

/** Aba de configurações do plugin, dentro de uma janela. */
/** Como o Obsidian 1.13 ou mais recente: desenha a partir de getSettingDefinitions(), sem chamar display(). */
export function openModernSettings() {
	const tab = lab.app.plugin.tab; const m = new Modal(lab.app); m.modalEl.classList.add('mod-settings'); m.contentEl.appendChild(tab.containerEl); tab.containerEl.replaceChildren();
	const row = (d: any) => { const s = new Setting(tab.containerEl).setName(d.name); if (d.desc) s.setDesc(d.desc); d.render?.(s); };
	for (const g of tab.getSettingDefinitions()) { if (g.type !== 'group') { row(g); continue; } if (g.heading) new Setting(tab.containerEl).setName(g.heading).setHeading(); g.items.forEach(row); }
	m.open();
}
export function openSettingsTab() { const tab = lab.app.plugin.tab; const m = new Modal(lab.app); m.modalEl.classList.add('mod-settings'); m.contentEl.appendChild(tab.containerEl); tab.display(); m.open(); }
/** Electron e Node, como o aplicativo de computador os oferece aos plugins. */
(window as any).require = (id: string) => {
	if (id === 'electron') return {
		webUtils: { getPathForFile: (f: File) => (window as any).caminhos?.[f.name] ?? '' },
		shell: { openPath: async (p: string) => { lab.openedPaths.push(p); return p.includes('sumiu') ? 'Failed to open path' : ''; }, showItemInFolder: (p: string) => { lab.openedPaths.push('pasta:' + p); } },
		remote: { dialog: { showOpenDialog: async () => ({ canceled: !lab.folder, filePaths: lab.folder ? [lab.folder] : [] }) } },
	};
	if (id === 'fs') return { promises: { stat: async (p: string) => { if (!(await (window as any).pastaExiste(p))) throw new Error('ENOENT'); return { isDirectory: () => true }; } } };
	throw new Error(`Cannot find module '${id}'`);
};
