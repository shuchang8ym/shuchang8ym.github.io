# -*- coding: utf-8 -*-
"""Add professional B1/B2 business vocabulary from legacy Oxford build."""
from __future__ import annotations

import json
import re
from pathlib import Path

from ._base import E

ROOT = Path(__file__).resolve().parents[2]
VOCAB_JS = ROOT / "js" / "vocab.js"
SNAPSHOT = Path(__file__).resolve().parents[1] / "oxford_b12_snapshot.json"

BLOCK = {
    "a", "an", "the", "about", "above", "across", "after", "again", "against", "all",
    "also", "always", "and", "any", "around", "as", "at", "back", "be", "because",
    "before", "between", "both", "but", "by", "can", "come", "could", "day", "do",
    "does", "down", "each", "even", "every", "for", "from", "get", "go", "good",
    "had", "has", "have", "he", "her", "here", "him", "his", "how", "i", "if", "in",
    "into", "is", "it", "its", "just", "know", "like", "look", "make", "many", "me",
    "more", "most", "much", "my", "new", "no", "not", "now", "of", "off", "on",
    "once", "one", "only", "or", "other", "our", "out", "over", "people", "place",
    "please", "same", "say", "see", "she", "so", "some", "take", "than", "that",
    "their", "them", "then", "there", "these", "they", "thing", "this", "those",
    "through", "time", "to", "too", "two", "up", "us", "use", "very", "want",
    "was", "we", "well", "were", "what", "when", "where", "which", "who", "will",
    "with", "would", "year", "you", "your",
}

TOPIC_RULES = [
    ("list-email", (
        "email", "mail", "reply", "message", "attach", "regard", "confirm", "update",
        "inform", "notify", "discuss", "meeting", "call", "feedback", "response",
        "clarify", "explain", "remind", "apolog", "request", "invite",
    )),
    ("list-contract", (
        "contract", "agreement", "legal", "clause", "warrant", "liabil", "indemn",
        "breach", "terminat", "arbitrat", "comply", "obligation", "binding", "sign",
        "negotiat", "license", "patent", "copyright", "trademark",
    )),
    ("list-trade", (
        "trade", "export", "import", "invoice", "payment", "credit", "currency",
        "exchange", "bank", "finance", "tax", "tariff", "incoterm", "fob", "cif",
        "commercial", "remit", "hedg", "counterpart",
    )),
    ("list-customs", (
        "custom", "duty", "declar", "clearance", "border", "inspect", "quarantin",
        "sanction", "embargo", "compliance", "certificate", "origin",
    )),
    ("list-warehouse", (
        "warehouse", "inventory", "stock", "store", "pack", "pick", "shelf",
        "pallet", "rack", "dispatch", "receiv", "ship", "fulfil",
    )),
    ("list-logistics", (
        "logistic", "freight", "transport", "deliver", "carrier", "cargo", "route",
        "transit", "truck", "vessel", "port", "air", "rail", "ship", "load",
    )),
    ("list-procurement", (
        "purchas", "supplier", "vendor", "source", "procure", "order", "quote",
        "bid", "tender", "cost", "price", "budget", "spend", "material",
    )),
]

CN_BUSINESS = re.compile(
    r"商|贸|供应|运输|物流|仓库|库存|关税|海关|清关|合同|协议|付款|订单|采购|"
    r"客户|公司|市场|价格|成本|交付|装运|出口|进口|保险|信用|支票|港|船|航空|货物|"
    r"包装|检验|证|违约|赔偿|仲裁|专利|许可|发票|经纪|委托|托运|承运|仓储|"
    r"报关|禁运|制裁|保税|赊|汇|款|票|索赔|条款|质保|招标|投标|询价|运输|加工"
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

BUSINESS_HINT = re.compile(
    r"(business|company|corporate|market|client|customer|partner|manage|project|"
    r"process|quality|service|supply|chain|operation|strategy|performance|"
    r"resource|product|factory|plant|manufactur|distribut|retail|wholesale|"
    r"commercial|professional|organization|department|executive|director|"
    r"analysis|report|plan|schedule|deadline|risk|compliance|regulation|"
    r"international|global|overseas|domestic|economic|financial|account)",
    re.I,
)


def load_oxford_words() -> list[dict]:
    if SNAPSHOT.exists():
        try:
            return json.loads(SNAPSHOT.read_text(encoding="utf-8"))
        except json.JSONDecodeError:
            pass
    if not VOCAB_JS.exists():
        return []
    text = VOCAB_JS.read_text(encoding="utf-8")
    m = re.search(r"VOCAB_LISTS\s*=\s*(\[.*?\])\s*;", text, re.S)
    m2 = re.search(r"VOCAB_WORDS\s*=\s*(\[.*?\])\s*;", text, re.S)
    if not m or not m2:
        return []
    try:
        lists = json.loads(m.group(1))
        words = json.loads(m2.group(1))
    except json.JSONDecodeError:
        return []
    if not lists or lists[0].get("id") != "list-a1":
        return []
    keep_lists = {"list-b1", "list-b2"}
    picked = [w for w in words if w.get("listId") in keep_lists]
    if picked:
        SNAPSHOT.write_text(json.dumps(picked, ensure_ascii=False), encoding="utf-8")
    return picked


def classify(word: str, meaning: str, pos: str) -> str | None:
    blob = (word + " " + meaning + " " + pos).lower()
    for list_id, keys in TOPIC_RULES:
        if any(k in blob for k in keys):
            return list_id
    text = word + " " + meaning
    if CN_BUSINESS.search(text) or EN_TOPIC.search(text):
        return "list-procurement"
    return None


def collocation_heuristic(word: str, pos: str) -> str:
    w = word.strip()
    if pos in ("动词", "动词短语"):
        return f"{w} the order; {w} with stakeholders"
    if pos in ("形容词",):
        return f"{w} terms; {w} requirements"
    if " " in w:
        return f"{w}; use {w}"
    return f"{w} management; {w} process"


def professional_enough(w: dict) -> bool:
    word = str(w.get("word") or "").strip().lower()
    if not word or word in BLOCK:
        return False
    if len(word) <= 2 and word.isalpha():
        return False
    pos = str(w.get("pos") or "")
    if pos in ("限定词", "代词", "感叹词", "介词") and len(word) < 6:
        return False
    meaning = str(w.get("meaning") or "")
    blob = word + " " + meaning
    if CN_BUSINESS.search(blob) or EN_TOPIC.search(blob) or BUSINESS_HINT.search(blob):
        return True
    if len(word) >= 7:
        return True
    if "-" in word or " " in word:
        return True
    if pos in ("名词", "动词", "形容词", "动词短语") and len(word) >= 5:
        return True
    return False


def supplement_entries(curated: list) -> list:
    seen = {str(x["word"]).strip().lower() for x in curated}
    out = []
    for w in load_oxford_words():
        word = str(w.get("word") or "").strip()
        key = word.lower()
        if not word or key in seen or not professional_enough(w):
            continue
        seen.add(key)
        pos = str(w.get("pos") or "名词")
        meaning = str(w.get("meaning") or word)
        example = str(w.get("example") or "").strip()
        if not example or len(example) < 12:
            example = f"We discussed {word} in this week's supply review."
        list_id = classify(word, meaning, pos)
        if not list_id:
            continue
        out.append(
            E(
                word,
                list_id,
                pos,
                meaning,
                collocation_heuristic(word, pos),
                example[:180],
            )
        )
    return out