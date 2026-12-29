import { type App, type TFile, normalizePath } from 'obsidian';
import type { EntityGraph } from '../core/graph';
import { sha256Hex } from '../core/hash';
import { entityIri } from '../core/ids';
import { localDay } from '../core/local-date';
import { buildTriples, toJsonLd, toTurtle } from '../core/rdf';
import { RICO_VERSION } from '../ontology/rico-data';
import type { Ontology } from '../ontology/ontology';
import type { RicSettings } from '../settings';
import type { CustodyService } from './custody-service';
import type { EntityRepository } from './repository';

export type ExportFormat = 'turtle' | 'jsonld';

export interface ExportOutcome {
	file: TFile;
	triples: number;
	entities: number;
	warnings: string[];
}

/**
 * Entorno de uma entidade: ela, as que ela referencia e as que a referenciam. Uma
 * relação qualificada é só a ligação entre duas entidades, então as pontas dela
 * também entram (senão o agente ligado por ela sairia sem tipo nem nome).
 */
export function neighbourhood(graph: EntityGraph, ontology: Ontology, path: string): Set<string> {
	const scope = new Set<string>([path]);
	for (const e of graph.outgoing(path)) scope.add(e.target);
	for (const e of graph.incoming(path)) {
		scope.add(e.source);
		const cls = graph.get(e.source)?.cls;
		if (cls && ontology.isRelationClass(cls)) for (const end of graph.outgoing(e.source)) scope.add(end.target);
	}
	return scope;
}

export class ExportService {
	constructor(
		private readonly app: App,
		private readonly ontology: Ontology,
		private readonly settings: () => RicSettings,
		private readonly repo: EntityRepository,
		private readonly custody: CustodyService,
	) {}

	async export(graph: EntityGraph, format: ExportFormat, scope?: Set<string>, label = 'acervo'): Promise<ExportOutcome> {
		const s = this.settings();
		const result = buildTriples(graph, this.ontology, {
			baseIri: s.baseIri,
			lang: s.descriptionLang,
			includeInverses: s.includeInverses,
			deriveShortcuts: s.deriveShortcuts,
			includeLabels: s.includeLabels,
			defaultRoot: s.defaultRoot || null,
		});
		const scopeIris = scope ? this.irisOf(graph, scope) : null;
		const triples = scopeIris ? result.triples.filter((t) => scopeIris.has(t.s)) : result.triples;
		const entities = scopeIris ? scopeIris.size : result.entityCount;
		const now = new Date();
		const content =
			format === 'turtle'
				? toTurtle(triples, [
						`Exportação RiC-O ${RICO_VERSION} — ric-descricao-contextual`,
						`Gerado em ${now.toISOString()}${s.actor ? ` por ${s.actor}` : ''}`,
						`Escopo: ${label} · entidades: ${entities} · triplas: ${triples.length}`,
						'Ontologia: https://www.ica.org/standards/RiC/ontology (ICA/EGAD)',
					])
				: toJsonLd(triples);
		const folder = normalizePath(`${this.repo.root()}/Exportações`);
		await this.repo.ensureFolder(folder);
		const ext = format === 'turtle' ? 'ttl' : 'jsonld';
		const path = this.repo.uniquePath(folder, `RiC-O ${label} ${localDay(now)}`, ext);
		const file = await this.app.vault.create(path, content);
		await this.custody.record({
			action: 'EXPORTACAO',
			path: file.path,
			contentHash: await sha256Hex(content),
			details: { formato: format, escopo: label, entidades: entities, triplas: triples.length, base: s.baseIri },
		});
		const warnings = result.warnings.filter((w) => !scope || !w.path || scope.has(w.path)).map((w) => (w.path ? `${w.path}: ${w.message}` : w.message));
		return { file, triples: triples.length, entities, warnings };
	}

	private irisOf(graph: EntityGraph, scope: Set<string>): Set<string> {
		const out = new Set<string>();
		for (const path of scope) {
			const e = graph.get(path);
			if (e?.id) out.add(entityIri(this.settings().baseIri, e.id, e.iri));
		}
		return out;
	}
}
