# Importação de descrições

O comando **Importar descrições (EAD, EAC-CPF ou planilha CSV)** lê os mesmos arquivos do plugin [Descrição Arquivística](https://github.com/yothegus/descricao-arquivistica) e cria entidades RiC:

- **EAD 2002** (`.xml`): a hierarquia inteira de descrições, inclusive exportações do AtoM;
- **EAC-CPF** (`.xml`): registros de autoridade;
- **planilha CSV** feita a partir do modelo, gerado pelo comando **Gerar modelo de planilha para importação**. O modelo é o mesmo nos dois plugins.

Escolha os arquivos EAC-CPF junto com a EAD: os agentes entram primeiro, e as descrições já se ligam a eles. A janela mostra o que cada arquivo traz antes de gravar.

## O que acontece com cada coisa

| Situação | Resultado |
|---|---|
| Código de referência que já existe no cofre | A descrição é pulada, e os níveis de baixo se ligam à nota existente |
| Descrição sem código | É pulada se já houver outra com o mesmo título no mesmo conjunto |
| Código repetido dentro do próprio arquivo | Todas as descrições são importadas, e o relatório avisa |
| Agente que já existe (mesmo identificador ou mesmo nome) | É aproveitado, sem alteração |
| Produtor, colecionador, custodiador ou nome citado sem registro | Um registro mínimo é criado, para completar depois |
| Assunto, espécie, suporte, lugar | Usa a nota que já existe; depois, o vocabulário importado (a remissiva leva ao termo preferido) e os termos iniciais; por fim, cria uma nota nova |
| Nível de descrição que o plugin não reconhece | Vira conjunto documental sem tipo; o plugin não inventa o nível |
| Nível superior não encontrado | A descrição é importada sem ele, e o relatório avisa |

**Nenhuma nota existente é alterada.** Ao final, o relatório em `RiC/Relatórios` lista o que foi criado, pulado e avisado, e a cadeia de custódia registra a importação e cada nota criada. Se você interromper uma importação longa, importe o mesmo arquivo de novo: ela continua de onde parou.

## NOBRADE e ISAD(G) → RiC

As correspondências seguem as indicações da ISAD(G) nos formulários do plugin e os exemplos de conversão de EAD publicados com o RiC-O.

| Na fonte | No RiC |
|---|---|
| Item documental | Documento (`Record`) |
| Demais níveis | Conjunto documental (`RecordSet`), com o tipo: Fundo, Coleção, Seção, Série, Dossiê ou processo… |
| 1.1 Código de referência; 1.2 Título | identificador; nome |
| 1.3 Datas de produção | data inicial e data final; no documento, data de produção. `1890-1930` e `c. 1950` são normalizadas; o que não couber numa data fica por extenso na descrição geral |
| 1.5 Dimensão | extensão do recurso documental |
| 1.5 Suporte; 4.4 Características físicas; 6.1 Conservação; localização e acondicionamento | instanciação "suporte físico" |
| Objetos digitais | instanciação "objeto digital". Arquivo dentro de uma raiz externa deste computador é gravado com o nome dela |
| 1.5 Gêneros documentais | tipo de conteúdo |
| 2.1 Produtores; 2.3 Colecionador; 1.1 Custodiadora | tem criador; tem colecionador; tem ou teve custodiador |
| 2.2 História administrativa ou biografia | história do produtor, se ele for criado nessa importação; se já existir, o texto fica na descrição geral do conjunto |
| 2.3 História arquivística; 2.4 Procedência | história |
| 3.1; 3.3; 3.4 | âmbito e conteúdo; acréscimos; estrutura |
| 4.1; 4.2; 4.3 | condições de acesso; condições de uso; idioma |
| 7.2 Regras ou convenções | norma seguida |
| 8.1 Pontos de acesso | assunto (conceito ou agente), lugar, evento |
| Funções (ISDF) | documenta, com a atividade |
| Espécie ou tipo documental (`genreform`) | espécie documental |
| 3.2, 4.5, 5.1 a 5.4, 6.2, 7.1, 7.3 e o que a classe não aceitar | descrição geral, cada texto com o seu rótulo |

## EAC-CPF → RiC

| Na fonte | No RiC |
|---|---|
| Pessoa, entidade coletiva, família | `Person`, `CorporateBody`, `Family`; sem o tipo, `Agent` |
| Forma autorizada; outras formas | nome; outros nomes da nota (`aliases`) |
| Datas de existência | nascimento e falecimento, ou data inicial e final |
| História; mandatos; convenções | história; mandato autorizador; norma seguida |
| Locais; status legal; ocupações; funções | sede ou localização; situação jurídica; ocupação; atividade que realiza |
| Relações hierárquicas, temporais, familiares e associativas | subordinação, sucessão, associação familiar e associação entre agentes |
| Estrutura interna, contexto, fontes, notas de manutenção | descrição geral, cada texto com o seu rótulo |

## Códigos de referência na EAD

- Um código que já começa com o país é usado como está.
- Senão, ele é composto com o do nível superior e um ponto (`BR GMM AV` e `TUP` formam `BR GMM AV.TUP`), a não ser que já traga o começo do código de cima, como faz o AtoM.
- Na raiz, o país e a instituição vêm de `countrycode` e `repositorycode`.

## Limites

- EAD3 não é aceito: exporte em EAD 2002.
- Arquivos com mais de 50 MB ou com entidades próprias (`<!ENTITY>`) são recusados. O XML é lido sem acesso à internet.
- Negrito, itálico e tabelas viram texto simples.
- As relações do EAC-CPF com documentos não são importadas: eles se ligam ao agente quando a EAD é importada.
- Não há desfazer. Faça uma cópia do cofre antes de importar um acervo grande; a subpasta sugerida na janela reúne os documentos e as instanciações de cada importação.

## Verificação

Além dos arquivos exportados pelo plugin Descrição Arquivística, a importação foi conferida com os exemplos publicados com o RiC-O: 21 EAD (3.057 descrições) e 107 EAC-CPF dos Arquivos Nacionais da França e da Universidade de Strathclyde, esta com exportações do AtoM. O resultado não teve erros de validação, e o RDF exportado está conforme o RiC-O 1.1.
