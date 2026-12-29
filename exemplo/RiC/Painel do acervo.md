---
tags: [ric/painel]
---

# Painel do acervo (consultas Dataview e Tasks)

> Requer os plugins comunitários **Dataview** e, para a última seção, **Tasks**. As propriedades `rico_*` correspondem às propriedades do RiC-O 1.1; `ric_class` é a classe da entidade.

## Entidades por classe

```dataview
TABLE WITHOUT ID ric_class AS "Classe", length(rows) AS "Quantidade"
FROM "RiC"
WHERE ric_class
GROUP BY ric_class
SORT ric_class ASC
```

## Recursos documentais em descrição

```dataview
TABLE WITHOUT ID file.link AS "Recurso", ric_class AS "Classe", rico_identifier AS "Identificador", ric_status AS "Estado"
FROM "RiC"
WHERE (ric_class = "RecordSet" OR ric_class = "Record" OR ric_class = "RecordPart") AND ric_status != "publicada"
SORT ric_status ASC, rico_identifier ASC
```

## Recursos por produtor (RiC-R027)

```dataview
TABLE WITHOUT ID produtor AS "Produtor", rows.file.link AS "Recursos documentais"
FROM "RiC"
WHERE rico_hasCreator
FLATTEN rico_hasCreator AS produtor
GROUP BY produtor
```

## Documentos sem instanciação

```dataview
TABLE WITHOUT ID file.link AS "Documento", rico_identifier AS "Identificador"
FROM "RiC"
WHERE ric_class = "Record" AND !rico_hasOrHadInstantiation AND length(filter(file.inlinks, (l) => l.rico_isOrWasInstantiationOf)) = 0
```

## Instanciações com objeto digital

```dataview
TABLE WITHOUT ID file.link AS "Instanciação", rico_isOrWasInstantiationOf AS "Documento", ric_objetos_digitais AS "Endereço"
FROM "RiC"
WHERE ric_class = "Instantiation" AND ric_objetos_digitais
```

## Membros de um conjunto documental

Copie este bloco para a nota de um conjunto documental para listar o que ele inclui:

~~~
```dataview
TABLE WITHOUT ID file.link AS "Membro", ric_class AS "Classe", rico_identifier AS "Identificador"
WHERE contains(rico_isOrWasIncludedIn, this.file.link)
SORT rico_identifier ASC
```
~~~

## Tarefas de descrição pendentes (Tasks)

```tasks
not done
path includes RiC
group by filename
```
