import { SEED_VOCABULARIES } from '../ontology/vocabularies';
import type { EntityIndex } from './entity-index';
import type { EntityRepository } from './repository';

/** Instala os vocabulários controlados iniciais como notas-conceito (idempotente). */
export class VocabularyService {
	constructor(
		private readonly index: EntityIndex,
		private readonly repo: EntityRepository,
	) {}

	async install(): Promise<{ created: number; skipped: number }> {
		const existing = this.index.getGraph().described();
		const known = new Set<string>();
		for (const e of existing) {
			if (e.iri) known.add('iri:' + e.iri);
			const name = e.literals.get('name')?.[0];
			if (e.cls && name) known.add(`${e.cls}:${name.toLocaleLowerCase('pt-BR')}`);
		}
		let created = 0;
		let skipped = 0;
		for (const seed of SEED_VOCABULARIES) {
			const key = `${seed.cls}:${seed.name.toLocaleLowerCase('pt-BR')}`;
			if (known.has(key) || (seed.iri && known.has('iri:' + seed.iri))) {
				skipped++;
				continue;
			}
			const literals: Record<string, string[]> = {};
			if (seed.identifier) literals['identifier'] = [seed.identifier];
			if (seed.description) literals['generalDescription'] = [seed.description];
			await this.repo.createEntity({ cls: seed.cls, name: seed.name, iri: seed.iri, literals, reason: 'Instalação de vocabulário controlado inicial' });
			known.add(key);
			created++;
		}
		return { created, skipped };
	}
}
