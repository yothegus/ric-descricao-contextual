import { type App, TFile, normalizePath } from 'obsidian';
import { ACTION_LABELS } from '../core/custody';
import type { EntityGraph } from '../core/graph';
import { localStamp } from '../core/local-date';
import { displayName } from '../core/model';
import { type Issue, type Severity, countBySeverity } from '../core/validation';
import type { Ontology } from '../ontology/ontology';
import type { VerificationResult } from './custody-service';
import type { ImportResult } from './import-service';
import type { EntityRepository } from './repository';

const SEVERITY_LABEL: Record<Severity, string> = { erro: 'Erros', aviso: 'Avisos', info: 'Recomendações' };

function cell(text: string): string {
	return text.replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
}

/** Gravação de relatórios em Markdown na pasta <raiz>/Relatórios. */
export class ReportWriter {
	constructor(
		private readonly app: App,
		private readonly repo: EntityRepository,
	) {}

	private async write(title: string, body: string): Promise<TFile> {
		const folder = normalizePath(`${this.repo.root()}/Relatórios`);
		await this.repo.ensureFolder(folder);
		const path = this.repo.uniquePath(folder, `${title} ${localStamp()}`);
		return this.app.vault.create(path, body);
	}

	private link(path: string, from: string): string {
		const f = this.app.vault.getFileByPath(path);
		return f ? `[[${this.app.metadataCache.fileToLinktext(f, from, true)}]]` : `\`${path}\``;
	}

	async validationReport(issues: Issue[], graph: EntityGraph, ontology: Ontology, only?: string): Promise<TFile> {
		const counts = countBySeverity(issues);
		const lines: string[] = [
			'---',
			'tags: [ric/relatorio]',
			'---',
			'',
			`# Validação RiC — ${localStamp()}`,
			'',
			`Entidades analisadas: **${only ? 1 : graph.described().length}** · Erros: **${counts.erro}** · Avisos: **${counts.aviso}** · Recomendações: **${counts.info}**`,
			'',
			'Referências: RiC-O 1.1 (domínios e alcances), RiC-CM 1.0 (atributos), RiC-AG (recomendações de descrição).',
			'',
		];
		const from = `${this.repo.root()}/Relatórios/x.md`;
		for (const sev of ['erro', 'aviso', 'info'] as Severity[]) {
			const subset = issues.filter((i) => i.severity === sev);
			if (!subset.length) continue;
			lines.push(`## ${SEVERITY_LABEL[sev]} (${subset.length})`, '', '| Entidade | Classe | Código | Problema |', '|---|---|---|---|');
			for (const i of subset) {
				const e = graph.get(i.path);
				const cls = e?.cls ? ontology.classLabel(e.cls) : '—';
				const name = e ? displayName(e) : i.path;
				lines.push(`| ${cell(this.link(i.path, from).replace(/\]\]$/, `|${name}]]`))} | ${cell(cls)} | ${i.code} | ${cell(i.message)} |`);
			}
			lines.push('');
		}
		if (!issues.length) lines.push('Nenhum problema encontrado.');
		return this.write(only ? 'Validação RiC de uma entidade' : 'Validação RiC', lines.join('\n'));
	}

	async importReport(result: ImportResult): Promise<TFile> {
		const from = `${this.repo.root()}/Relatórios/x.md`;
		const files = (list: TFile[]) => list.map((f) => `- ${this.link(f.path, from)}`);
		const section = (title: string, intro: string, items: string[]) =>
			items.length ? [`## ${title} (${items.length.toLocaleString('pt-BR')})`, '', ...(intro ? [intro, ''] : []), ...items, ''] : [];
		const lines = [
			'---',
			'tags: [ric/relatorio]',
			'---',
			'',
			`# Importação de descrições — ${localStamp()}`,
			'',
			...result.batches.map((b) => `- ${b.fileName} (${b.format}): ${b.descriptions.length} descrição(ões) e ${b.agents.length} agente(s) no arquivo`),
			'',
			...(result.stopped ? ['**Importação interrompida antes do fim.** Para completar, importe o mesmo arquivo: o que já foi criado é pulado.', ''] : []),
			...section('Avisos', '', result.warnings.map((w) => `- ${w}`)),
			...section('Pulados, por já existirem', 'Nenhuma nota existente foi alterada.', result.skipped.map((s) => `- ${s.label}: ${s.reason} (${this.link(s.existing.path, from)})`)),
			...section('Agentes só citados', 'Registros mínimos, com o nome que está no arquivo. Complete-os e confira o tipo.', files(result.cited)),
			...section('Agentes importados', '', files(result.agents)),
			...section('Documentos e conjuntos', '', files(result.resources)),
			...section('Instanciações', '', files(result.instantiations)),
			...section('Assuntos, lugares, tipos e atividades', '', files(result.others)),
		];
		return this.write('Importação de descrições', lines.join('\n'));
	}

	async custodyReport(result: VerificationResult): Promise<TFile> {
		const { chain } = result;
		const from = `${this.repo.root()}/Relatórios/x.md`;
		const lines: string[] = [
			'---',
			'tags: [ric/relatorio, ric/custodia]',
			'---',
			'',
			`# Verificação da cadeia de custódia — ${localStamp()}`,
			'',
			`- Registro: \`${this.repo.root()}/Custódia/cadeia-de-custodia.jsonl\``,
			`- Entradas: **${chain.count}** · última: **${chain.lastSeq}** · hash final: \`${chain.lastHash}\``,
			`- Integridade do encadeamento: **${chain.ok ? 'íntegro' : 'COMPROMETIDO'}**`,
			`- Entidades verificadas: **${result.checked}** · alteradas sem registro: **${result.untracked.length}** · sem registro: **${result.unregistered.length}**`,
			'',
		];
		if (chain.problems.length) {
			lines.push('## Problemas no registro', '', '| Entrada | Tipo | Descrição |', '|---|---|---|');
			for (const p of chain.problems) lines.push(`| ${p.seq ?? p.line ?? '—'} | ${p.kind} | ${cell(p.message)} |`);
			lines.push('');
		}
		if (result.untracked.length) {
			lines.push(
				'## Conteúdo alterado sem registro',
				'',
				'O conteúdo atual destas notas difere do último hash registrado (alteração feita com o plugin desativado, por sincronização ou por outro programa). Revise e use **Selar estado atual** para registrar a nova linha de base.',
				'',
				'| Entidade | Último registro | Entrada |',
				'|---|---|---|',
			);
			for (const u of result.untracked) lines.push(`| ${this.link(u.path, from)} | ${u.registeredAt} | ${u.seq} |`);
			lines.push('');
		}
		if (result.unregistered.length) {
			lines.push('## Entidades sem registro de custódia', '');
			for (const p of result.unregistered) lines.push(`- ${this.link(p, from)}`);
			lines.push('');
		}
		lines.push('## Legenda das ações', '');
		for (const [k, v] of Object.entries(ACTION_LABELS)) lines.push(`- \`${k}\`: ${v}`);
		return this.write('Verificação de custódia', lines.join('\n'));
	}
}
