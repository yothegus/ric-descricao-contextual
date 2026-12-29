/**
 * Grafo em memória das entidades RiC do cofre, com índice de relações recebidas
 * (inversas). Módulo puro.
 */
import type { EntitySnapshot } from './model';

export interface Edge {
	source: string;
	prop: string;
	target: string;
}

export class EntityGraph {
	private readonly byPath = new Map<string, EntitySnapshot>();
	private readonly byId = new Map<string, EntitySnapshot[]>();
	private readonly incomingIndex = new Map<string, Edge[]>();

	constructor(entities: Iterable<EntitySnapshot> = []) {
		for (const e of entities) this.add(e);
	}

	private add(e: EntitySnapshot): void {
		this.byPath.set(e.path, e);
		if (e.id) {
			const list = this.byId.get(e.id) ?? [];
			list.push(e);
			this.byId.set(e.id, list);
		}
		for (const [prop, refs] of e.links) {
			for (const r of refs) {
				if (!r.targetPath) continue;
				const list = this.incomingIndex.get(r.targetPath) ?? [];
				list.push({ source: e.path, prop, target: r.targetPath });
				this.incomingIndex.set(r.targetPath, list);
			}
		}
	}

	get size(): number {
		return this.byPath.size;
	}

	get(path: string): EntitySnapshot | undefined {
		return this.byPath.get(path);
	}

	getById(id: string): EntitySnapshot | undefined {
		return this.byId.get(id)?.[0];
	}

	duplicates(): Array<[string, EntitySnapshot[]]> {
		return [...this.byId.entries()].filter(([, list]) => list.length > 1);
	}

	entities(): EntitySnapshot[] {
		return [...this.byPath.values()];
	}

	/** Entidades com classe RiC declarada. */
	described(): EntitySnapshot[] {
		return this.entities().filter((e) => !!e.cls);
	}

	outgoing(path: string): Edge[] {
		const e = this.byPath.get(path);
		if (!e) return [];
		const out: Edge[] = [];
		for (const [prop, refs] of e.links) {
			for (const r of refs) if (r.targetPath) out.push({ source: path, prop, target: r.targetPath });
		}
		return out;
	}

	incoming(path: string): Edge[] {
		return this.incomingIndex.get(path) ?? [];
	}

	/** Verdadeiro se existe aresta (em qualquer direção) envolvendo `path` por uma das propriedades. */
	hasEdge(path: string, outgoingProps: Iterable<string>, incomingProps: Iterable<string>): boolean {
		const out = new Set(outgoingProps);
		const inc = new Set(incomingProps);
		if (this.outgoing(path).some((e) => out.has(e.prop))) return true;
		return this.incoming(path).some((e) => inc.has(e.prop));
	}
}
