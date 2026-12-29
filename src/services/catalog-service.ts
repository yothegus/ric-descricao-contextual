import { type App, TFile, normalizePath } from 'obsidian';
import { DESCRIPTION_STATUSES, displayName } from '../core/model';
import type { Ontology } from '../ontology/ontology';
import { CLASS_GROUPS } from '../ontology/profiles';
import type { EntityIndex } from './entity-index';
import type { EntityRepository } from './repository';

export type CatalogKind = 'bases' | 'painel' | 'quadro';

/**
 * Integrações com o ecossistema do Obsidian: catálogo em Bases (núcleo),
 * painel de consultas Dataview/Tasks e quadro Kanban do fluxo de descrição (mantido
 * em dia com a propriedade ric_status por BoardSync).
 */
export class CatalogService {
	constructor(
		private readonly app: App,
		private readonly ontology: Ontology,
		private readonly index: EntityIndex,
		private readonly repo: EntityRepository,
	) {}

	boardPath(): string {
		return normalizePath(`${this.repo.root()}/Fluxo de descrição.md`);
	}

	/** Caminho e conteúdo do arquivo gerado, sem gravar. */
	document(kind: CatalogKind): { path: string; content: string } {
		if (kind === 'bases') return this.base();
		return kind === 'painel' ? this.dashboard() : this.board();
	}

	/** Cria o arquivo ou substitui o conteúdo do que já existe. */
	async write(kind: CatalogKind): Promise<TFile> {
		const { path, content } = this.document(kind);
		await this.repo.ensureFolder(path.split('/').slice(0, -1).join('/'));
		const existing = this.app.vault.getFileByPath(path);
		if (!existing) return this.app.vault.create(path, content);
		await this.app.vault.process(existing, () => content);
		return existing;
	}

	// ------------------------------------------------------------------ Bases

	private base(): { path: string; content: string } {
		const root = this.repo.root();
		const q = (s: string) => JSON.stringify(s);
		const classFilter = (classes: string[]) => ['      or:', ...classes.map((c) => `        - ${q(`ric_class == "${c}"`)}`)].join('\n');
		const records = CLASS_GROUPS.find((g) => g.id === 'records')?.classes ?? [];
		const agents = CLASS_GROUPS.find((g) => g.id === 'agents')?.classes ?? [];
		const yaml = `filters:
  and:
    - ${q(`file.inFolder("${root}")`)}
    - ${q('file.hasProperty("ric_class")')}
properties:
  ric_class:
    displayName: Classe RiC
  ric_status:
    displayName: Estado da descrição
  rico_identifier:
    displayName: Identificador
  rico_name:
    displayName: Nome
  rico_beginningDate:
    displayName: Data inicial
  rico_endDate:
    displayName: Data final
  rico_creationDate:
    displayName: Data de produção
  rico_hasCreator:
    displayName: Produtor
  rico_isOrWasIncludedIn:
    displayName: Incluído em
  rico_hasCarrierType:
    displayName: Tipo de suporte
  rico_isOrWasInstantiationOf:
    displayName: Instanciação de
  ric_objetos_digitais:
    displayName: Objetos digitais
views:
  - type: table
    name: Todas as entidades
    groupBy:
      property: note.ric_class
      direction: ASC
    order:
      - file.name
      - note.ric_class
      - note.rico_identifier
      - note.ric_status
  - type: table
    name: Recursos documentais
    filters:
${classFilter(records)}
    order:
      - file.name
      - note.ric_class
      - note.rico_identifier
      - note.rico_beginningDate
      - note.rico_endDate
      - note.rico_creationDate
      - note.rico_hasCreator
      - note.rico_isOrWasIncludedIn
      - note.ric_status
  - type: table
    name: Agentes
    filters:
${classFilter(agents)}
    order:
      - file.name
      - note.ric_class
      - note.rico_beginningDate
      - note.rico_endDate
  - type: table
    name: Instanciações
    filters:
${classFilter(['Instantiation'])}
    order:
      - file.name
      - note.rico_identifier
      - note.rico_hasCarrierType
      - note.rico_isOrWasInstantiationOf
      - note.ric_objetos_digitais
`;
		return { path: normalizePath(`${root}/Catálogo RiC.base`), content: yaml };
	}

	// --------------------------------------------------------------- Dataview

	private dashboard(): { path: string; content: string } {
		const root = this.repo.root();
		const fence = '```';
		const md = `---
tags: [ric/painel]
---

# Painel do acervo (consultas Dataview e Tasks)

> Requer os plugins comunitários **Dataview** e, para a última seção, **Tasks**. As propriedades \`rico_*\` correspondem às propriedades do RiC-O 1.1; \`ric_class\` é a classe da entidade.

## Entidades por classe

${fence}dataview
TABLE WITHOUT ID ric_class AS "Classe", length(rows) AS "Quantidade"
FROM "${root}"
WHERE ric_class
GROUP BY ric_class
SORT ric_class ASC
${fence}

## Recursos documentais em descrição

${fence}dataview
TABLE WITHOUT ID file.link AS "Recurso", ric_class AS "Classe", rico_identifier AS "Identificador", ric_status AS "Estado"
FROM "${root}"
WHERE (ric_class = "RecordSet" OR ric_class = "Record" OR ric_class = "RecordPart") AND ric_status != "publicada"
SORT ric_status ASC, rico_identifier ASC
${fence}

## Recursos por produtor (RiC-R027)

${fence}dataview
TABLE WITHOUT ID produtor AS "Produtor", rows.file.link AS "Recursos documentais"
FROM "${root}"
WHERE rico_hasCreator
FLATTEN rico_hasCreator AS produtor
GROUP BY produtor
${fence}

## Documentos sem instanciação

${fence}dataview
TABLE WITHOUT ID file.link AS "Documento", rico_identifier AS "Identificador"
FROM "${root}"
WHERE ric_class = "Record" AND !rico_hasOrHadInstantiation AND length(filter(file.inlinks, (l) => l.rico_isOrWasInstantiationOf)) = 0
${fence}

## Instanciações com objeto digital

${fence}dataview
TABLE WITHOUT ID file.link AS "Instanciação", rico_isOrWasInstantiationOf AS "Documento", ric_objetos_digitais AS "Endereço"
FROM "${root}"
WHERE ric_class = "Instantiation" AND ric_objetos_digitais
${fence}

## Membros de um conjunto documental

Copie este bloco para a nota de um conjunto documental para listar o que ele inclui:

~~~
${fence}dataview
TABLE WITHOUT ID file.link AS "Membro", ric_class AS "Classe", rico_identifier AS "Identificador"
WHERE contains(rico_isOrWasIncludedIn, this.file.link)
SORT rico_identifier ASC
${fence}
~~~

## Tarefas de descrição pendentes (Tasks)

${fence}tasks
not done
path includes ${root}
group by filename
${fence}
`;
		return { path: normalizePath(`${root}/Painel do acervo.md`), content: md };
	}

	// ----------------------------------------------------------------- Kanban

	private board(): { path: string; content: string } {
		const path = this.boardPath();
		const graph = this.index.getGraph();
		const lanes = new Map<string, string[]>();
		for (const st of DESCRIPTION_STATUSES) lanes.set(st, []);
		for (const e of graph.described()) {
			if (!e.cls || this.ontology.isConceptClass(e.cls) || this.ontology.isRelationClass(e.cls)) continue;
			const status = e.status && lanes.has(e.status) ? e.status : 'rascunho';
			const file = this.app.vault.getFileByPath(e.path);
			if (!file) continue;
			const linktext = this.app.metadataCache.fileToLinktext(file, path, true);
			const name = displayName(e);
			const link = name === file.basename ? `[[${linktext}]]` : `[[${linktext}|${name}]]`;
			lanes.get(status)?.push(`- [ ] ${link} · ${this.ontology.classLabel(e.cls)}`);
		}
		const parts = ['---', '', 'kanban-plugin: board', '', '---', ''];
		for (const [status, cards] of lanes) parts.push(`## ${status}`, '', ...cards, '', '');
		parts.push('%% kanban:settings', '```', '{"kanban-plugin":"board","list-collapse":[]}', '```', '%%');
		return { path, content: parts.join('\n') };
	}
}
