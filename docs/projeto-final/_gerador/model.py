# -*- coding: utf-8 -*-
"""Modelo comum do documento: numeração, referências cruzadas e expansão de blocos especiais."""
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)  # docs/projeto-final
sys.path.insert(0, HERE)

from content_a import A  # noqa: E402
from content_b1 import B1  # noqa: E402
from content_b2 import B2, ETH  # noqa: E402

TITLE = "CARDÁPIO ACESSÍVEL"
SUBTITLE = "Projeto final de Interação Humano-Computador (Grupo 20)"
AUTHORS = ["Maria Fernanda Campinho Amaro"]
INSTITUTION = "UNIVERSIDADE FEDERAL DO ABC"
PLACE_YEAR = ("Santo André", "2026")
NATUREZA = ("Projeto final apresentado à disciplina Interação Humano-Computador da Universidade Federal do ABC, "
            "como requisito de avaliação.")
ORIENTADORA = "Orientadora: Profa. Dra. Juliana Cristina Braga"

RESUMO = ("Este documento reúne o projeto final do Cardápio Acessível, um cardápio web consultado por QR code em restaurante "
          "presencial, que apresenta ingredientes, alérgenos e riscos de contato cruzado e oferece recursos de acessibilidade "
          "(ajuste de texto, contraste, filtros para daltonismo, voz, leitor de tela e tradução para Libras). O texto apresenta o "
          "canvas e a organização do projeto, o levantamento de requisitos revisado, o protótipo final e suas mudanças, o plano de "
          "testes com avaliação heurística de Nielsen e avaliação automatizada de acessibilidade, as análises de design ético e de "
          "design universal, a apresentação final, o código no repositório e a matriz de requisitos. A avaliação automatizada com "
          "axe-core encontrou violações de WCAG em 16 estados de página, que foram corrigidas, restando apenas o botão de um serviço "
          "de terceiros. A avaliação heurística de Nielsen e uma inspeção interativa identificaram ainda mensagens que afirmavam um atendimento ou envio inexistentes, também "
          "corrigidas. O documento declara os limites: não houve entrevistas, piloto em restaurante nem teste com leitor de tela "
          "real ou com pessoas surdas, e não houve teste de usabilidade com usuários, que fica como principal limitação.")
PALAVRAS = "Acessibilidade. Alergia alimentar. Cardápio digital. Design universal. Interação humano-computador."

SIGLAS = [
    ("ABNT", "Associação Brasileira de Normas Técnicas"),
    ("ANVISA", "Agência Nacional de Vigilância Sanitária"),
    ("ASBAI", "Associação Brasileira de Alergia e Imunologia"),
    ("CSP", "Content Security Policy (política de segurança de conteúdo)"),
    ("IBGE", "Instituto Brasileiro de Geografia e Estatística"),
    ("LBI", "Lei Brasileira de Inclusão da Pessoa com Deficiência"),
    ("LGPD", "Lei Geral de Proteção de Dados Pessoais"),
    ("MoSCoW", "Must, Should, Could, Won't (método de priorização)"),
    ("RDC", "Resolução da Diretoria Colegiada"),
    ("RF", "Requisito funcional"),
    ("RNF", "Requisito não funcional"),
    ("SUS", "System Usability Scale"),
    ("TCLE", "Termo de Consentimento Livre e Esclarecido"),
    ("UFABC", "Universidade Federal do ABC"),
    ("WCAG", "Web Content Accessibility Guidelines"),
]


def axe_table():
    """Monta a tabela do Apêndice A a partir dos JSON do axe-core."""
    def load(n):
        with open(os.path.join(ROOT, "evidencias", n), encoding="utf-8") as f:
            return json.load(f)
    antes, depois = load("axe-antes.json"), load("axe-depois.json")
    a = {r["name"]: len(r["violations"]) for r in antes["results"]}
    d = {r["name"]: len(r["violations"]) for r in depois["results"]}
    names = []
    for r in depois["results"] + antes["results"]:
        if r["name"] not in names:
            names.append(r["name"])
    names.sort(key=lambda n: (0 if n.startswith("mobile") else 1, n))
    rows = [[n.replace("·", ":"), str(a[n]) if n in a else "não auditado", str(d[n]) if n in d else "não auditado"] for n in names]
    rows.append(["Total", str(sum(a.values())), str(sum(d.values()))])
    return ("table", "Tabela", "Violações do axe-core por estado de página", ["Estado de página", "Antes", "Depois"], rows,
            "Arquivos evidencias/axe-antes.json e axe-depois.json (6 dez. 2026).", [8, 3.5, 3.5], "axepag")


def build_blocks():
    out = []
    for b in A + B1 + B2:
        out.append(axe_table() if b[0] == "axepage" else b)
    return out


class Doc:
    def __init__(self):
        self.blocks = build_blocks()
        self.sec_num = {}   # chave -> "5.1"
        self.ref_label = {}  # chave -> "Quadro 3"
        self.headings = []  # (nivel, numero, texto, chave)
        self.captions = {"Quadro": [], "Tabela": [], "Figura": []}  # (n, legenda)
        self._number()

    def _number(self):
        n1 = n2 = n3 = 0
        cnt = {"Quadro": 0, "Tabela": 0, "Figura": 0}
        new = []
        for b in self.blocks:
            t = b[0]
            if t == "h1":
                n1 += 1; n2 = n3 = 0
                num = str(n1)
                key = b[2] if len(b) > 2 else None
                if key: self.sec_num[key] = num
                self.headings.append((1, num, b[1], key))
                new.append(("h1", num, b[1], key))
            elif t == "h2":
                n2 += 1; n3 = 0
                num = f"{n1}.{n2}"
                key = b[2] if len(b) > 2 else None
                if key: self.sec_num[key] = num
                self.headings.append((2, num, b[1], key))
                new.append(("h2", num, b[1], key))
            elif t == "h3":
                n3 += 1
                num = f"{n1}.{n2}.{n3}"
                self.headings.append((3, num, b[1], None))
                new.append(("h3", num, b[1], None))
            elif t == "h1u":
                self.headings.append((1, "", b[1], None))
                new.append(("h1u", "", b[1], None))
            elif t == "table":
                _, kind, cap, head, rows, fonte, widths = b[:7]
                key = b[7] if len(b) > 7 else None
                cnt[kind] += 1
                n = cnt[kind]
                if key: self.ref_label[key] = f"{kind} {n}"
                self.captions[kind].append((n, cap))
                new.append(("table", kind, n, cap, head, rows, fonte, widths))
            elif t == "fig":
                _, cap, imgs, fonte, width = b[:5]
                key = b[5] if len(b) > 5 else None
                cnt["Figura"] += 1
                n = cnt["Figura"]
                if key: self.ref_label[key] = f"Figura {n}"
                self.captions["Figura"].append((n, cap))
                new.append(("fig", n, cap, imgs, fonte, width))
            else:
                new.append(b)
        self.blocks = new

    def resolve(self, s):
        def sec(m):
            return self.sec_num[m.group(1)]
        def ref(m):
            return self.ref_label[m.group(1)]
        s = re.sub(r"\{sec:([a-z_0-9]+)\}", sec, s)
        s = re.sub(r"\{ref:([a-z_0-9]+)\}", ref, s)
        return s


TOKEN = re.compile(r"(\*\*.+?\*\*|~~.+?~~|\[\[.*?\]\])")


def parse_inline(s):
    """Divide o texto em trechos (texto, negrito, itálico, pendente)."""
    out = []
    for part in TOKEN.split(s):
        if not part:
            continue
        if part.startswith("**") and part.endswith("**"):
            out.append((part[2:-2], True, False, False))
        elif part.startswith("~~") and part.endswith("~~"):
            out.append((part[2:-2], False, True, False))
        elif part.startswith("[[") and part.endswith("]]"):
            inner = part[2:-2].strip()
            out.append(("[" + (inner if inner else "preencher") + "]", False, False, True))
        else:
            out.append((part, False, False, False))
    return out


def letters(i):
    return "abcdefghijklmnopqrstuvwxyz"[i]
