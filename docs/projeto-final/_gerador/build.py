# -*- coding: utf-8 -*-
"""Gera o projeto final (DOCX + PDF em formato ABNT) e a planilha de design ético preenchida.

Uso (dentro de um ambiente com python-docx, pypdf, reportlab e openpyxl):
    python build.py
Requer Node com puppeteer-core e o Google Chrome instalado (usado só para converter HTML em PDF).
"""
import io
import os
import re
import shutil
import subprocess
import sys

from pypdf import PdfReader, PdfWriter
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas

import model
from model import ETH, ROOT, Doc
import render_docx
import render_html

HERE = os.path.dirname(os.path.abspath(__file__))
TMP = "/tmp/ihc-final-build"
os.makedirs(TMP, exist_ok=True)
OUT_DOCX = os.path.join(ROOT, "Projeto_Final_Cardapio_Acessivel.docx")
OUT_PDF = os.path.join(ROOT, "Projeto_Final_Cardapio_Acessivel.pdf")
OUT_XLSX = os.path.join(ROOT, "Proposta_de_Desenho_Etico_Cardapio_Acessivel.xlsx")
XLSX_TEMPLATE = os.path.expanduser("~/Downloads/Proposta de Desenho Ético do Projeto.xlsx")


def chrome_pdf(html_text, name):
    html_path = os.path.join(TMP, name + ".html")
    pdf_path = os.path.join(TMP, name + ".pdf")
    with open(html_path, "w", encoding="utf-8") as f:
        f.write(html_text)
    subprocess.run(["node", os.path.join(HERE, "html2pdf.mjs"), html_path, pdf_path], check=True)
    return pdf_path


def norm(s):
    return re.sub(r"\s+", "", s)


def page_texts(path):
    return [norm(p.extract_text() or "") for p in PdfReader(path).pages]


def locate(doc, body_pdf, n_pre):
    texts = page_texts(body_pdf)
    pages = {}
    pos = 0
    for lvl, num, text, key in doc.headings:
        label = norm((num + " " if num else "") + text)
        for i in range(pos, len(texts)):
            if label in texts[i]:
                pages[("h", num, text)] = n_pre + i + 1
                pos = i
                break
        else:
            print("AVISO: título não localizado:", label[:60])
    for kind in ("Figura", "Quadro", "Tabela"):
        pos = 0
        for n, cap in doc.captions[kind]:
            label = norm(f"{kind} {n} – {doc.resolve(cap)}")[:45]
            for i in range(pos, len(texts)):
                if label in texts[i]:
                    pages[("cap", kind, n)] = n_pre + i + 1
                    pos = i
                    break
            else:
                print("AVISO: legenda não localizada:", label)
    return pages


def stamp_and_merge(pre_pdf, body_pdf, out_pdf):
    pre, body = PdfReader(pre_pdf), PdfReader(body_pdf)
    w = PdfWriter()
    for p in pre.pages:
        w.add_page(p)
    n_pre = len(pre.pages)
    for i, p in enumerate(body.pages):
        buf = io.BytesIO()
        c = canvas.Canvas(buf, pagesize=A4)
        c.setFont("Times-Roman", 10)
        c.drawRightString(A4[0] - 56.7, A4[1] - 56.7, str(n_pre + i + 1))
        c.save(); buf.seek(0)
        p.merge_page(PdfReader(buf).pages[0])
        w.add_page(p)
    w.add_metadata({"/Title": "Cardápio Acessível: projeto final de IHC", "/Author": "Equipe Cardápio Acessível (UFABC, IHC)"})
    with open(out_pdf, "wb") as f:
        w.write(f)
    return n_pre + len(body.pages)


def fill_xlsx(doc):
    import openpyxl
    R = lambda v: doc.resolve(v) if isinstance(v, str) else v
    wb = openpyxl.load_workbook(XLSX_TEMPLATE)
    ws = wb.worksheets[0]
    for r in range(5, 9):
        print("cabeçalho", r, [ws.cell(r, c).value for c in range(2, 5)])
    ws["C5"] = "Cardápio Acessível"
    ws["C6"] = "20"
    ws["C7"] = "Maria Fernanda Campinho Amaro"
    ws["C8"] = "06/12/2026"
    for i, (u, t, fora, v, o) in enumerate(ETH["mapa"]):
        r = 12 + i
        ws.cell(r, 2, u); ws.cell(r, 3, t); ws.cell(r, 4, bool(fora)); ws.cell(r, 5, v); ws.cell(r, 6, o)
    for i, (d, prio, resp) in enumerate(ETH["diretrizes"]):
        r = 25 + i
        ws.cell(r, 4, bool(prio)); ws.cell(r, 5, resp)
    for i, (d, o, etapa, ev) in enumerate(ETH["acoes"]):
        r = 40 + i
        ws.cell(r, 2, d); ws.cell(r, 3, o); ws.cell(r, 4, etapa); ws.cell(r, 5, ev)
    for r, v in ETH["cenario"].items():
        ws.cell(r, 3, v)
    for r, v in ETH["tensoes"].items():
        ws.cell(r, 3, v)
    for i, (d, para_que, porque, base, sens, tempo) in enumerate(ETH["dados"]):
        r = 63 + i
        ws.cell(r, 2, d); ws.cell(r, 3, para_que); ws.cell(r, 4, porque); ws.cell(r, 5, base); ws.cell(r, 6, bool(sens)); ws.cell(r, 7, tempo)
    for i, (st, onde) in enumerate(ETH["checklist"]):
        r = 76 + i
        ws.cell(r, 4, st); ws.cell(r, 5, onde)
    for row in ws.iter_rows(min_row=12, max_row=87, min_col=2, max_col=7):
        for c in row:
            if isinstance(c.value, str) and len(c.value) > 40:
                c.alignment = openpyxl.styles.Alignment(wrap_text=True, vertical="top")
    for row in ws.iter_rows():
        for c in row:
            if isinstance(c.value, str) and ("{ref:" in c.value or "{sec:" in c.value):
                c.value = doc.resolve(c.value)
    wb.save(OUT_XLSX)


def main():
    doc = Doc()
    # passo 1: medir páginas
    pre1 = chrome_pdf(render_html.render(doc, {}, "pre"), "pre1")
    body1 = chrome_pdf(render_html.render(doc, {}, "body"), "body1")
    n_pre = len(PdfReader(pre1).pages)
    pages = locate(doc, body1, n_pre)
    # passo 2: com números reais
    pre2 = chrome_pdf(render_html.render(doc, pages, "pre"), "pre2")
    assert len(PdfReader(pre2).pages) == n_pre, "o número de páginas pré-textuais mudou"
    total = stamp_and_merge(pre2, body1, OUT_PDF)
    print(f"PDF: {total} páginas ({n_pre} pré-textuais)")
    render_docx.build(doc, pages, OUT_DOCX)
    print("DOCX:", OUT_DOCX)
    fill_xlsx(doc)
    print("XLSX:", OUT_XLSX)


if __name__ == "__main__":
    main()
