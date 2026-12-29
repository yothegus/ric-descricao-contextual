/** Ponto de entrada da bancada: cria o cofre simulado, carrega o plugin e expõe `ric` ao roteiro. */
import { App, MarkdownView, lab } from 'obsidian';
import RicPlugin from '../../src/main';

window.addEventListener('error', (e) => (lab as any).errors.push(e.message));
window.addEventListener('unhandledrejection', (e) => (lab as any).errors.push(String((e as any).reason?.message ?? (e as any).reason)));

(window as any).ric = {
	lab,
	async start(notes: Record<string, string>, settings: Record<string, unknown> = {}) {
		const app: any = new App();
		for (const p of Object.keys(notes)) { const parts = p.split('/').slice(0, -1); let c = ''; for (const x of parts) { c = c ? `${c}/${x}` : x; if (!app.vault.files.has(c)) await app.vault.createFolder(c); } await app.vault.create(p, notes[p]); }
		const plugin: any = new (RicPlugin as any)(app, { version: 'teste', id: 'ric-descricao-contextual' });
		plugin.stored = settings;
		await plugin.onload();
		app.workspace.fireLayoutReady();
		this.app = app; this.plugin = plugin;
		await new Promise((r) => setTimeout(r, 120));
	},
	available(id: string): boolean {
		const c = this.plugin.commands.get(id);
		if (c.checkCallback) return !!c.checkCallback(true);
		if (c.editorCheckCallback) return !!c.editorCheckCallback(true, this.editor(), this.mdView());
		return true;
	},
	editor() { const app = this.app; return { getValue: () => app.vault.data.get(app.workspace.activeFile.path), replaceSelection: (t: string) => { const f = app.workspace.activeFile; void app.vault.modify(f, app.vault.data.get(f.path) + t); } }; },
	mdView() { const v: any = new (MarkdownView as any)(); v.file = this.app.workspace.activeFile; return v; },
	run(id: string) { const c = this.plugin.commands.get(id); if (!this.available(id)) throw new Error(`comando ${id} indisponível`); if (c.checkCallback) c.checkCallback(false); else if (c.editorCheckCallback) c.editorCheckCallback(false, this.editor(), this.mdView()); else void c.callback(); },
	async openPath(p: string) { await this.app.workspace.getLeaf(false).openFile(this.app.vault.getFileByPath(p)); },
	paths(): string[] { return [...this.app.vault.data.keys()]; },
	read(p: string): string { return this.app.vault.data.get(p); },
	commands(): string[] { return [...this.plugin.commands.keys()]; },
};
