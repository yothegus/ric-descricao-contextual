import { type App, Notice, Platform, PluginSettingTab, Setting, normalizePath } from 'obsidian';
import { cleanAddress } from './core/digital-object';
import { isValidRootName, readRootDir } from './core/external-roots';
import type RicPlugin from './main';
import { ROOTS_HELP } from './services/external-roots';
import { canPickFolder, folderExists, pickFolder } from './ui/desktop';
import { choose } from './ui/pickers';

export interface RicSettings {
	/** Pasta raiz das entidades, relatórios, exportações e registro de custódia. */
	rootFolder: string;
	/** Organizar as entidades em subpastas por tipo (Recursos documentais, Agentes…). */
	useSubfolders: boolean;
	/** Base dos IRIs das entidades na exportação (ex. "urn:uuid:" ou "https://arquivo.exemplo.br/id/"). */
	baseIri: string;
	/** Etiqueta de idioma (BCP 47) dos textos descritivos. */
	descriptionLang: string;
	/** Responsável pela descrição, registrado na cadeia de custódia. */
	actor: string;
	includeInverses: boolean;
	deriveShortcuts: boolean;
	includeLabels: boolean;
	/** Inserir o bloco ```ric-ficha``` nas notas novas. */
	insertCard: boolean;
	/** Acrescentar a etiqueta ric/<Classe> às notas novas. */
	addClassTag: boolean;
	/** Abrir o formulário de descrição logo após criar uma entidade. */
	openFormOnCreate: boolean;
	/** Exibir a janela de visualização ao abrir uma nota de entidade. */
	viewOnFileOpen: boolean;
	/** Clique em entidades (painel, ficha, janela) abre a janela em vez da nota. */
	viewOnClick: boolean;
	/** Mostrar propriedades técnicas do RiC-O (proxies, transitivas) nos seletores. */
	showAdvanced: boolean;
	/** Nomes das raízes externas. A pasta de cada uma fica só no armazenamento local do computador. */
	externalRoots: string[];
	/** Raiz dos caminhos simples, sem prefixo; vazio, eles não são aceitos. */
	defaultRoot: string;
	custodyEnabled: boolean;
	trackDirectEdits: boolean;
	askReason: boolean;
	/** Última entrada conhecida da cadeia (detecta truncamento do registro). */
	custodyAnchor: { seq: number; hash: string } | null;
}

export const DEFAULT_SETTINGS: RicSettings = {
	rootFolder: 'RiC',
	useSubfolders: true,
	baseIri: 'urn:uuid:',
	descriptionLang: 'pt-BR',
	actor: '',
	includeInverses: true,
	deriveShortcuts: true,
	includeLabels: true,
	insertCard: true,
	addClassTag: true,
	openFormOnCreate: true,
	viewOnFileOpen: true,
	viewOnClick: true,
	showAdvanced: false,
	externalRoots: [],
	defaultRoot: '',
	custodyEnabled: true,
	trackDirectEdits: true,
	askReason: false,
	custodyAnchor: null,
};

const IRI_BASE_RE = /^([a-z][a-z0-9+.-]*):\S*$/i;

export class RicSettingTab extends PluginSettingTab {
	constructor(
		app: App,
		private readonly plugin: RicPlugin,
	) {
		super(app, plugin);
	}

	display(): void {
		const { containerEl } = this;
		containerEl.empty();
		const s = this.plugin.settings;
		const save = async () => this.plugin.saveSettings();

		new Setting(containerEl)
			.setName('Responsável pela descrição')
			.setDesc('Nome registrado como autor de cada ação na cadeia de custódia.')
			.addText((t) =>
				t
					.setPlaceholder('Nome do(a) arquivista')
					.setValue(s.actor)
					.onChange(async (v) => {
						s.actor = v.trim();
						await save();
					}),
			);

		new Setting(containerEl).setName('Organização no cofre').setHeading();
		new Setting(containerEl)
			.setName('Pasta raiz')
			.setDesc('Pasta onde as entidades, relatórios, exportações e o registro de custódia são criados. Alterá-la não move notas existentes; o registro de custódia passa a ser mantido no novo local.')
			.addText((t) =>
				t.setValue(s.rootFolder).onChange(async (v) => {
					const clean = normalizePath(v.trim() || DEFAULT_SETTINGS.rootFolder);
					if (clean === s.rootFolder) return;
					s.rootFolder = clean;
					s.custodyAnchor = null;
					this.plugin.custody.reset();
					await save();
				}),
			);
		new Setting(containerEl)
			.setName('Subpastas por tipo de entidade')
			.setDesc('Uma subpasta por grupo: recursos documentais, instanciações, agentes, datas, lugares, relações e vocabulários.')
			.addToggle((t) =>
				t.setValue(s.useSubfolders).onChange(async (v) => {
					s.useSubfolders = v;
					await save();
				}),
			);
		new Setting(containerEl)
			.setName('Inserir ficha contextual nas notas novas')
			.setDesc('Bloco que exibe atributos e relações (inclusive as recebidas) no modo de leitura.')
			.addToggle((t) =>
				t.setValue(s.insertCard).onChange(async (v) => {
					s.insertCard = v;
					await save();
				}),
			);
		new Setting(containerEl)
			.setName('Etiqueta de classe')
			.setDesc('Acrescenta a etiqueta ric/<Classe> às notas novas (útil para cores no grafo).')
			.addToggle((t) =>
				t.setValue(s.addClassTag).onChange(async (v) => {
					s.addClassTag = v;
					await save();
				}),
			);
		new Setting(containerEl).setName('Janela da entidade').setHeading();
		new Setting(containerEl)
			.setName('Abrir a janela ao abrir uma entidade')
			.setDesc('Ao abrir uma nota de entidade (explorador, link, busca), exibe a janela da entidade em modo de leitura. Trocar de aba não reabre a janela.')
			.addToggle((t) =>
				t.setValue(s.viewOnFileOpen).onChange(async (v) => {
					s.viewOnFileOpen = v;
					await save();
				}),
			);
		new Setting(containerEl)
			.setName('Clique em entidade abre a janela')
			.setDesc('Vale para o painel de contexto, a ficha e a própria janela. Com a tecla de controle (ou comando) pressionada, o clique abre a nota.')
			.addToggle((t) =>
				t.setValue(s.viewOnClick).onChange(async (v) => {
					s.viewOnClick = v;
					await save();
				}),
			);
		new Setting(containerEl)
			.setName('Abrir o formulário ao criar')
			.addToggle((t) =>
				t.setValue(s.openFormOnCreate).onChange(async (v) => {
					s.openFormOnCreate = v;
					await save();
				}),
			);
		new Setting(containerEl)
			.setName('Mostrar propriedades técnicas do RiC-O')
			.setDesc('Inclui proxies, propriedades transitivas e internas das relações n-árias nos seletores.')
			.addToggle((t) =>
				t.setValue(s.showAdvanced).onChange(async (v) => {
					s.showAdvanced = v;
					await save();
				}),
			);

		this.displayRoots(containerEl.createDiv({ cls: 'ric-roots' }));

		new Setting(containerEl).setName('Exportação RiC-O').setHeading();
		new Setting(containerEl)
			.setName('Base de IRI')
			.setDesc('Prefixo dos identificadores exportados, seguido do UUID da entidade. Ex.: urn:uuid: ou https://arquivo.exemplo.br/id/')
			.addText((t) =>
				t.setValue(s.baseIri).onChange(async (v) => {
					const value = v.trim();
					if (!IRI_BASE_RE.test(value)) {
						new Notice('Base de IRI inválida: use um esquema seguido de ":" (ex. urn:uuid: ou https://…/).');
						return;
					}
					s.baseIri = value;
					await save();
				}),
			);
		new Setting(containerEl)
			.setName('Idioma das descrições')
			.setDesc('Etiqueta BCP 47 aplicada aos textos (ex. pt-BR). Deixe vazio para não etiquetar.')
			.addText((t) =>
				t.setValue(s.descriptionLang).onChange(async (v) => {
					s.descriptionLang = v.trim();
					await save();
				}),
			);
		new Setting(containerEl)
			.setName('Exportar relações inversas')
			.setDesc('Ex.: além de "documento tem criador agente", exporta "agente é criador de documento".')
			.addToggle((t) =>
				t.setValue(s.includeInverses).onChange(async (v) => {
					s.includeInverses = v;
					await save();
				}),
			);
		new Setting(containerEl)
			.setName('Derivar atalhos das relações qualificadas')
			.setDesc('Gera, a partir de cada relação n-ária, a propriedade direta correspondente (cadeias de propriedades do RiC-O).')
			.addToggle((t) =>
				t.setValue(s.deriveShortcuts).onChange(async (v) => {
					s.deriveShortcuts = v;
					await save();
				}),
			);
		new Setting(containerEl)
			.setName('Exportar rdfs:label')
			.addToggle((t) =>
				t.setValue(s.includeLabels).onChange(async (v) => {
					s.includeLabels = v;
					await save();
				}),
			);

		new Setting(containerEl).setName('Cadeia de custódia').setHeading();
		new Setting(containerEl)
			.setName('Registrar ações')
			.setDesc('Registro encadeado por SHA-256 de criação, descrição, relações, renomeações, exclusões e exportações.')
			.addToggle((t) =>
				t.setValue(s.custodyEnabled).onChange(async (v) => {
					s.custodyEnabled = v;
					await save();
				}),
			);
		new Setting(containerEl)
			.setName('Registrar edições diretas')
			.setDesc('Também registra alterações feitas diretamente na nota (painel de propriedades ou editor).')
			.addToggle((t) =>
				t.setValue(s.trackDirectEdits).onChange(async (v) => {
					s.trackDirectEdits = v;
					await save();
				}),
			);
		new Setting(containerEl)
			.setName('Solicitar justificativa')
			.setDesc('Pede o motivo da alteração ao salvar o formulário de descrição.')
			.addToggle((t) =>
				t.setValue(s.askReason).onChange(async (v) => {
					s.askReason = v;
					await save();
				}),
			);
	}

	/** Raízes externas: nomes do cofre e pasta de cada um neste computador. */
	private displayRoots(el: HTMLElement): void {
		const { roots } = this.plugin;
		const redraw = () => this.displayRoots(el);
		const fail = (err: unknown) => new Notice(err instanceof Error ? err.message : String(err));
		el.empty();
		new Setting(el)
			.setName('Raízes externas dos objetos digitais')
			.setHeading()
			.setDesc('Pastas fora do cofre com os arquivos do acervo. A nota guarda um nome curto e o caminho a partir dele, como acervo:fotos/1970/catedral.jpg. Usar raízes é opcional.');
		el.createDiv({ cls: 'ric-roots-help', text: ROOTS_HELP });
		if (!Platform.isDesktopApp) {
			el.createDiv({ cls: 'ric-muted', text: 'As pastas são informadas no aplicativo de computador.' });
			return;
		}
		if (!roots.supported()) {
			el.createDiv({ cls: 'ric-object-warning', text: 'As raízes externas precisam do Obsidian 1.8.7 ou mais recente.' });
			return;
		}

		const usage = roots.usage(this.plugin.index.getGraph().described().flatMap((e) => e.objects));
		const dirs = roots.dirs();
		// inclui os nomes usados nas notas: num computador novo, falta só informar as pastas
		const names = [...new Set([...roots.names(), ...usage.keys()])];
		for (const name of names) {
			const row = new Setting(el).setName(`${name}:`);
			row.settingEl.addClass('ric-root');
			this.folderField(row, name, dirs.get(name) ?? '', (dir) => {
				try {
					roots.setDir(name, dir);
					void roots.declare(name).catch(fail);
				} catch (err) {
					fail(err);
				}
			});
			row.addExtraButton((b) =>
				b
					.setIcon('trash-2')
					.setTooltip('Remover raiz')
					.onClick(async () => {
						const used = usage.get(name) ?? 0;
						if (used) {
							const answer = await choose(
								this.app,
								'Remover raiz externa',
								`${used} endereço(s) nas notas usam “${name}:”. As notas não mudam, mas esses arquivos deixam de abrir até a raiz ser informada de novo.`,
								[
									{ id: 'manter', label: 'Manter' },
									{ id: 'remover', label: 'Remover', style: 'warning' },
								],
							);
							if (answer !== 'remover') return;
						}
						await roots.remove(name).catch(fail);
						redraw();
					}),
			);
		}

		let newName = '';
		let newDir = '';
		const add = new Setting(el).setName('Nova raiz');
		add.settingEl.addClass('ric-root');
		add.addText((t) => {
			t.setPlaceholder('Nome curto').onChange((v) => (newName = v.trim().replace(/:$/, '').toLowerCase()));
			t.inputEl.addClass('ric-root-name');
		});
		this.folderField(add, '', '', (dir) => (newDir = dir));
		add.addButton((b) =>
			b.setButtonText('Adicionar').onClick(async () => {
				if (!isValidRootName(newName)) {
					new Notice('Nome inválido ou reservado. Use de 2 a 31 letras sem acento, números, hífen ou sublinhado, começando por letra.');
					return;
				}
				if (names.includes(newName)) {
					new Notice(`A raiz “${newName}” já existe.`);
					return;
				}
				try {
					if (newDir) roots.setDir(newName, newDir);
					await roots.declare(newName);
				} catch (err) {
					fail(err);
				}
				redraw();
			}),
		);

		if (!names.length) return;
		new Setting(el)
			.setName('Raiz padrão')
			.setDesc('Usada quando o endereço na nota não tem nome de raiz, como fotos/1970/catedral.jpg. O plugin sempre grava com o nome.')
			.addDropdown((d) => {
				d.addOption('', 'Nenhuma');
				for (const name of names) d.addOption(name, name);
				d.setValue(roots.defaultRoot() ?? '').onChange((v) => void roots.setDefault(v).catch(fail));
			});
	}

	/** Campo da pasta, com o que ela significa neste computador. */
	private folderField(row: Setting, name: string, initial: string, save: (dir: string) => void): void {
		let last = 0;
		const describe = async (dir: string) => {
			const turn = ++last;
			if (!dir) {
				row.setDesc(name ? 'Sem pasta neste computador: os arquivos desta raiz não abrem aqui.' : 'Nome curto usado nas notas e pasta neste computador (ex.: Z:\\Acervo, \\\\SERVIDOR\\Acervo ou /mnt/acervo).');
				return;
			}
			const example = this.plugin.roots.example('raiz', dir);
			if (!example) {
				row.setDesc('Caminho não reconhecido. Use o caminho completo da pasta.');
				return;
			}
			const text = `${name || 'nome'}:foto.jpg abre ${example}`;
			row.setDesc(text);
			const exists = await folderExists(dir);
			if (turn === last && exists !== null) row.setDesc(`${text} · ${exists ? 'pasta encontrada' : 'pasta não encontrada agora'}`);
		};
		const accept = (value: string) => {
			const dir = cleanAddress(value);
			void describe(dir);
			if (!dir || readRootDir(dir)) save(dir);
		};
		row.addText((t) => {
			t.setPlaceholder('Pasta neste computador').setValue(initial).onChange(accept);
			t.inputEl.setAttr('aria-label', name ? `Pasta de ${name} neste computador` : 'Pasta da nova raiz neste computador');
			if (!canPickFolder()) return;
			row.addButton((b) =>
				b.setButtonText('Escolher pasta…').onClick(async () => {
					const dir = await pickFolder();
					if (!dir) return;
					t.setValue(dir);
					accept(dir);
				}),
			);
		});
		void describe(initial);
	}
}
