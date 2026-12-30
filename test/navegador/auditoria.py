#!/usr/bin/env python3
"""Auditoria dos comandos do plugin na bancada em navegador (cliques reais).

Uso: python3 test/navegador/auditoria.py <pasta da bancada montada> [saída.json]
Antes: python3 test/navegador/amostras.py e npm install --no-save pdfjs-dist@4
Ambiente opcional: RIC_ARQUIVOS, RIC_PDFJS, RIC_CHROME, RIC_INDEXACAO (atraso em ms)
Cada verificação roda numa página nova; uma falha não interrompe as demais.
"""
import base64, functools, http.server, json, os, pathlib, re, sys, threading
from playwright.sync_api import sync_playwright

LAB = sys.argv[1]
OUT = sys.argv[2] if len(sys.argv) > 2 else None
U = '00000000-0000-4000-8000-0000000000%02d'
def note(cls, n, name, **kw):
    lines = ['---', f'ric_class: {cls}', f'ric_id: {U % n}', 'ric_status: rascunho', f'rico_name: {json.dumps(name, ensure_ascii=False)}']
    for k, v in kw.items():
        lines.append(f'rico_{k}: ' + json.dumps(v, ensure_ascii=False))
    return '\n'.join(lines) + '\n---\n\n```ric-ficha\n```\n'
R = 'RiC/Recursos documentais/'; A = 'RiC/Agentes/'
BASE = {
    R + 'Ofício 12.md': note('Record', 1, 'Ofício 12'),
    R + 'Correspondência.md': note('RecordSet', 2, 'Correspondência'),
    A + 'Câmara.md': note('CorporateBody', 3, 'Câmara'),
    'RiC/Instanciações/Ofício 12 (papel).md': note('Instantiation', 4, 'Ofício 12 (papel)'),
    'Notas/solta.md': 'Texto sem propriedades.\n',
}
checks = []
def check(cmd, title):
    def deco(fn): checks.append((cmd, title, fn)); return fn
    return deco

class Lab:
    def __init__(s, page): s.p = page
    def start(s, notes=None, settings=None, cache=int(os.environ.get('RIC_INDEXACAO', '60'))):
        s.p.goto(f'file://{LAB}/pagina.html')
        # o cofre já existente está indexado antes do uso; o atraso vale para o que for criado depois
        s.p.evaluate('ric.lab.cacheDelay=2')
        s.p.evaluate('([n,c])=>ric.start(n,c)', [notes or BASE, {'actor': 'Auditoria', 'viewOnFileOpen': False, **(settings or {})}])
        s.p.evaluate('d=>{ric.lab.cacheDelay=d}', cache)
    def open(s, path): s.p.evaluate('p=>ric.openPath(p)', path); s.wait(150)
    def run(s, cid): s.p.evaluate('c=>ric.run(c)', cid); s.wait(150)
    def wait(s, ms=600): s.p.wait_for_timeout(ms)
    def paths(s, sub=''): return [x for x in s.p.evaluate('ric.paths()') if sub in x]
    def read(s, p): return s.p.evaluate('p=>ric.read(p)', p)
    def pick(s, text, title=None):
        s.p.locator('.prompt-input').last.fill(text); s.wait(60); i = s.p.locator('.suggestion-item')
        if title: i = i.filter(has=s.p.locator('.ric-suggestion-title', has_text=re.compile('^' + re.escape(title) + '$')))
        i.first.click(); s.wait(120)
    def prompt(s, text=None):
        if text is not None: s.p.locator('.modal input[type=text]').last.fill(text)
        s.p.locator('.modal button.mod-cta').last.click(); s.wait(900)
    def title(s): return s.p.locator('.modal-title').last.inner_text() if s.p.locator('.modal').count() else None
    def badge(s): 
        l = s.p.locator('.modal .ric-badge'); return l.last.inner_text() if l.count() else None
    def labels(s): return [re.sub(r' •$', '', x) for x in s.p.locator('.modal .setting-item-name').all_inner_texts() if x]
    def row(s, name): return s.p.locator('.modal .setting-item').filter(has=s.p.locator('.setting-item-name', has_text=re.compile('^' + re.escape(name) + r'( •)?$'))).first
    def notices(s): return s.p.evaluate('ric.lab.notices')
    def log(s): 
        x = s.paths('cadeia-de-custodia'); return [json.loads(l) for l in s.read(x[0]).splitlines()] if x else []
    def esc(s): s.p.keyboard.press('Escape'); s.wait(150)

# ------------------------------------------------------------ registro por tipo
def fields_of(L, cls_text):
    L.start(); L.run('nova-entidade'); L.pick(cls_text); L.prompt('Exemplo'); return L.labels()

@check('nova-entidade', 'a janela abre com o formulário do tipo escolhido, mesmo com indexação lenta')
def _(L):
    L.start(cache=400); L.run('nova-entidade'); L.pick('Lugar Place', 'Lugar'); L.prompt('Vila'); L.wait(900)
    assert L.badge() == 'Lugar', f'cabeçalho: {L.badge()}, texto: {L.p.locator(".modal").inner_text()[:90]!r}'

@check('nova-entidade', 'Data: o texto digitado entra como data expressa e normalizada')
def _(L):
    L.start(); L.run('nova-entidade'); L.pick('Data', 'Data'); L.prompt('1890-05-12')
    t = L.read(L.paths('RiC/Datas/')[0]); assert 'rico_expressedDate' in t and 'rico_normalizedDateValue' in t, t[:200]

@check('novo-documento', 'cria um documento e abre a aba Editar')
def _(L):
    L.start(); L.run('novo-documento'); L.prompt('Carta'); assert L.badge() == 'Documento' and 'Âmbito e conteúdo' in L.labels(), (L.badge(), L.labels()[:4])

@check('novo-documento', 'salvar grava os campos e registra a custódia')
def _(L):
    L.start(); L.run('novo-documento'); L.prompt('Carta'); L.row('Identificador').locator('input').fill('BR X 1')
    L.p.get_by_role('button', name='Salvar descrição').click(); L.wait(900)
    assert 'rico_identifier: BR X 1' in L.read(R + 'Carta.md'); assert L.log()[-1]['action'] == 'DESCRICAO'

@check('novo-documento', 'fechar com alterações não salvas pede confirmação')
def _(L):
    L.start(); L.run('novo-documento'); L.prompt('Carta'); L.row('Identificador').locator('input').fill('BR X 1'); L.esc()
    assert L.p.locator('.modal').count() >= 1, 'a janela fechou e o que foi digitado se perdeu sem aviso'

@check('novo-documento', 'nome igual ao de nota de outra pasta não gera link ambíguo')
def _(L):
    L.start(); L.run('novo-documento'); L.prompt('Câmara'); L.esc()
    b = [p.split('/')[-1] for p in L.paths('.md')]; assert len(b) == len(set(b)), 'duas notas com o mesmo nome de arquivo: ' + str([x for x in b if b.count(x) > 1])

@check('novo-conjunto', 'cria um conjunto documental')
def _(L):
    L.start(); L.run('novo-conjunto'); L.prompt('Fundo X'); assert L.badge() == 'Conjunto documental', L.badge()

@check('novo-agente', 'oferece só tipos de agente e abre o formulário certo')
def _(L):
    L.start(); L.run('novo-agente'); n = L.p.locator('.suggestion-item').count(); L.pick('Pessoa'); L.prompt('Ana'); assert n == 6 and L.badge() == 'Pessoa', (n, L.badge())

# ------------------------------------------------------------------ instanciação
def inst(L, **k):
    L.start(**k); L.open(R + 'Ofício 12.md'); L.run('nova-instanciacao'); L.prompt('Ofício 12 (TIFF)')

@check('nova-instanciacao', 'não mostra nenhum campo exclusivo do documento')
def _(L):
    # exclusivos do documento segundo as listas de atributos do RiC-CM 1.0.1 (cap. 4)
    only = ['A07', 'A10', 'A17', 'A24', 'A25', 'A26', 'A35', 'A38', 'A39']
    inst(L, cache=2); got = L.p.evaluate("[...document.querySelectorAll('.modal .ric-field .setting-item-description')].map(e=>e.innerText).join(' ')")
    bad = [c for c in only if re.search(r'RiC-' + c + r'\b', got)] + sorted({'Âmbito e conteúdo', 'Classificação', 'Nota de integridade', 'Idioma', 'Tipo de conteúdo', 'Espécie ou tipo documental', 'Estado do documento'} & set(L.labels()))
    assert not bad and L.badge() == 'Instanciação', (L.badge(), bad)

@check('nova-instanciacao', 'separa os campos próprios dos que também existem no documento')
def _(L):
    inst(L, cache=2); s = L.p.locator('.modal .ric-common'); assert s.count() == 1, 'campos próprios e comuns aparecem misturados numa lista só'
    assert not L.row('Condições de acesso').is_visible(), 'os comuns deveriam vir recolhidos'

@check('nova-instanciacao', 'mostra de qual documento é a instanciação')
def _(L):
    inst(L, cache=2); r = L.row('é ou foi instanciação de').locator('.setting-item-control').inner_text(); assert 'Ofício 12' in r and 'Ofício 12' in L.p.locator('.modal .ric-described').inner_text(), f'a linha mostra {r.strip()!r}'

@check('nova-instanciacao', 'só fica disponível em conjunto, documento ou parte')
def _(L):
    L.start(); L.open(A + 'Câmara.md'); a = L.p.evaluate("ric.available('nova-instanciacao')"); L.open(R + 'Correspondência.md'); assert not a and L.p.evaluate("ric.available('nova-instanciacao')")

# ------------------------------------------------------------ janela, relações
@check('visualizar', 'relação declarada na outra nota conta como informada')
def _(L):
    n = dict(BASE); n[R + 'Ofício 12.md'] = note('Record', 1, 'Ofício 12', hasOrHadInstantiation=['[[Ofício 12 (papel)]]'])
    L.start(n); L.open('RiC/Instanciações/Ofício 12 (papel).md'); L.run('visualizar'); t = L.row('é ou foi instanciação de').inner_text(); assert 'não informado' not in t, t

@check('visualizar', 'o rodapé não deixa texto aparecer por baixo')
def _(L):
    L.start(); L.open(R + 'Ofício 12.md'); L.run('descrever')
    gap = L.p.evaluate("(()=>{const f=[...document.querySelectorAll('.ric-form-footer')].pop().getBoundingClientRect(),m=[...document.querySelectorAll('.modal')].pop().getBoundingClientRect();return m.bottom-f.bottom})()"); assert gap < 4, f'sobra uma faixa de {gap:.0f} px'

@check('descrever', 'criar o destino pelo + não marca a relação como inválida')
def _(L):
    L.start(cache=250); L.open(R + 'Ofício 12.md'); L.run('descrever'); L.row('tem criador (produtor)').locator('.extra-setting-button').click(); L.wait(150)
    L.p.locator('.prompt-input').fill('Pedro'); L.wait(60); L.p.locator('.suggestion-item').last.click(); L.wait(120); L.pick('Pessoa'); L.wait(900)
    c = L.row('tem criador (produtor)').locator('.ric-chip'); assert c.count() == 1 and 'ric-chip-invalid' not in c.get_attribute('class'), c.get_attribute('title')

@check('adicionar-relacao', 'toda relação oferecida pode ser concluída')
def _(L):
    L.start(); L.open(R + 'Ofício 12.md'); L.run('adicionar-relacao'); L.p.locator('.prompt-input').fill('rico:hasOrHadTitle'); L.p.locator('.prompt-input').fill('hasOrHadTitle'); L.wait(80)
    if L.p.locator('.suggestion-item').count() == 0: return
    L.p.locator('.suggestion-item').first.click(); L.wait(120); L.p.locator('.prompt-input').fill('T'); L.wait(60); L.p.locator('.suggestion-item').last.click(); L.wait(500); raise AssertionError('; '.join(L.notices()) or 'sem resultado')

@check('adicionar-relacao', 'grava a relação e não duplica')
def _(L):
    L.start(); L.open(R + 'Ofício 12.md')
    for _i in range(2): L.run('adicionar-relacao'); L.pick('isOrWasIncludedIn'); L.pick('Correspondência'); L.wait(500)
    assert L.read(R + 'Ofício 12.md').count('[[Correspondência]]') == 1; assert any('já' in x for x in L.notices()), L.notices()

@check('classificar-nota', 'classifica e abre o formulário do tipo')
def _(L):
    L.start(); L.open('Notas/solta.md'); L.run('classificar-nota'); L.pick('Evento', 'Evento'); L.wait(900)
    assert 'ric_class: Event' in L.read('Notas/solta.md') and 'Texto sem propriedades.' in L.read('Notas/solta.md'); assert L.badge() == 'Evento', 'a janela de descrição não abre depois da classificação'

@check('abrir-painel', 'o painel acompanha a nota aberta')
def _(L):
    L.start(); L.open(R + 'Ofício 12.md'); L.run('abrir-painel'); L.wait(300); a = L.p.locator('#side').inner_text(); L.open(A + 'Câmara.md'); L.wait(300); b = L.p.locator('#side').inner_text(); assert 'Ofício 12' in a and 'Câmara' in b

@check('abrir-painel', 'o painel lista os objetos digitais sem carregá-los')
def _(L):
    L.start(obj_note([f'{ARQ}/foto #1.jpg'])); L.open(R + 'Ofício 12.md'); L.run('abrir-painel'); L.wait(300); assert 'foto #1.jpg' in L.p.locator('#side').inner_text() and L.p.locator('#side img').count() == 0; L.open(A + 'Câmara.md'); L.wait(300); assert 'foto #1.jpg' not in L.p.locator('#side').inner_text()

@check('inserir-ficha', 'não insere uma segunda ficha')
def _(L):
    L.start(); L.open(R + 'Ofício 12.md'); L.run('inserir-ficha'); L.wait(200); assert L.read(R + 'Ofício 12.md').count('```ric-ficha') == 1, 'a nota ficou com duas fichas'

# ------------------------------------------------------- validação e exportação
@check('validar-nota', 'o relatório conta só a entidade validada')
def _(L):
    L.start(); L.open(R + 'Ofício 12.md'); L.run('validar-nota'); L.wait(400); t = L.read(L.paths('Relatórios/')[0]); m = re.search(r'Entidades analisadas: \*\*(\d+)', t); assert m and m[1] == '1', m and m[0]

@check('validar-acervo', 'analisa todas as entidades')
def _(L):
    L.start(); L.run('validar-acervo'); L.wait(500); assert 'Entidades analisadas: **4**' in L.read(L.paths('Relatórios/')[0])

@check('validar-acervo', 'produtor informado por relação qualificada não vira pendência')
def _(L):
    n = dict(BASE); n['RiC/Relações/r.md'] = note('CreationRelation', 9, 'r', relationHasSource=['[[Ofício 12]]'], relationHasTarget=['[[Câmara]]'])
    L.start(n); L.open(R + 'Ofício 12.md'); L.run('validar-nota'); L.wait(400); t = L.read(L.paths('Relatórios/')[0]); assert 'criador' not in t and 'Sem proveniência' not in t, 'pede criador e proveniência que já existem'

for cid, ext in (('exportar-turtle', 'ttl'), ('exportar-jsonld', 'jsonld')):
    @check(cid, 'gera o arquivo com a data local no nome')
    def _(L, ext=ext, cid=cid):
        L.start(); L.run(cid); L.wait(500); f = L.paths('Exportações/'); day = L.p.evaluate("(()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`})()"); assert f and f[0].endswith(f'{day}.{ext}'), f'{f} (dia local: {day})'

@check('exportar-entorno', 'inclui quem está na ponta de uma relação qualificada')
def _(L):
    n = dict(BASE); n['RiC/Relações/r.md'] = note('AuthorshipRelation', 9, 'r', relationHasSource=['[[Ofício 12]]'], relationHasTarget=['[[Câmara]]'])
    L.start(n); L.open(R + 'Ofício 12.md'); L.run('exportar-entorno'); L.wait(500); t = L.read(L.paths('Exportações/')[0]); assert f'{U % 3}>\n    a rico:CorporateBody' in t, 'o agente é citado, mas sai sem tipo nem nome'

# ------------------------------------------------- vocabulário, custódia, painéis
@check('instalar-vocabularios', 'instala uma vez e não duplica')
def _(L):
    L.start(cache=5); L.run('instalar-vocabularios'); L.wait(6000); a = len(L.paths('Vocabulários/')); L.run('instalar-vocabularios'); L.wait(1500); assert a > 60 and len(L.paths('Vocabulários/')) == a, (a, len(L.paths('Vocabulários/')))

ASSUNTOS = (pathlib.Path(__file__).parent.parent / 'dados' / 'vocabulario-assuntos.csv').read_text(encoding='utf-8')
IMPORTADOS = 'RiC/Vocabulários/Importados/'
def escolher(L, nome, conteudo):
    with L.p.expect_file_chooser() as fc: L.p.get_by_role('button', name=re.compile('arquivo…$')).click()
    fc.value.set_files({'name': nome, 'mimeType': 'text/csv', 'buffer': conteudo}); L.wait(300)
def importar(L, csv, nome='Assuntos', tipo='Conceito', cod='utf-8'):
    L.run('importar-vocabulario'); escolher(L, nome + '.csv', csv.encode(cod)); L.p.locator('.modal select').select_option(label=tipo)
    L.p.get_by_role('button', name=re.compile('^(Importar|Substituir)$')).click(); L.wait(400)
def mais(L, campo, busca):
    L.row(campo).locator('[aria-label="Escolher valor"], [aria-label="Adicionar relação"]').click(); L.wait(200); L.p.locator('.prompt-input').last.fill(busca); L.wait(100)
    return [' — '.join(x.split('\n')) for x in L.p.locator('.suggestion-item').all_inner_texts()]

@check('importar-vocabulario', 'planilha do Excel (; e codificação do Windows): resume, importa e não cria notas')
def _(L):
    L.start(); antes = len(L.paths('.md')); L.run('importar-vocabulario'); escolher(L, 'Assuntos_do-arquivo.csv', 'Termo;Termos_Nao_Preferenciais_UF;Definicao_Notas\nAção popular;Actio popularis;Lei nº 4.717\nHabeas corpus;;'.encode('cp1252'))
    t = L.p.locator('.modal').inner_text(); assert '2 termos e 1 remissiva para importar.' in t, t; assert L.p.locator('.modal input[type=text]').input_value() == 'Assuntos do arquivo'
    L.p.get_by_role('button', name='Importar', exact=True).click(); L.wait(400); assert L.paths(IMPORTADOS) == [IMPORTADOS + 'assuntos-do-arquivo.json'] and 'Ação popular' in L.read(IMPORTADOS + 'assuntos-do-arquivo.json')
    assert len(L.paths('.md')) == antes and L.p.locator('.modal').count() == 0; e = L.log()[-1]; assert e['action'] == 'VOCABULARIO' and e['details']['termos'] == 2, e

@check('importar-vocabulario', 'a remissiva acha o termo no +, a nota nasce ao escolher e não se repete')
def _(L):
    L.start(); importar(L, ASSUNTOS); L.open(R + 'Ofício 12.md'); L.run('descrever'); op = mais(L, 'tem ou teve assunto', 'ananas')
    assert len(op) == 2 and op[0].startswith('Abacaxi — remissiva: Ananás · termo genérico: Fruta') and op[1].startswith('Criar nova'), op
    L.p.locator('.suggestion-item').first.click(); L.wait(900); assert 'Abacaxi' in L.row('tem ou teve assunto').inner_text(); n = L.read('RiC/Vocabulários/Conceito/Abacaxi.md'); assert 'rico_identifier: "2"' in n and '- Ananás' in n, n
    L.p.get_by_role('button', name='Salvar descrição').click(); L.wait(900); assert '[[Abacaxi]]' in L.read(R + 'Ofício 12.md'); L.esc()
    L.open(R + 'Correspondência.md'); L.run('descrever'); op = mais(L, 'tem ou teve assunto', 'Ananás'); assert len(op) == 2 and 'Abacaxi.md' in op[0], op; L.p.locator('.suggestion-item').first.click(); L.wait(600)
    assert len(L.paths('Abacaxi')) == 1 and 'Abacaxi' in L.row('tem ou teve assunto').inner_text()

@check('importar-vocabulario', 'cada vocabulário só aparece nos campos do seu tipo')
def _(L):
    L.start(); importar(L, ASSUNTOS); importar(L, 'Termo\nDireito de resposta', 'Espécies', 'Tipo de forma documental (espécie)')
    L.run('importar-vocabulario'); escolher(L, 'Espécies.csv', 'Termo\nDireito de resposta\nAta'.encode()); assert L.p.locator('.modal select').input_value() == 'DocumentaryFormType', 'ao substituir, o tipo é o que já estava'; L.p.get_by_role('button', name='Substituir', exact=True).click(); L.wait(400); L.open(R + 'Ofício 12.md'); L.run('descrever')
    a = mais(L, 'tem ou teve assunto', 'direito'); L.esc(); b = mais(L, 'Espécie ou tipo documental', 'direito'); assert [x.split(' — ')[0] for x in a[:-1]] == ['Direito', 'Direito civil', 'Direito penal', 'Direito de família'], a; assert [x.split(' — ')[0] for x in b[:-1]] == ['Direito de resposta'], b

@check('importar-vocabulario', 'planilha com defeito explica o problema e não importa')
def _(L):
    L.start(); L.run('importar-vocabulario'); escolher(L, 'x.csv', b'Nome;Codigo\nAta;1'); t = L.p.locator('.modal').inner_text(); assert 'coluna chamada “Termo”' in t and 'Nome, Codigo' in t and L.p.get_by_role('button', name='Importar', exact=True).count() == 0, t
    escolher(L, 'x.csv', 'Termo\nAta'.encode()); L.p.locator('.modal input[type=text]').fill('  '); assert L.p.get_by_role('button', name='Importar', exact=True).is_disabled(); assert not L.paths(IMPORTADOS)

@check('importar-vocabulario', 'mesmo nome substitui; remover pede confirmação e preserva as notas')
def _(L):
    L.start(); importar(L, ASSUNTOS); L.run('importar-vocabulario'); escolher(L, 'assuntos.csv', 'Termo\nLimão'.encode()); t = L.p.locator('.modal').inner_text(); assert '13 termos) e será substituído' in t, t
    L.p.get_by_role('button', name='Substituir', exact=True).click(); L.wait(400); assert len(L.paths(IMPORTADOS)) == 1 and 'Abacaxi' not in L.read(L.paths(IMPORTADOS)[0])
    L.run('nova-entidade'); L.pick('Conceito', 'Conceito'); L.prompt('limão'); L.esc(); assert L.paths('Vocabulários/Conceito/') == ['RiC/Vocabulários/Conceito/Limão.md'], L.paths('Conceito')
    L.run('importar-vocabulario'); L.p.locator('[aria-label="Remover assuntos"]').click(); L.wait(150); L.p.get_by_role('button', name='Cancelar', exact=True).click(); L.wait(150); assert L.paths(IMPORTADOS); L.p.locator('[aria-label="Remover assuntos"]').click(); L.wait(150); L.p.get_by_role('button', name='Remover', exact=True).click(); L.wait(400)
    assert not L.paths(IMPORTADOS) and L.paths('Limão.md') and 'neste cofre' not in L.p.locator('.modal').inner_text()

@check('nova-entidade', 'nome que é remissiva pergunta se deve usar o termo preferido')
def _(L):
    for botao, nota in (('Usar “Abacaxi”', 'Abacaxi'), ('Criar “ananás”', 'ananás')):
        L.start(); importar(L, ASSUNTOS); L.run('nova-entidade'); L.pick('Conceito', 'Conceito'); L.prompt('ananás'); assert 'remissiva de “Abacaxi”' in L.p.locator('.modal').last.inner_text(); L.p.get_by_role('button', name=botao).click(); L.wait(900); assert L.paths('Vocabulários/Conceito/') == [f'RiC/Vocabulários/Conceito/{nota}.md'], L.paths('Conceito')
    L.start(); importar(L, ASSUNTOS); L.run('nova-entidade'); L.pick('Conceito', 'Conceito'); L.prompt('ananás'); L.esc(); L.wait(300); assert not L.paths('Vocabulários/Conceito/')

@check('importar-vocabulario', 'com 30 mil termos, a busca responde na hora e a opção de criar continua visível')
def _(L):
    L.start(); csv = 'ID;Termo;Termos_Nao_Preferenciais_UF\n' + '\n'.join(f'{i};Termo número {i};Variante {i} | Outra forma {i}' for i in range(30000)); L.run('importar-vocabulario'); escolher(L, 'Grande.csv', csv.encode()); L.wait(1500)
    L.p.get_by_role('button', name='Importar', exact=True).click(); L.wait(1500); L.open(R + 'Ofício 12.md'); L.run('descrever'); L.wait(300); op = mais(L, 'tem ou teve assunto', 'termo'); assert len(op) == 60 and op[-1].startswith('Criar nova'), (len(op), op[-1:])
    ms = L.p.evaluate("(async()=>{const i=[...document.querySelectorAll('.prompt-input')].pop();let w=0;for(const q of ['va','variante 29','numero 2999','forma','zzz']){const t=performance.now();i.value=q;i.dispatchEvent(new Event('input'));w=Math.max(w,performance.now()-t)}return w})()"); print(f'      busca mais lenta: {ms:.0f} ms'); assert ms < 250, ms

DADOS = pathlib.Path(__file__).parent.parent / 'dados' / 'importacao'
def anexar(L, *arquivos):
    with L.p.expect_file_chooser() as fc: L.p.get_by_role('button', name='Escolher arquivos…').click()
    fc.value.set_files([{'name': n, 'mimeType': 'text/xml', 'buffer': b} for n, b in arquivos]); L.wait(400)
def amostra(nome): return (nome, (DADOS / nome).read_bytes())
def grande(n): return ('grande.xml', ('<ead><eadheader><eadid countrycode="BR" mainagencycode="BR-X">G</eadid></eadheader><archdesc level="fonds"><did><unitid>G</unitid><unittitle>Fundo grande</unittitle></did><dsc>' + ''.join(f'<c level="file"><did><unitid>{i}</unitid><unittitle>Dossiê</unittitle></did></c>' for i in range(n)) + '</dsc></archdesc></ead>').encode())

@check('importar-descricoes', 'EAD e EAC-CPF escolhidos juntos: resumo, importação, relatório e ligação aos agentes')
def _(L):
    L.start(); L.run('importar-descricoes'); assert L.p.get_by_role('button', name='Importar', exact=True).is_disabled(); anexar(L, amostra('ead-colecao.xml'), amostra('eac-emissora.xml')); t = L.p.locator('.modal').inner_text()
    assert 'ead-colecao.xml (EAD 2002): 5 descrições' in t and 'eac-emissora.xml (EAC-CPF): 1 agente' in t, t; pasta = L.p.locator('.modal input[type=text]').input_value(); assert pasta.startswith('ead-colecao 20'), pasta
    L.p.get_by_role('button', name='Importar', exact=True).click(); L.wait(2500); assert L.p.locator('.ric-import-modal').count() == 0, 'a janela continua aberta'; assert len(L.paths(f'RiC/Recursos documentais/{pasta}/')) == 5, L.paths('Recursos documentais')
    n = L.read(f'RiC/Recursos documentais/{pasta}/Coleção audiovisual de exemplo.md'); assert '[[Emissora de Exemplo]]' in n and '[[Coleção]]' in n, n; r = L.read(L.paths('Relatórios/Importação')[0]); assert 'Documentos e conjuntos (5)' in r and 'Agentes importados (1)' in r, r
    assert L.log()[-1]['action'] == 'IMPORTACAO' and L.log()[-1]['details']['descricoes'] == 5, L.log()[-1]

@check('importar-descricoes', 'a descrição importada abre no formulário, e salvar outro campo não desfaz os parágrafos')
def _(L):
    L.start(); L.run('importar-descricoes'); anexar(L, amostra('ead-fundo.xml')); L.p.get_by_role('button', name='Importar', exact=True).click(); L.wait(2500); c = [x for x in L.paths('Recursos documentais/ead-fundo') if x.endswith('Floriano Peixoto.md')][0]; antes = L.read(c)
    L.open(c); L.run('descrever'); L.wait(300); L.row('Âmbito e conteúdo').locator('textarea').fill('Texto revisto.'); L.p.get_by_role('button', name='Salvar descrição').click(); L.wait(900); depois = L.read(c)
    bloco = lambda t: re.search(r'rico_generalDescription:.*?(?=\n\w)', t, re.S).group(0); assert 'Texto revisto.' in depois and bloco(antes) == bloco(depois), (bloco(antes), bloco(depois))

@check('importar-descricoes', 'arquivo com defeito explica o problema e não trava os demais')
def _(L):
    L.start(); L.run('importar-descricoes'); anexar(L, ('ruim.xml', b'<ead><archdesc></ead>'), ('mets.xml', b'<mets/>'), amostra('eac-emissora.xml')); t = L.p.locator('.modal').inner_text()
    assert 'ruim.xml: o XML está malformado, na linha 1, coluna' in t and 'mets.xml: o arquivo não é EAD 2002' in t and 'eac-emissora.xml (EAC-CPF): 1 agente' in t, t; assert L.p.get_by_role('button', name='Importar', exact=True).is_enabled()
    anexar(L, ('ruim.xml', b'<ead><archdesc></ead>')); assert L.p.get_by_role('button', name='Importar', exact=True).is_disabled()

@check('importar-descricoes', 'mostra o andamento, pode ser interrompida e retomada sem duplicar')
def _(L):
    L.start(); L.run('importar-descricoes'); anexar(L, grande(400)); L.p.get_by_role('button', name='Importar', exact=True).click(); L.p.wait_for_function("/Importando [1-9]/.test(document.querySelector('.ric-import-progress')?.textContent || '')"); L.p.get_by_role('button', name='Interromper').click(); L.wait(1500)
    n = len(L.paths('Recursos documentais/grande')); assert 0 < n < 401, n; assert 'interrompida' in L.read(L.paths('Relatórios/Importação')[0])
    L.run('importar-descricoes'); anexar(L, grande(400)); L.p.get_by_role('button', name='Importar', exact=True).click(); L.p.wait_for_selector('.ric-import-modal', state='detached', timeout=60000); L.wait(500); assert len(L.paths('Recursos documentais/grande')) == 401, len(L.paths('Recursos documentais/grande'))
    v = L.p.evaluate("ric.app.plugin.custody.verify(ric.app.plugin.index.getGraph()).then(r => [r.chain.ok, r.untracked.length, r.unregistered.length])"); assert v[0] is True and v[1] == 0, v

@check('gerar-modelo-importacao', 'grava o modelo e as instruções; preenchido, ele é importado com a hierarquia')
def _(L):
    L.start(); L.run('gerar-modelo-importacao'); L.wait(500); m = L.paths('RiC/Modelos de importação/'); assert len(m) == 2 and m[1].endswith('modelo-descricoes.csv') or m[0].endswith('modelo-descricoes.csv'), m
    csv = [x for x in m if x.endswith('.csv')][0]; i = L.read([x for x in m if x.endswith('.md')][0]); assert re.search(r'\[\[[^\]]*modelo-descricoes\.csv\]\]', i) and '[parent_id]' in i, i[:300]
    cab = L.read(csv).strip().split(';'); linha = lambda **v: ';'.join(v.get(re.search(r'\[(?:secao )?([^\]]+)\]', c).group(1), '') for c in cab)
    planilha = '\r\n'.join([';'.join(cab), linha(reference_code='BR Z 1', level='Fundo', titulo='Câmara', produtores='Câmara de Exemplo'), linha(reference_code='BR Z 1.1', level='Item documental', parent_id='BR Z 1', titulo='Ata nº 1', data_inicial='12/05/1890', suportes='papel')])
    L.run('importar-descricoes'); anexar(L, ('preenchida.csv', planilha.encode('cp1252', 'ignore'))); L.p.get_by_role('button', name='Importar', exact=True).click(); L.wait(1500)
    a = L.read([x for x in L.paths('Recursos documentais/preenchida') if 'Ata' in x][0]); assert re.search(r'\[\[Câmara( \(BR Z 1\))?\]\]', a) and '1890-05-12' in a and 'ric_class: Record\n' in a, a; assert any('Ata nº 1 — suporte físico' in x for x in L.paths('Instanciações/preenchida')), L.paths('Instanciações')

@check('config', 'as mesmas configurações no Obsidian novo (busca) e no antigo, e as alterações são salvas')
def _(L):
    nomes = {}
    for modo in ('openTabById', 'openModern'):
        L.start(); L.p.evaluate(f'ric.app.setting.{modo}()'); L.wait(200); tab = L.p.locator('.mod-settings'); nomes[modo] = tab.locator('.setting-item-name').all_inner_texts(); L.row('Inserir ficha contextual nas notas novas').locator('input[type=checkbox]').click(); L.wait(200)
        assert L.p.evaluate('ric.app.plugin.settings.insertCard') is False; L.row('Responsável pela descrição').locator('input').fill('Ana'); L.wait(100); assert L.p.evaluate('ric.app.plugin.settings.actor') == 'Ana'; assert 'Nova raiz' in tab.inner_text()
    assert nomes['openTabById'] == nomes['openModern'] and len(nomes['openModern']) > 20, nomes

@check('verificar-custodia', 'edição direta recém-feita não é acusada como alteração sem registro')
def _(L):
    L.start(); L.run('selar-acervo'); L.prompt(); L.p.evaluate("p=>ric.app.vault.external(p, ric.read(p)+'nova linha')", R + 'Ofício 12.md'); L.wait(200); L.run('verificar-custodia'); L.wait(900)
    t = L.read(L.paths('Verificação de custódia')[0]); assert 'alteradas sem registro: **0**' in t, re.search(r'Entidades verificadas.*', t)[0]

@check('verificar-custodia', 'registro vindo de outro computador não quebra a cadeia')
def _(L):
    L.start(); L.run('selar-acervo'); L.prompt(); log = L.paths('cadeia-de-custodia')[0]
    # simula a sincronização: outro computador acrescentou uma entrada válida
    L.p.evaluate('''async (log) => { const lines = ric.read(log).trim().split('\\n'); const last = JSON.parse(lines[lines.length-1]); const canon = (o) => '{' + Object.keys(o).sort().map(k => JSON.stringify(k)+':'+(o[k] && typeof o[k]==='object' ? canon(o[k]) : JSON.stringify(o[k]))).join(',') + '}';
      const e = {seq:last.seq+1, prevHash:last.hash, ts:new Date().toISOString(), actor:'Outro computador', action:'SELO'}; const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(canon(e))); e.hash=[...new Uint8Array(h)].map(b=>b.toString(16).padStart(2,'0')).join(''); ric.app.vault.external(log, ric.read(log)+canon(e)+'\\n'); }''', log)
    L.wait(200); L.run('novo-conjunto'); L.prompt('Novo'); L.esc(); L.run('verificar-custodia'); L.wait(900); t = L.read(L.paths('Verificação de custódia')[0]); assert '**íntegro**' in t, 'a cadeia aparece como COMPROMETIDA'

@check('selar-acervo', 'com o registro desligado, não afirma que selou')
def _(L):
    L.start(settings={'custodyEnabled': False}); L.run('selar-acervo')
    if L.p.locator('.modal').count(): L.prompt()
    assert not any('Selo registrado para' in x for x in L.notices()), L.notices()

for cid, path in (('gerar-catalogo-bases', 'RiC/Catálogo RiC.base'), ('gerar-painel-dataview', 'RiC/Painel do acervo.md'), ('gerar-quadro-kanban', 'RiC/Fluxo de descrição.md')):
    @check(cid, 'não apaga em silêncio o que você personalizou')
    def _(L, cid=cid, path=path):
        L.start(); L.run(cid); L.wait(400); L.p.evaluate("p=>ric.app.vault.external(p, ric.read(p)+'\\n# MEU AJUSTE')", path); L.wait(200); L.run(cid); L.wait(400); assert 'MEU AJUSTE' in L.read(path), 'o arquivo foi sobrescrito sem perguntar'

for cid, dep in (('gerar-painel-dataview', 'Dataview'), ('gerar-quadro-kanban', 'Kanban')):
    @check(cid, f'avisa quando o plugin {dep} não está ativo')
    def _(L, cid=cid, dep=dep):
        L.start(); L.run(cid); L.wait(400); assert any(dep in x for x in L.notices()), 'nenhum aviso: a nota abre só com código'

# ---------------------------------------------- textos em português nas janelas
TIPOS = ['RecordSet', 'Record', 'RecordPart', 'Instantiation', 'CorporateBody', 'Person', 'Family', 'Group', 'Position', 'Mechanism', 'Agent', 'Activity', 'Event', 'Rule', 'Mandate', 'Date', 'Place', 'CarrierType', 'CreationRelation']

@check('visualizar', 'todo campo de toda janela tem definição em português ao passar o mouse')
def _(L):
    L.start({f'RiC/{c}.md': note(c, i + 1, c) for i, c in enumerate(TIPOS)}); en = L.p.evaluate("[...ric.plugin.ontology.properties.values()].map(p=>p.comment)"); total = 0
    for c in TIPOS:
        L.open(f'RiC/{c}.md'); L.run('descrever')
        if L.p.get_by_role('button', name='Mostrar todos os atributos').count(): L.p.get_by_role('button', name='Mostrar todos os atributos').click()
        got = L.p.evaluate("[...document.querySelectorAll('.modal .ric-field .setting-item-info')].map(e=>[e.innerText, e.title])"); total += len(got)
        bad = [n for n, t in got if not t or t in en or re.search(r'\b(the|of|that|which|Connects|Inverse)\b', t)]; assert got and not bad, (c, bad[:4]); L.esc()
    assert total > 300, total

# ------------------------------------------------------------- objeto digital
RAIZ = pathlib.Path(__file__).parents[2] if '__file__' in globals() else pathlib.Path.cwd()
ARQ = os.environ.get('RIC_ARQUIVOS', str(RAIZ / 'test/out/amostras')); PDFJS = os.environ.get('RIC_PDFJS', str(RAIZ / 'node_modules/pdfjs-dist/build')); WEB = {}
IN = 'RiC/Instanciações/Ofício 12 (papel).md'; OBJ = 'ric_objetos_digitais'
def obj_note(values, linked=True):
    n = dict(BASE); extra = {'isOrWasInstantiationOf': ['[[Ofício 12]]']} if linked else {}
    n[IN] = note('Instantiation', 4, 'Ofício 12 (papel)', **extra).replace('ric_status: rascunho', f'ric_status: rascunho\n{OBJ}: {json.dumps(values, ensure_ascii=False)}'); return n
def loaded(L, sel): return L.p.evaluate("s=>{const e=document.querySelector(s);return !!e&&(e.tagName==='IMG'?e.complete&&e.naturalWidth>0:e.tagName==='CANVAS'?e.width>0:e.readyState>=1)}", sel)

@check('adicionar-objeto-digital', 'instanciação: caminho do computador digitado na janela é salvo e exibido')
def _(L):
    L.start(); L.open(IN); L.run('descrever'); L.p.locator('.modal .ric-object-input input').fill(f'"{ARQ}/foto #1.jpg"'); L.wait(1100); assert loaded(L, '.modal img.ric-object-media'), 'sem visualização durante a edição'
    L.p.get_by_role('button', name='Salvar descrição').click(); L.wait(900); assert f'- "{ARQ}/foto #1.jpg"' in L.read(IN), L.read(IN); assert loaded(L, '.modal img.ric-object-media'); assert L.log()[-1]['action'] == 'DESCRICAO'

@check('adicionar-objeto-digital', 'imagem, vídeo e áudio do computador carregam direto; PDF e texto, com um clique')
def _(L):
    L.start(obj_note([f'{ARQ}/verso 100%.png', f'{ARQ}/video.webm', f'{ARQ}/audio.wav', f'{ARQ}/oficio.pdf', f'{ARQ}/antigo.txt'])); L.p.evaluate("async u=>{const m=await import(u+'/pdf.min.mjs');m.GlobalWorkerOptions.workerSrc=u+'/pdf.worker.min.mjs';window.pdfjsLib=m}", 'file://' + PDFJS)
    L.open(IN); L.run('visualizar'); L.wait(700)
    for t in ('img', 'video', 'audio'): assert loaded(L, f'.modal {t}.ric-object-media'), t
    b = L.p.locator('.modal .ric-object-open'); assert b.count() == 2; b.first.click(); L.wait(1200); assert 'Página 1 de 3' in L.p.locator('.modal .ric-object-bar').inner_text() and loaded(L, '.modal canvas')
    L.p.get_by_role('button', name='Próxima').click(); L.wait(600); assert 'Página 2 de 3' in L.p.locator('.modal .ric-object-bar').inner_text()
    L.p.locator('.modal .ric-object-open').first.click(); L.wait(300); assert 'Transcrição do ofício' in L.p.locator('.modal .ric-object-text').inner_text()

@check('adicionar-objeto-digital', 'endereço da internet só é acessado depois do clique')
def _(L):
    hits = []; L.p.on('request', lambda q: hits.append(q.url) if q.url.startswith('http') else None)
    L.start(obj_note([WEB['url'] + '/foto%20%231.jpg'])); L.open(IN); L.run('visualizar'); L.wait(500); assert not hits, hits
    L.p.locator('.modal .ric-object-open').click(); L.wait(600); assert hits and loaded(L, '.modal img.ric-object-media')
    L.p.locator('.modal .ric-object-link a').click(); assert L.p.evaluate('ric.lab.opened') == [WEB['url'] + '/foto%20%231.jpg']

@check('adicionar-objeto-digital', 'documento: cria a instanciação com o arquivo e o mostra na janela do documento')
def _(L):
    n = dict(BASE); del n[IN]; L.start(n); L.open(R + 'Ofício 12.md'); L.run('visualizar'); L.p.get_by_role('button', name='Adicionar…').click(); L.wait(150)
    L.p.locator('.ric-address-modal input[type=text]').fill(f'{ARQ}/foto #1.jpg'); L.prompt(); f = L.paths('Instanciações/'); assert len(f) == 1, f
    t = L.read(f[0]); assert 'ric_class: Instantiation' in t and '[[Ofício 12]]' in t and OBJ in t, t; assert OBJ not in L.read(R + 'Ofício 12.md'); assert L.badge() == 'Documento' and loaded(L, '.modal img.ric-object-media')

@check('adicionar-objeto-digital', 'documento com instanciação: pergunta em qual delas registrar')
def _(L):
    L.start(obj_note([f'{ARQ}/foto #1.jpg'])); L.open(R + 'Ofício 12.md'); L.run('adicionar-objeto-digital'); assert 'Ofício 12 (papel)' in L.p.locator('.ric-choice-modal').inner_text()
    L.p.locator('.ric-choice-modal').get_by_role('button', name='Ofício 12 (papel)').click(); L.wait(150); L.p.locator('.ric-address-modal input[type=text]').fill(f'{ARQ}/verso 100%.png'); L.prompt()
    assert 'foto #1.jpg' in L.read(IN) and 'verso 100%.png' in L.read(IN); assert len(L.paths('Instanciações/')) == 1; assert L.badge() == 'Instanciação'

@check('adicionar-objeto-digital', 'só se aplica a instanciação e a recursos documentais')
def _(L):
    L.start({f'RiC/{c}.md': note(c, i + 1, c) for i, c in enumerate(TIPOS)}); got = []
    for c in TIPOS:
        L.open(f'RiC/{c}.md'); a = L.p.evaluate("ric.available('adicionar-objeto-digital')"); L.run('descrever'); w = 'Objeto digital' in L.labels(); L.esc(); assert a == w, c
        if a: got.append(c)
    assert got == ['RecordSet', 'Record', 'RecordPart', 'Instantiation'], got

@check('adicionar-objeto-digital', 'arquivo ausente, formato sem visualização e endereço inválido dão mensagem clara')
def _(L):
    L.start(obj_note([f'{ARQ}/sumiu.jpg', 'D:\\Acervo\\matriz.tif', 'oficio sem caminho'])); L.open(IN); L.run('visualizar'); L.wait(500); t = L.p.locator('.modal .ric-object-section').inner_text()
    assert 'Visualização indisponível' in t and 'não tem visualização aqui' in t and 'Endereço não reconhecido: oficio sem caminho' in t, t
    L.p.get_by_role('button', name='Editar').last.click(); L.p.locator('.modal .ric-object-input input').first.fill('sem caminho 2'); L.p.get_by_role('button', name='Salvar descrição').click(); L.wait(300); assert any('não reconhecido' in x for x in L.notices()) and 'sem caminho 2' not in L.read(IN)

@check('adicionar-objeto-digital', 'a ficha da nota mostra o objeto e não o recarrega a cada mudança do acervo')
def _(L):
    L.start(obj_note([f'{ARQ}/audio.wav'])); L.open(IN); L.wait(300); assert loaded(L, '#note audio.ric-object-media'); L.p.evaluate("document.querySelector('#note audio').dataset.marca='1'")
    L.p.evaluate("p=>ric.app.vault.external(p, ric.read(p)+'x')", A + 'Câmara.md'); L.wait(700); assert L.p.evaluate("document.querySelector('#note audio').dataset.marca") == '1', 'o áudio foi recriado'

@check('exportar-turtle', 'endereço da internet sai como rdfs:seeAlso; caminho do computador não sai')
def _(L):
    L.start(obj_note(['https://acervo.ex.br/a/foto 1.jpg', 'C:\\Users\\ana\\foto.jpg'])); L.run('exportar-turtle'); L.wait(500); t = L.read(L.paths('Exportações/')[0]); assert 'rdfs:seeAlso <https://acervo.ex.br/a/foto%201.jpg>' in t and 'Users' not in t, t[-900:]
    assert any('só endereços da internet' in x for x in L.notices()), L.notices()

# ------------------------------------------------------------- raízes externas
CHAVE = 'ric-descricao-contextual-raizes-externas'
def computador(L, dirs): L.p.evaluate("([k,d])=>{ric.app.saveLocalStorage(k, Object.keys(d).length?d:null); ric.plugin.index.invalidate()}", [CHAVE, dirs])
ROOTS = {'externalRoots': ['acervo', 'matriz']}

@check('adicionar-objeto-digital', 'raiz externa: resolve e exibe pela pasta deste computador; trocar a pasta não muda a nota')
def _(L):
    L.start(obj_note(['acervo:foto #1.jpg']), ROOTS); computador(L, {'acervo': ARQ}); L.open(IN); L.run('visualizar'); L.wait(500); assert loaded(L, '.modal img.ric-object-media'); before = L.read(IN)
    L.p.locator('.modal .ric-object-link a').click(); assert L.p.evaluate('ric.lab.openedPaths') == [f'{ARQ}/foto #1.jpg']; L.esc()
    computador(L, {'acervo': 'Y:\\Outro Caminho'}); L.run('visualizar'); L.wait(300); L.p.locator('.modal .ric-object-link a').click(); assert L.p.evaluate('ric.lab.openedPaths')[-1] == 'Y:\\Outro Caminho\\foto #1.jpg'
    assert L.p.locator('.modal .ric-object-link a').get_attribute('href') == 'file:///Y:/Outro%20Caminho/foto%20%231.jpg'; L.esc()
    computador(L, {'acervo': '\\\\SERVIDOR\\Patrimonio'}); L.run('visualizar'); L.wait(300); assert L.p.locator('.modal .ric-object-link a').get_attribute('href') == 'file://servidor/Patrimonio/foto%20%231.jpg'; assert L.read(IN) == before

@check('adicionar-objeto-digital', 'raiz sem pasta neste computador: avisa na janela, na ficha e no documento, sem link quebrado')
def _(L):
    L.start(obj_note(['matriz:Lote01/0001_m.tif', 'acervo:foto #1.jpg']), ROOTS); computador(L, {'acervo': ARQ}); L.open(IN); L.wait(300); assert 'Raiz externa “matriz” não configurada neste computador' in L.p.locator('#note').inner_text()
    for path in (IN, R + 'Ofício 12.md'):
        L.open(path); L.run('visualizar'); L.wait(400); t = L.p.locator('.modal .ric-object-section').inner_text(); assert 'Raiz externa “matriz” não configurada neste computador' in t and '0001_m.tif' in t, t
        assert L.p.locator('.modal .ric-object-link a').count() == 1 and loaded(L, '.modal img.ric-object-media'), 'o outro arquivo continua funcionando'; L.esc()
    L.open(IN); L.run('visualizar'); L.p.locator('.modal').get_by_role('button', name='Abrir configurações').click(); L.wait(200); assert L.p.locator('.mod-settings .ric-root').count() == 3

@check('adicionar-objeto-digital', 'escolher no computador: dentro da raiz grava relativo (a mais próxima); fora, avisa e grava o caminho com /')
def _(L):
    L.start(settings=ROOTS); computador(L, {'acervo': 'Z:\\Acervo', 'matriz': 'Z:\\Acervo\\Matrizes'}); L.p.evaluate("window.caminhos={'foto #1.jpg':'Z:\\\\Acervo\\\\Matrizes\\\\Década de 70 (Original)\\\\foto #1.jpg','audio.wav':'C:\\\\Users\\\\ana\\\\audio.wav'}")
    L.open(IN); L.run('descrever')
    for f in ('foto #1.jpg', 'audio.wav'):
        with L.p.expect_file_chooser() as fc: L.p.get_by_role('button', name='Escolher no computador…').click()
        fc.value.set_files(f'{ARQ}/{f}'); L.wait(200)
    got = [e.input_value() for e in L.p.locator('.modal .ric-object-input input').all()]; assert got == ['matriz:Década de 70 (Original)/foto #1.jpg', 'C:/Users/ana/audio.wav'], got; assert any('fora das raízes' in x for x in L.notices())
    L.p.get_by_role('button', name='Salvar descrição').click(); L.wait(900); t = L.read(IN); assert 'matriz:Década de 70 (Original)/foto #1.jpg' in t and 'C:/Users/ana/audio.wav' in t and '\\' not in t, t

@check('adicionar-objeto-digital', 'caminho completo digitado é convertido ao salvar; endereço que já estava na nota não é tocado')
def _(L):
    L.start(obj_note([f'{ARQ}/audio.wav']), ROOTS); computador(L, {'acervo': ARQ}); L.open(IN); L.run('descrever'); L.p.get_by_role('button', name='Outro endereço').click(); L.p.locator('.modal .ric-object-input input').last.fill(f'"{ARQ}/verso 100%.png"')
    L.p.get_by_role('button', name='Salvar descrição').click(); L.wait(900); t = L.read(IN); assert f'{ARQ}/audio.wav' in t and 'acervo:verso 100%.png' in t and f'{ARQ}/verso' not in t, t
    L.esc(); L.open(R + 'Ofício 12.md'); L.run('adicionar-objeto-digital'); L.p.locator('.ric-choice-modal').get_by_role('button', name='Criar nova instanciação').click(); L.wait(150); L.p.locator('.ric-address-modal input[type=text]').fill(f'{ARQ}/oficio.pdf'); L.prompt(); assert any('acervo:oficio.pdf' in L.read(x) for x in L.paths('Instanciações/'))

@check('adicionar-objeto-digital', 'configurações: adicionar, escolher pasta, definir padrão e remover; a pasta nunca vai para data.json')
def _(L):
    L.p.expose_function('pastaExiste', lambda path: os.path.isdir(path)); L.start(obj_note(['matriz:a.tif', 'verso 100%.png'])); saved = lambda: json.dumps(L.p.evaluate('ric.plugin.stored')); local = lambda: L.p.evaluate('k=>ric.app.loadLocalStorage(k)', CHAVE)
    tab = L.p.locator('.mod-settings'); L.p.evaluate('ric.app.setting.openTabById()'); L.wait(200); assert 'apenas para este computador' in tab.inner_text() and 'matriz:' in tab.inner_text(), 'o nome usado na nota já aparece'
    new = tab.locator('.ric-root').last; new.locator('input').first.fill('Acervo'); new.locator('input').last.fill(ARQ); L.wait(200); assert 'pasta encontrada' in new.inner_text(), new.inner_text(); new.get_by_role('button', name='Adicionar').click(); L.wait(300)
    assert local() == {'acervo': ARQ} and '"acervo"' in saved() and ARQ not in saved()
    L.p.evaluate("ric.lab.folder='\\\\\\\\SERVIDOR\\\\Matrizes'"); row = tab.locator('.ric-root').filter(has_text='matriz:'); row.get_by_role('button', name='Escolher pasta…').click(); L.wait(200); assert local()['matriz'] == '\\\\SERVIDOR\\Matrizes' and 'não encontrada agora' in row.inner_text(), (local(), row.inner_text())
    bad = tab.locator('.ric-root').last; bad.locator('input').first.fill('https'); bad.get_by_role('button', name='Adicionar').click(); assert any('inválido ou reservado' in x for x in L.notices())
    row.locator('input').fill('pasta relativa'); L.wait(100); assert 'não reconhecido' in row.inner_text() and local()['matriz'] == '\\\\SERVIDOR\\Matrizes'
    tab.locator('.setting-item').filter(has_text='Raiz padrão').locator('select').select_option('acervo'); L.wait(200); assert '"defaultRoot": "acervo"' in saved()
    row.locator('.extra-setting-button').click(); L.wait(150); L.p.locator('.ric-choice-modal').get_by_role('button', name='Remover').click(); L.wait(300); assert 'matriz' not in local() and 'SERVIDOR' not in saved() and 'matriz:a.tif' in L.read(IN)
    L.esc(); L.open(IN); L.run('visualizar'); L.wait(400); assert loaded(L, '.modal img.ric-object-media'), 'caminho simples pela raiz padrão'

@check('validar-nota', 'raiz sem pasta gera um aviso só, e o relatório não cita a pasta de ninguém')
def _(L):
    L.start(obj_note(['matriz:a.tif', 'matriz:b.tif', 'acervo:c.jpg']), ROOTS); computador(L, {'acervo': ARQ}); L.open(IN); L.run('validar-nota'); L.wait(400); t = L.read(L.paths('Relatórios/')[0]); assert t.count('E032') == 1 and 'E031' not in t and 'Erros: **0**' in t and ARQ not in t, t

@check('exportar-jsonld', 'raiz externa sai como texto, sem a pasta do computador')
def _(L):
    L.start(obj_note(['acervo:Década de 70 (Original)/ata.pdf']), ROOTS); computador(L, {'acervo': ARQ}); L.run('exportar-jsonld'); L.wait(500); t = L.read(L.paths('Exportações/')[0]); g = json.loads(t)['@graph']; assert any({'@value': 'acervo:Década de 70 (Original)/ata.pdf'} in n.get('rico:identifier', []) for n in g) and ARQ not in t, t[-600:]

@check('adicionar-objeto-digital', 'arquivo que não abre dá mensagem; programa não é executado')
def _(L):
    L.start(obj_note(['acervo:sumiu.tif', 'acervo:instalar.exe']), ROOTS); computador(L, {'acervo': 'Z:\\Acervo'}); L.open(IN); L.run('visualizar'); L.wait(200); links = L.p.locator('.modal .ric-object-link a'); links.nth(0).click(); L.wait(100); assert any('Não foi possível abrir Z:\\Acervo\\sumiu.tif' in x for x in L.notices()), L.notices()
    links.nth(1).click(); L.wait(100); assert L.p.evaluate('ric.lab.openedPaths')[-1] == 'pasta:Z:\\Acervo\\instalar.exe'

# ------------------------------------------------------ janela: sair sem perder
def edit(L):
    L.start(); L.open(R + 'Ofício 12.md'); L.run('descrever'); L.row('Identificador').locator('input').fill('BR X 9')

@check('descrever', 'ao fechar com alterações: salvar grava, descartar não grava, continuar mantém')
def _(L):
    edit(L); L.esc(); L.p.get_by_role('button', name='Continuar editando').click(); L.wait(100); assert L.row('Identificador').locator('input').input_value() == 'BR X 9'
    L.p.locator('.modal-close-button').first.click(); L.wait(100); L.p.get_by_role('button', name='Salvar', exact=True).click(); L.wait(900); assert 'BR X 9' in L.read(R + 'Ofício 12.md') and L.p.locator('.modal').count() == 0
    edit(L); L.p.locator('.modal-bg').first.click(position={'x': 5, 'y': 5}); L.wait(100); L.p.get_by_role('button', name='Descartar').click(); L.wait(300); assert 'BR X 9' not in L.read(R + 'Ofício 12.md') and L.p.locator('.modal').count() == 0

@check('descrever', 'abrir outra entidade com alterações pendentes também pergunta')
def _(L):
    n = dict(BASE); n[R + 'Ofício 12.md'] = note('Record', 1, 'Ofício 12', hasCreator=['[[Câmara]]']); L.start(n); L.open(R + 'Ofício 12.md'); L.run('descrever'); L.row('Identificador').locator('input').fill('BR X 9')
    L.p.locator('.ric-tab').first.click(); L.p.locator('.modal .ric-chip-link').first.click(); L.wait(150); assert L.p.locator('.ric-choice-modal').count() == 1; L.p.get_by_role('button', name='Salvar', exact=True).click(); L.wait(1200); assert 'BR X 9' in L.read(R + 'Ofício 12.md') and L.title() == 'Câmara', L.title()

@check('descrever', 'os atributos comuns abrem, são salvos e reaparecem abertos')
def _(L):
    L.start(); L.open(IN); L.run('descrever'); L.p.locator('.ric-common summary').click(); L.row('Condições de acesso').locator('textarea').fill('Restrito'); L.p.get_by_role('button', name='Salvar descrição').click(); L.wait(900)
    assert 'rico_conditionsOfAccess: Restrito' in L.read(IN); L.p.get_by_role('button', name='Editar').last.click(); L.wait(100); assert L.row('Condições de acesso').is_visible()

@check('adicionar-relacao', 'não repete relação já declarada na outra nota')
def _(L):
    L.start(obj_note([])); L.open(R + 'Ofício 12.md'); L.run('adicionar-relacao'); L.pick('hasOrHadInstantiation'); L.pick('papel'); L.wait(400); assert 'Instantiation' not in L.read(R + 'Ofício 12.md') and any('já existia' in x for x in L.notices()), L.notices()

@check('gerar-catalogo-bases', 'Substituir troca o arquivo; Abrir o existente preserva')
def _(L):
    p = 'RiC/Catálogo RiC.base'; L.start(); L.run('gerar-catalogo-bases'); L.wait(300)
    for name, keep in (('Abrir o existente', True), ('Substituir', False)):
        L.p.evaluate("p=>ric.app.vault.external(p, ric.read(p)+'\\n# MEU AJUSTE')", p); L.run('gerar-catalogo-bases'); L.wait(200); L.p.get_by_role('button', name=name).click(); L.wait(300); assert ('MEU AJUSTE' in L.read(p)) == keep, name

QUADRO = 'RiC/Fluxo de descrição.md'
def coluna(L, nome):
    cur = None
    for l in L.read(QUADRO).split('\n'):
        if l.startswith('## '): cur = l[3:]
        if l.startswith('- ') and nome in l: return cur
def arrastar(L, nome, para):
    t = L.read(QUADRO); c = next(l for l in t.split('\n') if l.startswith('- ') and nome in l)
    L.p.evaluate('([p,d])=>ric.app.vault.external(p,d)', [QUADRO, t.replace(c + '\n', '').replace(f'## {para}\n\n', f'## {para}\n\n{c}\n')])
def estado_no_formulario(L, path, valor):
    L.open(path); L.run('descrever'); L.p.locator('.modal select.dropdown').first.select_option(valor); L.p.get_by_role('button', name='Salvar descrição').click(); L.wait(1000); L.esc()

@check('gerar-quadro-kanban', 'mover um cartão não desfaz o estado mudado pelo formulário em outra nota')
def _(L):
    L.start(); L.run('gerar-quadro-kanban'); L.wait(400); estado_no_formulario(L, R + 'Correspondência.md', 'aprovada'); arrastar(L, 'Ofício 12]]', 'em revisão'); L.wait(3200)
    assert 'ric_status: em revisão' in L.read(R + 'Ofício 12.md'); assert 'ric_status: aprovada' in L.read(R + 'Correspondência.md'), 'o estado voltou para o da coluna antiga'; assert coluna(L, 'Correspondência') == 'aprovada' and coluna(L, 'Ofício 12]]') == 'em revisão'
    assert 'ric_status: rascunho' in L.read(A + 'Câmara.md') and coluna(L, 'Câmara') == 'rascunho'

@check('gerar-quadro-kanban', 'abrir o quadro leva os cartões para o estado atual das notas, e dois movimentos seguidos valem')
def _(L):
    L.start(); L.run('gerar-quadro-kanban'); L.wait(400); estado_no_formulario(L, A + 'Câmara.md', 'publicada'); L.open(QUADRO); L.wait(800); assert coluna(L, 'Câmara') == 'publicada', coluna(L, 'Câmara')
    arrastar(L, 'Ofício 12]]', 'em revisão'); L.wait(300); arrastar(L, 'Correspondência', 'em descrição'); L.wait(3500)
    assert [('ric_status: ' + e) in L.read(x) for e, x in (('em revisão', R + 'Ofício 12.md'), ('em descrição', R + 'Correspondência.md'), ('publicada', A + 'Câmara.md'))] == [True] * 3

def serve():
    class H(http.server.SimpleHTTPRequestHandler):
        def end_headers(s): s.send_header('Access-Control-Allow-Origin', '*'); super().end_headers()
        def log_message(s, *a): pass
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=ARQ)); threading.Thread(target=srv.serve_forever, daemon=True).start(); return f'http://127.0.0.1:{srv.server_port}'

def main():
    WEB['url'] = serve()
    res = []
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path=os.environ.get('RIC_CHROME', '/usr/bin/google-chrome'), args=['--no-sandbox', '--allow-file-access-from-files', '--no-proxy-server', '--disable-background-networking'])
        ctx = b.new_context(viewport={'width': 1400, 'height': 900}, timezone_id='America/Sao_Paulo', locale='pt-BR'); ctx.set_default_timeout(4000)
        for cmd, title, fn in checks:
            p = ctx.new_page(); L = Lab(p); p.expose_function('lerArquivoLocal', lambda path: base64.b64encode(open(path, 'rb').read()).decode())
            # 23h30 em São Paulo = dia seguinte em UTC
            if 'data local' in title: p.clock.install(time='2026-12-29T02:30:00Z')
            try:
                fn(L); err = p.evaluate('ric.lab.errors'); ok, why = (not err), '; '.join(err)
            except AssertionError as e: ok, why = False, str(e)
            except Exception as e: ok, why = False, 'exceção: ' + str(e).split('\n')[0]
            res.append({'comando': cmd, 'verificacao': title, 'ok': ok, 'detalhe': why}); print('✔' if ok else '✘', f'{cmd}: {title}', '' if ok else f'\n      → {why[:260]}'); p.close()
        p = ctx.new_page(); L = Lab(p); L.start(); cmds = set(p.evaluate('ric.commands()')); b.close()
    un = sorted(cmds - {c for c, _, _ in checks}); print(f'\n{sum(r["ok"] for r in res)}/{len(res)} aprovadas · {len(cmds)} comandos · sem verificação: {un or "nenhum"}')
    if OUT: json.dump(res, open(OUT, 'w'), ensure_ascii=False, indent=1)
    return 0 if all(r['ok'] for r in res) and not un else 1
sys.exit(main())
