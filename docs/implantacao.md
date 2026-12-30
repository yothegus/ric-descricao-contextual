# Implantação e trabalho em equipe

Como organizar o cofre e os arquivos digitais no uso individual, em equipes pequenas e em órgãos públicos. O plugin não sincroniza nada nem depende de ferramenta de sincronização: ele lê e grava notas numa pasta, e serve qualquer meio que mantenha essa pasta igual nos computadores.

As raízes externas, usadas em todos os cenários, existem a partir da versão 0.4.0 do plugin e pedem o Obsidian 1.8.7 ou mais recente.

- [Duas camadas](#duas-camadas)
- [Acervos sem arranjo prévio](#acervos-sem-arranjo-prévio)
- [O que compartilhar](#o-que-compartilhar): [configurações e cadeia de custódia em equipe](#configurações-e-cadeia-de-custódia-em-equipe)
- [Escolha do cenário](#escolha-do-cenário): [A, individual](#cenário-a-uso-individual-ou-em-vários-aparelhos-próprios) · [B, equipe distribuída](#cenário-b-pequenas-equipes-distribuídas) · [C, rede local](#cenário-c-órgãos-públicos-e-redes-locais-restritas) · [D, interoperabilidade](#cenário-d-interoperabilidade-e-evolução-institucional)
- [Governança e backup](#governança-e-backup)

## Duas camadas

O RiC-CM separa o documento, que é conteúdo e contexto, da instanciação, que é o suporte concreto: o papel, o negativo, o arquivo digital. Essa separação também resolve a implantação, porque cada camada pede um tratamento diferente:

| Camada | Entidades do RiC | Conteúdo | Onde fica |
| --- | --- | --- | --- |
| **Intelectual e contextual** | Recursos documentais, agentes, atividades e eventos, normas, lugares, datas, relações | Notas Markdown: leves, fáceis de versionar | Cofre, com cópia local em cada computador |
| **Representação física ou digital** | Instanciações | A nota da instanciação fica no cofre e guarda o **endereço** do arquivo | Fotos, PDFs, áudios e vídeos ficam em HD, NAS ou servidor, fora do cofre |

O endereço usa o nome de uma [raiz externa](../README.md#funcionalidades), e cada computador informa onde essa raiz está. A nota é a mesma para todos:

```text
Na nota da instanciação   derivada:Fotos/1970/catedral.jpg

Ana     derivada = Z:\                   Z:\Fotos\1970\catedral.jpg
Bruno   derivada = \\SERVIDOR\Acesso     \\SERVIDOR\Acesso\Fotos\1970\catedral.jpg
Carla   derivada = /Volumes/Copia        /Volumes/Copia/Fotos/1970/catedral.jpg
```

### Matriz de preservação e derivada de acesso

Um documento pode ter várias instanciações, e cada uma pode estar numa raiz diferente:

```text
Record  Procissão de 1970
 ├─ Instantiation  negativo original              (sem arquivo: o suporte é o filme)
 ├─ Instantiation  matriz digital                 matriz:Lote01/0001_m.tif
 │                 é ou foi derivada da instanciação → negativo original
 └─ Instantiation  derivada de acesso             derivada:Lote01/0001_d.jpg
                   é ou foi derivada da instanciação → matriz digital
```

- A equipe geral configura só `derivada`. A curadoria configura as duas. Quem não tem `matriz` vê o aviso de raiz não configurada, e o resto da nota funciona.
- A descrição do conteúdo é feita uma vez, no documento. Técnica, resolução e características do suporte ficam em cada instanciação.
- Se o servidor de matrizes mudar de lugar, só a pasta da raiz muda, em cada computador que a usa.

### Regras para os endereços

- Combine os nomes das raízes antes de vincular o primeiro arquivo. Um nome por repositório basta (`matriz`, `derivada`, `legado`).
- Trate o caminho dentro da raiz como definitivo. Renomear ou mover um arquivo quebra o vínculo, e o plugin não verifica se os arquivos existem.
- Não copie os objetos digitais para o cofre: eles tornam a sincronização e o histórico pesados.

## Acervos sem arranjo prévio

Em massas documentais acumuladas e grandes acervos fotográficos ou audiovisuais, esperar o arranjo para descrever costuma paralisar o trabalho. No RiC, a ordem pode ser outra. Segundo o RiC-CM, um conjunto documental é um agrupamento **intelectual, e não físico**; os membros não precisam estar juntos, e um mesmo documento pode pertencer a vários conjuntos ao mesmo tempo (RiC-E03). O arranjo é uma relação entre notas, e não a posição de um arquivo numa pasta.

Por isso dá para trabalhar de baixo para cima:

1. **Congele a estrutura atual.** Deixe as pastas como estão, em somente leitura, e crie uma raiz para elas (`legado`). A organização em que o acervo chegou pode ser o único indício de proveniência e de ordem original.
2. **Registre as pastas como agrupamentos provisórios.** Crie um conjunto documental por pasta ou lote e adicione a ele um objeto digital com o endereço da própria pasta, digitado: `legado:Fotos antigas/Caixa 03`. O link abre a pasta. É um ponto de partida para o que ainda não foi descrito item a item.
3. **Descreva o que for mais procurado.** Crie o documento, use **Adicionar…** para informar o arquivo e o plugin cria a instanciação já ligada a ele.
4. **Crie o contexto à medida que ele aparece.** Uma pessoa, um lugar ou um evento é registrado uma vez e ligado a quantos documentos for preciso, mesmo que os arquivos estejam em pastas diferentes.
5. **Arranje aos poucos.** Quando a proveniência ficar clara, crie o fundo e as séries e ligue os documentos com "está ou esteve incluído em". O agrupamento provisório pode continuar: ele documenta como o acervo foi encontrado.

Nenhum desses passos move ou renomeia arquivo. O plugin só lê os objetos digitais.

| Pergunta diante de uma foto | Onde registrar |
| --- | --- |
| O que é? | Nome e "Âmbito e conteúdo" do documento |
| Quem fotografou? | "tem autor" → pessoa ou grupo |
| Quem ou o que aparece? | "tem conteúdo que representa" (em **Outra relação…**) → pessoa, lugar, evento |
| Onde e quando? | "está associado ao lugar"; "Data de criação", inclusive aproximada (`1970~`) |
| De que atividade resultou? | "documenta" → atividade |
| De quem veio? | "tem acumulador", ou o conjunto a que pertence |
| Onde está o arquivo? | Objeto digital da instanciação |
| Não temos certeza | Relação qualificada, com grau de certeza e fonte |

O que falta não impede salvar: *Validar todo o acervo* lista como recomendação o que ainda pode ser completado.

**Limite a considerar:** o plugin não cria notas em lote a partir de uma pasta. Em acervos de milhares de itens, descreva todos os conjuntos primeiro e desça ao item só onde houver demanda.

## O que compartilhar

| Item do cofre | Compartilhar? | Observação |
| --- | --- | --- |
| Notas `.md` das entidades | Sim | São os registros |
| `RiC/Vocabulários/` | Sim | Instale **uma vez**, antes de distribuir o cofre. Em computadores separados, a instalação cria os mesmos arquivos com identificadores diferentes. Inclui os vocabulários importados de planilha (`Importados/*.json`): no Obsidian Sync, ligue a sincronização de todos os outros tipos de arquivo |
| `Catálogo RiC.base` e `Painel do acervo.md` | Sim | Gerados por uma pessoa |
| `.obsidian/plugins/ric-descricao-contextual/` | Sim, com cuidado | Mesma versão para todos. O `data.json` leva os nomes das raízes, mas pede a configuração descrita [adiante](#configurações-e-cadeia-de-custódia-em-equipe) |
| `RiC/Custódia/` | Só uma pessoa grava | Ver [adiante](#configurações-e-cadeia-de-custódia-em-equipe) |
| Outras configurações de `.obsidian/` | Conforme o caso | Confira antes se o `data.json` de outro plugin guarda senha ou token |
| `Fluxo de descrição.md` (Kanban) | **Evite em equipe** | É um arquivo só, regravado a cada cartão movido: duas pessoas nele ao mesmo tempo geram conflito. Se usar, deixe com uma pessoa, na versão 0.4.1 ou mais recente do plugin. Para acompanhar em equipe, use o catálogo do Bases, que mostra o estado de cada nota |
| `.obsidian/workspace.json` e `workspace-mobile.json` | **Não** | Abas e painéis abertos de cada um: mudam o tempo todo e geram conflito |
| `.trash/` | **Não** | Lixeira local do Obsidian |
| `RiC/Exportações/` e `RiC/Relatórios/` | **Não** | Podem ser gerados de novo |
| Objetos digitais | **Não** | Ficam no repositório próprio |

A pasta física de cada raiz **não está em nenhum arquivo do cofre**. Ela fica no `localStorage` do Obsidian, em cada computador: não se sincroniza, não entra no histórico e não vai para o backup. Registre num documento da equipe a que pasta do servidor cada raiz corresponde. Num computador novo, as configurações do plugin já listam os nomes usados nas notas; falta só informar as pastas.

Modelo de `.gitignore`, na raiz do cofre:

```gitignore
.obsidian/workspace.json
.obsidian/workspace-mobile.json
.trash/
RiC/Exportações/
RiC/Relatórios/
.DS_Store
Thumbs.db
```

Com Git, crie também um `.gitattributes`. Sem ele, o Git para Windows troca o fim de linha das notas ao baixá-las, e a verificação da cadeia de custódia acusa todas como alteradas:

```gitattributes
* text=auto eol=lf
*.jsonl -text
```

No Syncthing, o equivalente ao `.gitignore` é o `.stignore`, que não é enviado aos outros aparelhos. Para manter uma lista única, grave os padrões num arquivo comum do cofre (por exemplo `ignorar-sincronizacao.txt`) e ponha em cada `.stignore` a linha `#include ignorar-sincronizacao.txt`:

```text
/.obsidian/workspace.json
/.obsidian/workspace-mobile.json
/.trash
/RiC/Exportações
/RiC/Relatórios
(?d).DS_Store
(?d)Thumbs.db
```

### Configurações e cadeia de custódia em equipe

A cadeia de custódia foi pensada para um cofre em que uma pessoa grava de cada vez. O registro (`cadeia-de-custodia.jsonl`) é um arquivo só, em que cada linha contém o hash da anterior, e a última fica também no `data.json`. Se duas pessoas gravam ao mesmo tempo, os dois arquivos entram em conflito, ainda que elas tenham descrito notas diferentes. Juntar as linhas quebra o encadeamento.

**Em equipe, desligue "Registrar ações"** nas configurações do plugin antes de distribuir o cofre. O `data.json` deixa de mudar a cada descrição e pode ser compartilhado, com os nomes das raízes. As configurações passam a ser mudadas por uma pessoa. Quem responde por "quem alterou o quê" é o Git (cenário C).

**Selo da curadoria (opcional).** Uma pessoa pode manter a cadeia numa cópia do cofre usada só para conferência, que certifica o estado do acervo em cada data:

1. Nessa cópia, separe o `data.json` do que é compartilhado. No Git, com o comando abaixo; no Syncthing, acrescente o caminho dele ao `.stignore` **desse** aparelho.
2. Nas configurações dela, ligue "Registrar ações", preencha "Responsável pela descrição" e **desligue "Registrar edições diretas"**. Ligada, essa opção registraria as alterações recebidas dos colegas em nome da curadoria.
3. A cada conferência, receba as alterações e execute *Verificar cadeia de custódia*: o relatório lista as notas alteradas ou criadas desde o último selo. Revise e execute *Selar estado atual do acervo*, com o motivo.

```powershell
git update-index --skip-worktree .obsidian/plugins/ric-descricao-contextual/data.json
```

As duas coisas se completam: o Git diz quem mudou cada nota; o selo diz que a curadoria conferiu aquele conteúdo, com SHA-256. A cadeia cobre as notas, não os objetos digitais. E ela não lista notas excluídas fora daquela cópia: uma exclusão recebida com o Obsidian aberto fica registrada em nome da curadoria, e a autoria deve ser vista no Git.

## Escolha do cenário

| Cenário | Pilha recomendada | Quando escolher | Rastreabilidade e governança | Pontos de atenção |
| --- | --- | --- | --- | --- |
| **A. Individual ou em vários aparelhos próprios** | Obsidian local e backup externo; ou Syncthing, com Tailscale opcional | Pesquisador, colecionador, arquivista autônomo | Cadeia de custódia do plugin, com um só responsável | Usar um aparelho de cada vez; backup das duas camadas |
| **B. Equipe distribuída** | Syncthing, com ou sem Tailscale | Consultorias, acervos privados, ONGs; de 2 a 5 pessoas | Não registra quem alterou. Versões antigas só se o versionamento for ativado | Edição simultânea cria `.sync-conflict`; exclusão se propaga a todos |
| **C. Rede local restrita** | Git com repositório central no servidor de arquivos, plugin Obsidian Git, pastas com permissões NTFS | Órgãos públicos e instituições com exigência de dados na própria rede | Nome, data e conteúdo de cada alteração; exclusões reversíveis; selo da curadoria opcional | Configuração inicial em cada estação; o nome do autor é declarado, não autenticado |
| **D. Interoperabilidade** | O cenário A, B ou C, com exportação RiC-O (Turtle ou JSON-LD) | Quem vai publicar em triplestore, catálogo web ou repositório institucional | Herda do cenário de origem; identificadores persistentes por entidade | Definir a base de IRI antes da primeira publicação |

Obsidian Sync, OneDrive, Nextcloud e outros também servem ao cofre, com as mesmas regras de conflito e de exclusão. Em todos os casos:

- **Uma ferramenta por cofre.** Duas sincronizando a mesma pasta geram conflitos e podem corromper arquivos. Isso inclui pôr um repositório Git dentro de pasta do Syncthing ou do OneDrive.
- **Arquivos sempre no aparelho.** Desligue a opção de baixar sob demanda para a pasta do cofre.
- **Cópia local para cada pessoa.** Não abram todos o mesmo cofre direto de uma pasta de rede: sem cópias separadas não há histórico, e uma gravação pode encobrir a outra sem aviso.

### Combinados da equipe (cenários B e C)

1. Divida o trabalho por conjunto ou por lote. Uma nota tem um responsável de cada vez.
2. Agentes, lugares, atividades e vocabulários são compartilhados por todo o acervo: antes de criar um, procure. Deixe com uma pessoa a revisão dos repetidos ("João Silva" e "J. Silva").
3. Para corrigir um nome, mude o campo **Nome** no formulário, e não o nome do arquivo. O plugin exibe o campo, e renomear o arquivo pode fazer o Obsidian alterar todas as notas que o citam.
4. Vocabulários, inclusive os importados de planilha, importações de descrições e configurações do plugin passam pelas mãos de uma pessoa.
5. Antes de encerrar o dia, espere a sincronização ou o envio terminar.

## Cenário A: uso individual ou em vários aparelhos próprios

**Um computador só.** Cofre numa pasta local, objetos digitais no HD interno ou externo e backup de ambos. Mantenha a cadeia de custódia ligada. No Windows, a letra de um HD externo pode mudar de um dia para o outro: corrija a pasta em Configurações → RiC Descricao Contextual → Raízes externas, e todas as notas voltam a abrir os arquivos.

**Vários aparelhos, sem nuvem comercial.** Use o [Syncthing](https://syncthing.net/), que copia a pasta direto de um aparelho para outro:

1. Instale o Syncthing em cada aparelho e compartilhe a pasta do cofre no modo "Enviar e receber".
2. Configure o que ignorar, como em [O que compartilhar](#o-que-compartilhar), **antes** da primeira sincronização.
3. Em cada aparelho, abra a pasta como cofre e informe as raízes externas.
4. Use um aparelho de cada vez e espere a sincronização terminar antes de trocar. Assim a cadeia de custódia continua íntegra: o plugin relê o registro quando ele chega de outro aparelho.

O [Tailscale](https://tailscale.com/) é opcional. Ele cria uma rede privada entre os seus aparelhos, útil também para abrir de fora de casa a pasta com os objetos digitais. O conteúdo trafega cifrado de ponta a ponta, mas o cadastro dos aparelhos e das chaves públicas fica nos servidores da empresa. Quem quiser evitar isso pode hospedar o próprio servidor de coordenação com o [Headscale](https://github.com/juanfont/headscale).

O plugin só funciona no computador. No celular, as notas sincronizadas continuam legíveis, mas editá-las ali é uma edição fora do plugin: não há validação, e *Verificar cadeia de custódia* a aponta depois.

## Cenário B: pequenas equipes distribuídas

Cada pessoa tem o cofre inteiro no próprio computador, e o Syncthing mantém as cópias iguais. Os objetos digitais podem ir em outras pastas, com regra própria:

| Pasta no Syncthing | Curadoria | Demais pessoas |
| --- | --- | --- |
| Cofre | Enviar e receber | Enviar e receber |
| Derivadas de acesso | Somente enviar | Somente receber |
| Matrizes | Não compartilhar, ou só com outro aparelho da curadoria | — |

Como cada um escolhe onde guardar a cópia, a raiz `derivada` aponta para pastas diferentes, e as notas continuam iguais. Quem não tem espaço trabalha sem ela: só os links não abrem.

**Programa no Windows.** O Syncthing tem interface própria no navegador (`http://127.0.0.1:8384`), suficiente para configurar e acompanhar. Para ter ícone na barra de tarefas, use um cliente mantido pela comunidade, como o [Syncthing Tray](https://github.com/Martchus/syncthingtray). O SyncTrayzor original foi [arquivado em agosto de 2025](https://github.com/canton7/SyncTrayzor): não faça a equipe depender dele.

**Com ou sem Tailscale.** O Syncthing já cifra a transferência e localiza os aparelhos por servidores públicos de descoberta e, se preciso, por retransmissores que não leem o conteúdo. Com o Tailscale, é possível desligar a descoberta global e a retransmissão e usar só os endereços da rede privada.

### Versionamento

O Syncthing não guarda versões antigas por padrão. Ative o versionamento **escalonado** na pasta do cofre, num aparelho que fique sempre ligado. As versões vão para `.stversions`, e só são guardadas as alterações [recebidas de outros aparelhos](https://docs.syncthing.net/users/versioning): o que a pessoa apaga no próprio computador não é preservado nele, mas é preservado no aparelho central.

### Edição simultânea

Se duas pessoas alteram a mesma nota antes de sincronizar, o Syncthing [mantém a alteração mais recente](https://docs.syncthing.net/users/syncing) no arquivo original e renomeia a outra:

```text
Procissão de 1970.sync-conflict-20261229-101530-ABCDEFG.md
```

A cópia chega a todos os aparelhos. Como é uma nota completa, ela entra no acervo como se fosse outra entidade com o mesmo identificador, e *Validar todo o acervo* a acusa com o erro E003. Para resolver:

1. Procure `sync-conflict` na busca do Obsidian. A busca também encontra o caso que a validação não acusa: duas pessoas que criaram, cada uma, uma nota nova com o mesmo nome.
2. Compare as duas notas e leve para a original o que faltar.
3. Apague a cópia.

### Limites

O Syncthing não registra quem fez cada alteração. O nome do arquivo de conflito identifica o aparelho, não a pessoa, e as versões guardam só a data. Uma exclusão se propaga a todos. Se a equipe precisar responder "quem mudou isto e quando", use o Git, como no cenário C; ele também funciona a distância, com um servidor próprio.

## Cenário C: órgãos públicos e redes locais restritas

Tudo fica na rede do órgão, sem nuvem, VPN nem conta em serviço externo. O histórico vem do Git, com o repositório central numa pasta do servidor de arquivos que já existe.

| Peça | Papel |
| --- | --- |
| `\\SERVIDOR\Descricao\cofre.git` | Repositório central do cofre, com todo o histórico |
| `C:\Cofres\acervo` em cada computador | Cópia de trabalho, aberta no Obsidian |
| [Git para Windows](https://git-scm.com/) e plugin [Obsidian Git](https://community.obsidian.md/plugins/obsidian-git) | Enviam e recebem alterações |
| `\\SERVIDOR\Acervo` | Objetos digitais, com permissões por pasta |

O Obsidian é gratuito também para órgãos públicos, sem conta obrigatória ([licença](https://obsidian.md/license)). O programa não é de código aberto; os dados, sim, ficam em formato aberto. O plugin RiC só acessa a internet se alguém clicar em **Visualizar** num objeto digital com endereço `https://`.

Sem internet nas estações, baixe os instaladores e os arquivos dos plugins num computador autorizado. Os plugins podem ir em `.obsidian/plugins/` já na carga inicial: chegam a cada estação junto com o cofre.

### 1. Pastas de objetos digitais

| Pasta | Conteúdo | Equipe geral | Curadoria |
| --- | --- | --- | --- |
| `00_LEGADO` | Estrutura em que o acervo foi encontrado, congelada | **Ler e executar** | Modificar, só em caso excepcional |
| `01_ENTRADA_QUARENTENA` | O que chega de transferência, doação ou digitalização, antes do antivírus e da conferência | Gravar | Modificar |
| `02_AREA_DE_TRABALHO` | Tratamento, renomeação, produção de derivadas | Modificar | Modificar |
| `03_ACERVO_REFERENCIA` | Arquivos conferidos, com nome e lugar definitivos: `matrizes` e `derivadas` | **Ler e executar** | Modificar |

- Os nomes indicam a **etapa de tratamento**, não o arranjo. Dentro delas, organize por lote ou por data de entrada (`2026-012_doacao-familia-souza`), que nunca precisam mudar. Fundos, séries e assuntos ficam nas notas.
- Crie grupos do Windows (por exemplo `Acervo-Equipe` e `Acervo-Curadoria`) e dê as permissões aos grupos, não às pessoas.
- O compartilhamento também tem permissões. Entre elas e as da pasta (NTFS), vale a mais restritiva.
- Crie raízes só para o que é definitivo: `legado` para `00_LEGADO`, `matriz` e `derivada` para as subpastas de `03_ACERVO_REFERENCIA`. Vincule o arquivo à nota depois que ele chegar lá, porque mudar de pasta quebra o vínculo.
- Com a referência em somente leitura, abrir um arquivo pela nota não oferece risco de alterá-lo ou apagá-lo por engano.

### 2. Repositório central

Uma vez, por quem coordena, no PowerShell:

```powershell
git init --bare -b main //SERVIDOR/Descricao/cofre.git
git -C //SERVIDOR/Descricao/cofre.git config receive.denyNonFastForwards true
git -C //SERVIDOR/Descricao/cofre.git config receive.denyDeletes true
```

As duas últimas linhas fazem o repositório recusar envios que reescrevam ou apaguem o histórico. A equipe precisa de permissão "Modificar" na pasta `cofre.git`.

### 3. Carga inicial

No computador de quem coordena, antes do primeiro commit:

- vocabulários iniciais instalados e planilhas de vocabulário importadas;
- "Registrar ações" desligado e nomes das raízes informados;
- "Base de IRI" definida, se houver intenção de publicar (ver [cenário D](#cenário-d-interoperabilidade-e-evolução-institucional));
- `.gitignore` e `.gitattributes` criados, como em [O que compartilhar](#o-que-compartilhar).

```powershell
cd C:\Cofres\acervo
git config --global user.name "Ana Souza"
git config --global user.email "ana.souza@orgao.gov.br"
git init -b main
git add .
git commit -m "Carga inicial do cofre"
git remote add origin //SERVIDOR/Descricao/cofre.git
git push -u origin main
```

### 4. Cada estação

```powershell
git config --global user.name "Bruno Lima"
git config --global user.email "bruno.lima@orgao.gov.br"
git config --global core.quotepath false
git config --global core.longpaths true
git clone //SERVIDOR/Descricao/cofre.git C:\Cofres\acervo
```

- `--global` vale para a conta do Windows. Se várias pessoas usam a mesma conta, o histórico atribui tudo a uma só: dê uma conta a cada servidor.
- `core.quotepath false` mostra os acentos nos nomes dos arquivos; `core.longpaths true` aceita caminhos longos, comuns em títulos de documentos e relações.
- Se o Git recusar com a mensagem "dubious ownership", execute o comando que a própria mensagem indica: ele declara confiança naquela pasta do servidor.

Depois, no Obsidian:

1. Use "Abrir pasta como cofre", escolha `C:\Cofres\acervo` e ative os plugins da comunidade.
2. No Obsidian Git, configure o recebimento ao abrir e o envio em intervalos ou ao terminar. Confira o nome do autor.
3. Em Configurações → RiC Descricao Contextual → Raízes externas, informe a pasta de cada raiz. O plugin mostra se a pasta foi encontrada.

A raiz pode ser uma unidade mapeada ou o caminho de rede. Prefira a unidade mapeada: com `\\SERVIDOR\…`, áudio e vídeo precisam ser lidos inteiros pela rede antes de tocar.

```powershell
net use Z: \\SERVIDOR\Acervo\03_ACERVO_REFERENCIA\derivadas /persistent:yes
```

A letra pode ser `Z:` numa estação e `Y:` em outra: cada uma informa a sua. Só mantenha a mesma forma ao escolher arquivos: se a raiz é `Z:\`, escolha pelo `Z:`, não por `\\SERVIDOR\…`.

### 5. Consultar e desfazer

```powershell
# Quem alterou uma nota, e quando
git log --date=short --format="%ad %an: %s" -- "RiC/Recursos documentais/Procissão de 1970.md"

# O que mudou em cada alteração
git log -p -- "RiC/Recursos documentais/Procissão de 1970.md"

# Notas excluídas, por quem e quando
git log --diff-filter=D --name-only --date=short --format="%h %ad %an: %s"

# Desfazer uma alteração ou exclusão, pelo código mostrado (%h)
git revert b0f03d3
```

O `git revert` não apaga nada do histórico: cria um registro novo que desfaz o anterior. Envie-o como qualquer alteração.

Se duas pessoas alteram trechos distantes da mesma nota, o Git une as versões. Se alteram as mesmas linhas, ou linhas vizinhas, ele marca o conflito dentro da nota, com `<<<<<<<`, `=======` e `>>>>>>>`. Enquanto as marcas estiverem nas propriedades, a nota pode sumir do acervo. Escolha o texto certo, apague as marcas e envie de novo.

### Limites do histórico

- **O nome do autor é declarado.** O Git grava o que está em `user.name`; não confere a identidade da pessoa.
- **Quem envia também pode danificar.** A permissão que permite gravar em `cofre.git` permite alterar ou apagar os arquivos dele por fora do Git. Mantenha uma cópia que a equipe não alcance (ver [Governança e backup](#governança-e-backup)).
- **Para responsabilização formal**, use um servidor Git na própria rede, com login por pessoa (Forgejo ou Gitea, por exemplo). O modo de trabalho no Obsidian é o mesmo; muda só o endereço do repositório.
- **Não há sigilo por nota.** Quem tem o cofre lê tudo, inclusive versões antigas. "Condições de acesso" informa a restrição, mas não a aplica. Descrições de acesso restrito pedem outro cofre, com outro repositório e outra permissão.
- **No celular**, o Obsidian Git é instável, segundo o próprio autor. Use-o no computador.

## Cenário D: interoperabilidade e evolução institucional

O cofre pode ser etapa, e não destino: não há dependência de fornecedor (*lock-in*). As notas são Markdown com propriedades em YAML, legíveis em qualquer editor, e cada `rico_…` corresponde a uma propriedade do RiC-O 1.1.

| Saída | Como | Uso |
| --- | --- | --- |
| RiC-O em Turtle ou JSON-LD | *Exportar acervo em RiC-O*, ou só a entidade atual e seu entorno | Triplestores, catálogos web, dados abertos |
| CSV | Menu de resultados de uma tabela do Bases → "Export CSV", no computador | Planilhas e conferência |
| Markdown | A própria pasta | Preservação e leitura sem o Obsidian |

O plugin não exporta CSV nem EAD. O CSV é um recurso do Obsidian e traz só as colunas da tabela.

Na entrada, ele importa EAD 2002 e EAC-CPF, inclusive do AtoM, e planilhas CSV: veja [Importação de descrições](importacao.md).

1. **Defina a base de IRI antes de publicar.** O identificador público de cada entidade é a base mais o UUID da nota. Com `https://arquivo.exemplo.gov.br/id/`, ele pode virar um endereço de verdade. Mudar a base depois muda todos os identificadores.
2. Execute *Validar todo o acervo* e zere os erros.
3. Exporte e carregue num triplestore de teste (Apache Jena Fuseki ou GraphDB, por exemplo).
4. **Publique os objetos digitais à parte.** Endereços com raiz externa saem como texto em `rico:identifier`, sem a pasta de nenhum computador. Quando as derivadas estiverem num servidor web, uma consulta transforma o nome da raiz em link:

```sparql
PREFIX rico: <https://www.ica.org/standards/RiC/ontology#>
PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>
INSERT { ?i rdfs:seeAlso ?url }
WHERE {
  ?i a rico:Instantiation ; rico:identifier ?id .
  FILTER(STRSTARTS(STR(?id), "derivada:"))
  BIND(IRI(CONCAT("https://acervo.exemplo.gov.br/",
    REPLACE(ENCODE_FOR_URI(STRAFTER(STR(?id), "derivada:")), "%2F", "/"))) AS ?url)
}
```

5. Escolha um só lugar de edição. A exportação é de mão única: o que for alterado no sistema de destino não volta para as notas.

## Governança e backup

### Sincronizar não é fazer backup

Uma nota apagada, corrompida ou cifrada por vírus se espalha a todas as cópias sincronizadas. Aplique a regra 3-2-1 às duas camadas: **três** cópias, em **dois** tipos de mídia, com **uma** em outro local. Em rede restrita, a terceira pode ser um disco externo guardado em outro prédio e ligado só durante a cópia.

| O que copiar | Como | Com que frequência |
| --- | --- | --- |
| Cofre sem Git | Cópia da pasta inteira, com versões | Diária |
| Repositório central (cenário C) | Espelho atualizado e, de tempos em tempos, um arquivo datado que não muda mais (*bundle*), numa conta que a equipe não usa | Espelho diário, arquivo mensal |
| Legado e acervo de referência | Cópia incremental, sem propagar exclusões | Semanal ou a cada entrada |
| Pastas das raízes externas | Documento da equipe (não entram em nenhum backup do cofre) | Quando mudarem |

```powershell
# Espelho: a primeira linha uma vez, a segunda a cada cópia
git clone --mirror //SERVIDOR/Descricao/cofre.git E:\Copias\cofre.git
git -C E:\Copias\cofre.git remote update

# Arquivo datado, com todo o histórico; para restaurar, use git clone nele
git -C E:\Copias\cofre.git bundle create E:\Copias\cofre-2026-12.bundle --all
```

Teste a restauração pelo menos uma vez por semestre: abra a cópia como cofre e um objeto digital de cada raiz.

Para detectar arquivos alterados ou corrompidos, gere uma lista de somas de verificação do legado e da referência e compare com a anterior:

```powershell
Get-ChildItem Z:\ -Recurse -File | Get-FileHash -Algorithm SHA256 | Export-Csv C:\Conferencia\somas.csv -NoTypeInformation -Encoding UTF8
```

Uma pasta com permissões, somas e backup reduz riscos, mas não é um repositório arquivístico digital confiável (RDC-Arq). Para documentos arquivísticos digitais de guarda permanente, siga as diretrizes do Conarq ([Resolução nº 51/2023](https://www.gov.br/conarq/pt-br/legislacao-arquivistica/resolucoes-do-conarq/resolucao-conarq-no-51-de-25-de-agosto-de-2023)).

### Comece por um piloto

Um piloto pequeno mostra as dificuldades antes que elas se multipliquem e dá à equipe, inclusive a quem não é arquivista, um exemplo pronto para seguir.

1. **Escolha um núcleo procurado e fechado**, como as fotografias mais pedidas: de 50 a 200 itens, com duas ou três pessoas.
2. **Combine o mínimo por item:** nome, data (mesmo aproximada), quem fotografou, quem ou o que aparece, lugar e arquivo. O resto é opcional.
3. **Descreva os primeiros dez itens em conjunto.** É quando se decide como escrever nomes de pessoas e lugares.
4. **Revise toda semana:** *Validar todo o acervo*, agentes e lugares repetidos, conflitos.
5. **Amplie quando** duas pessoas diferentes descreverem itens parecidos do mesmo jeito e uma restauração de backup tiver sido testada.

### Roteiro de implantação

- [ ] Cenário escolhido e uma pessoa responsável por vocabulários, configurações e backup.
- [ ] Estrutura atual dos arquivos congelada em somente leitura.
- [ ] Nomes das raízes definidos e registrados num documento da equipe.
- [ ] Vocabulários instalados e importados uma vez, antes de distribuir o cofre.
- [ ] Em equipe, "Registrar ações" desligado, ou selo da curadoria numa cópia de conferência.
- [ ] `.gitignore` e `.gitattributes`, ou `.stignore`, criados antes do primeiro commit ou da primeira sincronização.
- [ ] Mesma versão do plugin em todos os computadores.
- [ ] Uma instanciação de teste abre o arquivo em dois computadores diferentes.
- [ ] Conflito simulado de propósito e resolvido pela equipe.
- [ ] Backup das duas camadas funcionando e uma restauração testada.
