# Fill exampleZh on VOCAB_WORDS / SEED_WORDS. Resume-safe cache.
from __future__ import print_function

import html
import json
import pathlib
import re
import sys
import time
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed

ROOT = pathlib.Path(__file__).resolve().parents[1]
VOCAB = ROOT / "js" / "vocab.js"
SEED = ROOT / "js" / "seed.js"
CACHE = pathlib.Path(__file__).with_name("example_zh_cache.json")
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) SpeakDeck/1.0"


def log(*args):
    print(*args, flush=True)


def load_cache():
    if CACHE.exists():
        return json.loads(CACHE.read_text(encoding="utf-8"))
    return {}


def save_cache(cache):
    CACHE.write_text(json.dumps(cache, ensure_ascii=False, indent=0), encoding="utf-8")


def http_json(url, timeout=18):
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "application/json"})
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return json.loads(resp.read().decode("utf-8"))


def translate_google(text):
    url = (
        "https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=zh-CN&dt=t&q="
        + urllib.parse.quote(text[:480])
    )
    data = http_json(url)
    parts = data[0] if data else None
    if not parts:
        return ""
    zh = "".join((p[0] or "") for p in parts if p).strip()
    return html.unescape(zh)


def translate_mymemory(text):
    url = (
        "https://api.mymemory.translated.net/get?langpair=en|zh-CN&q="
        + urllib.parse.quote(text[:480])
    )
    data = http_json(url)
    zh = html.unescape((((data or {}).get("responseData") or {}).get("translatedText") or "").strip())
    if "MYMEMORY WARNING" in zh.upper() or "QUOTA" in zh.upper():
        return ""
    return zh


def usable(zh, src):
    if not zh:
        return False
    if zh.lower() == src.lower():
        return False
    if re.search(r"[A-Za-z]{8,}", zh) and not re.search(r"[\u4e00-\u9fff]", zh):
        return False
    return bool(re.search(r"[\u4e00-\u9fff]", zh))


def translate(text):
    last_err = None
    for fn in (translate_google, translate_mymemory):
        for attempt in range(2):
            try:
                zh = fn(text)
                if usable(zh, text):
                    return zh
                break
            except Exception as err:
                last_err = err
                time.sleep(0.25 * (attempt + 1))
    if last_err:
        raise last_err
    return ""


def load_vocab():
    raw = VOCAB.read_text(encoding="utf-8")
    match = re.search(r"SpeakDeck\.VOCAB_WORDS = (\[.*\]);", raw, re.S)
    if not match:
        raise SystemExit("VOCAB_WORDS not found")
    return raw, match, json.loads(match.group(1))


def write_vocab(raw, match, words):
    out = raw[: match.start(1)] + json.dumps(words, ensure_ascii=False, separators=(",", ":")) + raw[match.end(1) :]
    VOCAB.write_text(out, encoding="utf-8")


EXAMPLE_RE = re.compile(
    r'(example:\s*)("(?:\\.|[^"\\])*"|\'(?:\\.|[^\'\\])*\')(,\s*\n)(\s*)(scenario:)'
)


def js_string_value(token):
    if token.startswith("'"):
        inner = token[1:-1].replace("\\'", "'").replace('\\"', '"')
        return inner.encode("utf-8").decode("unicode_escape") if "\\" in inner else inner
    return json.loads(token)


def patch_seed(cache):
    raw = SEED.read_text(encoding="utf-8")
    if "exampleZh:" in raw:
        # still fill missing ones
        pass

    added = 0

    def repl(match):
        nonlocal added
        block = match.group(0)
        if "exampleZh:" in block:
            return block
        example = js_string_value(match.group(2))
        zh = cache.get(example)
        if not zh:
            return block
        added += 1
        indent = match.group(4)
        return (
            match.group(1)
            + match.group(2)
            + match.group(3)
            + indent
            + "exampleZh: "
            + json.dumps(zh, ensure_ascii=False)
            + ",\n"
            + indent
            + match.group(5)
        )

    new_raw = EXAMPLE_RE.sub(repl, raw)
    if new_raw != raw:
        SEED.write_text(new_raw, encoding="utf-8")
    return added


def main():
    raw, match, words = load_vocab()
    cache = load_cache()
    pending = []
    seen = set()
    for word in words:
        example = (word.get("example") or "").strip()
        if not example:
            continue
        if example in cache and cache[example]:
            word["exampleZh"] = cache[example]
            continue
        if (word.get("exampleZh") or "").strip():
            cache[example] = word["exampleZh"].strip()
            continue
        if example not in seen:
            seen.add(example)
            pending.append(example)

    seed_raw = SEED.read_text(encoding="utf-8")
    for m in EXAMPLE_RE.finditer(seed_raw):
        example = js_string_value(m.group(2)).strip()
        if example and example not in cache and example not in seen:
            seen.add(example)
            pending.append(example)

    log("need", len(pending), "cached", len(cache), "vocab", len(words))
    filled = 0
    failed = 0

    def job(text):
        zh = translate(text)
        return text, zh

    workers = 6
    with ThreadPoolExecutor(max_workers=workers) as pool:
        futs = [pool.submit(job, text) for text in pending]
        for i, fut in enumerate(as_completed(futs), 1):
            try:
                text, zh = fut.result()
            except Exception as err:
                failed += 1
                log("fail", failed, err)
                continue
            if not zh:
                failed += 1
                continue
            cache[text] = zh
            filled += 1
            if filled % 20 == 0:
                save_cache(cache)
                log("progress", filled, "/", len(pending), "failed", failed)

    for word in words:
        example = (word.get("example") or "").strip()
        if example in cache and cache[example]:
            word["exampleZh"] = cache[example]

    save_cache(cache)
    write_vocab(raw, match, words)
    seed_added = patch_seed(cache)
    have = sum(1 for w in words if (w.get("exampleZh") or "").strip())
    log("done filled", filled, "failed", failed, "vocab_with_zh", have, "seed_added", seed_added, "cache", len(cache))


if __name__ == "__main__":
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass
    main()
