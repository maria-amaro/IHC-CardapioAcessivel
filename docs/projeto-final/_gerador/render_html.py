# -*- coding: utf-8 -*-
"""Renderiza o documento em HTML (para gerar o PDF com o Chrome)."""
import html
import os

from model import (ORIENTADORA, AUTHORS, INSTITUTION, NATUREZA, PALAVRAS, PLACE_YEAR, RESUMO, SIGLAS, SUBTITLE, TITLE, ROOT,
                   letters, parse_inline)

CSS = """
@page { size: A4; margin: 3cm 2cm 2cm 3cm; }
html { font-family: 'Times New Roman', Times, serif; font-size: 12pt; }
body { margin: 0; line-height: 1.5; text-align: justify; color: #000; }
p { margin: 0; text-indent: 1.25cm; orphans: 2; widows: 2; }
p.noindent, td p, th p { text-indent: 0; }
h1 { font-size: 12pt; font-weight: bold; text-transform: uppercase; margin: 0 0 18pt 0; page-break-before: always; page-break-after: avoid; text-align: left; }
h1.first { page-break-before: auto; }
h2 { font-size: 12pt; font-weight: bold; margin: 18pt 0 12pt 0; page-break-after: avoid; text-align: left; }
h3 { font-size: 12pt; font-weight: bold; font-style: italic; margin: 12pt 0 6pt 0; page-break-after: avoid; text-align: left; }
.pre-title { text-align: center; font-weight: bold; text-transform: uppercase; margin-bottom: 18pt; page-break-before: always; }
.pre-title.first { page-break-before: auto; }
.cover { text-align: center; text-indent: 0; height: 24.3cm; position: relative; page-break-after: always; }
.cover .inst { font-weight: bold; margin-top: 0; }
.cover .authors { position: absolute; top: 3.6cm; left: 0; right: 0; line-height: 1.5; }
.cover .title { position: absolute; top: 10.5cm; left: 0; right: 0; font-weight: bold; font-size: 16pt; }
.cover .subtitle { position: absolute; top: 12.2cm; left: 0; right: 0; }
.cover .local { position: absolute; bottom: 0; left: 0; right: 0; }
.rosto { text-align: center; height: 24.3cm; position: relative; page-break-after: always; page-break-before: always; }
.rosto .authors { position: absolute; top: 0; left: 0; right: 0; }
.rosto .title { position: absolute; top: 9cm; left: 0; right: 0; font-weight: bold; font-size: 14pt; }
.rosto .natureza { position: absolute; top: 14cm; left: 8cm; right: 0; font-size: 10pt; text-align: justify; line-height: 1.15; text-indent: 0; }
.rosto .local { position: absolute; bottom: 0; left: 0; right: 0; }
.resumo p { text-indent: 0; line-height: 1.15; }
.kw { margin-top: 12pt; }
.sigla { text-indent: 0; line-height: 1.5; display: flex; }
.sigla b { width: 3.2cm; flex: none; }
.cap { text-indent: 0; text-align: left; font-size: 10pt; line-height: 1.15; font-weight: bold; margin: 12pt 0 4pt 0; page-break-after: avoid; }
.fonte { break-before: avoid; page-break-before: avoid; text-indent: 0; text-align: left; font-size: 10pt; line-height: 1.15; margin: 4pt 0 14pt 0; }
table { border-collapse: collapse; width: 100%; font-size: 10pt; line-height: 1.15; table-layout: fixed; }
table.small { font-size: 8.5pt; }
th, td { border: 0.6pt solid #000; padding: 2pt 3pt; vertical-align: top; text-align: left; word-wrap: break-word; overflow-wrap: anywhere; }
th { background: #d9d9d9; }
thead { display: table-header-group; }
tr { page-break-inside: avoid; }
figure { margin: 0; text-align: center; page-break-inside: avoid; }
figure img { max-width: 100%; }
.alinea { text-indent: 0; margin-left: 1.9cm; padding-left: 0; position: relative; }
.alinea .l { position: absolute; left: -0.65cm; }
.ref { text-indent: 0; text-align: left; line-height: 1.15; margin-bottom: 12pt; }
.toc { text-indent: 0; text-align: left; display: flex; align-items: flex-end; line-height: 1.3; }
.toc .t { flex: none; max-width: 85%; }
.toc .d { flex: 1; border-bottom: 1.2px dotted #000; margin: 0 3pt 4pt 3pt; }
.toc .n { flex: none; }
.ph { background: #fff200; }
.nb { page-break-before: always; }
"""


def esc(s):
    return html.escape(s, quote=False)


def inline(doc, s):
    s = doc.resolve(s)
    out = []
    for text, b, i, ph in parse_inline(s):
        t = esc(text)
        if b: t = f"<b>{t}</b>"
        if i: t = f"<i>{t}</i>"
        if ph: t = f'<span class="ph">{t}</span>'
        out.append(t)
    return "".join(out)


def toc_line(level, label, page):
    pad = {1: 0, 2: 0.6, 3: 1.2}[level]
    bold = "font-weight:bold;" if level == 1 else ""
    return (f'<div class="toc" style="margin-left:{pad}cm;{bold}"><span class="t">{esc(label)}</span>'
            f'<span class="d"></span><span class="n">{page}</span></div>')


def render(doc, pages, part):
    """part = 'pre' (capa até sumário) ou 'body' (texto). pages: dict com números de página."""
    h = []
    if part == "pre":
        authors = "<br>".join(esc(a) for a in AUTHORS)
        h.append(f'<div class="cover"><div class="inst">{esc(INSTITUTION)}</div><div class="authors">{authors}</div>'
                 f'<div class="title">{esc(TITLE)}</div><div class="subtitle">{esc(SUBTITLE)}</div>'
                 f'<div class="local">{esc(PLACE_YEAR[0])}<br>{esc(PLACE_YEAR[1])}</div></div>')
        h.append(f'<div class="rosto"><div class="authors">{authors}</div><div class="title">{esc(TITLE)}<br>'
                 f'<span style="font-weight:normal;font-size:12pt">{esc(SUBTITLE)}</span></div>'
                 f'<div class="natureza">{esc(NATUREZA)}<br><br>{esc(ORIENTADORA)}</div>'
                 f'<div class="local">{esc(PLACE_YEAR[0])}<br>{esc(PLACE_YEAR[1])}</div></div>')
        h.append(f'<div class="pre-title first" style="page-break-before:auto">RESUMO</div><div class="resumo"><p>{esc(RESUMO)}</p>'
                 f'<p class="kw"><b>Palavras-chave:</b> {esc(PALAVRAS)}</p></div>')
        h.append('<div class="pre-title">LISTA DE ABREVIATURAS E SIGLAS</div>')
        for s, m in SIGLAS:
            h.append(f'<p class="sigla"><b>{esc(s)}</b><span>{esc(m)}</span></p>')
        for kind, title in (("Figura", "LISTA DE FIGURAS"), ("Quadro", "LISTA DE QUADROS"), ("Tabela", "LISTA DE TABELAS")):
            if not doc.captions[kind]:
                continue
            h.append(f'<div class="pre-title">{title}</div>')
            for n, cap in doc.captions[kind]:
                h.append(toc_line(2 if False else 1, f"{kind} {n} – {cap}", pages.get(("cap", kind, n), "")).replace("font-weight:bold;", ""))
        h.append('<div class="pre-title">SUMÁRIO</div>')
        for lvl, num, text, key in doc.headings:
            label = (num + " " if num else "") + (text if lvl == 1 else text)
            h.append(toc_line(lvl, label, pages.get(("h", num, text), "")))
        return page_html("".join(h))

    first = True
    for b in doc.blocks:
        t = b[0]
        if t in ("h1", "h1u"):
            label = (b[1] + " " if b[1] else "") + b[2]
            h.append(f'<h1 class="{"first" if first else ""}">{esc(label)}</h1>')
            first = False
        elif t == "h2":
            h.append(f"<h2>{esc(b[1] + ' ' + b[2])}</h2>")
        elif t == "h3":
            h.append(f"<h3>{esc(b[1] + ' ' + b[2])}</h3>")
        elif t == "p":
            h.append(f"<p>{inline(doc, b[1])}</p>")
        elif t in ("bul", "num"):
            for i, it in enumerate(b[1]):
                last = i == len(b[1]) - 1
                text = inline(doc, it)
                text = text.rstrip(".;")
                text += ("" if text.endswith("?") else ".") if last else ("" if text.endswith("?") else ";")
                h.append(f'<p class="alinea"><span class="l">{letters(i)})</span>{text}</p>')
        elif t == "table":
            _, kind, n, cap, head, rows, fonte, widths = b
            tot = sum(widths)
            cls = "small" if len(head) >= 7 else ""
            h.append(f'<div class="cap">{kind} {n} – {inline(doc, cap)}</div>')
            h.append(f'<table class="{cls}"><colgroup>' + "".join(f'<col style="width:{w / tot * 100:.2f}%">' for w in widths) + "</colgroup><thead><tr>")
            h.append("".join(f"<th>{inline(doc, c)}</th>" for c in head) + "</tr></thead><tbody>")
            for r in rows:
                h.append("<tr>" + "".join(f"<td>{inline(doc, c)}</td>" for c in r) + "</tr>")
            h.append("</tbody></table>")
            h.append(f'<div class="fonte">Fonte: {inline(doc, fonte)}</div>')
        elif t == "fig":
            _, n, cap, imgs, fonte, width = b
            imgs_html = "".join(f'<img src="file://{os.path.join(ROOT, p)}" style="width:{width}cm">' for p in imgs)
            h.append(f'<figure><div class="cap" style="text-align:center">Figura {n} – {inline(doc, cap)}</div>{imgs_html}'
                     f'<div class="fonte" style="text-align:center">Fonte: {inline(doc, fonte)}</div></figure>')
        elif t == "refs":
            for r in sorted(b[1], key=lambda x: x.replace("**", "").lower()):
                h.append(f'<p class="ref">{inline(doc, r)}</p>')
    return page_html("".join(h))


def page_html(body):
    return f'<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>{esc(TITLE)}</title><style>{CSS}</style></head><body>{body}</body></html>'
