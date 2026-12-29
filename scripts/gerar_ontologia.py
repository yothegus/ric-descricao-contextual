#!/usr/bin/env python3
"""Gera src/ontology/rico-data.ts a partir das listas CSV oficiais do RiC-O 1.1.

Uso:
    python3 -I scripts/gerar_ontologia.py <pasta CSV_lists_of_components> <arquivo de saída .ts>

As listas CSV são publicadas pelo ICA/EGAD junto ao arquivo RiC-O_1-1.rdf
(pasta ontology/current-version/CSV_lists_of_components do repositório RiC-O).
O arquivo gerado não deve ser editado manualmente.
"""
import csv
import json
import re
import sys
from pathlib import Path

NAME_RE = re.compile(r"^[A-Za-z][A-Za-z0-9_]*$")


def local(curie: str) -> str:
    curie = curie.strip()
    return curie.split(":", 1)[1] if curie.startswith("rico:") else curie


def split_union(value: str) -> list[str]:
    parts = [p.strip() for p in re.split(r"[;|]", value or "") if p.strip()]
    return [local(p) for p in parts]


def named_supers(value: str) -> list[str]:
    out = []
    for token in (value or "").split("|"):
        token = token.strip()
        for sub in token.split(";"):
            sub = sub.strip()
            if NAME_RE.match(sub):
                out.append(local(sub))
    return out


def clean(text: str) -> str:
    return re.sub(r"\s+", " ", (text or "").replace("|", " ")).strip()


CHAIN_PATTERNS = [
    (re.compile(r"^thingIsSourceOfRelation/(\w+)_role/relationHasTarget$"), "st"),
    (re.compile(r"^thingIsTargetOfRelation/(\w+)_role/relationHasSource$"), "ts"),
    (re.compile(r"^thingIsConnectedToRelation/(\w+)_role/relationConnects$"), "sym"),
    (re.compile(r"^thingIsSourceOfRelation/(\w+)_role/relationHasDate$"), "sd"),
    (re.compile(r"^thingIsTargetOfRelation/(\w+)_role/relationHasDate$"), "td"),
    (re.compile(r"^isDateAssociatedWithRelation/(\w+)_role/relationHasSource$"), "ds"),
    (re.compile(r"^isDateAssociatedWithRelation/(\w+)_role/relationHasTarget$"), "dt"),
]


def parse_chain(value: str):
    for raw in (value or "").split(";"):
        raw = raw.strip()
        for pattern, direction in CHAIN_PATTERNS:
            m = pattern.match(raw)
            if m:
                role = m.group(1)
                rel_class = role[0].upper() + role[1:]
                return {"rel": rel_class, "dir": direction}
    return None


def read_csv(path: Path):
    with path.open(encoding="utf-8") as fh:
        return list(csv.DictReader(fh))


def main(src_dir: str, out_file: str) -> None:
    src = Path(src_dir)
    classes = []
    for r in read_csv(src / "RiC-O_1-1_list-of-classes.csv"):
        classes.append({
            "n": local(r["Class name (compact URI)"]),
            "en": r["Label in English (rdfs:label [en])"].strip(),
            "fr": r["Label in French (rdfs:label [fr])"].strip(),
            "es": r["Label in Spanish (rdfs:label [es])"].strip(),
            "c": clean(r["Description (rdfs:comment)"]),
            "cm": clean(r["Corresponding component in RiC-CM (rico:RiCCMCorrespondingComponent)"]),
            "sup": named_supers(r["Subclass of (rdfs:subClassOf)"]),
        })

    dprops = []
    for r in read_csv(src / "RiC-O_1-1_list-of-datatype-properties.csv"):
        dprops.append({
            "n": local(r["Datatype property name (compact URI)"]),
            "en": r["Label in English (rdfs:label [en])"].strip(),
            "fr": r["Label in French (rdfs:label [fr])"].strip(),
            "es": r["Label in Spanish (rdfs:label [es])"].strip(),
            "c": clean(r["Description (rdfs:comment)"]),
            "cm": clean(r["Corresponding component in RiC-CM (rico:RiCCMCorrespondingComponent)"]),
            "sup": split_union(r["Subproperty of (rdfs:subPropertyOf)"]),
            "dom": split_union(r["Domain (rdfs:domain)"]),
            "rng": r["Range (rdsf:range)"].strip(),
        })

    oprops = []
    for r in read_csv(src / "RiC-O_1-1_list-of-object-properties.csv"):
        name = local(r["Object property name (compact URI)"])
        if name.endswith("_role"):
            continue  # propriedades de "rolificação" (uso interno do raciocínio OWL)
        entry = {
            "n": name,
            "en": r["Label in English (rdfs:label [en])"].strip(),
            "fr": r["Label in French (rdfs:label [fr])"].strip(),
            "es": r["Label in Spanish (rdfs:label [es])"].strip(),
            "c": clean(r["Description (rdfs:comment)"]),
            "cm": clean(r["Corresponding component in RiC-CM (rico:RiCCMCorrespondingComponent)"]),
            "sup": split_union(r["Subproperty of (rdfs:subPropertyOf)"]),
            "dom": split_union(r["Domain (rdfs:domain)"]),
            "rng": split_union(r["Range (rdsf:range)"]),
        }
        inv = local(r["Inverse of (owl:inverseOf)"])
        if inv:
            entry["inv"] = inv
        chars = [local(t).replace("owl:", "") for t in split_union(r["Type (rdf:type)"])]
        chars = [c for c in chars if c and c != "ObjectProperty"]
        if chars:
            entry["chr"] = chars
        chain = parse_chain(r["Property chain axiom(s) (owl:propertyChainAxiom)"])
        if chain:
            entry["chain"] = chain
        oprops.append(entry)

    header = (
        "// ARQUIVO GERADO AUTOMATICAMENTE por scripts/gerar_ontologia.py — não editar.\n"
        "// Fonte: RiC-O 1.1 (ICA/EGAD), listas CSV de componentes. Licença CC-BY 4.0.\n"
        "import type { RawClass, RawDatatypeProperty, RawObjectProperty } from './types';\n\n"
        "export const RICO_VERSION = '1.1';\n\n"
    )
    body = (
        f"export const RICO_CLASSES: RawClass[] = {json.dumps(classes, ensure_ascii=False, indent=0)};\n\n"
        f"export const RICO_DATATYPE_PROPERTIES: RawDatatypeProperty[] = {json.dumps(dprops, ensure_ascii=False, indent=0)};\n\n"
        f"export const RICO_OBJECT_PROPERTIES: RawObjectProperty[] = {json.dumps(oprops, ensure_ascii=False, indent=0)};\n"
    )
    Path(out_file).write_text(header + body, encoding="utf-8")
    print(f"classes={len(classes)} datatype={len(dprops)} object={len(oprops)} -> {out_file}")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2])
