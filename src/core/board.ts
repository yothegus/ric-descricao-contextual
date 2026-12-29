/**
 * Quadro Kanban do fluxo de descrição, no formato do plugin Kanban: uma coluna por
 * estado ("## rascunho"), um cartão por nota ("- [ ] [[Nota]] …"). Módulo puro: lê a
 * posição dos cartões e muda cartões de coluna sem tocar no resto do quadro.
 */
import { parseLink } from './frontmatter';

export interface BoardCard {
	/** Caminho do link do cartão, sem apelido. */
	link: string;
	/** Estado da coluna; null em coluna que não é um estado (criada pelo usuário ou arquivo). */
	lane: string | null;
	/** Linhas do cartão, inclusive as de continuação: [start, end). */
	start: number;
	end: number;
}

export interface Board {
	lines: string[];
	cards: BoardCard[];
	/** Linha em que um cartão novo entra no fim de cada coluna de estado. */
	insertAt: Map<string, number>;
}

/** O Kanban guarda o limite de cartões no título da coluna: "em revisão (5)". */
function laneName(heading: string): string {
	return heading.replace(/\s*\(\d+\)$/, '').trim();
}

export function parseBoard(text: string, statuses: readonly string[]): Board {
	const lines = text.split(/\r?\n/);
	const board: Board = { lines, cards: [], insertAt: new Map() };
	let lane: string | null = null;
	for (let i = 0; i < lines.length; i++) {
		const line = lines[i] ?? '';
		if (line.startsWith('%% kanban:settings')) break;
		const heading = /^##\s+(.+?)\s*$/.exec(line);
		if (heading) {
			const name = laneName(heading[1] ?? '');
			lane = statuses.includes(name) && !board.insertAt.has(name) ? name : null;
			if (lane) {
				// depois do título, de uma linha em branco e da marca de coluna concluída ("**Complete**")
				let at = i + 1;
				if (lines[at] === '') at++;
				if (/^\*\*.+\*\*$/.test(lines[at] ?? '')) at++;
				board.insertAt.set(lane, at);
			}
			continue;
		}
		if (!/^-\s+\[.\]\s/.test(line)) continue;
		const start = i;
		while (/^(\t| {4})/.test(lines[i + 1] ?? '')) i++;
		if (lane) board.insertAt.set(lane, i + 1);
		const link = parseLink(/^-\s+\[.\]\s+(\[\[[^\]]+\]\])/.exec(line)?.[1] ?? '');
		if (link) board.cards.push({ link: link.linkpath, lane, start, end: i + 1 });
	}
	return board;
}

/** Muda cartões para o fim da coluna indicada; cartões de colunas ausentes ficam onde estão. */
export function moveCards(text: string, statuses: readonly string[], target: (card: BoardCard) => string | null): string {
	const { lines, cards, insertAt } = parseBoard(text, statuses);
	const removed = new Set<number>();
	const added = new Map<number, string[]>();
	for (const card of cards) {
		const to = target(card);
		const at = to === null || to === card.lane ? undefined : insertAt.get(to);
		if (at === undefined) continue;
		for (let i = card.start; i < card.end; i++) removed.add(i);
		added.set(at, [...(added.get(at) ?? []), ...lines.slice(card.start, card.end)]);
	}
	if (!added.size) return text;
	const out: string[] = [];
	for (let i = 0; i <= lines.length; i++) {
		out.push(...(added.get(i) ?? []));
		if (i < lines.length && !removed.has(i)) out.push(lines[i] ?? '');
	}
	return out.join(text.includes('\r\n') ? '\r\n' : '\n');
}
