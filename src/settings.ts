import { type App, Notice, Platform, PluginSettingTab, Setting, type SettingDefinitionItem, normalizePath } from 'obsidian';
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

type ToggleKey = { [K in keyof RicSettings]: RicSettings[K] extends boolean ? K : never }[keyof RicSettings];

interface SettingRow {
	name: string;
	desc?: string;
	/** Outras palavras que levam à configuração na busca. */
	aliases?: string[];
	render: (setting: Setting) => void;
}

const IRI_BASE_RE = /^([a-z][a-z0-9+.-]*):\S*$/i;

export class RicSettingTab extends PluginSettingTab {
	constructor(
		app: App,
		private readonly plugin: RicPlugin,
	) {
		super(app, plugin);
	}

	/** Obsidian 1.13 ou mais recente: a mesma lista alimenta a aba e a busca nas configurações. */
	getSettingDefinitions(): SettingDefinitionItem[] {
		return this.groups().map(({ heading, items }) => ({ type: 'group' as const, heading, items }));
	}

	/** Versões anteriores à 1.13, que não conhecem a lista de definições. */
	display(): void {
		const { containerEl } = this;
		containerEl.empty();
		for (const { heading, items } of this.groups()) {
			if (heading) new Setting(containerEl).setName(heading).setHeading();
			for (const { name, desc, render } of items) {
				const setting = new Setting(containerEl).setName(name);
				if (desc) setting.setDesc(desc);
				render(setting);
			}
		}
	}

	private groups(): Array<{ heading?: string; items: SettingRow[] }> {
		return [
			{ items: [this.text('actor', 'Responsável pela descrição', 'Nome registrado como autor de cada ação na cadeia de custódia.', 'Nome do(a) arquivista')] },
			{
				heading: 'Organização no cofre',
				items: [
					{
						name: 'Pasta raiz',
						desc: 'Pasta onde as entidades, relatórios, exportações e o registro de custódia são criados. Alterá-la não move notas existentes; o registro de custódia passa a ser mantido no novo local.',
						render: (setting) => void setting.addText((t) => t.setValue(this.plugin.settings.rootFolder).onChange((v) => this.changeRoot(v))),
					},
					this.toggle('useSubfolders', 'Subpastas por tipo de entidade', 'Uma subpasta por grupo: recursos documentais, instanciações, agentes, datas, lugares, relações e vocabulários.'),
					this.toggle('insertCard', 'Inserir ficha contextual nas notas novas', 'Bloco que exibe atributos e relações (inclusive as recebidas) no modo de leitura.'),
					this.toggle('addClassTag', 'Etiqueta de classe', 'Acrescenta a etiqueta ric/<Classe> às notas novas (útil para cores no grafo).'),
				],
			},
			{
				heading: 'Janela da entidade',
				items: [
					this.toggle(
						'viewOnFileOpen',
						'Abrir a janela ao abrir uma entidade',
						'Ao abrir uma nota de entidade (explorador, link, busca), exibe a janela da entidade em modo de leitura. Trocar de aba não reabre a janela.',
					),
					this.toggle(
						'viewOnClick',
						'Clique em entidade abre a janela',
						'Vale para o painel de contexto, a ficha e a própria janela. Com a tecla de controle (ou comando) pressionada, o clique abre a nota.',
					),
					this.toggle('openFormOnCreate', 'Abrir o formulário ao criar'),
					this.toggle('showAdvanced', 'Mostrar propriedades técnicas do RiC-O', 'Inclui proxies, propriedades transitivas e internas das relações n-árias nos seletores.'),
				],
			},
			{
				heading: 'Raízes externas dos objetos digitais',
				items: [
					{
						name: 'Pastas do acervo neste computador',
						aliases: ['raiz externa', 'raiz padrão', 'objeto digital', 'caminho'],
						render: (setting) => {
							// a lista muda de tamanho: ocupa a linha inteira e se redesenha sozinha
							setting.settingEl.empty();
							setting.settingEl.addClass('ric-roots-host');
							this.displayRoots(setting.settingEl.createDiv({ cls: 'ric-roots' }));
						},
					},
				],
			},
			{
				heading: 'Exportação RiC-O',
				items: [
					{
						name: 'Base de IRI',
						desc: 'Prefixo dos identificadores exportados, seguido do UUID da entidade. Ex.: urn:uuid: ou https://arquivo.exemplo.br/id/',
						render: (setting) => void setting.addText((t) => t.setValue(this.plugin.settings.baseIri).onChange((v) => this.changeBaseIri(v))),
					},
					this.text('descriptionLang', 'Idioma das descrições', 'Etiqueta BCP 47 aplicada aos textos (ex. pt-BR). Deixe vazio para não etiquetar.'),
					this.toggle('includeInverses', 'Exportar relações inversas', 'Ex.: além de "documento tem criador agente", exporta "agente é criador de documento".'),
					this.toggle(
						'deriveShortcuts',
						'Derivar atalhos das relações qualificadas',
						'Gera, a partir de cada relação n-ária, a propriedade direta correspondente (cadeias de propriedades do RiC-O).',
					),
					this.toggle('includeLabels', 'Exportar rdfs:label'),
				],
			},
			{
				heading: 'Cadeia de custódia',
				items: [
					this.toggle('custodyEnabled', 'Registrar ações', 'Registro encadeado por SHA-256 de criação, descrição, relações, renomeações, exclusões, importações e exportações.'),
					this.toggle('trackDirectEdits', 'Registrar edições diretas', 'Também registra alterações feitas diretamente na nota (painel de propriedades ou editor).'),
					this.toggle('askReason', 'Solicitar justificativa', 'Pede o motivo da alteração ao salvar o formulário de descrição.'),
				],
			},
		];
	}

	private toggle(key: ToggleKey, name: string, desc?: string): SettingRow {
		return {
			name,
			desc,
			render: (setting) =>
				void setting.addToggle((t) =>
					t.setValue(this.plugin.settings[key]).onChange(async (v) => {
						this.plugin.settings[key] = v;
						await this.plugin.saveSettings();
					}),
				),
		};
	}

	private text(key: 'actor' | 'descriptionLang', name: string, desc: string, placeholder = ''): SettingRow {
		return {
			name,
			desc,
			render: (setting) =>
				void setting.addText((t) =>
					t
						.setPlaceholder(placeholder)
						.setValue(this.plugin.settings[key])
						.onChange(async (v) => {
							this.plugin.settings[key] = v.trim();
							await this.plugin.saveSettings();
						}),
				),
		};
	}

	private async changeRoot(value: string): Promise<void> {
		const s = this.plugin.settings;
		const clean = normalizePath(value.trim() || DEFAULT_SETTINGS.rootFolder);
		if (clean === s.rootFolder) return;
		s.rootFolder = clean;
		s.custodyAnchor = null;
		this.plugin.custody.reset();
		await this.plugin.saveSettings();
	}

	private async changeBaseIri(value: string): Promise<void> {
		const iri = value.trim();
		if (!IRI_BASE_RE.test(iri)) {
			new Notice('Base de IRI inválida: use um esquema seguido de ":" (ex. urn:uuid: ou https://…/).');
			return;
		}
		this.plugin.settings.baseIri = iri;
		await this.plugin.saveSettings();
	}

	/** Raízes externas: nomes do cofre e pasta de cada um neste computador. */
	private displayRoots(el: HTMLElement): void {
		const { roots } = this.plugin;
		const redraw = () => this.displayRoots(el);
		const fail = (err: unknown) => new Notice(err instanceof Error ? err.message : String(err));
		el.empty();
		el.createDiv({
			cls: 'ric-roots-help',
			text: 'Pastas fora do cofre com os arquivos do acervo. A nota guarda um nome curto e o caminho a partir dele, como acervo:fotos/1970/catedral.jpg. Usar raízes é opcional.',
		});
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
