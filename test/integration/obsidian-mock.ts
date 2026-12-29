/**
 * Simulador mínimo da API do Obsidian para o teste de integração: cofre em
 * memória, cache de metadados com frontmatter e links, FileManager e
 * componentes de interface encadeáveis. Usado via alias do esbuild
 * ("obsidian" → este arquivo). O YAML é serializado como JSON (subconjunto
 * válido de YAML), suficiente para exercitar os fluxos do plugin.
 */

type Listener = (...args: unknown[]) => unknown;

export class Events {
	private handlers = new Map<string, Listener[]>();
	on(name: string, cb: Listener): { name: string; cb: Listener } {
		const list = this.handlers.get(name) ?? [];
		list.push(cb);
		this.handlers.set(name, list);
		return { name, cb };
	}
	offref(ref: { name: string; cb: Listener }): void {
		const list = this.handlers.get(ref.name) ?? [];
		this.handlers.set(
			ref.name,
			list.filter((cb) => cb !== ref.cb),
		);
	}
	trigger(name: string, ...args: unknown[]): void {
		for (const cb of this.handlers.get(name) ?? []) cb(...args);
	}
}

export abstract class TAbstractFile {
	path = '';
	name = '';
	parent: TFolder | null = null;
}

export class TFile extends TAbstractFile {
	basename = '';
	extension = '';
	stat = { ctime: 0, mtime: 0, size: 0 };
	constructor(path: string) {
		super();
		this.setPath(path);
	}
	setPath(path: string): void {
		this.path = path;
		this.name = path.split('/').pop() ?? path;
		const dot = this.name.lastIndexOf('.');
		this.basename = dot > 0 ? this.name.slice(0, dot) : this.name;
		this.extension = dot > 0 ? this.name.slice(dot + 1) : '';
	}
}

export class TFolder extends TAbstractFile {
	children: TAbstractFile[] = [];
	constructor(path: string) {
		super();
		this.path = path;
		this.name = path.split('/').pop() ?? path;
	}
}

export function normalizePath(p: string): string {
	return p.replace(/[\\/]+/g, '/').replace(/^\/+|\/+$/g, '').replace(/ /g, ' ').normalize();
}

export function stringifyYaml(obj: unknown): string {
	return JSON.stringify(obj, null, 2) + '\n';
}

export function parseYaml(text: string): unknown {
	return JSON.parse(text);
}

export function debounce<T extends unknown[]>(cb: (...args: T) => unknown, _timeout?: number): ((...args: T) => void) & { cancel(): void; run(): void } {
	const fn = ((...args: T) => {
		void cb(...args);
	}) as ((...args: T) => void) & { cancel(): void; run(): void };
	fn.cancel = () => {};
	fn.run = () => {};
	return fn;
}

export function prepareFuzzySearch(q: string) {
	return (text: string) => (text.toLowerCase().includes(q.toLowerCase()) ? { score: 1, matches: [] } : null);
}

export function setIcon(): void {}

const FM_RE = /^---\n([\s\S]*?)\n?---\n?/;
const WIKILINK_G = /\[\[([^\]|#^]+)(?:[#^][^\]|]*)?(?:\|[^\]]*)?\]\]/g;

class Vault extends Events {
	readonly files = new Map<string, TAbstractFile>();
	readonly contents = new Map<string, string>();
	constructor(private readonly cache: MetadataCache) {
		super();
	}
	getAbstractFileByPath(p: string): TAbstractFile | null {
		return this.files.get(normalizePath(p)) ?? null;
	}
	getFileByPath(p: string): TFile | null {
		const f = this.getAbstractFileByPath(p);
		return f instanceof TFile ? f : null;
	}
	getMarkdownFiles(): TFile[] {
		return [...this.files.values()].filter((f): f is TFile => f instanceof TFile && f.extension === 'md');
	}
	async createFolder(p: string): Promise<TFolder> {
		const path = normalizePath(p);
		if (this.files.has(path)) throw new Error(`Já existe: ${path}`);
		const folder = new TFolder(path);
		this.attach(folder);
		return folder;
	}
	private attach(file: TAbstractFile): void {
		this.files.set(file.path, file);
		const parent = this.files.get(file.path.split('/').slice(0, -1).join('/'));
		if (parent instanceof TFolder) parent.children.push(file);
	}
	remove(file: TAbstractFile): void {
		this.files.delete(file.path);
		this.contents.delete(file.path);
		const parent = this.files.get(file.path.split('/').slice(0, -1).join('/'));
		if (parent instanceof TFolder) parent.children = parent.children.filter((f) => f !== file);
		this.trigger('delete', file);
	}
	async create(p: string, data: string): Promise<TFile> {
		const path = normalizePath(p);
		if (this.files.has(path)) throw new Error(`Arquivo já existe: ${path}`);
		const parent = path.split('/').slice(0, -1).join('/');
		if (parent && !this.files.has(parent)) throw new Error(`Pasta inexistente: ${parent}`);
		const file = new TFile(path);
		this.attach(file);
		this.contents.set(path, data);
		this.cache.index(file, data);
		this.trigger('create', file);
		return file;
	}
	async read(file: TFile): Promise<string> {
		return this.contents.get(file.path) ?? '';
	}
	async cachedRead(file: TFile): Promise<string> {
		return this.read(file);
	}
	async modify(file: TFile, data: string): Promise<void> {
		this.contents.set(file.path, data);
		this.cache.index(file, data);
		this.trigger('modify', file);
	}
	async append(file: TFile, data: string): Promise<void> {
		await this.modify(file, (this.contents.get(file.path) ?? '') + data);
	}
	async process(file: TFile, fn: (d: string) => string): Promise<string> {
		const out = fn(await this.read(file));
		await this.modify(file, out);
		return out;
	}
}

/** JSON (gravado pelo simulador) ou YAML simples "chave: valor" (gravado à mão pelo plugin). */
function parseFrontmatter(text: string): Record<string, unknown> {
	try {
		return JSON.parse(text || '{}') as Record<string, unknown>;
	} catch {
		const out: Record<string, unknown> = {};
		for (const line of text.split('\n')) {
			const m = /^([\w-]+):\s*(.*)$/.exec(line.trim());
			if (m) out[m[1] as string] = m[2];
		}
		return out;
	}
}

interface CacheEntry {
	frontmatter?: Record<string, unknown>;
}

class MetadataCache extends Events {
	private readonly entries = new Map<string, CacheEntry>();
	vault!: Vault;
	index(file: TFile, data: string): void {
		if (file.extension !== 'md') return;
		const m = FM_RE.exec(data);
		const entry: CacheEntry = {};
		if (m) entry.frontmatter = parseFrontmatter(m[1] ?? '');
		this.entries.set(file.path, entry);
		this.trigger('changed', file, data, entry);
	}
	getFileCache(file: TFile): CacheEntry | null {
		return this.entries.get(file.path) ?? null;
	}
	getFirstLinkpathDest(linkpath: string, _source: string): TFile | null {
		const lp = linkpath.replace(/\.md$/, '');
		for (const f of this.vault.getMarkdownFiles()) {
			if (f.path === lp + '.md' || f.basename === lp || f.path.endsWith('/' + lp + '.md')) return f;
		}
		return null;
	}
	fileToLinktext(file: TFile): string {
		return file.basename;
	}
	links(path: string): string[] {
		const data = this.vault.contents.get(path) ?? '';
		return [...data.matchAll(WIKILINK_G)].map((m) => m[1] ?? '');
	}
}

class FileManager {
	constructor(private readonly vault: Vault) {}
	async trashFile(file: TFile): Promise<void> {
		this.vault.remove(file);
	}
	async processFrontMatter(file: TFile, fn: (fm: Record<string, unknown>) => void): Promise<void> {
		const data = await this.vault.read(file);
		const m = FM_RE.exec(data);
		const fm = m ? (JSON.parse(m[1] ?? '{}') as Record<string, unknown>) : {};
		const body = m ? data.slice(m[0].length) : data;
		fn(fm);
		await this.vault.modify(file, `---\n${JSON.stringify(fm, null, 2)}\n---\n${body}`);
	}
}

class Workspace extends Events {
	activeFile: TFile | null = null;
	opened: string[] = [];
	private leaf: { id: number } = { id: 1 };
	private leafCount = 1;
	private readyCallbacks: Array<() => void> = [];
	onLayoutReady(cb: () => void): void {
		this.readyCallbacks.push(cb);
	}
	fireLayoutReady(): void {
		for (const cb of this.readyCallbacks) cb();
	}
	getActiveFile(): TFile | null {
		return this.activeFile;
	}
	getMostRecentLeaf(): { id: number } {
		return this.leaf;
	}
	getLeaf(newLeaf?: boolean) {
		if (newLeaf) this.leaf = { id: ++this.leafCount };
		return {
			openFile: async (f: TFile) => {
				this.activeFile = f;
				this.opened.push(f.path);
				this.trigger('file-open', f);
			},
		};
	}
	/** O simulador tem uma aba só: a da nota ativa. */
	iterateAllLeaves(cb: (leaf: unknown) => void): void {
		cb({ getViewState: () => ({ state: { file: this.activeFile?.path } }) });
	}
	getLeavesOfType(): unknown[] {
		return [];
	}
	getRightLeaf() {
		return { setViewState: async () => {} };
	}
	async revealLeaf(): Promise<void> {}
	async openLinkText(): Promise<void> {}
}

export class App {
	metadataCache = new MetadataCache();
	vault = new Vault(this.metadataCache);
	fileManager = new FileManager(this.vault);
	workspace = new Workspace();
	/** Armazenamento local desta máquina (não faz parte do cofre). */
	local = new Map<string, string>();
	loadLocalStorage(key: string): unknown {
		const v = this.local.get(key);
		return v === undefined ? null : JSON.parse(v);
	}
	saveLocalStorage(key: string, data: unknown): void {
		if (data === null) this.local.delete(key);
		else this.local.set(key, JSON.stringify(data));
	}
	constructor() {
		this.metadataCache.vault = this.vault;
	}
}

// ---------------------------------------------------------------------------
// Elementos e componentes de interface (encadeáveis)
// ---------------------------------------------------------------------------

export class FakeEl {
	children: FakeEl[] = [];
	text = '';
	classes = new Set<string>();
	attrs: Record<string, string> = {};
	listeners: Record<string, Listener[]> = {};
	rows = 0;
	constructor(public tag = 'div') {}
	private make(tag: string, o?: { cls?: string; text?: string; attr?: Record<string, string>; href?: string } | string): FakeEl {
		const el = new FakeEl(tag);
		if (typeof o === 'string') el.text = o;
		else if (o) {
			if (o.cls) o.cls.split(' ').forEach((c) => el.classes.add(c));
			if (o.text) el.text = o.text;
			if (o.attr) Object.assign(el.attrs, o.attr);
		}
		this.children.push(el);
		return el;
	}
	createDiv(o?: { cls?: string; text?: string } | string): FakeEl {
		return this.make('div', o);
	}
	createSpan(o?: { cls?: string; text?: string } | string): FakeEl {
		return this.make('span', o);
	}
	createEl(tag: string, o?: { cls?: string; text?: string; attr?: Record<string, string> }): FakeEl {
		return this.make(tag, o);
	}
	empty(): void {
		this.children = [];
	}
	addClass(...c: string[]): void {
		c.forEach((x) => this.classes.add(x));
	}
	removeClass(c: string): void {
		this.classes.delete(c);
	}
	toggleClass(c: string, on: boolean): void {
		if (on) this.classes.add(c);
		else this.classes.delete(c);
	}
	setAttr(k: string, v: string): void {
		this.attrs[k] = v;
	}
	setText(t: string): void {
		this.text = t;
	}
	addEventListener(ev: string, cb: Listener): void {
		(this.listeners[ev] ??= []).push(cb);
	}
	focus(): void {}
	remove(): void {}
	scrollTop = 0;
	click(ev: Partial<MouseEvent> = {}): void {
		for (const cb of this.listeners['click'] ?? []) cb({ preventDefault() {}, ctrlKey: false, metaKey: false, ...ev });
	}
	allText(): string {
		return [this.text, ...this.children.map((c) => c.allText())].filter(Boolean).join(' ');
	}
	find(cls: string): FakeEl[] {
		const out: FakeEl[] = this.classes.has(cls) ? [this] : [];
		for (const c of this.children) out.push(...c.find(cls));
		return out;
	}
}

/** Componente de controle: métodos conhecidos atuam no elemento; os demais apenas encadeiam. */
function component(el: FakeEl): Record<string, unknown> {
	const state: Record<string, unknown> = { inputEl: el, buttonEl: el, selectEl: el, toggleEl: el, extraSettingsEl: el };
	const known: Record<string, (...a: unknown[]) => void> = {
		setValue: (v) => (el.attrs['value'] = String(v)),
		setButtonText: (t) => (el.text = String(t)),
		setPlaceholder: (t) => (el.attrs['placeholder'] = String(t)),
		getValue: () => {},
		setTooltip: (t) => (el.attrs['aria-label'] = String(t)),
		onClick: (fn) => el.addEventListener('click', fn as Listener),
		onChange: (fn) => (state['_onChange'] = fn),
		addOption: (v, t) => el.createEl('option', { text: String(t), attr: { value: String(v) } }),
	};
	const proxy: Record<string, unknown> = new Proxy(state, {
		get(target, prop: string) {
			if (prop in target) return target[prop];
			if (prop === 'then') return undefined;
			return (...args: unknown[]) => {
				known[prop]?.(...args);
				return proxy;
			};
		},
	});
	return proxy;
}

export class Setting {
	settingEl: FakeEl;
	infoEl: FakeEl;
	nameEl: FakeEl;
	descEl: FakeEl;
	controlEl: FakeEl;
	constructor(containerEl: FakeEl) {
		this.settingEl = containerEl.createDiv({ cls: 'setting-item' });
		this.infoEl = this.settingEl.createDiv({ cls: 'setting-item-info' });
		this.nameEl = this.infoEl.createDiv({ cls: 'setting-item-name' });
		this.descEl = this.infoEl.createDiv({ cls: 'setting-item-description' });
		this.controlEl = this.settingEl.createDiv({ cls: 'setting-item-control' });
	}
	setName(t: string): this {
		this.nameEl.text = t;
		return this;
	}
	setDesc(t: string): this {
		this.descEl.text = t;
		return this;
	}
	setHeading(): this {
		this.settingEl.addClass('setting-item-heading');
		return this;
	}
	setClass(c: string): this {
		this.settingEl.addClass(c);
		return this;
	}
	private add(tag: string, cls: string, cb: (c: unknown) => void): this {
		cb(component(this.controlEl.createEl(tag, { cls })));
		return this;
	}
	addText(cb: (c: unknown) => void): this {
		return this.add('input', 'ric-input', cb);
	}
	addTextArea(cb: (c: unknown) => void): this {
		return this.add('textarea', 'ric-input', cb);
	}
	addDropdown(cb: (c: unknown) => void): this {
		return this.add('select', 'dropdown', cb);
	}
	addToggle(cb: (c: unknown) => void): this {
		return this.add('div', 'checkbox-container', cb);
	}
	addButton(cb: (c: unknown) => void): this {
		return this.add('button', 'mod-button', cb);
	}
	addExtraButton(cb: (c: unknown) => void): this {
		return this.add('div', 'extra-setting-button', cb);
	}
}

export const notices: string[] = [];
export class Notice {
	constructor(msg: string) {
		notices.push(msg);
	}
}

export class Component {
	private kids: Component[] = [];
	private loaded = false;
	registerEvent(): void {}
	register(): void {}
	addChild<T extends Component>(c: T): T {
		this.kids.push(c);
		if (this.loaded) c.load();
		return c;
	}
	removeChild<T extends Component>(c: T): T {
		c.unload();
		return c;
	}
	load(): void {
		this.loaded = true;
		this.onload();
	}
	unload(): void {
		this.loaded = false;
	}
	onload(): void {}
}

export const Platform = { isDesktopApp: true, resourcePathPrefix: 'app://teste/' };
export const requireApiVersion = (): boolean => true;
export class FileSystemAdapter {}
export const requestUrl = async (): Promise<never> => Promise.reject(new Error('sem rede no simulador'));
export const loadPdfJs = async (): Promise<unknown> => ({});
export class MarkdownRenderer {
	static async render(_app: App, md: string, el: FakeEl): Promise<void> {
		el.createEl('a', { text: md });
	}
}

export const openedModals: Modal[] = [];
export class Modal {
	isOpen = false;
	contentEl = new FakeEl();
	modalEl = new FakeEl();
	titleEl = new FakeEl();
	title = '';
	constructor(public app: App) {}
	open(): void {
		this.isOpen = true;
		openedModals.push(this);
		void (this as unknown as { onOpen?: () => void }).onOpen?.();
	}
	close(): void {
		if (!this.isOpen) return;
		this.isOpen = false;
		(this as unknown as { onClose?: () => void }).onClose?.();
	}
	setTitle(t: string): this {
		this.title = t;
		return this;
	}
}

export class SuggestModal<T> extends Modal {
	limit = 50;
	emptyStateText = '';
	setPlaceholder(): void {}
	setInstructions(): void {}
	onClose(): void {}
	declare readonly _t?: T;
}
export class FuzzySuggestModal<T> extends SuggestModal<T> {}

export class ItemView extends Component {
	contentEl = new FakeEl();
	constructor(public leaf: unknown) {
		super();
	}
}
export class MarkdownRenderChild extends Component {
	constructor(public containerEl: FakeEl) {
		super();
	}
}
export class MarkdownView {
	file: TFile | null = null;
}
export class PluginSettingTab {
	containerEl = new FakeEl();
	constructor(
		public app: App,
		public plugin: unknown,
	) {}
}

export class Plugin extends Component {
	commands = new Map<string, Record<string, unknown>>();
	views: string[] = [];
	codeBlocks: string[] = [];
	data: unknown = null;
	constructor(
		public app: App,
		public manifest: { version: string; id: string },
	) {
		super();
	}
	addCommand(c: Record<string, unknown>): Record<string, unknown> {
		const id = c['id'] as string;
		if (this.commands.has(id)) throw new Error(`Comando duplicado: ${id}`);
		this.commands.set(id, c);
		return c;
	}
	registerView(type: string): void {
		this.views.push(type);
	}
	registerMarkdownCodeBlockProcessor(lang: string): void {
		this.codeBlocks.push(lang);
	}
	addRibbonIcon(): FakeEl {
		return new FakeEl();
	}
	addSettingTab(): void {}
	async loadData(): Promise<unknown> {
		return this.data;
	}
	async saveData(d: unknown): Promise<void> {
		this.data = JSON.parse(JSON.stringify(d));
	}
}
