import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { parseDigitalObject, toNoteAddress } from '../src/core/digital-object';
import { NO_ROOTS, type RootsContext, cleanRootNames, isValidRootName, resourceAddress } from '../src/core/external-roots';
import { buildTriples, toJsonLd, toTurtle } from '../src/core/rdf';
import { validateGraph } from '../src/core/validation';
import { getOntology } from '../src/ontology/ontology';
import { ExternalRoots, LOCAL_ROOTS_KEY, missingRootText } from '../src/services/external-roots';
import { type Note, buildGraph } from './fixtures';

const o = getOntology();
const roots = (dirs: Record<string, string>, defaultRoot: string | null = null): RootsContext => ({ dirs: new Map(Object.entries(dirs)), defaultRoot });
const ATA = 'Década de 70 (Original)/PROCLAMAÇÃO DE ASPIRANTES A CONFRADES E OU CONSÓCIAS.pdf';
const ATA_URI = 'D%C3%A9cada%20de%2070%20(Original)/PROCLAMA%C3%87%C3%83O%20DE%20ASPIRANTES%20A%20CONFRADES%20E%20OU%20CONS%C3%93CIAS.pdf';
const note = (objects: unknown): Note[] => [
	{ path: 'RiC/Ata.md', fm: { ric_class: 'Record', ric_id: '00000000-0000-4000-8000-0000000000b1', rico_name: 'Ata' } },
	{
		path: 'RiC/Ata (digital).md',
		fm: { ric_class: 'Instantiation', ric_id: '00000000-0000-4000-8000-0000000000b2', rico_name: 'Ata (digital)', rico_isOrWasInstantiationOf: ['[[Ata]]'], ric_objetos_digitais: objects },
	},
];

/** Um computador: localStorage próprio, e data.json que pode ser compartilhado com outros. */
function machine(shared = { externalRoots: [] as string[], defaultRoot: '' }) {
	const local = new Map<string, string>();
	const dataJson: string[] = [];
	const service = new ExternalRoots(
		{
			loadLocalStorage: (k) => JSON.parse(local.get(k) ?? 'null') as unknown,
			saveLocalStorage: (k, d) => void (d === null ? local.delete(k) : local.set(k, JSON.stringify(d))),
		},
		() => shared,
		async () => void dataJson.push(JSON.stringify(shared)),
	);
	return { service, local, dataJson, shared };
}

test('resolução: Windows com unidade, Windows com UNC e POSIX', () => {
	const cases: Array<[string, string, string]> = [
		['Z:\\Acervo\\', `file:///Z:/Acervo/${ATA_URI}`, `Z:\\Acervo\\${ATA.replace(/\//g, '\\')}`],
		['Z:/Acervo', `file:///Z:/Acervo/${ATA_URI}`, `Z:\\Acervo\\${ATA.replace(/\//g, '\\')}`],
		['D:\\', `file:///D:/${ATA_URI}`, `D:\\${ATA.replace(/\//g, '\\')}`],
		['\\\\SERVIDOR\\Patrimonio\\Acervo\\', `file://servidor/Patrimonio/Acervo/${ATA_URI}`, `\\\\SERVIDOR\\Patrimonio\\Acervo\\${ATA.replace(/\//g, '\\')}`],
		['/mnt/patrimonio/', `file:///mnt/patrimonio/${ATA_URI}`, `/mnt/patrimonio/${ATA}`],
	];
	for (const [dir, uri, path] of cases) {
		const object = parseDigitalObject(`acervo:${ATA}`, roots({ acervo: dir }));
		assert.equal(object?.kind, 'root', dir);
		assert.equal(object?.uri, uri, dir);
		assert.equal(object?.path, path, dir);
		assert.equal(object?.media, 'pdf');
		assert.equal(object?.label, 'PROCLAMAÇÃO DE ASPIRANTES A CONFRADES E OU CONSÓCIAS.pdf');
		// o endereço volta exatamente ao caminho do disco no padrão do sistema
		assert.equal(fileURLToPath(uri, { windows: !dir.startsWith('/') }).toLowerCase(), path.toLowerCase());
	}
});

test('nomes difíceis: %, #, ?, apóstrofo, colchetes e separadores mistos não corrompem o endereço', () => {
	const ctx = roots({ acervo: '/mnt/a b (c)' });
	for (const name of ['100% ok.jpg', 'foto #1.jpg', 'é isso?.png', "copo d'água.jpg", 'a [verso] & b+c.jpg', '%20 literal.jpg', 'ação;=@,$!.jpg']) {
		const object = parseDigitalObject(`acervo:Pasta/${name}`, ctx);
		assert.equal(fileURLToPath(object?.uri ?? ''), `/mnt/a b (c)/Pasta/${name}`);
	}
	const mixed = parseDigitalObject('acervo:Fotos\\1970/catedral.jpg', ctx);
	assert.equal(mixed?.path, '/mnt/a b (c)/Fotos/1970/catedral.jpg');
	assert.equal(toNoteAddress('Acervo:Fotos\\1970/.//catedral.jpg', ctx), 'acervo:Fotos/1970/catedral.jpg', 'grava sempre com "/" e nome em minúsculas');
});

test('múltiplas raízes na mesma nota e raiz dentro de outra: vence a mais próxima do arquivo', () => {
	const ctx = roots({ acervo: 'Z:\\Acervo', matriz: 'Z:\\Acervo\\Matrizes\\', derivada: '\\\\SERVIDOR\\Acesso' });
	assert.equal(parseDigitalObject('matriz:Lote01/0001_m.tif', ctx)?.uri, 'file:///Z:/Acervo/Matrizes/Lote01/0001_m.tif');
	assert.equal(parseDigitalObject('derivada:Lote01/0001_d.pdf', ctx)?.uri, 'file://servidor/Acesso/Lote01/0001_d.pdf');
	assert.equal(toNoteAddress('Z:\\Acervo\\Matrizes\\Lote01\\0001_m.tif', ctx), 'matriz:Lote01/0001_m.tif');
	assert.equal(toNoteAddress('Z:\\Acervo\\Fotos\\a.jpg', ctx), 'acervo:Fotos/a.jpg');
	assert.equal(toNoteAddress('Z:\\Acervo\\Matrizes.txt', ctx), 'acervo:Matrizes.txt', 'nome que só começa igual ao da pasta');
	const reversed = roots({ matriz: 'Z:\\Acervo\\Matrizes\\', acervo: 'Z:\\Acervo' });
	assert.equal(toNoteAddress('Z:\\Acervo\\Matrizes\\x.tif', reversed), 'matriz:x.tif', 'a ordem de cadastro não importa');
});

test('conversão ao vincular: dentro da raiz fica relativo; fora, o caminho absoluto é preservado', () => {
	const win = roots({ acervo: 'Z:\\Acervo\\' });
	assert.equal(toNoteAddress(`Z:\\Acervo\\${ATA.replace(/\//g, '\\')}`, win), `acervo:${ATA}`);
	assert.equal(toNoteAddress('"z:\\ACERVO\\Fotos\\a.jpg"', win), 'acervo:Fotos/a.jpg', 'aspas do Windows, sem diferenciar maiúsculas');
	assert.equal(toNoteAddress('file:///Z:/Acervo/D%C3%A9cada%20de%2070/a.jpg', win), 'acervo:Década de 70/a.jpg');
	assert.equal(toNoteAddress('[Ata](Z:\\Acervo\\Atas\\ata (1).pdf)', win), '[Ata](<acervo:Atas/ata (1).pdf>)', 'o rótulo é mantido');
	assert.equal(toNoteAddress('Z:\\Acervo2\\a.jpg', win), 'Z:/Acervo2/a.jpg', 'pasta vizinha de nome parecido');
	assert.equal(toNoteAddress('C:\\Users\\ana\\foto #1.jpg', win), 'C:/Users/ana/foto #1.jpg');
	assert.equal(toNoteAddress('Z:\\Acervo\\..\\fora.jpg', win), 'Z:/Acervo/../fora.jpg', 'não finge que está dentro');
	const unc = roots({ acervo: '\\\\SERVIDOR\\Patrimonio\\Acervo\\' });
	assert.equal(toNoteAddress('\\\\servidor\\patrimonio\\Acervo\\Fotos\\a.jpg', unc), 'acervo:Fotos/a.jpg');
	assert.equal(toNoteAddress('\\\\OUTRO\\Patrimonio\\Acervo\\a.jpg', unc), '//OUTRO/Patrimonio/Acervo/a.jpg');
	const posix = roots({ acervo: '/mnt/patrimonio/' });
	assert.equal(toNoteAddress(`/mnt/patrimonio/${ATA}`, posix), `acervo:${ATA}`);
	assert.equal(toNoteAddress('/mnt/Patrimonio/a.jpg', posix), '/mnt/Patrimonio/a.jpg', 'no Linux, maiúsculas diferenciam');
	const decomposed = 'Acervo Histórico'.normalize('NFD');
	assert.equal(toNoteAddress(`/Volumes/${decomposed}/a.jpg`, roots({ acervo: '/Volumes/Acervo Histórico' })), 'acervo:a.jpg', 'acento decomposto do macOS');
	// todo endereço gravado é relido como o mesmo arquivo
	for (const [text, ctx] of [['Z:\\Acervo\\a b\\ç (1).jpg', win], ['C:\\x\\100%.jpg', win], ['\\\\OUTRO\\p\\a#.jpg', unc], ['/mnt/x/a?.jpg', posix]] as const) {
		assert.equal(parseDigitalObject(toNoteAddress(text, ctx) ?? '', ctx)?.uri, parseDigitalObject(text, ctx)?.uri, text);
	}
});

test('troca de computador: a mesma nota resolve pela pasta de cada localStorage', () => {
	const value = 'acervo:Fotos/1970/catedral.jpg';
	const before = JSON.stringify(note([value]));
	const pc = machine({ externalRoots: ['acervo'], defaultRoot: '' });
	const uri = () => parseDigitalObject(value, pc.service.context())?.uri;
	assert.equal(uri(), undefined);
	for (const [dir, expected] of [
		['Z:\\Acervo', 'file:///Z:/Acervo/Fotos/1970/catedral.jpg'],
		['Y:\\OutroCaminho', 'file:///Y:/OutroCaminho/Fotos/1970/catedral.jpg'],
		['\\\\SERVIDOR\\Patrimonio', 'file://servidor/Patrimonio/Fotos/1970/catedral.jpg'],
	] as const) {
		pc.local.set(LOCAL_ROOTS_KEY, JSON.stringify({ acervo: dir }));
		assert.equal(uri(), expected);
	}
	assert.equal(JSON.stringify(note([value])), before, 'a nota não muda');
	assert.deepEqual(pc.dataJson, [], 'nada foi gravado em data.json');
});

test('raiz não configurada: sem exceção, sem link e com mensagem clara', () => {
	const object = parseDigitalObject('matriz:Lote01/0001_m.tif', roots({ acervo: 'Z:\\Acervo' }));
	assert.equal(object?.kind, 'root');
	assert.equal(object?.uri, undefined);
	assert.equal(object?.path, undefined);
	assert.equal(object?.label, '0001_m.tif');
	assert.match(missingRootText('matriz'), /Raiz externa “matriz” não configurada neste computador/);
	// pasta corrompida no armazenamento local equivale a não configurada
	const pc = machine();
	for (const bad of ['{"matriz":"pasta relativa"}', '{"matriz":3}', '[]', '"x"', 'null']) {
		pc.local.set(LOCAL_ROOTS_KEY, bad);
		assert.equal(pc.service.dirs().size, 0, bad);
	}
	// Obsidian antigo, sem armazenamento local
	const old = new ExternalRoots({}, () => ({ externalRoots: ['acervo'], defaultRoot: '' }), async () => {});
	assert.equal(old.supported(), false);
	assert.equal(old.dirs().size, 0);
});

test('validação: aceita a sintaxe e dá um só aviso quando falta a pasta', () => {
	const graph = buildGraph(note(['matriz:a.tif', 'matriz:b.tif', 'derivada:a.pdf', 'acervo:c.jpg']));
	const codes = (ctx?: RootsContext) => validateGraph(graph, o, ctx).filter((i) => i.code.startsWith('E03'));
	assert.deepEqual(codes(), [], 'sem contexto do computador, a nota é válida');
	assert.deepEqual(codes(roots({ matriz: 'D:\\M', derivada: 'D:\\D', acervo: 'D:\\' })), []);
	const missing = codes(roots({ acervo: 'Z:\\Acervo' }));
	assert.equal(missing.length, 1);
	assert.equal(missing[0]?.code, 'E032');
	assert.equal(missing[0]?.severity, 'aviso');
	assert.match(missing[0]?.message ?? '', /matriz, derivada/);
	assert.doesNotMatch(missing[0]?.message ?? '', /Z:/, 'o relatório fica no cofre: não leva a pasta do computador');
});

test('exportação: raiz externa sai como texto, sem IRI inventada nem pasta do computador', () => {
	const graph = buildGraph(note([`acervo:${ATA}`, '[Matriz](matriz:Lote01\\0001_m.tif)', 'Fotos/a.jpg', 'https://ex.br/a.jpg', 'C:\\Users\\ana\\a.jpg']));
	const { triples, warnings } = buildTriples(graph, o, { baseIri: 'urn:uuid:', lang: 'pt-BR', includeInverses: true, deriveShortcuts: true, includeLabels: true, defaultRoot: 'acervo' });
	const ttl = toTurtle(triples);
	const json = toJsonLd(triples);
	for (const text of [`acervo:${ATA}`, 'matriz:Lote01/0001_m.tif', 'acervo:Fotos/a.jpg']) {
		assert.ok(ttl.includes(`"${text}"`), text);
		assert.ok(json.includes(`"@value": "${text}"`), text);
	}
	assert.ok(ttl.includes('rdfs:seeAlso <https://ex.br/a.jpg>'));
	assert.doesNotMatch(ttl + json, /Users|<acervo:|<matriz:|file:|\\\\|"@id": "(acervo|matriz)/);
	assert.ok(triples.every((t) => t.o.t !== 'iri' || new URL(t.o.v).href), 'toda IRI é válida');
	assert.ok(warnings.some((w) => w.message.startsWith('1 objeto(s) digital(is)')));
});

test('uso pessoal: sem raiz configurada, nada muda nos endereços que já existiam', () => {
	const pc = machine();
	assert.deepEqual(pc.service.context(), { dirs: new Map(), defaultRoot: null });
	const expected: Array<[string, string, string | undefined]> = [
		['[[Anexos/foto.jpg]]', 'vault', undefined],
		['https://ex.br/foto 1.jpg?x=1#y', 'web', 'https://ex.br/foto%201.jpg?x=1#y'],
		['http://ex.br/', 'web', 'http://ex.br/'],
		['file:///C:/Users/ana/Fotos/catedral%201.jpg', 'local', 'file:///C:/Users/ana/Fotos/catedral%201.jpg'],
		['file:///C:\\Users\\ana\\a b.jpg', 'local', 'file:///C:/Users/ana/a%20b.jpg'],
		['C:\\Users\\ana\\a.jpg', 'local', 'file:///C:/Users/ana/a.jpg'],
		['\\\\srv\\p\\a.jpg', 'local', 'file://srv/p/a.jpg'],
		['/home/ana/a.jpg', 'local', 'file:///home/ana/a.jpg'],
	];
	for (const [text, kind, uri] of expected) {
		for (const ctx of [undefined, NO_ROOTS, pc.service.context(), roots({ acervo: 'Z:\\Acervo' }, 'acervo')]) {
			const object = parseDigitalObject(text, ctx);
			assert.equal(object?.kind, kind, text);
			assert.equal(object?.uri, uri, text);
		}
	}
	for (const text of ['[[Anexos/foto.jpg]]', 'https://ex.br/foto 1.jpg?x=1#y', 'file:///C:/Users/ana/Fotos/catedral%201.jpg']) assert.equal(toNoteAddress(text), text);
	for (const bad of ['oficio.pdf', 'Fotos/a.jpg', 'C:foo', 'javascript:alert(1)', 'mailto:a@b.br', 'ftp://ex.br/a', 'doi:10.1/x', '..\\foto.jpg', 'acervo:', 'acervo:../fora.jpg']) {
		assert.equal(parseDigitalObject(bad), null, bad);
		assert.equal(toNoteAddress(bad), null, bad);
	}
	assert.equal(pc.local.size, 0);
});

test('raiz padrão: caminho simples só é aceito quando ela existe, e é gravado com o nome', () => {
	const ctx = roots({ acervo: 'Z:\\Acervo' }, 'acervo');
	assert.equal(parseDigitalObject('Fotos/1970/catedral.jpg', ctx)?.uri, 'file:///Z:/Acervo/Fotos/1970/catedral.jpg');
	assert.equal(parseDigitalObject('catedral.jpg', ctx)?.uri, 'file:///Z:/Acervo/catedral.jpg');
	assert.equal(toNoteAddress('Fotos\\1970\\catedral.jpg', ctx), 'acervo:Fotos/1970/catedral.jpg');
	for (const bad of ['ofício sem caminho', '../a.jpg', 'https:a', 'x:y']) assert.equal(parseDigitalObject(bad, ctx), null, bad);
});

test('isolamento: data.json recebe só os nomes, nunca a pasta', async () => {
	const pc = machine();
	const secrets = ['Z:\\Acervo\\', '\\\\SERVIDOR\\Patrimonio\\', '/mnt/patrimonio/'];
	for (const [i, dir] of secrets.entries()) {
		pc.service.setDir(`raiz${i}`, dir);
		await pc.service.declare(`raiz${i}`);
	}
	await pc.service.setDefault('raiz0');
	assert.deepEqual(pc.shared, { externalRoots: ['raiz0', 'raiz1', 'raiz2'], defaultRoot: 'raiz0' });
	assert.ok(pc.dataJson.length >= 4);
	assert.doesNotMatch(pc.dataJson.join(), /Acervo|SERVIDOR|patrimonio|Z:|mnt/);
	assert.deepEqual(JSON.parse(pc.local.get(LOCAL_ROOTS_KEY) ?? ''), { raiz0: secrets[0], raiz1: secrets[1], raiz2: secrets[2] });
	assert.deepEqual(cleanRootNames(['acervo', 'Z:\\Acervo', 'https', { acervo: 'Z:\\' }, 'acervo', 'x']), ['acervo'], 'pasta escrita em data.json é ignorada');

	// outro computador com o mesmo data.json: conhece os nomes, mas nenhuma pasta
	const other = machine(pc.shared);
	assert.deepEqual(other.service.names(), ['raiz0', 'raiz1', 'raiz2']);
	assert.equal(other.service.dirs().size, 0);
	other.service.setDir('raiz0', '/home/bia/acervo');
	assert.equal(pc.service.dirs().get('raiz0'), 'Z:\\Acervo\\', 'um computador não sobrescreve o outro');

	assert.throws(() => pc.service.setDir('raiz0', 'pasta relativa'), /caminho completo/);
	await assert.rejects(pc.service.declare('file'), /inválido ou reservado/);
	await pc.service.remove('raiz0');
	assert.deepEqual(pc.shared, { externalRoots: ['raiz1', 'raiz2'], defaultRoot: '' });
	assert.equal(pc.service.dirs().has('raiz0'), false);
});

test('nomes de raiz e endereço de visualização', () => {
	for (const ok of ['acervo', 'matriz', 'hd-2', 'lote_01']) assert.ok(isValidRootName(ok), ok);
	for (const bad of ['z', 'Acervo', 'câmara', '1a', 'a b', 'https', 'file', 'urn', '']) assert.ok(!isValidRootName(bad), bad);
	assert.equal(resourceAddress('file:///Z:/Acervo/a%20b%20(1).jpg', 'app://id/'), 'app://id/Z:/Acervo/a%20b%20(1).jpg');
	assert.equal(resourceAddress('file:///mnt/a.jpg', 'app://id/'), 'app://id/mnt/a.jpg');
	assert.equal(resourceAddress('file://servidor/Acervo/a.jpg', 'app://id/'), null, 'pasta de rede é lida pelo caminho');
});
