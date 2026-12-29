import { type App, Notice, Platform } from 'obsidian';

/** Partes do Electron e do Node usadas no aplicativo de computador (ausentes no celular). */
interface ElectronBridge {
	webUtils?: { getPathForFile(file: File): string };
	shell?: { openPath(path: string): Promise<string>; showItemInFolder(path: string): void };
	remote?: { dialog?: { showOpenDialog(options: { properties: string[] }): Promise<{ canceled: boolean; filePaths: string[] }> } };
}
interface NodeFs {
	promises: { stat(path: string): Promise<{ isDirectory(): boolean }> };
}

function load<T>(id: string): T | undefined {
	if (!Platform.isDesktopApp) return undefined;
	try {
		return (window as unknown as { require?: (id: string) => T }).require?.(id);
	} catch {
		return undefined;
	}
}

/** Caminho completo de um arquivo escolhido no seletor do sistema. */
export function pathOf(file: File): string {
	return load<ElectronBridge>('electron')?.webUtils?.getPathForFile(file) ?? (file as unknown as { path?: string }).path ?? '';
}

const PROGRAMS = /\.(exe|com|bat|cmd|msi|scr|ps1|vbe?|vbs|jse?|wsf|hta|lnk|reg|jar|app|sh|command|desktop)$/i;

/**
 * Abre um arquivo no programa padrão. Usa o caminho do sistema, e não o endereço
 * file://, porque o Windows pode trocar os acentos de um endereço codificado.
 */
export async function openFile(path: string, uri: string): Promise<void> {
	const shell = load<ElectronBridge>('electron')?.shell;
	if (!shell) {
		window.open(uri);
		return;
	}
	if (PROGRAMS.test(path)) {
		shell.showItemInFolder(path);
		new Notice('Por segurança, programas não são abertos daqui: a pasta do arquivo foi mostrada.');
		return;
	}
	const error = await shell.openPath(path);
	if (error) new Notice(`Não foi possível abrir ${path}. Verifique se o arquivo existe e se o disco ou a pasta de rede está conectado.`);
}

export function canPickFolder(): boolean {
	return !!load<ElectronBridge>('electron')?.remote?.dialog;
}

export async function pickFolder(): Promise<string | null> {
	const result = await load<ElectronBridge>('electron')?.remote?.dialog?.showOpenDialog({ properties: ['openDirectory'] });
	return result && !result.canceled ? (result.filePaths[0] ?? null) : null;
}

/** Diz se a pasta existe agora; null quando não há como verificar. */
export async function folderExists(path: string): Promise<boolean | null> {
	const fs = load<NodeFs>('fs');
	if (!fs) return null;
	try {
		return (await fs.promises.stat(path)).isDirectory();
	} catch {
		return false;
	}
}

interface SettingsWindow {
	setting?: { open?(): void; openTabById?(id: string): unknown };
}

/** Abre as configurações do plugin; devolve false se o Obsidian não oferecer essa função. */
export function openPluginSettings(app: App, id: string): boolean {
	const { setting } = app as unknown as SettingsWindow;
	if (!setting?.open || !setting.openTabById) return false;
	setting.open();
	setting.openTabById(id);
	return true;
}
