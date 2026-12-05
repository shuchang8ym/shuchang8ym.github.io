# -*- coding: utf-8 -*-
from __future__ import annotations

import json
import re
from collections import Counter
from pathlib import Path

VOCAB_JS = Path(__file__).resolve().parent.parent / "js" / "vocab.js"

HEURISTIC = re.compile(r" management; .+ process$| the order; .+ stakeholders$")
CN = re.compile(
    r"商|贸|供应|运输|物流|仓库|库存|关税|海关|清关|合同|协议|付款|订单|采购|"
    r"客户|公司|市场|价格|成本|交付|装运|出口|进口|保险|信用|支票|港|船|航空|货物|"
    r"包装|检验|证|违约|赔偿|仲裁|专利|许可|发票|经纪|委托|托运|承运|仓储|批|"
    r"载|卸|报关|禁运|制裁|保税|赊|汇|款|票|索赔|条款|质保|招标|投标|询价"
)
EN_TOPIC = re.compile(
    r"\b(procure|supplier|vendor|purchase|order|quote|bid|tender|freight|ship|cargo|"
    r"logistic|deliver|transit|carrier|warehouse|inventor|stock|custom|tariff|duty|"
    r"export|import|invoice|payment|contract|agreement|clause|warrant|liabil|"
    r"compliance|trade|commercial|broker|clearance|declar|packing|dispatch|"
    r"fulfil|allocation|shortage|capacity|sourcing|commodity|finance|credit|"
    r"insurance|port|vessel|container|airway|letter|remit|hedg|incoterm|fob|cif|"
    r"exw|ddp|dap|negotiat|audit|onboard|sanction|embargo)\w*\b",
    re.I,
)


def parse():
    text = VOCAB_JS.read_text(encoding="utf-8")
    m_l = re.search(r"VOCAB_LISTS\s*=\s*(\[.*?\])\s*;", text, re.S)
    m_w = re.search(r"VOCAB_WORDS\s*=\s*(\[.*?\])\s*;", text, re.S)
    return json.loads(m_l.group(1)), json.loads(m_w.group(1))


def keep(w: dict) -> bool:
    colo = w.get("collocation") or ""
    if not HEURISTIC.search(colo):
        return True
    blob = f"{w.get('word','')} {w.get('meaning','')}"
    return bool(CN.search(blob) or EN_TOPIC.search(blob))


def main():
    lists, words = parse()
    kept = [w for w in words if keep(w)]
    payload = (
        "(function (global) {\n"
        "  'use strict';\n"
        "  const SpeakDeck = (global.SpeakDeck = global.SpeakDeck || {});\n"
        "  SpeakDeck.VOCAB_LISTS = "
        + json.dumps(lists, ensure_ascii=False, separators=(",", ":"))
        + ";\n"
        "  SpeakDeck.VOCAB_WORDS = "
        + json.dumps(kept, ensure_ascii=False, separators=(",", ":"))
        + ";\n"
        "})(window);\n"
    )
    VOCAB_JS.write_text(payload, encoding="utf-8")
    print("kept", len(kept), "of", len(words), Counter(w["listId"] for w in kept))


if __name__ == "__main__":
    main()