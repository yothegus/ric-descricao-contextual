# RiC Descricao Contextual

Plugin para descrever itens documentais no Obsidian segundo a abordagem contextual do **Records in Contexts (RiC)** do ICA/EGAD. Cada entidade (documento, conjunto documental, instanciação, agente, atividade, norma, data, lugar, relação) é uma nota; os atributos e as relações ficam nas propriedades da nota, com correspondência direta às propriedades do **RiC-O 1.1**. O cofre vira um grafo arquivístico que pode ser navegado no Obsidian, consultado com Dataview/Bases e exportado como RDF.

O nome sem acentos segue as regras do diretório de plugins do Obsidian.

## Fundamentos normativos

| Parte do RiC | Como o plugin usa |
|---|---|
| **RiC-FAD 1.0** | Princípios: proveniência expandida (múltiplos produtores, acumuladores, papéis), contextos dinâmicos e preservação da autenticidade e integridade da descrição. |
| **RiC-CM 1.0.1** | Entidades (RiC-E01–E22), atributos por entidade (cap. 4), relações e suas categorias (cap. 5.2) e atributos das relações (RiC-RA01–RA06: certeza, data, descrição, identificador, fonte, lugar). |
| **RiC-O 1.1** | Fonte única das classes e propriedades (107 classes, 75 propriedades de dados, 431 de objeto), gerada automaticamente das listas CSV oficiais. Domínios, alcances, inversas e cadeias de propriedades (relações n-árias) vêm da ontologia. |
| **RiC-AG** | Recomendações aplicadas: começar por nome e identificador; todo documento tem ao menos uma instanciação; datas com forma expressa e forma normalizada; uso de vocabulários SKOS; crosswalk ISAD(G)/ISAAR(CPF)/ISDF → RiC-CM exibido como dica em cada campo. |

## Instalação (Installation)

**Pelo Obsidian:** Configurações → Plugins da comunidade → Procurar → "RiC Descricao Contextual" → Instalar → Ativar.

**Manual:** baixe `main.js`, `manifest.json` e `styles.css` da [versão mais recente](https://github.com/yothegus/ric-descricao-contextual/releases/latest), copie para `<cofre>/.obsidian/plugins/ric-descricao-contextual/` e ative o plugin em **Configurações → Plugins da comunidade**.

Requer Obsidian 1.7.2 ou mais recente, **no computador** (Windows, macOS ou Linux). As raízes externas pedem a versão 1.8.7, e o catálogo em Bases, a 1.9. O plugin não é instalado no celular porque usa funções do sistema para abrir arquivos e escolher pastas; lá, as notas continuam legíveis, mas sem a janela, a ficha e os comandos.

## Como usar (Usage)

1. Em **Configurações → RiC Descricao Contextual**, informe o responsável pela descrição e a base de IRI da instituição.
2. Na paleta de comandos, execute *Instalar vocabulários controlados iniciais* e *Selar estado atual do acervo*.
3. Execute *Novo documento (item documental)* e preencha o formulário. Relacione o documento ao produtor, ao conjunto e às demais entidades; as que não existirem podem ser criadas dali mesmo.
4. Execute *Validar todo o acervo* para conferir a descrição e *Exportar acervo em RiC-O* para gerar o RDF.

A pasta [`exemplo`](exemplo) traz um acervo fictício já descrito: copie-a, abra a cópia como cofre no Obsidian, instale o plugin e comece pela nota `Comece aqui`.

## Modelo de dados no cofre

```yaml
---
ric_class: Record                      # classe RiC-O (obrigatória)
ric_id: 1c46eb16-346c-453c-845a-...    # UUID persistente (obrigatório, imutável)
ric_status: em descrição               # fluxo de trabalho (não exportado)
rico_name: Ofício nº 12 ao Governo da Província…
rico_identifier: BR XX CMVE.01.012
rico_creationDate: '1890-05-12'
rico_scopeAndContent: A Câmara solicita…
rico_hasDocumentaryFormType: ['[[Ofício]]']
rico_hasCreator: ['[[Câmara Municipal de Vila Esperança]]']
rico_isOrWasIncludedIn: ['[[Correspondência expedida]]']
---
```

- `rico_<propriedade>` corresponde exatamente a `rico:<propriedade>` do RiC-O 1.1. Atributos são texto; relações são listas de links.
- `ric_objetos_digitais` (só em instanciações): endereços dos arquivos, um por item. Ver **Objeto digital**.
- `ric_iri` (opcional) substitui o IRI gerado — usado nos vocabulários oficiais (ex. `recordSetTypes#Fonds`) e na ISO 639-2.
- Cada relação é declarada de um lado só; o lado inverso é calculado (janela, painel, ficha, validação) e exportado. A instanciação nova guarda a ligação com o documento em `rico_isOrWasInstantiationOf`.
- Relações com certeza, datas, fonte ou papel viram **relações qualificadas**: notas de classes n-árias do RiC-O (`CreationRelation`, `AuthorshipRelation`, `WholePartRelation`…), com `relationHasSource`/`relationHasTarget`.

## Funcionalidades

**Descrição**
- *Nova entidade RiC…*, *Novo documento (item documental)*, *Novo conjunto documental*, *Novo agente*, *Nova instanciação do recurso documental atual*, *Adicionar objeto digital*.
- **Janela da entidade**, com duas abas sobre o mesmo leiaute:
  - **Visualizar**: a descrição como ficha, com atributos na ordem do RiC-CM, campos recomendados ainda vazios sinalizados, relações declaradas, relações recebidas (lidas na direção inversa), relações qualificadas e diagnóstico. Clicar numa entidade relacionada a exibe na mesma janela, com botão **Voltar**; Ctrl/Cmd + clique abre a nota.
  - **Editar**: o formulário do tipo da entidade, com dica ISAD(G)/ISAAR(CPF)/ISDF e código RiC em cada campo, a definição em português ao passar o mouse, valores controlados escolhidos entre notas de vocabulário, relações restritas ao domínio e ao alcance do RiC-O e criação da entidade de destino sem sair do formulário. **Salvar** grava e volta à visualização atualizada; **Cancelar** descarta as alterações; fechar com alterações pendentes pergunta o que fazer.
  - Relação declarada na outra entidade aparece na linha correspondente com borda tracejada, só para leitura.
  - Por padrão, a janela abre ao **registrar** uma entidade (aba Editar) e ao **abrir** uma nota de entidade pelo explorador, por link ou pela busca (aba Visualizar). Trocar de aba do Obsidian não reabre a janela. As duas aberturas automáticas podem ser desligadas em **Configurações → Janela da entidade**.
- **Painel de contexto** (barra lateral) e **ficha** (bloco ` ```ric-ficha``` ` na nota): atributos, relações declaradas e recebidas agrupadas pelas categorias do RiC-CM 5.2, relações qualificadas e diagnóstico. O ícone ao lado de cada relação a converte em relação qualificada; clicar numa entidade abre a janela dela; a ficha tem o botão **Abrir em janela**.
- *Classificar nota atual como entidade RiC* para notas já existentes.
- *Instalar vocabulários controlados iniciais*: tipos de conjunto (vocabulário ICA), espécies documentais, estado, tipo de conteúdo, suporte, representação, datas, idiomas (ISO 639-2), tipos de entidade, norma e atividade.
- *Importar vocabulário controlado de uma planilha*: tesauros e listas de termos em CSV, com remissivas. Ver **Vocabulários controlados**.
- *Importar descrições (EAD, EAC-CPF ou planilha CSV)*: traz descrições do AtoM, do plugin Descrição Arquivística ou de uma planilha. Ver **Importação de descrições**.

**Importação de descrições**

- **Formatos:** EAD 2002 e EAC-CPF, inclusive exportados pelo AtoM, e a planilha do comando *Gerar modelo de planilha para importação*, igual à do plugin Descrição Arquivística.
- **Do nível à rede:** cada unidade de descrição vira um conjunto documental ou um documento, ligado ao nível superior, aos produtores, à custodiadora, aos assuntos, lugares, eventos e atividades. Suporte físico e objeto digital viram instanciações.
- **Nada se perde nem é inventado:** o que não tem lugar próprio no RiC vai para a descrição geral, com o rótulo da norma; nível desconhecido fica sem tipo.
- **Nada é sobrescrito:** o que já existe no cofre é pulado e aproveitado nas ligações. Um relatório lista o que foi criado, pulado e avisado.
- **Correspondência completa e limites:** [Importação](docs/importacao.md).

**Vocabulários controlados**

Além dos termos iniciais, o plugin importa vocabulários de planilhas CSV, no mesmo formato do plugin Descrição Arquivística: a mesma planilha serve aos dois.

```csv
ID,Termo,Status,Termos_Nao_Preferenciais_UF,Termos_Especificos_NT,Termos_Relacionados_RT,Definicao_Notas
1,Abastecimento de água,Ativo,Fornecimento de água | Água encanada,,Saneamento,Captação e distribuição de água à população.
2,Saneamento,Ativo,,Abastecimento de água,,
```

- **Colunas:** só `Termo` é obrigatória. As outras reconhecidas são `ID`, `Status`, `Termos_Nao_Preferenciais_UF` (remissivas), `Termos_Especificos_NT`, `Termos_Genericos_BT`, `Termos_Relacionados_RT` e `Definicao_Notas`. Os itens de uma célula são separados por `|`. O separador das colunas (vírgula, ponto e vírgula ou tabulação) e a codificação, inclusive a do Excel, são detectados.
- **Tipo dos termos:** cada vocabulário é de um tipo (Conceito, Tipo de suporte, Lugar…), e só os campos que aceitam esse tipo oferecem os termos. Nas relações abertas a qualquer entidade, como o assunto, aparecem os de Conceito e de Lugar. Para usar a mesma planilha em dois tipos, importe-a duas vezes, com nomes diferentes.
- **Busca:** no botão **+** do campo, a partir de duas letras, sem diferença de acento ou maiúscula. Procurar pela remissiva leva ao termo preferido.
- **Notas só do que é usado:** ao escolher um termo, o plugin cria a nota dele, com código, definição e remissivas (em `aliases`, os outros nomes de uma nota no Obsidian). Da vez seguinte, usa a mesma nota. Um tesauro com milhares de termos não enche o cofre.
- **Criar pelo nome:** se o nome digitado for uma remissiva, o plugin pergunta se deve usar o termo preferido. Criar termos fora do vocabulário continua possível.
- **Planilha com repetições:** linhas do mesmo termo são unidas; termos com status diferente de ativo, aceito ou aprovado ficam de fora; remissiva que é também termo preferido, ou que levaria a dois termos, é descartada. A janela mostra o resumo antes de importar.
- **Atualizar ou remover:** importar com o mesmo nome substitui o vocabulário; a lista na mesma janela permite remover. As notas já criadas não mudam em nenhum dos casos.
- **Onde fica:** `RiC/Vocabulários/Importados`, um arquivo `.json` por vocabulário, que acompanha a sincronização do cofre. No Obsidian Sync, ligue a sincronização de todos os outros tipos de arquivo.
- **Limites:** o termo genérico aparece na busca, mas a hierarquia não vira relação entre as notas. As remissivas ficam na nota e não são exportadas em RiC-O. A validação não aponta termos fora do vocabulário.

**Instanciação e documento**

O RiC separa o documento (*Record*: conteúdo, contexto, independentemente do suporte) da instanciação (*Instantiation*: o papel, o arquivo, o microfilme). O formulário da instanciação segue a lista do RiC-CM 4.3:

- em primeiro lugar, os atributos dela: identificador, nome, tipo e dimensão do suporte, tipo de representação, dimensão, técnica de produção, características físicas, qualidade da representação, estrutura;
- numa seção recolhida, cinco atributos que o RiC-CM prevê também no documento (condições de acesso e de uso, autenticidade, história, descrição geral), para o que valer só para aquela instanciação;
- âmbito e conteúdo, classificação, espécie, idioma, integridade e os demais atributos só do documento não aparecem.

**Objeto digital**

O endereço do arquivo pode ser um caminho no computador (`C:\Acervo\foto.jpg`, `\\servidor\pasta\foto.jpg`, inclusive com as aspas de “Copiar como caminho”), um endereço da internet (`https://…`), um arquivo do cofre (`[[foto.jpg]]`) ou um caminho com **raiz externa** (`acervo:Fotos/foto.jpg`, ver adiante); qualquer deles aceita rótulo na forma `[rótulo](endereço)`. O arquivo não é copiado nem alterado.

| Entidade | Objeto digital |
|---|---|
| Instanciação | Campo próprio: o arquivo concreto é a instanciação |
| Documento, parte de documento, conjunto documental | A janela mostra os arquivos das instanciações; *Adicionar objeto digital* cria a instanciação já ligada, ou pergunta em qual das existentes registrar |
| Agente, atividade, evento, lugar, data | Não se aplica: uma foto da pessoa ou do lugar é um documento, com sua instanciação, ligado por relação |
| Norma e mandato | Não se aplica: o texto digital da norma é um documento (relação “é ou foi expressa por”) |
| Vocabulários e relações qualificadas | Não se aplica |

| Formato | Visualização |
|---|---|
| jpg, png, gif, webp, avif, bmp, svg | Direta |
| mp4, webm, mov, mkv, ogv; mp3, wav, ogg, m4a, flac, opus | Direta, conforme os codecs do aparelho |
| pdf | Com um clique, página a página |
| txt, csv, xml, json, srt, vtt | Com um clique |
| tif, docx, zip e outros | Só o link, que abre no programa padrão |

- Arquivo do computador só pode ser visto no próprio computador. Endereço da internet só é acessado depois do clique em **Visualizar**.
- Na exportação, endereços da internet saem como `rdfs:seeAlso` da instanciação (o RiC-O não tem propriedade para o endereço do arquivo). O de uma raiz externa sai como texto em `rico:identifier` (`"acervo:Fotos/foto.jpg"`): identifica o arquivo no acervo, sem virar uma IRI que não existe. Caminhos completos do computador e do cofre não são exportados.

**Raízes externas: o mesmo endereço em qualquer computador**

`C:/Users/ana/Fotos/catedral.jpg` só funciona no computador de Ana. Com uma raiz externa, a nota guarda um nome curto e o caminho a partir dele, e cada computador informa onde a pasta está:

```yaml
ric_objetos_digitais:
  - matriz:Lote01/0001_m.tif
  - "[Ata de 1970](<derivada:Década de 70 (Original)/ata 1.pdf>)"
```

| Computador | Pasta de `acervo` | `acervo:Fotos/catedral.jpg` abre |
|---|---|---|
| Windows, unidade mapeada ou HD externo | `Z:\Acervo\` | `Z:\Acervo\Fotos\catedral.jpg` |
| Windows, pasta de rede | `\\SERVIDOR\Patrimonio\Acervo\` | `\\SERVIDOR\Patrimonio\Acervo\Fotos\catedral.jpg` |
| macOS ou Linux | `/mnt/patrimonio/` | `/mnt/patrimonio/Fotos/catedral.jpg` |

1. Em **Configurações → RiC Descricao Contextual → Raízes externas**, informe o nome e a pasta neste computador. Pode haver várias, como `matriz` e `derivada`.
2. Ao escolher um arquivo ou colar o caminho completo, o plugin grava o caminho relativo se o arquivo estiver dentro de uma raiz (entre raízes aninhadas, a mais próxima dele). Fora delas, grava o caminho completo, com `/`, e avisa.
3. Em outro computador, ou quando o HD mudar de letra, informe só a nova pasta. As notas não mudam.

- **Onde fica:** `data.json`, que pode ser sincronizado, guarda só os nomes e qual é a raiz padrão. A pasta fica no armazenamento local do Obsidian neste computador, para este cofre; se o cofre for aberto de novo em outro lugar, informe-a outra vez. Requer Obsidian 1.8.7 ou mais recente.
- **Nome:** de 2 a 31 letras sem acento, números, hífen ou sublinhado, começando por letra. Nomes de protocolo (`https`, `file`, `doi`…) são reservados. São as mesmas regras do plugin Descrição Arquivística; a pasta é informada em cada plugin.
- **Caminho:** escrito como no disco, sem `%20`, e sem `..`.
- **Raiz padrão (opcional):** permite ler caminhos sem nome, como `Fotos/catedral.jpg`. O plugin sempre grava com o nome.
- **Sem a pasta configurada:** a janela, a ficha e o painel dizem qual raiz falta; a validação dá um só aviso (E032).
- **Mesma forma:** com a raiz em `Z:\Acervo`, um caminho `\\SERVIDOR\…` não é reconhecido como o mesmo lugar, e vice-versa.
- **Em equipe:** veja [Implantação e trabalho em equipe](docs/implantacao.md).
- **Pasta de rede:** imagem aparece direto; áudio, vídeo, PDF e texto, depois do clique, porque o arquivo é lido inteiro.

**Validação** (*Validar entidade atual* / *Validar todo o acervo*, com relatório em `RiC/Relatórios`)

| Código | Verificação |
|---|---|
| E001–E003 | Classe ausente ou inexistente; UUID ausente ou inválido; UUID duplicado (nota copiada) |
| E010, E016 | Propriedade inexistente no RiC-O; atributo gravado como link ou relação gravada como texto |
| E011, E012, E015 | Atributo ou relação fora do domínio da classe; destino fora do alcance da relação |
| E013, E014 | Link não resolvido; destino que não é entidade RiC |
| E020, E021 | Data fora de ISO 8601/EDTF; valor numérico inválido |
| E030–E032 | Objeto digital fora de uma instanciação; endereço não reconhecido; raiz externa sem pasta neste computador (aviso, não erro) |
| R001–R005 | Atributos recomendados; documento sem instanciação; recurso sem proveniência; relação qualificada sem extremidades |

**Cadeia de custódia da descrição** (`RiC/Custódia/cadeia-de-custodia.jsonl`)
- Toda ação (criação, descrição, relação, qualificação, edição direta na nota, renomeação, exclusão, exportação, verificação) gera uma entrada com responsável, data e hora, ação, entidade, motivo e **SHA-256 do conteúdo resultante**.
- Cada entrada contém o hash da anterior; a última fica guardada como âncora nas configurações do plugin.
- *Verificar cadeia de custódia* recalcula a cadeia e detecta entrada alterada, removida, inserida ou truncamento, além de notas alteradas fora do plugin (sincronização, outro editor, plugin desativado). *Selar estado atual do acervo* registra uma nova linha de base.
- Escopo: o registro comprova a integridade da sequência de ações dentro do cofre; o responsável é o nome configurado (não há autenticação nem assinatura digital).

**Exportação RiC-O** (*Turtle* / *JSON-LD* do acervo, ou da entidade atual com seu entorno), em `RiC/Exportações`
- IRIs = base configurável (`urn:uuid:` por padrão) + UUID, ou `ric_iri`.
- Textos com etiqueta de idioma (`pt-BR`), datas ISO tipadas (`xsd:date`, `xsd:gYear`), relações inversas e, a partir das relações qualificadas, as propriedades diretas derivadas das cadeias de propriedades do RiC-O.

**Integrações**
- **Bases** (núcleo do Obsidian): *Gerar catálogo do acervo (Bases)* cria `Catálogo RiC.base` com visões por tipo de entidade. Exige Obsidian 1.9 ou mais recente.
- **Dataview / Tasks**: *Gerar painel de consultas* cria `Painel do acervo.md` (entidades por classe, recursos por produtor, documentos sem instanciação, membros de um conjunto, tarefas pendentes).
- Ao gerar de novo um desses arquivos, o plugin pergunta antes de substituir o que você tiver mudado; também avisa quando falta ativar o plugin que o exibe.
- **Kanban**: *Gerar quadro do fluxo de descrição* cria um quadro com uma coluna por estado. Mover um cartão atualiza o `ric_status` **daquela** nota (com registro de custódia); mudar o estado pelo formulário ou nas propriedades leva o cartão para a coluna certa, na hora se o quadro estiver aberto ou quando ele for aberto. Colunas criadas por você são respeitadas. Entidades novas entram no quadro quando ele é gerado de novo.

## Documentação

- [Mudanças](CHANGELOG.md) e [publicação](docs/publicacao.md)
- [Importação de descrições](docs/importacao.md): correspondência da NOBRADE, da EAD e do EAC-CPF com o RiC
- [Como contribuir](CONTRIBUTING.md)
- [Implantação e trabalho em equipe](docs/implantacao.md): cenários para uso individual, equipes distribuídas, órgãos públicos em rede local e interoperabilidade; acervos sem arranjo prévio; governança e backup.

## Privacidade e rede

- **Dados:** o plugin não coleta nem envia dados e não tem telemetria nem anúncios.
- **Rede:** só acessa a internet para exibir um objeto digital com endereço `https://` que você mesmo informou, e só depois do clique em **Visualizar**. Clicar no link abre o endereço no navegador.
- **Arquivos fora do cofre:** lê os arquivos indicados como objeto digital para exibi-los, lê a planilha de vocabulário e os arquivos de importação que você escolher, verifica se a pasta de cada raiz externa existe e abre o arquivo no programa padrão quando você clica. Não altera nem grava nada fora do cofre e não abre programas (`.exe`, `.bat`…): mostra a pasta deles.
- **Electron e Node.js:** usados só para isso: escolher arquivo ou pasta, verificar a pasta e abrir o arquivo.
- **Raízes externas:** a pasta de cada uma fica só no armazenamento local do Obsidian neste computador. Não vai para as notas, `data.json`, relatórios, exportações nem para a cadeia de custódia.

## Desenvolvimento

```
src/
  main.ts                 ciclo de vida do plugin
  commands.ts             registro de comandos
  controller.ts           orquestra as ações de descrição (entrada → serviços)
  settings.ts             configurações
  ontology/               RiC-O 1.1 gerado, rótulos e definições pt-BR, perfis por classe, vocabulários
  core/                   núcleo sem dependência do Obsidian (modelo, objeto digital, raízes externas, vocabulários em CSV, validação, RDF, custódia, SHA-256)
  services/               índice, repositório (única porta de escrita), raízes externas (armazenamento local), vocabulários, custódia, exportação, relatórios, catálogo
  ui/                     janela da entidade (visualizar/editar), objeto digital, seletores, importação de vocabulários e de descrições, painel de contexto e ficha
docs/                     importação; guia de implantação e trabalho em equipe; publicação
exemplo/                  cofre de exemplo com acervo fictício
scripts/                  geração da ontologia e validação RDF independente (rdflib)
test/                     testes unitários, de integração (simulador da API) e auditoria em navegador
```

| Comando | Função |
|---|---|
| `npm install` | dependências |
| `npm run dev` / `npm run build` | compilação contínua / produção |
| `npm test` | 75 testes unitários (ontologia, contratos dos perfis com as listas do RiC-CM, definições em português, objeto digital, raízes externas, vocabulários em CSV, importação de EAD, EAC-CPF e planilha, quadro Kanban, SHA-256 com vetores FIPS, cadeia de custódia, validação, RDF) |
| `npm run test:integracao` | 27 verificações ponta a ponta sobre o simulador da API do Obsidian (inclui a janela da entidade nos dois modos) |
| `node test/navegador/montar.mjs <saída>` e `python3 test/navegador/auditoria.py <saída>` | 74 verificações dos 26 comandos com cliques reais no Chrome (Playwright), sobre uma bancada que reproduz a ordem de eventos do Obsidian; antes, rode `python3 test/navegador/amostras.py` e `npm install --no-save pdfjs-dist@4` |
| `npm run validar:rdf -- <RiC-O_1-1.rdf> test/out/integracao.ttl test/out/integracao.jsonld` | valida a exportação com rdflib (`pip install rdflib`) contra o arquivo oficial do RiC-O: sintaxe, isomorfismo Turtle/JSON-LD, termos, domínios e alcances |
| `npm run gen:ontology -- <pasta CSV_lists_of_components> src/ontology/rico-data.ts` | regenera os dados da ontologia a partir das listas CSV de uma nova versão do RiC-O |
| `npm run lint` | ESLint com `eslint-plugin-obsidianmd` |

Para recarregar o plugin automaticamente durante o desenvolvimento, instale o plugin **Hot Reload** e crie um arquivo vazio `.hotreload` na pasta do plugin.

## Limitações conhecidas

- Os rótulos e as definições em português das classes e propriedades são uma proposta de trabalho (o RiC-O não tem tradução oficial) e devem ser revistos pela instituição.
- Os testes de interface foram feitos sobre um simulador da API; recomenda-se uma rodada de testes no aplicativo antes do uso em produção.
- A visualização de PDF usa o PDF.js do Obsidian, e a de áudio e vídeo depende dos codecs do sistema.
- A importação aceita EAD 2002, EAC-CPF e a planilha do modelo, e não EAD3; não há exportação em EAD.
- Não há uso de *proxies* e sequências ordenadas do RiC-O.
- A ficha e o painel mostram o entorno imediato (um nível); a exportação do entorno segue o mesmo escopo.

## Relação com o ICA e créditos

Projeto independente, sem vínculo com o International Council on Archives (ICA) nem aprovação dele.

O plugin se baseia no **Records in Contexts (RiC)**, do Expert Group on Archival Description (EGAD) do ICA:

| Parte | O que o plugin usa | Licença |
|---|---|---|
| [RiC-O 1.1](https://github.com/ICA-EGAD/RiC-O) | Classes, propriedades, domínios, alcances, inversas e definições, extraídos das listas oficiais para `src/ontology/rico-data.ts` | © ICA, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| [RiC-CM 1.0.1](https://github.com/ICA-EGAD/RiC-CM) | Listas de atributos por entidade e códigos (RiC-A, RiC-E, RiC-R) | © ICA/EGAD, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| [RiC-FAD 1.0](https://github.com/ICA-EGAD/RiC-FAD) | Princípios | © ICA/EGAD, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| [RiC-AG](https://ica-egad.github.io/RiC-AG/) | Recomendações de descrição e correspondência com ISAD(G), ISAAR(CPF) e ISDF | © ICA/EGAD |

**Alterações feitas:** os dados do RiC-O foram reorganizados para uso no plugin, e os rótulos e as definições em português são uma tradução não oficial, feita para este plugin. Em caso de dúvida, vale o texto original.

## Licença

Código: [MIT](LICENSE), © 2026 Gustavo Menon Miranda. Os dados do RiC-O incluídos continuam sob CC BY 4.0: quem redistribuir o plugin deve manter os créditos acima.
