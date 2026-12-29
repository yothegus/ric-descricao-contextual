#!/usr/bin/env python3
"""Validação independente (rdflib) de uma exportação RiC-O produzida pelo plugin.

Verifica, contra o arquivo oficial RiC-O_1-1.rdf:
  1. que o Turtle e o JSON-LD exportados são sintaticamente válidos e
     representam o mesmo grafo (isomorfismo);
  2. que toda classe e propriedade rico: usada existe na ontologia;
  3. que propriedades de dados têm literais e propriedades de objeto têm IRIs;
  4. que sujeitos e objetos respeitam rdfs:domain e rdfs:range (com uniões
     owl:unionOf e fechamento por rdfs:subClassOf).

Uso:
    python3 -I scripts/validar_rdf.py <RiC-O_1-1.rdf> <export.ttl> <export.jsonld | ->
"""
import sys

from rdflib import OWL, RDF, RDFS, Graph, Literal, URIRef
from rdflib.collection import Collection
from rdflib.compare import isomorphic

RICO = "https://www.ica.org/standards/RiC/ontology#"


def class_set(onto: Graph, node) -> set:
    """Expande uma classe ou uma união owl:unionOf em um conjunto de classes nomeadas."""
    if isinstance(node, URIRef):
        return {node}
    out = set()
    for union in onto.objects(node, OWL.unionOf):
        for member in Collection(onto, union):
            out |= class_set(onto, member)
    return out


def main(onto_path: str, ttl_path: str, jsonld_path: str) -> int:
    onto = Graph().parse(onto_path, format="xml")
    ttl = Graph().parse(ttl_path, format="turtle")
    jld = Graph().parse(jsonld_path, format="json-ld") if jsonld_path != "-" else ttl
    problems: list[str] = []

    if not isomorphic(ttl, jld):
        problems.append("Turtle e JSON-LD não representam o mesmo grafo.")

    classes = set(onto.subjects(RDF.type, OWL.Class))
    obj_props = set(onto.subjects(RDF.type, OWL.ObjectProperty))
    dt_props = set(onto.subjects(RDF.type, OWL.DatatypeProperty))

    supers: dict = {}
    for c in classes:
        supers[c] = {o for o in onto.objects(c, RDFS.subClassOf) if isinstance(o, URIRef)}

    def closure(c) -> set:
        seen, stack = {c}, [c]
        while stack:
            for s in supers.get(stack.pop(), ()):
                if s not in seen:
                    seen.add(s)
                    stack.append(s)
        seen.add(URIRef(RICO + "Thing"))
        return seen

    def types_of(node) -> set:
        out = set()
        for t in ttl.objects(node, RDF.type):
            out |= closure(t)
        return out

    def domain_of(p) -> set:
        out = set()
        for d in onto.objects(p, RDFS.domain):
            out |= class_set(onto, d)
        return out

    def range_of(p) -> set:
        out = set()
        for r in onto.objects(p, RDFS.range):
            out |= class_set(onto, r)
        return out

    used_terms = 0
    for s, p, o in ttl:
        if p == RDF.type and str(o).startswith(RICO):
            used_terms += 1
            if o not in classes:
                problems.append(f"Classe inexistente: {o}")
            continue
        if not str(p).startswith(RICO):
            continue
        used_terms += 1
        if p in dt_props:
            if not isinstance(o, Literal):
                problems.append(f"{p} deveria ter literal: {s} {o}")
        elif p in obj_props:
            if not isinstance(o, URIRef):
                problems.append(f"{p} deveria ter IRI: {s} {o}")
                continue
            rng = range_of(p)
            if rng and not (types_of(o) & rng):
                problems.append(f"Alcance violado: {o} em {p.split('#')[1]} (esperado {[r.split('#')[-1] for r in rng]})")
        else:
            problems.append(f"Propriedade inexistente no RiC-O: {p}")
            continue
        dom = domain_of(p)
        if dom and not (types_of(s) & dom):
            problems.append(f"Domínio violado: {s} em {p.split('#')[1]} (esperado {[d.split('#')[-1] for d in dom]})")

    print(f"Triplas: {len(ttl)} (Turtle) / {len(jld)} (JSON-LD); termos rico: verificados: {used_terms}")
    if problems:
        print(f"{len(problems)} problema(s):")
        for msg in problems[:50]:
            print(" -", msg)
        return 1
    print("OK: exportação conforme o RiC-O 1.1 (sintaxe, vocabulário, domínios e alcances).")
    return 0


if __name__ == "__main__":
    if len(sys.argv) != 4:
        sys.exit(__doc__)
    sys.exit(main(*sys.argv[1:]))
