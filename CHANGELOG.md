# Mudanças

## 1.2.0 (2026-12-30)

- Novo comando *Importar descrições (EAD, EAC-CPF ou planilha CSV)*: cria conjuntos documentais, documentos, instanciações e agentes a partir de EAD 2002, EAC-CPF ou planilha, com as relações entre eles. Lê exportações do AtoM e do plugin Descrição Arquivística. Nenhuma nota existente é alterada, e um relatório mostra o resultado.
- Novo comando *Gerar modelo de planilha para importação*, com instruções. O modelo é o mesmo do plugin Descrição Arquivística.
- As configurações do plugin aparecem na busca de configurações do Obsidian 1.13 ou mais recente.
- Guia de contribuição.

## 1.1.0 (2026-12-29)

- Novo comando *Importar vocabulário controlado de uma planilha*: lê o mesmo CSV do plugin Descrição Arquivística, com remissivas, termos genéricos, específicos e relacionados e definições.
- O botão **+** dos campos busca também nos vocabulários importados, sem diferença de acento, e leva da remissiva ao termo preferido. A nota do termo só é criada quando ele é usado.
- Ao criar uma entidade com nome que é remissiva de um vocabulário, o plugin pergunta se deve usar o termo preferido.
- Na busca do botão **+**, a opção de criar uma nova entidade continua visível mesmo com muitos resultados.
- Vocabulário inicial: "Seção" é o nível 2 da NOBRADE, e não o nível 1. Quem já instalou os termos deve corrigir a descrição na nota "Seção".

## 1.0.0 (2026-12-29)

Primeira versão pública.

- Entidades do Records in Contexts (RiC-CM 1.0.1 e RiC-O 1.1) em notas, com janela para visualizar e editar, painel de contexto e ficha.
- Formulários por tipo de entidade, com definições em português, vocabulários controlados e relações restritas ao domínio e ao alcance do RiC-O.
- Relações qualificadas, com certeza, data, fonte e papel.
- Objetos digitais nas instanciações, com visualização de imagem, áudio, vídeo, PDF e texto, e raízes externas por computador.
- Validação do acervo, com relatório, e cadeia de custódia encadeada por SHA-256.
- Exportação RiC-O em Turtle e JSON-LD.
- Integração com Bases, Dataview, Tasks e Kanban.
- Só para computador: o plugin usa o Electron para abrir arquivos e escolher pastas.
