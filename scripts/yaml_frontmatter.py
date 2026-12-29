#!/usr/bin/env python3
"""Converte o frontmatter JSON (gerado pelo simulador) em YAML de bloco, como o Obsidian grava.

Uso: python3 -I scripts/yaml_frontmatter.py <pasta do cofre>
"""
import json
import re
import sys
from pathlib import Path

import yaml

FM = re.compile(r"^---\n(\{[\s\S]*?\})\n?---\n", re.M)


def main(root: str) -> None:
    n = 0
    for md in Path(root).rglob("*.md"):
        text = md.read_text(encoding="utf-8")
        m = FM.match(text)
        if not m:
            continue
        data = json.loads(m.group(1))
        body = yaml.safe_dump(data, allow_unicode=True, sort_keys=False, default_flow_style=False, width=10_000)
        md.write_text(f"---\n{body}---\n{text[m.end():]}", encoding="utf-8")
        n += 1
    print(f"{n} notas convertidas para YAML")


if __name__ == "__main__":
    main(sys.argv[1])
