import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CustodyChain, canonicalJson, parseLog, serializeEntry, verifyChain } from '../src/core/custody';
import { sha256Hex, sha256HexSync } from '../src/core/hash';

test('SHA-256: vetores oficiais (FIPS 180-4) na implementação JS', () => {
	assert.equal(sha256HexSync(''), 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855');
	assert.equal(sha256HexSync('abc'), 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
	assert.equal(
		sha256HexSync('abcdbcdecdefdefgefghfghighijhijkijkljklmklmnlmnomnopnopq'),
		'248d6a61d20638b8e5c026930c3e6039a33ce45964ff2167f6ecedd419db06c1',
	);
	assert.equal(sha256HexSync('a'.repeat(1_000_000)), 'cdc76e5c9914fb9281a1c7e284d73e67f1809a48a497200e046d39ccc7112cd0');
});

test('SHA-256: Web Crypto e implementação JS coincidem (inclusive acentos)', async () => {
	for (const s of ['', 'Câmara Municipal — ofício nº 12', '😀 arquivo', 'x'.repeat(4097)]) {
		assert.equal(await sha256Hex(s), sha256HexSync(s));
	}
});

test('JSON canônico ordena chaves e ignora indefinidos', () => {
	assert.equal(canonicalJson({ b: 1, a: { d: [1, 'x'], c: undefined } }), '{"a":{"d":[1,"x"]},"b":1}');
});

async function sampleLog() {
	const chain = new CustodyChain(sha256Hex);
	const lines: string[] = [];
	lines.push(serializeEntry(await chain.append({ actor: 'Maria', action: 'GENESE', ts: '2026-12-07T10:00:00.000Z' })));
	lines.push(
		serializeEntry(
			await chain.append({ actor: 'Maria', action: 'CRIACAO', entityId: 'id-1', path: 'a.md', contentHash: 'h1', ts: '2026-12-07T10:01:00.000Z' }),
		),
	);
	lines.push(
		serializeEntry(
			await chain.append({ actor: 'Maria', action: 'DESCRICAO', entityId: 'id-1', path: 'a.md', contentHash: 'h2', reason: 'revisão', ts: '2026-12-07T10:02:00.000Z' }),
		),
	);
	return { chain, lines };
}

test('cadeia de custódia íntegra é verificada', async () => {
	const { chain, lines } = await sampleLog();
	const report = await verifyChain(parseLog(lines.join('')), sha256Hex, { seq: chain.lastSeq, hash: chain.lastHash });
	assert.equal(report.ok, true, JSON.stringify(report.problems));
	assert.equal(report.count, 3);
});

test('adulteração do conteúdo de uma entrada é detectada', async () => {
	const { lines } = await sampleLog();
	lines[1] = (lines[1] as string).replace('"actor":"Maria"', '"actor":"Outra pessoa"');
	const report = await verifyChain(parseLog(lines.join('')), sha256Hex);
	assert.equal(report.ok, false);
	assert.ok(report.problems.some((p) => p.kind === 'hash' && p.seq === 2));
});

test('remoção de entrada intermediária é detectada', async () => {
	const { lines } = await sampleLog();
	lines.splice(1, 1);
	const report = await verifyChain(parseLog(lines.join('')), sha256Hex);
	assert.ok(report.problems.some((p) => p.kind === 'link'));
	assert.ok(report.problems.some((p) => p.kind === 'seq'));
});

test('truncamento do final é detectado pela âncora', async () => {
	const { chain, lines } = await sampleLog();
	lines.pop();
	const report = await verifyChain(parseLog(lines.join('')), sha256Hex, { seq: chain.lastSeq, hash: chain.lastHash });
	assert.ok(report.problems.some((p) => p.kind === 'anchor'));
});
