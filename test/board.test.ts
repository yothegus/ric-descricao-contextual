import assert from 'node:assert/strict';
import { test } from 'node:test';
import { moveCards, parseBoard } from '../src/core/board';
import { DESCRIPTION_STATUSES } from '../src/core/model';

// no formato em que o plugin Kanban regrava o quadro: limite de cartões no título, coluna
// própria do usuário, cartão com várias linhas, coluna concluída, arquivo e configurações
const BOARD = `---

kanban-plugin: board

---

## rascunho

- [ ] [[A]] · Documento
- [ ] [[RiC/Agentes/B|Bia]] · Pessoa
    pedir conferência a [[Outra nota]]
    
    @{2026-12-30}
- [ ] cartão sem nota


## em descrição (5)

- [ ] [[C]]


## Aguardando terceiros

- [ ] [[D]]


## em revisão



## aprovada

**Complete**
- [x] [[E]] #urgente


***

## Arquivo

- [x] [[F]]

%% kanban:settings
\`\`\`
{"kanban-plugin":"board","list-collapse":[false,true]}
\`\`\`
%%`;
const lanes = (text: string) => Object.fromEntries(parseBoard(text, DESCRIPTION_STATUSES).cards.map((c) => [c.link, c.lane]));
const move = (text: string, to: Record<string, string>) => moveCards(text, DESCRIPTION_STATUSES, (c) => to[c.link] ?? null);

test('quadro: lê a coluna de cada cartão, com limite no título, coluna própria e arquivo', () => {
	assert.deepEqual(lanes(BOARD), { A: 'rascunho', 'RiC/Agentes/B': 'rascunho', C: 'em descrição', D: null, E: 'aprovada', F: null });
});

test('quadro: muda só os cartões pedidos e preserva todo o resto', () => {
	const moved = move(BOARD, { 'RiC/Agentes/B': 'em revisão', A: 'aprovada', C: 'em descrição' });
	assert.deepEqual(lanes(moved), { C: 'em descrição', D: null, 'RiC/Agentes/B': 'em revisão', E: 'aprovada', A: 'aprovada', F: null });
	assert.ok(moved.includes('## em revisão\n\n- [ ] [[RiC/Agentes/B|Bia]] · Pessoa\n    pedir conferência a [[Outra nota]]\n    \n    @{2026-12-30}\n'), 'o cartão vai inteiro');
	assert.ok(moved.includes('**Complete**\n- [x] [[E]] #urgente\n- [ ] [[A]] · Documento\n'), 'entra no fim da coluna');
	assert.deepEqual(moved.split('\n').sort(), BOARD.split('\n').sort(), 'nenhuma linha perdida ou criada');
	assert.equal(move(moved, { 'RiC/Agentes/B': 'em revisão', A: 'aprovada' }), moved, 'repetir não muda nada');
});

test('quadro: coluna ausente, nada a mover e fim de linha do Windows', () => {
	assert.equal(move(BOARD, { A: 'publicada' }), BOARD, 'sem a coluna, o cartão fica onde está');
	assert.equal(move(BOARD, {}), BOARD);
	const crlf = BOARD.replace(/\n/g, '\r\n');
	const moved = move(crlf, { A: 'em revisão' });
	assert.equal(lanes(moved)['A'], 'em revisão');
	assert.ok(!/[^\r]\n/.test(moved));
});
