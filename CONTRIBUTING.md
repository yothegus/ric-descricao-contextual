# Como contribuir

Relatos de erro, dúvidas de descrição e sugestões são bem-vindos nas [issues](https://github.com/yothegus/ric-descricao-contextual/issues), em português ou em inglês.

## Relatar um erro

Informe a versão do plugin e do Obsidian, o sistema operacional, o que você fez, o que esperava e o que aconteceu. Se possível, inclua a nota ou o arquivo que causa o problema, **sem dados pessoais nem documentos de acesso restrito**.

## Propor uma mudança

1. Para mudanças maiores, abra antes uma issue descrevendo a necessidade.
2. Crie um ramo a partir do `main` e instale as dependências com `npm ci` (Node.js 22 ou mais recente).
3. Antes de enviar o pull request, rode `npm run lint`, `npm test`, `npm run test:integracao` e `npm run build`. O GitHub repete essas verificações.
4. Inclua um teste para o comportamento novo ou corrigido e uma linha no `CHANGELOG.md`.

## Convenções

- **Interface e documentação:** português do Brasil, frases curtas, maiúscula só no início.
- **Modelo:** classes, propriedades, domínios e alcances vêm do RiC-O 1.1. Não crie propriedades fora dele.
- **Notas do usuário:** toda gravação passa por `EntityRepository` e fica na cadeia de custódia. Nenhuma operação altera notas sem pedido do usuário.
- **Módulos de `src/core`:** puros, sem acesso ao Obsidian, para poderem ser testados isoladamente.

Ao contribuir, você concorda em licenciar a sua contribuição sob a [licença MIT](LICENSE).
