"""Converte a tábua de marés da Marinha (DHN) em um módulo de dados do app.

Uso: python -I scripts/extrair-tabua-mare.py "caminho/da/tabua.pdf" ANO
Requer pymupdf. Interrompe se faltar dia ou houver leitura fora do padrão.
"""
import calendar
import json
import re
import sys
from pathlib import Path

import pymupdf

pdf, ano = sys.argv[1], int(sys.argv[2])
dias = {}
documento = pymupdf.open(pdf)


def cabecalho(padrao):
    achado = re.search(padrao, documento[0].get_text())
    if not achado:
        sys.exit(f"Cabeçalho não reconhecido: {padrao}")
    return [g.strip() for g in achado.groups()]


# A estação muda de uma publicação para outra, então vem do próprio PDF
nome, = cabecalho(r"\n([^\n]+?)\s*\(ESTADO DE [^)]+\)")
latitude = cabecalho(r"Latitude\s+(\d+)°\s*(\d+)'\.(\d)\s*([NS])")
longitude = cabecalho(r"Longitude\s+(\d+)°\s*(\d+)'\.(\d)\s*([EW])")
nivel, = cabecalho(r"N[ií]vel M[eé]dio\s+(\d+[.,]\d+)")
carta, = cabecalho(r"Carta\s+(\d+)")
estacao = {
    "nome": nome.title().replace(" Dos ", " dos ").replace(" De ", " de "),
    "coordenadas": " · ".join(f"{g}° {m},{d}' {h}" for g, m, d, h in (latitude, longitude)),
    "nivelMedio": float(nivel.replace(",", ".")),
    "fonte": f"Tábua de marés da DHN / Marinha do Brasil (Carta {carta})",
}

for indice_pagina, pagina in enumerate(documento):
    palavras = pagina.get_text("words")
    if not any(p[4] == str(ano) for p in palavras):
        sys.exit(f"A página {indice_pagina + 1} não é de {ano}.")
    corpo = [p for p in palavras if p[1] > 105]
    marcas = [p for p in corpo if re.fullmatch(r"\d{2}", p[4]) and 1 <= int(p[4]) <= 31]
    # Cada mês ocupa duas subcolunas: 8 posições horizontais por página
    colunas = []
    for x in sorted(p[0] for p in marcas):
        if not colunas or x - colunas[-1] > 20:
            colunas.append(x)
    if len(colunas) != 8:
        sys.exit(f"Esperava 8 colunas na página {indice_pagina + 1}, achei {len(colunas)}.")

    for hora in (p for p in corpo if re.fullmatch(r"\d{4}", p[4])):
        altura = min(
            (p for p in corpo if abs(p[1] - hora[1]) < 2 and p[0] > hora[0] and re.fullmatch(r"-?\d[.,]\d{2}", p[4])),
            key=lambda p: p[0],
        )
        coluna = max(i for i, x in enumerate(colunas) if x < hora[0])
        dia = max(
            (m for m in marcas if abs(m[0] - colunas[coluna]) < 20 and m[1] <= hora[1] + 1),
            key=lambda m: m[1],
        )
        mes = indice_pagina * 4 + coluna // 2 + 1
        dias.setdefault(f"{mes:02d}-{dia[4]}", []).append([hora[4], float(altura[4].replace(",", ".")) + 0.0])

esperados = [f"{m:02d}-{d:02d}" for m in range(1, 13) for d in range(1, calendar.monthrange(ano, m)[1] + 1)]
faltando = [d for d in esperados if d not in dias]
if faltando or len(dias) != len(esperados):
    sys.exit(f"Dias faltando ou sobrando: {faltando[:10]}")

linhas = []
for chave in esperados:
    mares = sorted(dias[chave])
    if not 3 <= len(mares) <= 4:
        sys.exit(f"{chave}: {len(mares)} marés")
    linhas.append(f'  "{chave}": {json.dumps(mares, separators=(",", ":"))}')

destino = Path(__file__).resolve().parent.parent / "src" / "data" / "mare" / f"sergipe{ano}.js"
destino.parent.mkdir(parents=True, exist_ok=True)
destino.write_text(
    f"// Gerado por scripts/extrair-tabua-mare.py a partir da tábua DHN de {ano}. Não editar à mão.\n"
    "// Chave: mês-dia. Valores: [hora local (UTC-3), altura em metros].\n"
    f"export default {{\nestacao: {json.dumps(estacao, ensure_ascii=False)},\ndias: {{\n" + ",\n".join(linhas) + "\n}\n};\n",
    encoding="utf-8",
)
print(estacao["nome"], "|", estacao["coordenadas"])
print(f"{len(esperados)} dias, {sum(len(v) for v in dias.values())} marés -> {destino.name}")
