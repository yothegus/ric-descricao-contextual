# Publicação

## 1. Repositório no GitHub

```sh
git init
git add .
git commit -m "RiC Descricao Contextual 1.0.0"
git branch -M main
git remote add origin https://github.com/yothegus/ric-descricao-contextual.git
git push -u origin main
```

O `.gitignore` deixa de fora `node_modules` e `main.js`, que é montado pelo GitHub Actions. Depois do primeiro push, o workflow **Verificação** roda lint, testes e build: confira na aba Actions que ele termina sem erro.

## 2. Lançamento

A versão precisa ser a mesma no `manifest.json` e no `package.json`, sem o prefixo `v`, e constar de `versions.json`. O workflow **Lançamento** confere isso, repete os testes, atesta a procedência de `main.js`, `manifest.json` e `styles.css` e cria um **rascunho** com os três arquivos e o trecho da versão no `CHANGELOG.md`. Sem publicar o rascunho, o Obsidian não encontra os arquivos.

### Só pelo navegador, em qualquer computador

1. Abra o pull request da versão, confira se a **Verificação** passou e clique em **Merge pull request**.
2. Na aba **Actions**, escolha **Lançamento** e clique em **Run workflow**, com o ramo `main`.
3. Quando terminar, abra **Releases**, na coluna direita da página do repositório. No rascunho da versão, clique no lápis, revise o texto e clique em **Publish release**. É nesse momento que o GitHub cria a tag.

Publicar cria a tag e inicia o **Lançamento** outra vez; ele percebe que a versão já foi publicada e termina sem fazer nada. Faça os três passos em seguida: entre o primeiro e o último, o `main` anuncia uma versão que ainda não tem arquivos.

Se algo mudar antes da publicação, repita o passo 2: os arquivos do rascunho são trocados.

### Pelo terminal

```sh
npm version 1.1.0 --no-git-tag-version   # atualiza manifest.json, package.json e versions.json
git tag 1.1.0                            # depois do commit no main
git push origin 1.1.0
```

## 3. Diretório de plugins do Obsidian

1. Entre em [community.obsidian.md](https://community.obsidian.md) com a conta do Obsidian, já ligada à do GitHub.
2. Em **Plugins → New plugin**, informe o endereço do repositório, aceite as políticas e envie.
3. A revisão automática lê o `manifest.json` do ramo principal e os arquivos do lançamento. Se apontar erro, corrija e lance uma versão nova. Em **Review branch** dá para testar a correção antes de lançar.

| Exigência | Situação |
| --- | --- |
| `README.md`, `LICENSE` e `manifest.json` na raiz | Sim |
| `id` sem "obsidian", só minúsculas e hífen | `ric-descricao-contextual` |
| Nome só com caracteres latinos básicos, sem "Obsidian" nem "Plugin" | `RiC Descricao Contextual` |
| Descrição com até 250 caracteres, terminada em ponto | Sim |
| `isDesktopOnly` verdadeiro quando há uso de Electron ou Node.js | Sim (`src/ui/desktop.ts`) |
| Função mais nova que `minAppVersion` protegida por `requireApiVersion` | Sim (raízes externas, Bases) |
| Rede e arquivos fora do cofre declarados no README | Seção "Privacidade e rede" |
| Crédito ao material de terceiros (RiC, CC BY 4.0) | Seção "Relação com o ICA e créditos" |
| Lint com as regras oficiais (`eslint-plugin-obsidianmd`) | Sem erros; um aviso: as configurações ainda não aparecem na busca de configurações do Obsidian 1.13 |

## 4. Antes de publicar uma versão nova

- [ ] `npm run lint`, `npm test`, `npm run test:integracao` e `npm run build` sem erros.
- [ ] Comandos principais conferidos num cofre de teste, no Obsidian real.
- [ ] `CHANGELOG.md` atualizado.
- [ ] `minAppVersion` revisado se uma API mais nova passou a ser usada.
