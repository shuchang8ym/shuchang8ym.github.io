# -*- coding: utf-8 -*-
"""Build SpeakDeck Oxford 3000 vocabulary JS from downloaded sources."""
from __future__ import annotations

import csv
import json
import re
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OXFORD_JSON = ROOT / "tools" / "oxford3000.json"
ZH_CSV = ROOT / "tools" / "oxford3000-zh.csv"
IPA_US = ROOT / "tools" / "ipa_us.txt"
IPA_UK = ROOT / "tools" / "ipa_uk.txt"
OUT_JS = ROOT / "js" / "vocab.js"

POS_ZH = {
    "noun": "名词",
    "verb": "动词",
    "adjective": "形容词",
    "adverb": "副词",
    "preposition": "介词",
    "conjunction": "连词",
    "pronoun": "代词",
    "determiner": "限定词",
    "indefinite article": "限定词",
    "definite article": "限定词",
    "modal verb": "情态动词",
    "auxiliary verb": "动词",
    "linking verb": "动词",
    "number": "数词",
    "ordinal number": "数词",
    "exclamation": "感叹词",
    "infinitive marker": "其他",
}

POS_RANK = {
    "verb": 0,
    "modal verb": 1,
    "noun": 2,
    "adjective": 3,
    "adverb": 4,
    "preposition": 5,
    "pronoun": 6,
    "determiner": 7,
    "conjunction": 8,
}

CEFR_LIST = {
    "a1": ("list-a1", "入门 A1", "入门 A1"),
    "a2": ("list-a2", "基础 A2", "基础 A2"),
    "b1": ("list-b1", "进阶 B1", "进阶 B1"),
    "b2": ("list-b2", "提高 B2", "提高 B2"),
}

CEFR_RANK = {"a1": 0, "a2": 1, "b1": 2, "b2": 3}

POS_PREFIX = {
    "名词": ("n.", "noun"),
    "动词": ("v.", "vt.", "vi.", "verb"),
    "形容词": ("adj.", "adjective"),
    "副词": ("adv.", "adverb"),
    "介词": ("prep.", "preposition"),
    "连词": ("conj.", "conjunction"),
    "代词": ("pron.", "pronoun"),
    "限定词": ("art.", "det.", "article", "determiner"),
    "情态动词": ("modal", "aux."),
    "数词": ("num.", "number"),
    "感叹词": ("int.", "exclamation"),
}


def load_ipa_file(path: Path) -> dict[str, str]:
    mapping: dict[str, str] = {}
    if not path.exists():
        return mapping
    for line in path.read_text(encoding="utf-8").splitlines():
        if "\t" not in line:
            continue
        word, ipa = line.split("\t", 1)
        ipa = ipa.split(",")[0].strip()
        mapping[word.strip().lower()] = ipa
    return mapping


def load_zh() -> dict[str, str]:
    mapping: dict[str, str] = {}
    with ZH_CSV.open(encoding="utf-8", newline="") as fh:
        reader = csv.reader(fh)
        for row in reader:
            if len(row) < 2:
                continue
            mapping[row[0].strip().lower()] = row[1].strip()
    return mapping


def norm_ipa(raw: str) -> str:
    if not raw:
        return ""
    text = raw.strip().replace("\\/", "/")
    text = text.replace("ɹ", "r").replace("ɫ", "l")
    text = text.replace(":", "ː")
    text = re.sub(r"/{2,}", "/", text)
    if not text.startswith("/"):
        text = "/" + text
    if not text.endswith("/"):
        text = text + "/"
    if text == "//":
        return ""
    return text


def syllables_from_ipa(ipa: str, word: str) -> str:
    body = ipa.strip("/")
    if "." in body:
        return word
    return ""


FALLBACK_MEANING = {
    "a": "一个（不定冠词）",
    "an": "一个（用在元音前）",
    "the": "这；那（定冠词）",
    "queue": "排队；队列",
    "to": "到；向（也作不定式标记）",
    "of": "……的",
    "i": "我",
}

def clean_example(example: str, word: str) -> str:
    if not example:
        return f"I need this word in a meeting: {word}."
    text = example.replace("\\/", "/").replace(" ,", ",").strip()
    text = re.sub(r"\s+", " ", text)
    if text.count("/") >= 2 and len(text) < 40:
        return f"Let me give you an example with '{word}'."
    parts = re.split(r",\s*", text)
    for part in reversed(parts):
        part = part.strip()
        if re.match(r"^[A-Z“\"]", part) and " " in part:
            text = part
            break
    text = text.strip(" ,;")
    if len(text) < 8:
        return f"Can we talk about this {word}?"
    return text[:180]


def sense_chunks(raw: str) -> list[tuple[str, str]]:
    chunks: list[tuple[str, str]] = []
    if not raw:
        return chunks
    for line in re.split(r"[\n\r]+", raw):
        line = line.strip().strip('"')
        if not line:
            continue
        m = re.match(
            r"^(n\.|v\.|vt\.|vi\.|adj\.|adv\.|prep\.|pron\.|conj\.|art\.|num\.|int\.|abbr\.)\s*(.*)$",
            line,
            re.I,
        )
        if m:
            chunks.append((m.group(1).lower(), m.group(2).strip()))
        else:
            chunks.append(("", line))
    return chunks


def clean_meaning(raw: str, pos_zh: str) -> str:
    chunks = sense_chunks(raw)
    wanted = POS_PREFIX.get(pos_zh, ())
    picked = []
    if wanted:
        for prefix, text in chunks:
            if prefix and any(prefix.startswith(w.rstrip(".")) or w.startswith(prefix) for w in wanted):
                picked.append(text)
    if not picked:
        picked = [text for _, text in chunks if text]
    text = "；".join(picked[:2])
    text = re.sub(r"\s+", "", text)
    text = text.replace("；；", "；").strip("；")
    # keep learner-friendly length
    if len(text) > 42:
        cut = text[:42]
        if "；" in cut:
            cut = "；".join(cut.split("；")[:2])
        text = cut.rstrip("；，,")
    if not text or text == "常用口语词汇":
        loose = re.sub(r"(n\.|v\.|vt\.|vi\.|adj\.|adv\.|prep\.|pron\.|conj\.|art\.|num\.|int\.|abbr\.)", "；", raw or "")
        loose = re.sub(r"[\n\r]+", "；", loose)
        loose = re.sub(r"；+", "；", loose).strip("；")
        text = loose[:42]
    return text


def slug(word: str) -> str:
    s = re.sub(r"[^a-z0-9]+", "-", word.lower()).strip("-")
    return s or "word"


def choose_entry(entries: list[dict]) -> dict:
    def key(item: dict):
        return (
            CEFR_RANK.get(item.get("cefr", "b2"), 9),
            POS_RANK.get(item.get("type", ""), 20),
            len(item.get("example") or ""),
        )
    return sorted(entries, key=key)[0]


def main() -> None:
    oxford = json.loads(OXFORD_JSON.read_text(encoding="utf-8"))
    zh_map = load_zh()
    ipa_us_map = load_ipa_file(IPA_US)
    ipa_uk_map = load_ipa_file(IPA_UK)

    grouped: dict[str, list[dict]] = defaultdict(list)
    for item in oxford.values():
        word = str(item.get("word") or "").strip()
        if not word:
            continue
        grouped[word.lower()].append(item)

    words_out = []
    for key, entries in grouped.items():
        chosen = choose_entry(entries)
        word = chosen["word"].strip()
        pos_en = (chosen.get("type") or "").lower()
        pos_zh = POS_ZH.get(pos_en, "其他")
        cefr = (chosen.get("cefr") or "b1").lower()
        list_id, _list_name, scenario = CEFR_LIST.get(cefr, CEFR_LIST["b1"])
        ipa_us = norm_ipa(chosen.get("phon_n_am") or "") or norm_ipa(ipa_us_map.get(key, ""))
        ipa_uk = norm_ipa(chosen.get("phon_br") or "") or norm_ipa(ipa_uk_map.get(key, ""))
        if not ipa_us:
            ipa_us = ipa_uk
        if not ipa_uk:
            ipa_uk = ipa_us
        if ipa_us == ipa_uk and "əʊ" in ipa_us:
            ipa_us = ipa_us.replace("əʊ", "oʊ")
        ipa_uk = ipa_uk.replace("(r)", "")
        meaning = FALLBACK_MEANING.get(key) or clean_meaning(zh_map.get(key, ""), pos_zh) or word
        example = clean_example(chosen.get("example") or "", word)
        words_out.append({
            "id": "ox-" + slug(word),
            "listId": list_id,
            "word": word,
            "pos": pos_zh,
            "meaning": meaning,
            "example": example,
            "scenario": scenario,
            "ipaUs": ipa_us,
            "ipaUk": ipa_uk,
            "syllables": syllables_from_ipa(ipa_us, word),
            "pronNote": "",
        })

    order = {"list-a1": 0, "list-a2": 1, "list-b1": 2, "list-b2": 3}
    words_out.sort(key=lambda w: (order.get(w["listId"], 9), w["word"].lower()))

    lists = [
        {"id": "list-a1", "name": "入门 A1"},
        {"id": "list-a2", "name": "基础 A2"},
        {"id": "list-b1", "name": "进阶 B1"},
        {"id": "list-b2", "name": "提高 B2"},
    ]

    counts = defaultdict(int)
    for w in words_out:
        counts[w["listId"]] += 1
        if not w["ipaUs"]:
            w["ipaUs"] = w["ipaUk"] or ""
        if not w["ipaUk"]:
            w["ipaUk"] = w["ipaUs"]
        if not w["meaning"]:
            w["meaning"] = w["word"]

    payload = (
        "(function (global) {\n"
        "  'use strict';\n"
        "  const SpeakDeck = (global.SpeakDeck = global.SpeakDeck || {});\n"
        "  SpeakDeck.VOCAB_LISTS = "
        + json.dumps(lists, ensure_ascii=False, separators=(",", ":"))
        + ";\n"
        "  SpeakDeck.VOCAB_WORDS = "
        + json.dumps(words_out, ensure_ascii=False, separators=(",", ":"))
        + ";\n"
        "})(window);\n"
    )
    OUT_JS.write_text(payload, encoding="utf-8")
    print("words", len(words_out), "bytes", OUT_JS.stat().st_size, dict(counts))


if __name__ == "__main__":
    main()
