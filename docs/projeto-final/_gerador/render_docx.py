# -*- coding: utf-8 -*-
"""Gera o .docx em formato ABNT com python-docx."""
import os

from docx import Document
from docx.enum.section import WD_SECTION
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_COLOR_INDEX, WD_LINE_SPACING, WD_TAB_ALIGNMENT, WD_TAB_LEADER
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Pt, RGBColor

from model import (AUTHORS, INSTITUTION, NATUREZA, ORIENTADORA, PALAVRAS, PLACE_YEAR, RESUMO, ROOT, SIGLAS, SUBTITLE, TITLE,
                   letters, parse_inline)

FONT = "Times New Roman"
TEXT_W = 16.0  # cm (21 - 3 - 2)


def set_style_font(style, size, bold=None, italic=None):
    style.font.name = FONT
    style.font.size = Pt(size)
    style.font.color.rgb = RGBColor(0, 0, 0)
    if bold is not None: style.font.bold = bold
    if italic is not None: style.font.italic = italic
    rpr = style.element.get_or_add_rPr()
    rf = rpr.find(qn("w:rFonts"))
    if rf is None:
        rf = OxmlElement("w:rFonts"); rpr.append(rf)
    for a in ("w:ascii", "w:hAnsi", "w:eastAsia", "w:cs"):
        rf.set(qn(a), FONT)
    for a in ("w:asciiTheme", "w:hAnsiTheme", "w:eastAsiaTheme", "w:cstheme"):
        if rf.get(qn(a)) is not None:
            del rf.attrib[qn(a)]


def pf(p, align=None, before=0, after=0, line=1.5, first=None, left=None, keep_next=None, page_break=None):
    f = p.paragraph_format
    if align is not None: f.alignment = align
    f.space_before = Pt(before)
    f.space_after = Pt(after)
    f.line_spacing = line
    if first is not None: f.first_line_indent = Cm(first)
    if left is not None: f.left_indent = Cm(left)
    if keep_next is not None: f.keep_with_next = keep_next
    if page_break is not None: f.page_break_before = page_break


def add_field(p, instr, cached, bold=False, size=None):
    def r(kind=None, text=None, instr_text=None):
        run = p.add_run()
        if bold: run.bold = True
        if size: run.font.size = Pt(size)
        if kind:
            fc = OxmlElement("w:fldChar"); fc.set(qn("w:fldCharType"), kind); run._r.append(fc)
        if instr_text:
            it = OxmlElement("w:instrText"); it.set(qn("xml:space"), "preserve"); it.text = instr_text; run._r.append(it)
        if text is not None:
            run.text = text
        return run
    r("begin"); r(instr_text=instr); r("separate"); r(text=cached); r("end")


def add_runs(doc, p, s, size=None, bold_all=False):
    s = doc.resolve(s)
    for text, b, i, ph in parse_inline(s):
        run = p.add_run(text)
        if b or bold_all: run.bold = True
        if i: run.italic = True
        if ph: run.font.highlight_color = WD_COLOR_INDEX.YELLOW
        if size: run.font.size = Pt(size)


def shade(cell, fill):
    tcpr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement("w:shd"); shd.set(qn("w:val"), "clear"); shd.set(qn("w:color"), "auto"); shd.set(qn("w:fill"), fill)
    tcpr.append(shd)


def cell_margins(table, top=40, bottom=40, left=70, right=70):
    tblpr = table._tbl.tblPr
    m = OxmlElement("w:tblCellMar")
    for k, v in (("top", top), ("left", left), ("bottom", bottom), ("right", right)):
        e = OxmlElement(f"w:{k}"); e.set(qn("w:w"), str(v)); e.set(qn("w:type"), "dxa"); m.append(e)
    look = tblpr.find(qn("w:tblLook"))
    if look is not None:
        look.addprevious(m)
    else:
        tblpr.append(m)


def set_repeat_header(row):
    trpr = row._tr.get_or_add_trPr()
    e = OxmlElement("w:tblHeader"); e.set(qn("w:val"), "true"); trpr.append(e)


def no_split(row):
    trpr = row._tr.get_or_add_trPr()
    e = OxmlElement("w:cantSplit"); e.set(qn("w:val"), "true"); trpr.append(e)


def right_tab(p, cm=TEXT_W):
    p.paragraph_format.tab_stops.add_tab_stop(Cm(cm), WD_TAB_ALIGNMENT.RIGHT, WD_TAB_LEADER.DOTS)


def build(doc, pages, out_path, widths_pages_ok=True):
    d = Document()
    # ---- estilos
    normal = d.styles["Normal"]
    set_style_font(normal, 12)
    for name, size, bold, italic in (("Heading 1", 12, True, False), ("Heading 2", 12, True, False), ("Heading 3", 12, True, True)):
        st = d.styles[name]
        set_style_font(st, size, bold, italic)
    # configuração da página
    sec = d.sections[0]
    sec.page_width, sec.page_height = Cm(21), Cm(29.7)
    sec.top_margin, sec.left_margin, sec.bottom_margin, sec.right_margin = Cm(3), Cm(3), Cm(2), Cm(2)
    sec.header_distance = Cm(2)

    def para(text="", align=WD_ALIGN_PARAGRAPH.JUSTIFY, **kw):
        p = d.add_paragraph()
        pf(p, align=align, **kw)
        if text:
            add_runs(doc, p, text, size=kw.get("size"))
        return p

    # ---- capa
    p = para(INSTITUTION, align=WD_ALIGN_PARAGRAPH.CENTER, line=1.5); p.runs[0].bold = True
    p = d.add_paragraph(); pf(p, align=WD_ALIGN_PARAGRAPH.CENTER, before=80, line=1.5)
    for i, a in enumerate(AUTHORS):
        p.add_run(a)
        if i < len(AUTHORS) - 1: p.add_run().add_break()
    p = para(TITLE, align=WD_ALIGN_PARAGRAPH.CENTER, before=150); p.runs[0].bold = True; p.runs[0].font.size = Pt(16)
    para(SUBTITLE, align=WD_ALIGN_PARAGRAPH.CENTER, before=6)
    p = d.add_paragraph(); pf(p, align=WD_ALIGN_PARAGRAPH.CENTER, before=190, line=1.5)
    p.add_run(PLACE_YEAR[0]).add_break(); p.add_run(PLACE_YEAR[1])
    # ---- folha de rosto
    p = d.add_paragraph(); pf(p, align=WD_ALIGN_PARAGRAPH.CENTER, line=1.5, page_break=True)
    for i, a in enumerate(AUTHORS):
        p.add_run(a)
        if i < len(AUTHORS) - 1: p.add_run().add_break()
    p = para(TITLE, align=WD_ALIGN_PARAGRAPH.CENTER, before=140); p.runs[0].bold = True; p.runs[0].font.size = Pt(14)
    para(SUBTITLE, align=WD_ALIGN_PARAGRAPH.CENTER)
    p = para(NATUREZA, align=WD_ALIGN_PARAGRAPH.JUSTIFY, before=90, line=1.0, left=8)
    for r in p.runs: r.font.size = Pt(10)
    p = para(ORIENTADORA, align=WD_ALIGN_PARAGRAPH.JUSTIFY, before=12, line=1.0, left=8)
    for r in p.runs: r.font.size = Pt(10)
    p = d.add_paragraph(); pf(p, align=WD_ALIGN_PARAGRAPH.CENTER, before=130, line=1.5)
    p.add_run(PLACE_YEAR[0]).add_break(); p.add_run(PLACE_YEAR[1])

    def pre_title(text, first=False):
        p = d.add_paragraph(); pf(p, align=WD_ALIGN_PARAGRAPH.CENTER, after=18, page_break=True)
        r = p.add_run(text); r.bold = True
        p.paragraph_format.keep_with_next = True
        return p

    # ---- resumo
    pre_title("RESUMO")
    para(RESUMO, line=1.0, first=0)
    p = para("", line=1.0, first=0, before=12)
    r = p.add_run("Palavras-chave: "); r.bold = True
    p.add_run(PALAVRAS)
    # ---- siglas
    pre_title("LISTA DE ABREVIATURAS E SIGLAS")
    for s, m in SIGLAS:
        p = para("", align=WD_ALIGN_PARAGRAPH.LEFT, first=0, line=1.5)
        p.paragraph_format.tab_stops.add_tab_stop(Cm(3.2))
        r = p.add_run(s); r.bold = True
        p.add_run("\t" + m)

    # ---- listas (campos TOC \c) e sumário (campo TOC)
    def toc_block(title, instr, entries):
        pre_title(title)
        first = True
        for idx, (label, page, level) in enumerate(entries):
            p = d.add_paragraph()
            pf(p, align=WD_ALIGN_PARAGRAPH.LEFT, line=1.3, left={1: 0, 2: 0.6, 3: 1.2}[level])
            right_tab(p)
            if first:
                # início do campo
                for kind, txt in (("begin", None), ("instr", instr), ("separate", None)):
                    run = p.add_run()
                    if kind == "instr":
                        it = OxmlElement("w:instrText"); it.set(qn("xml:space"), "preserve"); it.text = txt; run._r.append(it)
                    else:
                        fc = OxmlElement("w:fldChar"); fc.set(qn("w:fldCharType"), kind); run._r.append(fc)
                first = False
            run = p.add_run(label + "\t" + str(page))
            if level == 1 and title == "SUMÁRIO": run.bold = True
            if idx == len(entries) - 1:
                run = p.add_run()
                fc = OxmlElement("w:fldChar"); fc.set(qn("w:fldCharType"), "end"); run._r.append(fc)

    for kind, title in (("Figura", "LISTA DE FIGURAS"), ("Quadro", "LISTA DE QUADROS"), ("Tabela", "LISTA DE TABELAS")):
        if doc.captions[kind]:
            toc_block(title, f'TOC \\h \\z \\c "{kind}"', [(f"{kind} {n} – {cap}", pages.get(("cap", kind, n), ""), 1) for n, cap in doc.captions[kind]])
    toc_block("SUMÁRIO", 'TOC \\o "1-3" \\h \\z \\u',
              [((num + " " if num else "") + text, pages.get(("h", num, text), ""), lvl) for lvl, num, text, key in doc.headings])

    # ---- seção do texto (numeração no canto superior direito)
    new = d.add_section(WD_SECTION.NEW_PAGE)
    new.header.is_linked_to_previous = False
    hp = new.header.paragraphs[0]
    hp.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    hp.paragraph_format.space_after = Pt(0)
    add_field(hp, "PAGE", "1", size=10)
    d.sections[0].header.is_linked_to_previous = False

    first_h1 = True

    def heading(level, num, text):
        nonlocal first_h1
        label = (num + " " if num else "") + text
        p = d.add_paragraph(label, style=f"Heading {level}")
        if level == 1:
            pf(p, align=WD_ALIGN_PARAGRAPH.LEFT, before=0, after=18, page_break=not first_h1, keep_next=True)
            first_h1 = False
        elif level == 2:
            pf(p, align=WD_ALIGN_PARAGRAPH.LEFT, before=18, after=12, keep_next=True)
        else:
            pf(p, align=WD_ALIGN_PARAGRAPH.LEFT, before=12, after=6, keep_next=True)
        return p

    def caption(kind, n, text, align=WD_ALIGN_PARAGRAPH.LEFT):
        p = d.add_paragraph()
        pf(p, align=align, before=12, after=4, line=1.0, keep_next=True)
        r = p.add_run(f"{kind} "); r.bold = True; r.font.size = Pt(10)
        # número como campo SEQ (para a lista de ilustrações atualizar no Word)
        for kindc, txt in (("begin", None), ("instr", f" SEQ {kind} \\* ARABIC "), ("separate", None), ("text", str(n)), ("end", None)):
            run = p.add_run(); run.bold = True; run.font.size = Pt(10)
            if kindc == "instr":
                it = OxmlElement("w:instrText"); it.set(qn("xml:space"), "preserve"); it.text = txt; run._r.append(it)
            elif kindc == "text":
                run.text = txt
            else:
                fc = OxmlElement("w:fldChar"); fc.set(qn("w:fldCharType"), kindc); run._r.append(fc)
        r = p.add_run(" – "); r.bold = True; r.font.size = Pt(10)
        add_runs(doc, p, text, size=10, bold_all=True)
        return p

    def fonte(text, align=WD_ALIGN_PARAGRAPH.LEFT):
        p = d.add_paragraph()
        pf(p, align=align, before=4, after=14, line=1.0)
        r = p.add_run("Fonte: "); r.font.size = Pt(10)
        add_runs(doc, p, text, size=10)

    for b in doc.blocks:
        t = b[0]
        if t in ("h1", "h1u"):
            heading(1, b[1], b[2])
        elif t == "h2":
            heading(2, b[1], b[2])
        elif t == "h3":
            heading(3, b[1], b[2])
        elif t == "p":
            para(b[1], first=1.25)
        elif t in ("bul", "num"):
            for i, it in enumerate(b[1]):
                last = i == len(b[1]) - 1
                text = doc.resolve(it).rstrip(".;")
                if not text.endswith("?"): text += "." if last else ";"
                p = d.add_paragraph(); pf(p, align=WD_ALIGN_PARAGRAPH.JUSTIFY, line=1.5, left=1.9, first=-0.65)
                p.add_run(f"{letters(i)}) ")
                add_runs(doc, p, text)
        elif t == "table":
            _, kind, n, cap, head, rows, fnt, widths = b
            caption(kind, n, cap)
            small = len(head) >= 7
            fs = 8.5 if small else 10 if len(head) <= 5 else 9
            tbl = d.add_table(rows=1, cols=len(head))
            tbl.style = "Table Grid"
            tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
            tbl.autofit = False
            cell_margins(tbl)
            tot = sum(widths)
            cw = [Cm(w / tot * TEXT_W) for w in widths]
            for ci, h in enumerate(head):
                c = tbl.rows[0].cells[ci]
                c.width = cw[ci]; shade(c, "D9D9D9")
                pp = c.paragraphs[0]; pf(pp, align=WD_ALIGN_PARAGRAPH.LEFT, line=1.0)
                add_runs(doc, pp, h, size=fs, bold_all=True)
            set_repeat_header(tbl.rows[0]); no_split(tbl.rows[0])
            for r in rows:
                row = tbl.add_row(); no_split(row)
                for ci, v in enumerate(r):
                    c = row.cells[ci]; c.width = cw[ci]
                    pp = c.paragraphs[0]; pf(pp, align=WD_ALIGN_PARAGRAPH.LEFT, line=1.0)
                    add_runs(doc, pp, v, size=fs)
            fonte(fnt)
        elif t == "fig":
            _, n, cap, imgs, fnt, width = b
            caption("Figura", n, cap, align=WD_ALIGN_PARAGRAPH.CENTER)
            p = d.add_paragraph(); pf(p, align=WD_ALIGN_PARAGRAPH.CENTER, line=1.0, keep_next=True)
            for im in imgs:
                p.add_run().add_picture(os.path.join(ROOT, im), width=Cm(width))
            fonte(fnt, align=WD_ALIGN_PARAGRAPH.CENTER)
        elif t == "refs":
            for r in sorted(b[1], key=lambda x: x.replace("**", "").lower()):
                p = d.add_paragraph(); pf(p, align=WD_ALIGN_PARAGRAPH.LEFT, after=12, line=1.0)
                add_runs(doc, p, r)

    # atualizar campos ao abrir (sumário e listas)
    settings = d.settings.element
    uf = OxmlElement("w:updateFields"); uf.set(qn("w:val"), "true")
    anchor = None
    for tag in ("w:hdrShapeDefaults", "w:footnotePr", "w:endnotePr", "w:compat", "w:docVars", "w:rsids"):
        anchor = settings.find(qn(tag))
        if anchor is not None:
            break
    if anchor is not None:
        anchor.addprevious(uf)
    else:
        settings.append(uf)
    d.core_properties.title = "Cardápio Acessível: projeto final de IHC"
    d.core_properties.author = "Equipe Cardápio Acessível (UFABC, IHC)"
    d.save(out_path)
