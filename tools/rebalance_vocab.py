# -*- coding: utf-8 -*-
"""Rebalance list sizes and persist Oxford B1/B2 snapshot for rebuilds."""
from __future__ import annotations

import json
import re
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
VOCAB_JS = ROOT / "js" / "vocab.js"
SNAPSHOT = Path(__file__).resolve().parent / "oxford_b12_snapshot.json"

LIST_IDS = [
    "list-procurement",
    "list-logistics",
    "list-warehouse",
    "list-customs",
    "list-trade",
    "list-contract",
    "list-email",
]
SCENARIO = {
    "list-procurement": "采购供应",
    "list-logistics": "物流运输",
    "list-warehouse": "仓储库存",
    "list-customs": "关务清关",
    "list-trade": "贸易条款",
    "list-contract": "合同履约",
    "list-email": "商务邮件",
}


def parse_vocab():
    text = VOCAB_JS.read_text(encoding="utf-8")
    m_l = re.search(r"VOCAB_LISTS\s*=\s*(\[.*?\])\s*;", text, re.S)
    m_w = re.search(r"VOCAB_WORDS\s*=\s*(\[.*?\])\s*;", text, re.S)
    lists = json.loads(m_l.group(1))
    words = json.loads(m_w.group(1))
    return lists, words


def main():
    lists, words = parse_vocab()
    # Keep curated-sized cores: words authored with explicit multi-word collocations (not heuristic)
    heuristic = re.compile(r" management; .+ process$| the order; .+ stakeholders$")
    pinned = [w for w in words if not heuristic.search(w.get("collocation") or "")]
    movable = [w for w in words if heuristic.search(w.get("collocation") or "")]
    if not SNAPSHOT.exists():
        SNAPSHOT.write_text(
            json.dumps(
                [
                    {
                        "word": w["word"],
                        "pos": w.get("pos"),
                        "meaning": w.get("meaning"),
                        "example": w.get("example"),
                        "ipaUs": w.get("ipaUs"),
                        "ipaUk": w.get("ipaUk"),
                    }
                    for w in movable
                ],
                ensure_ascii=False,
                indent=0,
            ),
            encoding="utf-8",
        )
    buckets = {lid: [] for lid in LIST_IDS}
    for w in pinned:
        lid = w.get("listId")
        if lid not in buckets:
            lid = LIST_IDS[hash(w["word"]) % len(LIST_IDS)]
        buckets[lid].append(w)
    target = max(120, (len(pinned) + len(movable)) // len(LIST_IDS))
    for idx, w in enumerate(sorted(movable, key=lambda x: x["word"].lower())):
        lid = LIST_IDS[idx % len(LIST_IDS)]
        while len(buckets[lid]) >= target + 45 and idx < len(movable) - 1:
            idx += 1
            lid = LIST_IDS[idx % len(LIST_IDS)]
        w["listId"] = lid
        w["scenario"] = SCENARIO[lid]
        buckets[lid].append(w)
    out_words = []
    for lid in LIST_IDS:
        out_words.extend(sorted(buckets[lid], key=lambda x: x["word"].lower()))
    payload = (
        "(function (global) {\n"
        "  'use strict';\n"
        "  const SpeakDeck = (global.SpeakDeck = global.SpeakDeck || {});\n"
        "  SpeakDeck.VOCAB_LISTS = "
        + json.dumps(lists, ensure_ascii=False, separators=(",", ":"))
        + ";\n"
        "  SpeakDeck.VOCAB_WORDS = "
        + json.dumps(out_words, ensure_ascii=False, separators=(",", ":"))
        + ";\n"
        "})(window);\n"
    )
    VOCAB_JS.write_text(payload, encoding="utf-8")
    print("rebalanced", len(out_words), Counter(w["listId"] for w in out_words))


if __name__ == "__main__":
    main()