# -*- coding: utf-8 -*-
"""Build SpeakDeck oral-first SCM + business vocabulary."""
from __future__ import annotations

import importlib.util
import json
import re
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT_JS = ROOT / "js" / "vocab.js"

LISTS = [
    ("P", "list-procurement", "采购供应"),
    ("L", "list-logistics", "物流运输"),
    ("W", "list-warehouse", "仓储库存"),
    ("C", "list-customs", "关务清关"),
    ("T", "list-trade", "贸易条款"),
    ("K", "list-contract", "合同履约"),
    ("E", "list-email", "商务邮件"),
]
LIST_BY_CODE = {code: (lid, name) for code, lid, name in LISTS}

LETTER_US = {
    "A": "eɪ", "B": "biː", "C": "siː", "D": "diː", "E": "iː", "F": "ef",
    "G": "dʒiː", "H": "eɪtʃ", "I": "aɪ", "J": "dʒeɪ", "K": "keɪ", "L": "el",
    "M": "em", "N": "en", "O": "oʊ", "P": "piː", "Q": "kjuː", "R": "ɑːr",
    "S": "es", "T": "tiː", "U": "juː", "V": "viː", "W": "ˈdʌbəljuː",
    "X": "eks", "Y": "waɪ", "Z": "ziː",
}
LETTER_UK = dict(LETTER_US)
LETTER_UK.update({"O": "əʊ", "R": "ɑː", "Z": "zed"})

# Compact GA / RP for composing phrase IPA.
WORD_IPA: dict[str, tuple[str, str]] = {
    "a": ("ə", "ə"), "an": ("ən", "ən"), "the": ("ðə", "ðə"), "and": ("ænd", "ænd"),
    "or": ("ɔːr", "ɔː"), "of": ("əv", "əv"), "for": ("fɔːr", "fɔː"), "to": ("tuː", "tuː"),
    "from": ("frʌm", "frɒm"), "on": ("ɑːn", "ɒn"), "in": ("ɪn", "ɪn"), "out": ("aʊt", "aʊt"),
    "up": ("ʌp", "ʌp"), "off": ("ɔːf", "ɒf"), "at": ("æt", "æt"), "by": ("baɪ", "baɪ"),
    "with": ("wɪð", "wɪð"), "into": ("ˈɪntuː", "ˈɪntuː"), "over": ("ˈoʊvər", "ˈəʊvə"),
    "under": ("ˈʌndər", "ˈʌndə"), "this": ("ðɪs", "ðɪs"), "that": ("ðæt", "ðæt"),
    "it": ("ɪt", "ɪt"), "our": ("aʊər", "aʊə"), "your": ("jʊr", "jɔː"), "we": ("wiː", "wiː"),
    "you": ("juː", "juː"), "us": ("ʌs", "ʌs"), "me": ("miː", "miː"), "my": ("maɪ", "maɪ"),
    "i": ("aɪ", "aɪ"), "be": ("biː", "biː"), "is": ("ɪz", "ɪz"), "are": ("ɑːr", "ɑː"),
    "can": ("kæn", "kæn"), "can't": ("kænt", "kɑːnt"), "cannot": ("ˈkænɑːt", "ˈkænɒt"),
    "don't": ("doʊnt", "dəʊnt"), "doesn't": ("ˈdʌznt", "ˈdʌznt"), "won't": ("woʊnt", "wəʊnt"),
    "i'm": ("aɪm", "aɪm"), "i'll": ("aɪl", "aɪl"), "i've": ("aɪv", "aɪv"), "i'd": ("aɪd", "aɪd"),
    "we're": ("wɪr", "wɪə"), "we've": ("wiv", "wiv"), "we'll": ("wil", "wil"),
    "you're": ("jʊr", "jɔː"), "you've": ("juv", "juv"), "you'll": ("jul", "jul"),
    "that's": ("ðæts", "ðæts"), "there's": ("ðerz", "ðeəz"), "it's": ("ɪts", "ɪts"),
    "let's": ("lets", "lets"), "what's": ("wʌts", "wɒts"), "who's": ("huːz", "huːz"),
    "here's": ("hɪrz", "hɪəz"), "isn't": ("ˈɪznt", "ˈɪznt"), "aren't": ("ˈɑːrnt", "ˈɑːnt"),
    "wasn't": ("ˈwʌznt", "ˈwɒznt"), "weren't": ("ˈwɜːrnt", "ˈwɜːnt"),
    "hasn't": ("ˈhæznt", "ˈhæznt"), "haven't": ("ˈhævnt", "ˈhævnt"),
    "couldn't": ("ˈkʊdnt", "ˈkʊdnt"), "shouldn't": ("ˈʃʊdnt", "ˈʃʊdnt"),
    "wouldn't": ("ˈwʊdnt", "ˈwʊdnt"), "didn't": ("ˈdɪdnt", "ˈdɪdnt"),
    "back": ("bæk", "bæk"), "down": ("daʊn", "daʊn"), "through": ("θruː", "θruː"),
    "after": ("ˈæftər", "ˈɑːftə"), "before": ("bɪˈfɔːr", "bɪˈfɔː"),
    "between": ("bɪˈtwiːn", "bɪˈtwiːn"), "against": ("əˈɡenst", "əˈɡenst"),
    "per": ("pɜːr", "pɜː"), "via": ("ˈvaɪə", "ˈvaɪə"), "as": ("æz", "æz"),
    "if": ("ɪf", "ɪf"), "not": ("nɑːt", "nɒt"), "no": ("noʊ", "nəʊ"),
    "yes": ("jes", "jes"), "just": ("dʒʌst", "dʒʌst"), "please": ("pliːz", "pliːz"),
    "need": ("niːd", "niːd"), "get": ("ɡet", "ɡet"), "got": ("ɡɑːt", "ɡɒt"),
    "give": ("ɡɪv", "ɡɪv"), "send": ("send", "send"), "sent": ("sent", "sent"),
    "make": ("meɪk", "meɪk"), "take": ("teɪk", "teɪk"), "keep": ("kiːp", "kiːp"),
    "put": ("pʊt", "pʊt"), "let": ("let", "let"), "see": ("siː", "siː"),
    "say": ("seɪ", "seɪ"), "tell": ("tel", "tel"), "call": ("kɔːl", "kɔːl"),
    "talk": ("tɔːk", "tɔːk"), "ask": ("æsk", "ɑːsk"), "come": ("kʌm", "kʌm"),
    "go": ("ɡoʊ", "ɡəʊ"), "going": ("ˈɡoʊɪŋ", "ˈɡəʊɪŋ"), "do": ("duː", "duː"),
    "does": ("dʌz", "dʌz"), "did": ("dɪd", "dɪd"), "done": ("dʌn", "dʌn"),
    "have": ("hæv", "hæv"), "has": ("hæz", "hæz"), "had": ("hæd", "hæd"),
    "will": ("wɪl", "wɪl"), "would": ("wʊd", "wʊd"), "could": ("kʊd", "kʊd"),
    "should": ("ʃʊd", "ʃʊd"), "must": ("mʌst", "mʌst"), "may": ("meɪ", "meɪ"),
    "all": ("ɔːl", "ɔːl"), "any": ("ˈeni", "ˈeni"), "some": ("sʌm", "sʌm"),
    "this": ("ðɪs", "ðɪs"), "that": ("ðæt", "ðæt"), "these": ("ðiːz", "ðiːz"),
    "those": ("ðoʊz", "ðəʊz"), "here": ("hɪr", "hɪə"), "there": ("ðer", "ðeə"),
    "now": ("naʊ", "naʊ"), "then": ("ðen", "ðen"), "today": ("təˈdeɪ", "təˈdeɪ"),
    "tonight": ("təˈnaɪt", "təˈnaɪt"), "tomorrow": ("təˈmɑːroʊ", "təˈmɒrəʊ"),
    "week": ("wiːk", "wiːk"), "month": ("mʌnθ", "mʌnθ"), "year": ("jɪr", "jɪə"),
    "day": ("deɪ", "deɪ"), "days": ("deɪz", "deɪz"), "time": ("taɪm", "taɪm"),
    "times": ("taɪmz", "taɪmz"), "date": ("deɪt", "deɪt"), "first": ("fɜːrst", "fɜːst"),
    "last": ("læst", "lɑːst"), "next": ("nekst", "nekst"), "new": ("nuː", "njuː"),
    "old": ("oʊld", "əʊld"), "good": ("ɡʊd", "ɡʊd"), "bad": ("bæd", "bæd"),
    "right": ("raɪt", "raɪt"), "wrong": ("rɔːŋ", "rɒŋ"), "still": ("stɪl", "stɪl"),
    "already": ("ɔːlˈredi", "ɔːlˈredi"), "yet": ("jet", "jet"), "also": ("ˈɔːlsoʊ", "ˈɔːlsəʊ"),
    "too": ("tuː", "tuː"), "very": ("ˈveri", "ˈveri"), "really": ("ˈriːəli", "ˈrɪəli"),
    "about": ("əˈbaʊt", "əˈbaʊt"), "again": ("əˈɡen", "əˈɡen"), "once": ("wʌns", "wʌns"),
    "only": ("ˈoʊnli", "ˈəʊnli"), "even": ("ˈiːvn", "ˈiːvn"), "more": ("mɔːr", "mɔː"),
    "most": ("moʊst", "məʊst"), "less": ("les", "les"), "same": ("seɪm", "seɪm"),
    "other": ("ˈʌðər", "ˈʌðə"), "another": ("əˈnʌðər", "əˈnʌðə"),
    "each": ("iːtʃ", "iːtʃ"), "both": ("boʊθ", "bəʊθ"), "few": ("fjuː", "fjuː"),
    "many": ("ˈmeni", "ˈmeni"), "much": ("mʌtʃ", "mʌtʃ"), "how": ("haʊ", "haʊ"),
    "what": ("wʌt", "wɒt"), "when": ("wen", "wen"), "where": ("wer", "weə"),
    "who": ("huː", "huː"), "why": ("waɪ", "waɪ"), "which": ("wɪtʃ", "wɪtʃ"),
    "than": ("ðæn", "ðæn"), "then": ("ðen", "ðen"), "so": ("soʊ", "səʊ"),
    "because": ("bɪˈkɔːz", "bɪˈkɒz"), "but": ("bʌt", "bʌt"), "if": ("ɪf", "ɪf"),
    "until": ("ənˈtɪl", "ənˈtɪl"), "while": ("waɪl", "waɪl"), "during": ("ˈdʊrɪŋ", "ˈdjʊərɪŋ"),
    "without": ("wɪˈðaʊt", "wɪˈðaʊt"), "within": ("wɪˈðɪn", "wɪˈðɪn"),
    "across": ("əˈkrɔːs", "əˈkrɒs"), "around": ("əˈraʊnd", "əˈraʊnd"),
    "plus": ("plʌs", "plʌs"), "versus": ("ˈvɜːrsəs", "ˈvɜːsəs"),
    "procurement": ("prəˈkjʊrmənt", "prəˈkjʊəmənt"),
    "purchase": ("ˈpɜːrtʃəs", "ˈpɜːtʃəs"), "order": ("ˈɔːrdər", "ˈɔːdə"),
    "orders": ("ˈɔːrdərz", "ˈɔːdəz"), "buyer": ("ˈbaɪər", "ˈbaɪə"),
    "supplier": ("səˈplaɪər", "səˈplaɪə"), "suppliers": ("səˈplaɪərz", "səˈplaɪəz"),
    "vendor": ("ˈvendər", "ˈvendə"), "vendors": ("ˈvendərz", "ˈvendəz"),
    "sourcing": ("ˈsɔːrsɪŋ", "ˈsɔːsɪŋ"), "source": ("sɔːrs", "sɔːs"),
    "quote": ("kwoʊt", "kwəʊt"), "quotation": ("kwoʊˈteɪʃn", "kwəʊˈteɪʃn"),
    "bid": ("bɪd", "bɪd"), "tender": ("ˈtendər", "ˈtendə"),
    "award": ("əˈwɔːrd", "əˈwɔːd"), "lead": ("liːd", "liːd"),
    "price": ("praɪs", "praɪs"), "cost": ("kɔːst", "kɒst"), "costs": ("kɔːsts", "kɒsts"),
    "breakdown": ("ˈbreɪkdaʊn", "ˈbreɪkdaʊn"), "discount": ("ˈdɪskaʊnt", "ˈdɪskaʊnt"),
    "volume": ("ˈvɑːljuːm", "ˈvɒljuːm"), "quantity": ("ˈkwɑːntəti", "ˈkwɒntəti"),
    "sample": ("ˈsæmpl", "ˈsɑːmpl"), "spec": ("spek", "spek"),
    "tooling": ("ˈtuːlɪŋ", "ˈtuːlɪŋ"), "mold": ("moʊld", "məʊld"),
    "capacity": ("kəˈpæsəti", "kəˈpæsəti"), "allocation": ("ˌæləˈkeɪʃn", "ˌæləˈkeɪʃn"),
    "shortage": ("ˈʃɔːrtɪdʒ", "ˈʃɔːtɪdʒ"), "expedite": ("ˈekspədaɪt", "ˈekspədaɪt"),
    "confirm": ("kənˈfɜːrm", "kənˈfɜːm"), "confirmation": ("ˌkɑːnfərˈmeɪʃn", "ˌkɒnfəˈmeɪʃn"),
    "quality": ("ˈkwɑːləti", "ˈkwɒləti"), "claim": ("kleɪm", "kleɪm"),
    "reject": ("rɪˈdʒekt", "rɪˈdʒekt"), "inspection": ("ɪnˈspekʃn", "ɪnˈspekʃn"),
    "audit": ("ˈɔːdɪt", "ˈɔːdɪt"), "forecast": ("ˈfɔːrkæst", "ˈfɔːkɑːst"),
    "pull": ("pʊl", "pʊl"), "push": ("pʊʃ", "pʊʃ"), "hold": ("hoʊld", "həʊld"),
    "ship": ("ʃɪp", "ʃɪp"), "shipment": ("ˈʃɪpmənt", "ˈʃɪpmənt"),
    "shipping": ("ˈʃɪpɪŋ", "ˈʃɪpɪŋ"), "freight": ("freɪt", "freɪt"),
    "cargo": ("ˈkɑːrɡoʊ", "ˈkɑːɡəʊ"), "carrier": ("ˈkæriər", "ˈkæriə"),
    "forwarder": ("ˈfɔːrwərdər", "ˈfɔːwədə"), "broker": ("ˈbroʊkər", "ˈbrəʊkə"),
    "vessel": ("ˈvesl", "ˈvesl"), "sailing": ("ˈseɪlɪŋ", "ˈseɪlɪŋ"),
    "container": ("kənˈteɪnər", "kənˈteɪnə"), "pallet": ("ˈpælɪt", "ˈpælɪt"),
    "carton": ("ˈkɑːrtn", "ˈkɑːtn"), "port": ("pɔːrt", "pɔːt"),
    "terminal": ("ˈtɜːrmɪnl", "ˈtɜːmɪnl"), "transit": ("ˈtrænzɪt", "ˈtrænzɪt"),
    "booking": ("ˈbʊkɪŋ", "ˈbʊkɪŋ"), "book": ("bʊk", "bʊk"),
    "cutoff": ("ˈkʌtɔːf", "ˈkʌtɒf"), "delay": ("dɪˈleɪ", "dɪˈleɪ"),
    "demurrage": ("dɪˈmɜːrɪdʒ", "dɪˈmʌrɪdʒ"), "detention": ("dɪˈtenʃn", "dɪˈtenʃn"),
    "storage": ("ˈstɔːrɪdʒ", "ˈstɔːrɪdʒ"), "warehouse": ("ˈwerhaʊs", "ˈweəhaʊs"),
    "inventory": ("ˈɪnvəntɔːri", "ˈɪnvəntri"), "stock": ("stɑːk", "stɒk"),
    "picking": ("ˈpɪkɪŋ", "ˈpɪkɪŋ"), "pick": ("pɪk", "pɪk"),
    "dock": ("dɑːk", "dɒk"), "yard": ("jɑːrd", "jɑːd"),
    "customs": ("ˈkʌstəmz", "ˈkʌstəmz"), "clearance": ("ˈklɪrəns", "ˈklɪərəns"),
    "clear": ("klɪr", "klɪə"), "duty": ("ˈduːti", "ˈdjuːti"),
    "tariff": ("ˈtærɪf", "ˈtærɪf"), "origin": ("ˈɔːrɪdʒɪn", "ˈɒrɪdʒɪn"),
    "classification": ("ˌklæsɪfɪˈkeɪʃn", "ˌklæsɪfɪˈkeɪʃn"),
    "declaration": ("ˌdekləˈreɪʃn", "ˌdekləˈreɪʃn"),
    "exam": ("ɪɡˈzæm", "ɪɡˈzæm"), "release": ("rɪˈliːs", "rɪˈliːs"),
    "bond": ("bɑːnd", "bɒnd"), "bonded": ("ˈbɑːndɪd", "ˈbɒndɪd"),
    "invoice": ("ˈɪnvɔɪs", "ˈɪnvɔɪs"), "payment": ("ˈpeɪmənt", "ˈpeɪmənt"),
    "credit": ("ˈkredɪt", "ˈkredɪt"), "debit": ("ˈdebɪt", "ˈdebɪt"),
    "contract": ("ˈkɑːntrækt", "ˈkɒntrækt"), "clause": ("klɔːz", "klɔːz"),
    "agreement": ("əˈɡriːmənt", "əˈɡriːmənt"), "warranty": ("ˈwɔːrənti", "ˈwɒrənti"),
    "liability": ("ˌlaɪəˈbɪləti", "ˌlaɪəˈbɪləti"), "breach": ("briːtʃ", "briːtʃ"),
    "arbitration": ("ˌɑːrbɪˈtreɪʃn", "ˌɑːbɪˈtreɪʃn"),
    "force": ("fɔːrs", "fɔːs"), "majeure": ("mæˈʒɜːr", "mæˈʒɜː"),
    "incoterms": ("ˈɪnkoʊtɜːrmz", "ˈɪnkəʊtɜːmz"),
    "insurance": ("ɪnˈʃʊrəns", "ɪnˈʃʊərəns"), "lading": ("ˈleɪdɪŋ", "ˈleɪdɪŋ"),
    "bill": ("bɪl", "bɪl"), "letter": ("ˈletər", "ˈletə"),
    "documents": ("ˈdɑːkjəmənts", "ˈdɒkjəmənts"), "document": ("ˈdɑːkjəmənt", "ˈdɒkjəmənt"),
    "discrepancy": ("dɪˈskrepənsi", "dɪˈskrepənsi"),
    "email": ("ˈimeɪl", "ˈiːmeɪl"), "thread": ("θred", "θred"),
    "update": ("ˈʌpdeɪt", "ˈʌpdeɪt"), "status": ("ˈsteɪtəs", "ˈsteɪtəs"),
    "follow": ("ˈfɑːloʊ", "ˈfɒləʊ"), "revert": ("rɪˈvɜːrt", "rɪˈvɜːt"),
    "loop": ("luːp", "luːp"), "copy": ("ˈkɑːpi", "ˈkɒpi"),
    "attach": ("əˈtætʃ", "əˈtætʃ"), "attached": ("əˈtætʃt", "əˈtætʃt"),
    "recap": ("ˈriːkæp", "ˈriːkæp"), "minutes": ("ˈmɪnɪts", "ˈmɪnɪts"),
    "action": ("ˈækʃn", "ˈækʃn"), "items": ("ˈaɪtəmz", "ˈaɪtəmz"),
    "owner": ("ˈoʊnər", "ˈəʊnə"), "deadline": ("ˈdedlaɪn", "ˈdedlaɪn"),
    "escalate": ("ˈeskəleɪt", "ˈeskəleɪt"), "urgent": ("ˈɜːrdʒənt", "ˈɜːdʒənt"),
    "please": ("pliːz", "pliːz"), "thanks": ("θæŋks", "θæŋks"),
    "thank": ("θæŋk", "θæŋk"), "sorry": ("ˈsɑːri", "ˈsɒri"),
    "note": ("noʊt", "nəʊt"), "writing": ("ˈraɪtɪŋ", "ˈraɪtɪŋ"),
    "call": ("kɔːl", "kɔːl"), "meeting": ("ˈmiːtɪŋ", "ˈmiːtɪŋ"),
    "team": ("tiːm", "tiːm"), "customer": ("ˈkʌstəmər", "ˈkʌstəmə"),
    "plant": ("plænt", "plɑːnt"), "factory": ("ˈfæktəri", "ˈfæktəri"),
    "line": ("laɪn", "laɪn"), "lot": ("lɑːt", "lɒt"), "part": ("pɑːrt", "pɑːt"),
    "goods": ("ɡʊdz", "ɡʊdz"), "box": ("bɑːks", "bɒks"),
    "truck": ("trʌk", "trʌk"), "air": ("er", "eə"), "sea": ("siː", "siː"),
    "ocean": ("ˈoʊʃn", "ˈəʊʃn"), "rail": ("reɪl", "reɪl"),
    "door": ("dɔːr", "dɔː"), "gate": ("ɡeɪt", "ɡeɪt"),
    "free": ("friː", "friː"), "full": ("fʊl", "fʊl"), "empty": ("ˈempti", "ˈempti"),
    "open": ("ˈoʊpən", "ˈəʊpən"), "close": ("kloʊs", "kləʊs"),
    "firm": ("fɜːrm", "fɜːm"), "real": ("riːl", "rɪəl"),
    "hot": ("hɑːt", "hɒt"), "cold": ("koʊld", "kəʊld"),
    "net": ("net", "net"), "gross": ("ɡroʊs", "ɡrəʊs"),
    "unit": ("ˈjuːnɪt", "ˈjuːnɪt"), "piece": ("piːs", "piːs"),
    "set": ("set", "set"), "list": ("lɪst", "lɪst"),
    "number": ("ˈnʌmbər", "ˈnʌmbə"), "code": ("koʊd", "kəʊd"),
    "term": ("tɜːrm", "tɜːm"), "terms": ("tɜːrmz", "tɜːmz"),
    "risk": ("rɪsk", "rɪsk"), "cover": ("ˈkʌvər", "ˈkʌvə"),
    "bank": ("bæŋk", "bæŋk"), "funds": ("fʌndz", "fʌndz"),
    "pay": ("peɪ", "peɪ"), "paid": ("peɪd", "peɪd"),
    "sign": ("saɪn", "saɪn"), "signed": ("saɪnd", "saɪnd"),
    "legal": ("ˈliːɡl", "ˈliːɡl"), "clause": ("klɔːz", "klɔːz"),
    "change": ("tʃeɪndʒ", "tʃeɪndʒ"), "notice": ("ˈnoʊtɪs", "ˈnəʊtɪs"),
    "issue": ("ˈɪʃuː", "ˈɪʃuː"), "issue": ("ˈɪʃuː", "ˈɪʃuː"),
    "report": ("rɪˈpɔːrt", "rɪˈpɔːt"), "plan": ("plæn", "plæn"),
    "point": ("pɔɪnt", "pɔɪnt"), "points": ("pɔɪnts", "pɔɪnts"),
    "side": ("saɪd", "saɪd"), "end": ("end", "end"),
    "start": ("stɑːrt", "stɑːt"), "stop": ("stɑːp", "stɒp"),
    "miss": ("mɪs", "mɪs"), "hit": ("hɪt", "hɪt"),
    "check": ("tʃek", "tʃek"), "file": ("faɪl", "faɪl"),
    "find": ("faɪnd", "faɪnd"), "look": ("lʊk", "lʊk"),
    "wait": ("weɪt", "weɪt"), "waiting": ("ˈweɪtɪŋ", "ˈweɪtɪŋ"),
    "ready": ("ˈredi", "ˈredi"), "late": ("leɪt", "leɪt"),
    "early": ("ˈɜːrli", "ˈɜːli"), "soon": ("suːn", "suːn"),
    "later": ("ˈleɪtər", "ˈleɪtə"), "today": ("təˈdeɪ", "təˈdeɪ"),
    "morning": ("ˈmɔːrnɪŋ", "ˈmɔːnɪŋ"), "afternoon": ("ˌæftərˈnuːn", "ˌɑːftəˈnuːn"),
    "hour": ("aʊər", "aʊə"), "hours": ("aʊərz", "aʊəz"),
    "minute": ("ˈmɪnɪt", "ˈmɪnɪt"), "minutes": ("ˈmɪnɪts", "ˈmɪnɪts"),
    "go": ("ɡoʊ", "ɡəʊ"), "out": ("aʊt", "aʊt"),
    "in": ("ɪn", "ɪn"), "on": ("ɑːn", "ɒn"),
}

WORD_IPA.update({
    "entry": ("ˈentri", "ˈentri"), "rate": ("reɪt", "reɪt"), "weight": ("weɪt", "weɪt"),
    "certificate": ("sərˈtɪfɪkət", "səˈtɪfɪkət"), "party": ("ˈpɑːrti", "ˈpɑːti"),
    "record": ("ˈrekərd", "ˈrekɔːd"), "work": ("wɜːrk", "wɜːk"),
    "packing": ("ˈpækɪŋ", "ˈpækɪŋ"), "clean": ("kliːn", "kliːn"),
    "value": ("ˈvæljuː", "ˈvæljuː"), "ruling": ("ˈruːlɪŋ", "ˈruːlɪŋ"),
    "advance": ("ədˈvæns", "ədˈvɑːns"), "damages": ("ˈdæmɪdʒɪz", "ˈdæmɪdʒɪz"),
    "commercial": ("kəˈmɜːrʃl", "kəˈmɜːʃl"), "live": ("laɪv", "laɪv"),
    "drop": ("drɑːp", "drɒp"), "place": ("pleɪs", "pleɪs"),
    "delivery": ("dɪˈlɪvəri", "dɪˈlɪvəri"), "location": ("loʊˈkeɪʃn", "ləʊˈkeɪʃn"),
    "count": ("kaʊnt", "kaʊnt"), "pack": ("pæk", "pæk"), "load": ("loʊd", "ləʊd"),
    "floor": ("flɔːr", "flɔː"), "originals": ("əˈrɪdʒənlz", "əˈrɪdʒənlz"),
    "draft": ("dræft", "drɑːft"), "business": ("ˈbɪznəs", "ˈbɪznəs"),
    "split": ("splɪt", "splɪt"), "final": ("ˈfaɪnl", "ˈfaɪnl"),
    "validity": ("vəˈlɪdəti", "vəˈlɪdəti"), "lock": ("lɑːk", "lɒk"),
    "buy": ("baɪ", "baɪ"), "amend": ("əˈmend", "əˈmend"), "fee": ("fiː", "fiː"),
    "material": ("məˈtɪriəl", "məˈtɪəriəl"), "waiver": ("ˈweɪvər", "ˈweɪvə"),
    "receipt": ("rɪˈsiːt", "rɪˈsiːt"), "case": ("keɪs", "keɪs"),
    "ping": ("pɪŋ", "pɪŋ"), "posted": ("ˈpoʊstɪd", "ˈpəʊstɪd"),
    "control": ("kənˈtroʊl", "kənˈtrəʊl"), "unload": ("ʌnˈloʊd", "ʌnˈləʊd"),
    "notify": ("ˈnoʊtɪfaɪ", "ˈnəʊtɪfaɪ"), "milestone": ("ˈmaɪlstoʊn", "ˈmaɪlstəʊn"),
    "exception": ("ɪkˈsepʃn", "ɪkˈsepʃn"), "tight": ("taɪt", "taɪt"),
    "master": ("ˈmæstər", "ˈmɑːstə"), "average": ("ˈævərɪdʒ", "ˈævərɪdʒ"),
    "damage": ("ˈdæmɪdʒ", "ˈdæmɪdʒ"), "expiry": ("ɪkˈspaɪəri", "ɪkˈspaɪəri"),
    "license": ("ˈlaɪsns", "ˈlaɪsns"), "licence": ("ˈlaɪsns", "ˈlaɪsns"),
    "receiving": ("rɪˈsiːvɪŋ", "rɪˈsiːvɪŋ"), "compliance": ("kəmˈplaɪəns", "kəmˈplaɪəns"),
    "missed": ("mɪst", "mɪst"), "scope": ("skoʊp", "skəʊp"),
    "period": ("ˈpɪriəd", "ˈpɪəriəd"), "docs": ("dɑːks", "dɒks"),
    "clauses": ("ˈklɔːzɪz", "ˈklɔːzɪz"), "loss": ("lɔːs", "lɒs"),
    "acceptance": ("əkˈseptəns", "əkˈseptəns"), "rights": ("raɪts", "raɪts"),
    "subject": ("ˈsʌbdʒɪkt", "ˈsʌbdʒɪkt"), "reply": ("rɪˈplaɪ", "rɪˈplaɪ"),
    "reminder": ("rɪˈmaɪndər", "rɪˈmaɪndə"), "silence": ("ˈsaɪləns", "ˈsaɪləns"),
    "brief": ("briːf", "briːf"), "best": ("best", "best"),
    "middle": ("ˈmɪdl", "ˈmɪdl"), "costing": ("ˈkɔːstɪŋ", "ˈkɒstɪŋ"),
    "pricing": ("ˈpraɪsɪŋ", "ˈpraɪsɪŋ"), "surcharge": ("ˈsɜːrtʃɑːrdʒ", "ˈsɜːtʃɑːdʒ"),
    "spot": ("spɑːt", "spɒt"), "framework": ("ˈfreɪmwɜːrk", "ˈfreɪmwɜːk"),
    "recovery": ("rɪˈkʌvəri", "rɪˈkʌvəri"), "ownership": ("ˈoʊnərʃɪp", "ˈəʊnəʃɪp"),
    "defect": ("ˈdiːfekt", "ˈdiːfekt"), "return": ("rɪˈtɜːrn", "rɪˈtɜːn"),
    "cause": ("kɔːz", "kɔːz"), "second": ("ˈsekənd", "ˈsekənd"),
    "due": ("duː", "djuː"), "conflict": ("ˈkɑːnflɪkt", "ˈkɒnflɪkt"),
    "management": ("ˈmænɪdʒmənt", "ˈmænɪdʒmənt"), "spend": ("spend", "spend"),
    "reverse": ("rɪˈvɜːrs", "rɪˈvɜːs"), "safety": ("ˈseɪfti", "ˈseɪfti"),
    "reorder": ("ˌriːˈɔːrdər", "ˌriːˈɔːdə"), "obsolescence": ("ˌɑːbsəˈlesns", "ˌɒbsəˈlesns"),
    "denied": ("dɪˈnaɪd", "dɪˈnaɪd"), "screening": ("ˈskriːnɪŋ", "ˈskriːnɪŋ"),
    "slot": ("slɑːt", "slɒt"), "leave": ("liːv", "liːv"), "mix": ("mɪks", "mɪks"),
    "traceability": ("ˌtreɪsəˈbɪləti", "ˌtreɪsəˈbɪləti"),
    "favored": ("ˈfeɪvərd", "ˈfeɪvəd"), "window": ("ˈwɪndoʊ", "ˈwɪndəʊ"),
    "offline": ("ˌɔːfˈlaɪn", "ˌɒfˈlaɪn"), "park": ("pɑːrk", "pɑːk"),
    "flag": ("flæɡ", "flæɡ"), "space": ("speɪs", "speɪs"),
    "3pl": ("ˌθriː piː ˈel", "ˌθriː piː ˈel"),
    "4pl": ("ˌfɔːr piː ˈel", "ˌfɔː piː ˈel"),
    "courier": ("ˈkʊriər", "ˈkʊriə"), "seal": ("siːl", "siːl"),
    "hook": ("hʊk", "hʊk"), "appointment": ("əˈpɔɪntmənt", "əˈpɔɪntmənt"),
    "blank": ("blæŋk", "blæŋk"), "transshipment": ("trænsˈʃɪpmənt", "trænzˈʃɪpmənt"),
    "board": ("bɔːrd", "bɔːd"), "telex": ("ˈteleks", "ˈteleks"),
    "arrival": ("əˈraɪvl", "əˈraɪvl"), "base": ("beɪs", "beɪs"),
    "labor": ("ˈleɪbər", "ˈleɪbə"), "labour": ("ˈleɪbər", "ˈleɪbə"),
    "switch": ("swɪtʃ", "swɪtʃ"), "deck": ("dek", "dek"),
    "policy": ("ˈpɑːləsi", "ˈpɒləsi"), "general": ("ˈdʒenrəl", "ˈdʒenrəl"),
    "survey": ("ˈsɜːrveɪ", "ˈsɜːveɪ"), "overage": ("ˈoʊvərɪdʒ", "ˈəʊvərɪdʒ"),
    "track": ("træk", "træk"), "trailer": ("ˈtreɪlər", "ˈtreɪlə"),
    "dispatch": ("dɪˈspætʃ", "dɪˈspætʃ"), "acknowledge": ("əkˈnɑːlɪdʒ", "əkˈnɒlɪdʒ"),
    "amendment": ("əˈmendmənt", "əˈmendmənt"), "cancel": ("ˈkænsl", "ˈkænsl"),
    "approved": ("əˈpruːvd", "əˈpruːvd"), "preferred": ("prɪˈfɜːrd", "prɪˈfɜːd"),
    "strategic": ("strəˈtiːdʒɪk", "strəˈtiːdʒɪk"), "dual": ("ˈduːəl", "ˈdjuːəl"),
    "single": ("ˈsɪŋɡl", "ˈsɪŋɡl"), "sole": ("soʊl", "səʊl"),
    "qualified": ("ˈkwɑːlɪfaɪd", "ˈkwɒlɪfaɪd"), "factory": ("ˈfæktəri", "ˈfæktəri"),
    "process": ("ˈprɑːses", "ˈprəʊses"), "scorecard": ("ˈskɔːrkɑːrd", "ˈskɔːkɑːd"),
    "category": ("ˈkætəɡɔːri", "ˈkætəɡəri"), "requisition": ("ˌrekwɪˈzɪʃn", "ˌrekwɪˈzɪʃn"),
    "blanket": ("ˈblæŋkɪt", "ˈblæŋkɪt"), "service": ("ˈsɜːrvɪs", "ˈsɜːvɪs"),
    "level": ("ˈlevl", "ˈlevl"), "target": ("ˈtɑːrɡɪt", "ˈtɑːɡɪt"),
    "total": ("ˈtoʊtl", "ˈtəʊtl"), "landed": ("ˈlændɪd", "ˈlændɪd"),
    "engineering": ("ˌendʒɪˈnɪrɪŋ", "ˌendʒɪˈnɪərɪŋ"), "reduction": ("rɪˈdʌkʃn", "rɪˈdʌkʃn"),
    "annual": ("ˈænjuəl", "ˈænjuəl"), "offer": ("ˈɔːfər", "ˈɒfə"),
    "auction": ("ˈɔːkʃn", "ˈɔːkʃn"), "catalog": ("ˈkætəlɔːɡ", "ˈkætəlɒɡ"),
    "trial": ("ˈtraɪəl", "ˈtraɪəl"), "raw": ("rɔː", "rɔː"),
    "component": ("kəmˈpoʊnənt", "kəmˈpəʊnənt"), "finished": ("ˈfɪnɪʃt", "ˈfɪnɪʃt"),
    "golden": ("ˈɡoʊldn", "ˈɡəʊldn"), "article": ("ˈɑːrtɪkl", "ˈɑːtɪkl"),
    "acceptable": ("əkˈseptəbl", "əkˈseptəbl"), "sampling": ("ˈsæmplɪŋ", "ˈsɑːmplɪŋ"),
    "yield": ("jiːld", "jiːld"), "bottleneck": ("ˈbɑːtlnek", "ˈbɒtlnek"),
    "reserve": ("rɪˈzɜːrv", "rɪˈzɜːv"), "reschedule": ("ˌriːˈskedʒuːl", "ˌriːˈʃedjuːl"),
    "production": ("prəˈdʌkʃn", "prəˈdʌkʃn"), "notification": ("ˌnoʊtɪfɪˈkeɪʃn", "ˌnəʊtɪfɪˈkeɪʃn"),
    "obsolete": ("ˌɑːbsəˈliːt", "ˌɒbsəˈliːt"), "product": ("ˈprɑːdʌkt", "ˈprɒdʌkt"),
    "introduction": ("ˌɪntrəˈdʌkʃn", "ˌɪntrəˈdʌkʃn"), "tolerance": ("ˈtɑːlərəns", "ˈtɒlərəns"),
    "revision": ("rɪˈvɪʒn", "rɪˈvɪʒn"), "outsourcing": ("ˈaʊtsɔːrsɪŋ", "ˈaʊtsɔːsɪŋ"),
    "localization": ("ˌloʊkələˈzeɪʃn", "ˌləʊkəlaɪˈzeɪʃn"), "local": ("ˈloʊkl", "ˈləʊkl"),
    "content": ("ˈkɑːntent", "ˈkɒntent"), "managed": ("ˈmænɪdʒd", "ˈmænɪdʒd"),
    "consignment": ("kənˈsaɪnmənt", "kənˈsaɪnmənt"), "instruction": ("ɪnˈstrʌkʃn", "ɪnˈstrʌkʃn"),
    "instructions": ("ɪnˈstrʌkʃnz", "ɪnˈstrʌkʃnz"), "waybill": ("ˈweɪbɪl", "ˈweɪbɪl"),
    "manifest": ("ˈmænɪfest", "ˈmænɪfest"), "tracking": ("ˈtrækɪŋ", "ˈtrækɪŋ"),
    "visibility": ("ˌvɪzəˈbɪləti", "ˌvɪzəˈbɪləti"), "congestion": ("kənˈdʒestʃən", "kənˈdʒestʃən"),
    "dwell": ("dwel", "dwel"), "chassis": ("ˈtʃæsi", "ˈʃæsi"),
    "pickup": ("ˈpɪkʌp", "ˈpɪkʌp"), "empty": ("ˈempti", "ˈempti"),
    "reefer": ("ˈriːfər", "ˈriːfə"), "stowage": ("ˈstoʊɪdʒ", "ˈstəʊɪdʒ"),
    "lashing": ("ˈlæʃɪŋ", "ˈlæʃɪŋ"), "dunnage": ("ˈdʌnɪdʒ", "ˈdʌnɪdʒ"),
    "cube": ("kjuːb", "kjuːb"), "tare": ("ter", "teə"),
    "chargeable": ("ˈtʃɑːrdʒəbl", "ˈtʃɑːdʒəbl"), "volumetric": ("ˌvɑːljəˈmetrɪk", "ˌvɒljəˈmetrɪk"),
    "collect": ("kəˈlekt", "kəˈlekt"), "prepaid": ("ˌpriːˈpeɪd", "ˌpriːˈpeɪd"),
    "documentation": ("ˌdɑːkjumenˈteɪʃn", "ˌdɒkjumenˈteɪʃn"),
    "schedule": ("ˈskedʒuːl", "ˈʃedjuːl"), "direct": ("dəˈrekt", "daɪˈrekt"),
    "hub": ("hʌb", "hʌb"), "feeder": ("ˈfiːdər", "ˈfiːdə"),
    "mother": ("ˈmʌðər", "ˈmʌðə"), "peak": ("piːk", "piːk"),
    "season": ("ˈsiːzn", "ˈsiːzn"), "priority": ("praɪˈɔːrəti", "praɪˈɒrəti"),
    "express": ("ɪkˈspres", "ɪkˈspres"), "consolidation": ("kənˌsɑːlɪˈdeɪʃn", "kənˌsɒlɪˈdeɪʃn"),
    "partial": ("ˈpɑːrʃl", "ˈpɑːʃl"), "loading": ("ˈloʊdɪŋ", "ˈləʊdɪŋ"),
    "unloading": ("ʌnˈloʊdɪŋ", "ʌnˈləʊdɪŋ"), "stuffing": ("ˈstʌfɪŋ", "ˈstʌfɪŋ"),
    "fulfillment": ("fʊlˈfɪlmənt", "fʊlˈfɪlmənt"), "distribution": ("ˌdɪstrɪˈbjuːʃn", "ˌdɪstrɪˈbjuːʃn"),
    "center": ("ˈsentər", "ˈsentə"), "aisle": ("aɪl", "aɪl"),
    "rack": ("ræk", "ræk"), "bin": ("bɪn", "bɪn"),
    "replenishment": ("rɪˈplenɪʃmənt", "rɪˈplenɪʃmənt"), "cycle": ("ˈsaɪkl", "ˈsaɪkl"),
    "physical": ("ˈfɪzɪkl", "ˈfɪzɪkl"), "variance": ("ˈveriəns", "ˈveəriəns"),
    "shrinkage": ("ˈʃrɪŋkɪdʒ", "ˈʃrɪŋkɪdʒ"), "accuracy": ("ˈækjərəsi", "ˈækjərəsi"),
    "serial": ("ˈsɪriəl", "ˈsɪəriəl"), "shelf": ("ʃelf", "ʃelf"),
    "life": ("laɪf", "laɪf"), "quarantine": ("ˈkwɔːrəntiːn", "ˈkwɒrəntiːn"),
    "blocked": ("blɑːkt", "blɒkt"), "available": ("əˈveɪləbl", "əˈveɪləbl"),
    "allocated": ("ˈæləkeɪtɪd", "ˈæləkeɪtɪd"), "buffer": ("ˈbʌfər", "ˈbʌfə"),
    "turns": ("tɜːrnz", "tɜːnz"), "aging": ("ˈeɪdʒɪŋ", "ˈeɪdʒɪŋ"),
    "excess": ("ˈekses", "ˈekses"), "scrap": ("skræp", "skræp"),
    "rework": ("ˈriːwɜːrk", "ˈriːwɜːk"), "returns": ("rɪˈtɜːrnz", "rɪˈtɜːnz"),
    "scan": ("skæn", "skæn"), "staging": ("ˈsteɪdʒɪŋ", "ˈsteɪdʒɪŋ"),
    "outbound": ("ˈaʊtbaʊnd", "ˈaʊtbaʊnd"), "inbound": ("ˈɪnbaʊnd", "ˈɪnbaʊnd"),
    "temperature": ("ˈtemprətʃər", "ˈtemprətʃə"), "chain": ("tʃeɪn", "tʃeɪn"),
    "dangerous": ("ˈdeɪndʒərəs", "ˈdeɪndʒərəs"), "flammable": ("ˈflæməbl", "ˈflæməbl"),
    "declare": ("dɪˈkler", "dɪˈkleə"), "filing": ("ˈfaɪlɪŋ", "ˈfaɪlɪŋ"),
    "brokerage": ("ˈbroʊkərɪdʒ", "ˈbrəʊkərɪdʒ"), "duties": ("ˈduːtiz", "ˈdjuːtiz"),
    "heading": ("ˈhedɪŋ", "ˈhedɪŋ"), "commodity": ("kəˈmɑːdəti", "kəˈmɒdəti"),
    "description": ("dɪˈskrɪpʃn", "dɪˈskrɪpʃn"), "valuation": ("ˌvæljuˈeɪʃn", "ˌvæljuˈeɪʃn"),
    "transaction": ("trænˈzækʃn", "trænˈzækʃn"), "country": ("ˈkʌntri", "ˈkʌntri"),
    "preferential": ("ˌprefəˈrenʃl", "ˌprefəˈrenʃl"), "quota": ("ˈkwoʊtə", "ˈkwəʊtə"),
    "permit": ("ˈpɜːrmɪt", "ˈpɜːmɪt"), "embargo": ("ɪmˈbɑːrɡoʊ", "ɪmˈbɑːɡəʊ"),
    "sanction": ("ˈsæŋkʃn", "ˈsæŋkʃn"), "sanctions": ("ˈsæŋkʃnz", "ˈsæŋkʃnz"),
    "export": ("ˈekspɔːrt", "ˈekspɔːt"), "import": ("ˈɪmpɔːrt", "ˈɪmpɔːt"),
    "restricted": ("rɪˈstrɪktɪd", "rɪˈstrɪktɪd"), "entity": ("ˈentəti", "ˈentəti"),
    "security": ("sɪˈkjʊrəti", "sɪˈkjʊərəti"), "examination": ("ɪɡˌzæməˈneɪʃn", "ɪɡˌzæmɪˈneɪʃn"),
    "released": ("rɪˈliːst", "rɪˈliːst"), "liquidation": ("ˌlɪkwɪˈdeɪʃn", "ˌlɪkwɪˈdeɪʃn"),
    "protest": ("ˈproʊtest", "ˈprəʊtest"), "binding": ("ˈbaɪndɪŋ", "ˈbaɪndɪŋ"),
    "trusted": ("ˈtrʌstɪd", "ˈtrʌstɪd"), "trader": ("ˈtreɪdər", "ˈtreɪdə"),
    "program": ("ˈproʊɡræm", "ˈprəʊɡræm"), "drawback": ("ˈdrɔːbæk", "ˈdrɔːbæk"),
    "temporary": ("ˈtempəreri", "ˈtemprəri"), "processing": ("ˈprɑːsesɪŋ", "ˈprəʊsesɪŋ"),
    "named": ("neɪmd", "neɪmd"), "transfer": ("ˈtrænsfɜːr", "ˈtrænsfɜː"),
    "title": ("ˈtaɪtl", "ˈtaɪtl"), "coverage": ("ˈkʌvərɪdʒ", "ˈkʌvərɪdʒ"),
    "institute": ("ˈɪnstɪtuːt", "ˈɪnstɪtjuːt"), "premium": ("ˈpriːmiəm", "ˈpriːmiəm"),
    "deductible": ("dɪˈdʌktəbl", "dɪˈdʌktəbl"), "surveyor": ("sərˈveɪər", "səˈveɪə"),
    "particular": ("pərˈtɪkjələr", "pəˈtɪkjələ"), "constructive": ("kənˈstrʌktɪv", "kənˈstrʌktɪv"),
    "payable": ("ˈpeɪəbl", "ˈpeɪəbl"), "collection": ("kəˈlekʃn", "kəˈlekʃn"),
    "sight": ("saɪt", "saɪt"), "draft": ("dræft", "drɑːft"),
    "exchange": ("ɪksˈtʃeɪndʒ", "ɪksˈtʃeɪndʒ"), "honor": ("ˈɑːnər", "ˈɒnə"),
    "negotiable": ("nɪˈɡoʊʃəbl", "nɪˈɡəʊʃəbl"), "original": ("əˈrɪdʒənl", "əˈrɪdʒənl"),
    "copies": ("ˈkɑːpiz", "ˈkɒpiz"), "endorsement": ("ɪnˈdɔːrsmənt", "ɪnˈdɔːsmənt"),
    "endorse": ("ɪnˈdɔːrs", "ɪnˈdɔːs"), "endorsed": ("ɪnˈdɔːrst", "ɪnˈdɔːst"),
    "straight": ("streɪt", "streɪt"), "surrender": ("səˈrendər", "səˈrendə"),
    "issuing": ("ˈɪʃuːɪŋ", "ˈɪʃuːɪŋ"), "beneficiary": ("ˌbenɪˈfɪʃieri", "ˌbenɪˈfɪʃəri"),
    "applicant": ("ˈæplɪkənt", "ˈæplɪkənt"), "allowed": ("əˈlaʊd", "əˈlaʊd"),
    "prohibited": ("prəˈhɪbɪtɪd", "prəˈhɪbɪtɪd"), "presentation": ("ˌpriːzenˈteɪʃn", "ˌpreznˈteɪʃn"),
    "account": ("əˈkaʊnt", "əˈkaʊnt"), "cash": ("kæʃ", "kæʃ"),
    "deposit": ("dɪˈpɑːzɪt", "dɪˈpɒzɪt"), "balance": ("ˈbæləns", "ˈbæləns"),
    "provision": ("prəˈvɪʒn", "prəˈvɪʒn"), "appendix": ("əˈpendɪks", "əˈpendɪks"),
    "execute": ("ˈeksɪkjuːt", "ˈeksɪkjuːt"), "executed": ("ˈeksɪkjuːtɪd", "ˈeksɪkjuːtɪd"),
    "signature": ("ˈsɪɡnətʃər", "ˈsɪɡnətʃə"), "effective": ("ɪˈfektɪv", "ɪˈfektɪv"),
    "renewal": ("rɪˈnuːəl", "rɪˈnjuːəl"), "terminate": ("ˈtɜːrmɪneɪt", "ˈtɜːmɪneɪt"),
    "termination": ("ˌtɜːrmɪˈneɪʃn", "ˌtɜːmɪˈneɪʃn"), "convenience": ("kənˈviːniəns", "kənˈviːniəns"),
    "default": ("dɪˈfɔːlt", "dɪˈfɔːlt"), "remedy": ("ˈremədi", "ˈremədi"),
    "penalty": ("ˈpenlti", "ˈpenlti"), "indemnity": ("ɪnˈdemnəti", "ɪnˈdemnəti"),
    "limitation": ("ˌlɪmɪˈteɪʃn", "ˌlɪmɪˈteɪʃn"), "cap": ("kæp", "kæp"),
    "profits": ("ˈprɑːfɪts", "ˈprɒfɪts"), "hardship": ("ˈhɑːrdʃɪp", "ˈhɑːdʃɪp"),
    "governing": ("ˈɡʌvərnɪŋ", "ˈɡʌvənɪŋ"), "jurisdiction": ("ˌdʒʊrɪsˈdɪkʃn", "ˌdʒʊərɪsˈdɪkʃn"),
    "mediation": ("ˌmiːdiˈeɪʃn", "ˌmiːdiˈeɪʃn"), "confidential": ("ˌkɑːnfɪˈdenʃl", "ˌkɒnfɪˈdenʃl"),
    "assignment": ("əˈsaɪnmənt", "əˈsaɪnmənt"), "entire": ("ɪnˈtaɪər", "ɪnˈtaɪə"),
    "variation": ("ˌveriˈeɪʃn", "ˌveəriˈeɪʃn"), "deliverable": ("dɪˈlɪvərəbl", "dɪˈlɪvərəbl"),
    "criteria": ("kraɪˈtɪriə", "kraɪˈtɪəriə"), "retention": ("rɪˈtenʃn", "rɪˈtenʃn"),
    "covenant": ("ˈkʌvənənt", "ˈkʌvənənt"), "condition": ("kənˈdɪʃn", "kənˈdɪʃn"),
    "performance": ("pərˈfɔːrməns", "pəˈfɔːməns"), "guarantee": ("ˌɡærənˈtiː", "ˌɡærənˈtiː"),
    "company": ("ˈkʌmpəni", "ˈkʌmpəni"), "tax": ("tæks", "tæks"),
    "suspension": ("səˈspenʃn", "səˈspenʃn"), "written": ("ˈrɪtn", "ˈrɪtn"),
    "advise": ("ədˈvaɪz", "ədˈvaɪz"), "clarify": ("ˈklærəfaɪ", "ˈklærəfaɪ"),
    "required": ("rɪˈkwaɪərd", "rɪˈkwaɪəd"), "appreciate": ("əˈpriːʃieɪt", "əˈpriːʃieɪt"),
    "hearing": ("ˈhɪrɪŋ", "ˈhɪərɪŋ"), "discussed": ("dɪˈskʌst", "dɪˈskʌst"),
    "regarding": ("rɪˈɡɑːrdɪŋ", "rɪˈɡɑːdɪŋ"), "regard": ("rɪˈɡɑːrd", "rɪˈɡɑːd"),
    "version": ("ˈvɜːrʒn", "ˈvɜːʒn"), "approve": ("əˈpruːv", "əˈpruːv"),
    "approval": ("əˈpruːvl", "əˈpruːvl"), "pending": ("ˈpendɪŋ", "ˈpendɪŋ"),
    "feedback": ("ˈfiːdbæk", "ˈfiːdbæk"), "comments": ("ˈkɑːments", "ˈkɒments"),
    "invite": ("ɪnˈvaɪt", "ɪnˈvaɪt"), "invitation": ("ˌɪnvɪˈteɪʃn", "ˌɪnvɪˈteɪʃn"),
    "decline": ("dɪˈklaɪn", "dɪˈklaɪn"), "accept": ("əkˈsept", "əkˈsept"),
    "tentative": ("ˈtentətɪv", "ˈtentətɪv"), "propose": ("prəˈpoʊz", "prəˈpəʊz"),
    "option": ("ˈɑːpʃn", "ˈɒpʃn"), "steps": ("steps", "steps"),
    "step": ("step", "step"), "accountable": ("əˈkaʊntəbl", "əˈkaʊntəbl"),
    "align": ("əˈlaɪn", "əˈlaɪn"), "alignment": ("əˈlaɪnmənt", "əˈlaɪnmənt"),
    "gap": ("ɡæp", "ɡæp"), "blocker": ("ˈblɑːkər", "ˈblɒkə"),
    "dependency": ("dɪˈpendənsi", "dɪˈpendənsi"), "mitigate": ("ˈmɪtɪɡeɪt", "ˈmɪtɪɡeɪt"),
    "contingency": ("kənˈtɪndʒənsi", "kənˈtɪndʒənsi"), "workaround": ("ˈwɜːrkəraʊnd", "ˈwɜːkəraʊnd"),
    "concern": ("kənˈsɜːrn", "kənˈsɜːn"), "issues": ("ˈɪʃuːz", "ˈɪʃuːz"),
    "compromise": ("ˈkɑːmprəmaɪz", "ˈkɒmprəmaɪz"), "ground": ("ɡraʊnd", "ɡraʊnd"),
    "figure": ("ˈfɪɡjər", "ˈfɪɡə"), "bandwidth": ("ˈbændwɪdθ", "ˈbændwɪdθ"),
    "discussed": ("dɪˈskʌst", "dɪˈskʌst"), "further": ("ˈfɜːrðər", "ˈfɜːðə"),
    "kindly": ("ˈkaɪndli", "ˈkaɪndli"), "chase": ("tʃeɪs", "tʃeɪs"),
    "nudge": ("nʌdʒ", "nʌdʒ"), "flagged": ("flæɡd", "flæɡd"),
    "attached": ("əˈtætʃt", "əˈtætʃt"), "attachment": ("əˈtætʃmənt", "əˈtætʃmənt"),
    "forward": ("ˈfɔːrwərd", "ˈfɔːwəd"), "below": ("bɪˈloʊ", "bɪˈləʊ"),
    "above": ("əˈbʌv", "əˈbʌv"), "short": ("ʃɔːrt", "ʃɔːt"),
    "long": ("lɔːŋ", "lɒŋ"), "quick": ("kwɪk", "kwɪk"),
    "slow": ("sloʊ", "sləʊ"), "high": ("haɪ", "haɪ"),
    "low": ("loʊ", "ləʊ"), "big": ("bɪɡ", "bɪɡ"),
    "small": ("smɔːl", "smɔːl"), "true": ("truː", "truː"),
    "false": ("fɔːls", "fɔːls"), "whole": ("hoʊl", "həʊl"),
    "half": ("hæf", "hɑːf"), "enough": ("ɪˈnʌf", "ɪˈnʌf"),
    "together": ("təˈɡeðər", "təˈɡeðə"), "instead": ("ɪnˈsted", "ɪnˈsted"),
    "rather": ("ˈræðər", "ˈrɑːðə"), "whether": ("ˈweðər", "ˈweðə"),
    "though": ("ðoʊ", "ðəʊ"), "although": ("ɔːlˈðoʊ", "ɔːlˈðəʊ"),
    "unless": ("ənˈles", "ənˈles"), "except": ("ɪkˈsept", "ɪkˈsept"),
    "including": ("ɪnˈkluːdɪŋ", "ɪnˈkluːdɪŋ"), "plus": ("plʌs", "plʌs"),
    "minus": ("ˈmaɪnəs", "ˈmaɪnəs"), "versus": ("ˈvɜːrsəs", "ˈvɜːsəs"),
    "named": ("neɪmd", "neɪmd"), "stated": ("ˈsteɪtɪd", "ˈsteɪtɪd"),
    "agreed": ("əˈɡriːd", "əˈɡriːd"), "signed": ("saɪnd", "saɪnd"),
    "written": ("ˈrɪtn", "ˈrɪtn"), "verbal": ("ˈvɜːrbl", "ˈvɜːbl"),
    "oral": ("ˈɔːrəl", "ˈɔːrəl"), "internal": ("ɪnˈtɜːrnl", "ɪnˈtɜːnl"),
    "external": ("ɪkˈstɜːrnl", "ɪkˈstɜːnl"), "official": ("əˈfɪʃl", "əˈfɪʃl"),
    "unofficial": ("ˌʌnəˈfɪʃl", "ˌʌnəˈfɪʃl"),
    "40hq": ("ˌfɔːrti eɪtʃ ˈkjuː", "ˌfɔːti eɪtʃ ˈkjuː"),
    "20gp": ("ˌtwenti dʒiː ˈpiː", "ˌtwenti dʒiː ˈpiː"),
    "8d": ("eɪt ˈdiː", "eɪt ˈdiː"),
    "papers": ("ˈpeɪpərz", "ˈpeɪpəz"), "promise": ("ˈprɑːmɪs", "ˈprɒmɪs"),
    "putaway": ("ˈpʊtəweɪ", "ˈpʊtəweɪ"), "fill": ("fɪl", "fɪl"),
    "label": ("ˈleɪbl", "ˈleɪbl"), "charge": ("tʃɑːrdʒ", "tʃɑːdʒ"),
    "soft": ("sɔːft", "sɒft"), "allocate": ("ˈæləkeɪt", "ˈæləkeɪt"),
    "hard": ("hɑːrd", "hɑːd"), "walk": ("wɔːk", "wɔːk"),
    "shift": ("ʃɪft", "ʃɪft"), "form": ("fɔːrm", "fɔːm"),
    "statement": ("ˈsteɪtmənt", "ˈsteɪtmənt"), "pass": ("pæs", "pɑːs"),
    "admission": ("ədˈmɪʃn", "ədˈmɪʃn"), "liquidated": ("ˈlɪkwɪdeɪtɪd", "ˈlɪkwɪdeɪtɪd"),
    "prior": ("ˈpraɪər", "ˈpraɪə"), "consular": ("ˈkɑːnsələr", "ˈkɒnsjələ"),
    "holding": ("ˈhoʊldɪŋ", "ˈhəʊldɪŋ"), "want": ("wɑːnt", "wɒnt"),
    "channel": ("ˈtʃænl", "ˈtʃænl"), "red": ("red", "red"),
    "passes": ("ˈpæsɪz", "ˈpɑːsɪz"), "documentary": ("ˌdɑːkjəˈmentəri", "ˌdɒkjəˈmentəri"),
    "latest": ("ˈleɪtɪst", "ˈleɪtɪst"), "110": ("wʌn ˈhʌndrəd ən ˈten", "wʌn ˈhʌndrəd ən ˈten"),
    "currency": ("ˈkɜːrənsi", "ˈkʌrənsi"), "covering": ("ˈkʌvərɪŋ", "ˈkʌvərɪŋ"),
    "bounce": ("baʊns", "baʊns"), "information": ("ˌɪnfərˈmeɪʃn", "ˌɪnfəˈmeɪʃn"),
    "law": ("lɔː", "lɔː"), "impact": ("ˈɪmpækt", "ˈɪmpækt"),
    "parts": ("pɑːrts", "pɑːts"), "precedent": ("ˈpresɪdənt", "ˈpresɪdənt"),
    "markup": ("ˈmɑːrkʌp", "ˈmɑːkʌp"), "proceed": ("prəˈsiːd", "prəˈsiːd"),
    "noted": ("ˈnoʊtɪd", "ˈnəʊtɪd"), "hear": ("hɪr", "hɪə"),
    "news": ("nuːz", "njuːz"), "away": ("əˈweɪ", "əˈweɪ"),
    "sealed": ("siːld", "siːld"), "evaluation": ("ɪˌvæljuˈeɪʃn", "ɪˌvæljuˈeɪʃn"),
    "budgetary": ("ˈbʌdʒɪteri", "ˈbʌdʒɪtəri"), "ballpark": ("ˈbɔːlpɑːrk", "ˈbɔːlpɑːk"),
    "sharpen": ("ˈʃɑːrpən", "ˈʃɑːpən"), "bit": ("bɪt", "bɪt"),
    "rich": ("rɪtʃ", "rɪtʃ"), "meet": ("miːt", "miːt"),
    "teardown": ("ˈterdaʊn", "ˈteədaʊn"), "break": ("breɪk", "breɪk"),
    "acknowledgment": ("əkˈnɑːlɪdʒmənt", "əkˈnɒlɪdʒmənt"),
    "restocking": ("ˌriːˈstɑːkɪŋ", "ˌriːˈstɒkɪŋ"), "incoming": ("ˈɪnkʌmɪŋ", "ˈɪnkʌmɪŋ"),
    "concession": ("kənˈseʃn", "kənˈseʃn"), "deviation": ("ˌdiːviˈeɪʃn", "ˌdiːviˈeɪʃn"),
    "containment": ("kənˈteɪnmənt", "kənˈteɪnmənt"), "root": ("ruːt", "ruːt"),
    "corrective": ("kəˈrektɪv", "kəˈrektɪv"), "chargeback": ("ˈtʃɑːrdʒbæk", "ˈtʃɑːdʒbæk"),
    "sort": ("sɔːrt", "sɔːt"), "match": ("mætʃ", "mætʃ"),
    "onboarding": ("ˈɑːnbɔːrdɪŋ", "ˈɒnbɔːdɪŋ"), "diligence": ("ˈdɪlɪdʒəns", "ˈdɪlɪdʒəns"),
    "social": ("ˈsoʊʃl", "ˈsəʊʃl"), "minerals": ("ˈmɪnərəlz", "ˈmɪnərəlz"),
    "ethical": ("ˈeθɪkl", "ˈeθɪkl"), "analysis": ("əˈnæləsɪs", "əˈnæləsɪs"),
    "maverick": ("ˈmævərɪk", "ˈmævərɪk"), "kanban": ("ˈkænbæn", "ˈkænbæn"),
    "drawing": ("ˈdrɔːɪŋ", "ˈdrɔːɪŋ"), "nearshoring": ("ˈnɪrʃɔːrɪŋ", "ˈnɪəʃɔːrɪŋ"),
    "offshoring": ("ˈɔːfʃɔːrɪŋ", "ˈɒfʃɔːrɪŋ"), "reshoring": ("ˈriːʃɔːrɪŋ", "ˈriːʃɔːrɪŋ"),
    "diversification": ("daɪˌvɜːrsɪfɪˈkeɪʃn", "daɪˌvɜːsɪfɪˈkeɪʃn"),
    "rolling": ("ˈroʊlɪŋ", "ˈrəʊlɪŋ"), "frozen": ("ˈfroʊzn", "ˈfrəʊzn"),
    "horizon": ("həˈraɪzn", "həˈraɪzn"), "reservation": ("ˌrezərˈveɪʃn", "ˌrezəˈveɪʃn"),
    "quite": ("kwaɪt", "kwaɪt"), "sure": ("ʃʊr", "ʃɔː"),
    "help": ("help", "help"), "understand": ("ˌʌndərˈstænd", "ˌʌndəˈstænd"),
    "worst": ("wɜːrst", "wɜːst"), "delta": ("ˈdeltə", "ˈdeltə"),
    "lots": ("lɑːts", "lɒts"), "incumbent": ("ɪnˈkʌmbənt", "ɪnˈkʌmbənt"),
    "qualification": ("ˌkwɑːlɪfɪˈkeɪʃn", "ˌkwɒlɪfɪˈkeɪʃn"),
    "disqualify": ("dɪsˈkwɑːlɪfaɪ", "dɪsˈkwɒlɪfaɪ"), "probation": ("proʊˈbeɪʃn", "prəˈbeɪʃn"),
    "exit": ("ˈeksɪt", "ˈeksɪt"), "commitment": ("kəˈmɪtmənt", "kəˈmɪtmənt"),
    "increase": ("ˈɪnkriːs", "ˈɪnkriːs"), "surprises": ("sərˈpraɪzɪz", "səˈpraɪzɪz"),
    "moves": ("muːvz", "muːvz"), "tower": ("ˈtaʊər", "ˈtaʊə"),
    "lane": ("leɪn", "leɪn"), "mode": ("moʊd", "məʊd"),
    "project": ("ˈprɑːdʒekt", "ˈprɒdʒekt"), "berth": ("bɜːrθ", "bɜːθ"),
    "combined": ("kəmˈbaɪnd", "kəmˈbaɪnd"), "rohs": ("ˌɑːr oʊ eɪtʃ ˈes", "ˌɑː əʊ eɪtʃ ˈes"),
    "way": ("weɪ", "weɪ"), "linked": ("lɪŋkt", "lɪŋkt"),
    "sheet": ("ʃiːt", "ʃiːt"), "works": ("wɜːrks", "wɜːks"),
    "dead": ("ded", "ded"), "through": ("θruː", "θruː"),
    "carry": ("ˈkæri", "ˈkæri"), "hand": ("hænd", "hænd"),
    "top": ("tɑːp", "tɒp"), "flat": ("flæt", "flæt"),
    "rack": ("ræk", "ræk"), "phase": ("feɪz", "feɪz"),
    "punch": ("pʌntʃ", "pʌntʃ"), "procurement": ("prəˈkjʊrmənt", "prəˈkjʊəmənt"),
})


def wrap_ipa(s: str) -> str:
    s = (s or "").strip()
    if not s:
        return ""
    if not s.startswith("/"):
        s = "/" + s
    if not s.endswith("/"):
        s = s + "/"
    return s


def spell_abbr(token: str) -> tuple[str, str]:
    letters = [c for c in token.upper() if c.isalpha()]
    if not letters:
        return "", ""
    us_parts, uk_parts = [], []
    n = len(letters)
    for i, ch in enumerate(letters):
        us = LETTER_US.get(ch, ch.lower())
        uk = LETTER_UK.get(ch, ch.lower())
        if i == n - 1 or n == 1:
            us_parts.append("ˈ" + us.lstrip("ˈˌ"))
            uk_parts.append("ˈ" + uk.lstrip("ˈˌ"))
        elif i == 0 and n >= 3:
            us_parts.append("ˌ" + us.lstrip("ˈˌ"))
            uk_parts.append("ˌ" + uk.lstrip("ˈˌ"))
        else:
            us_parts.append(us.lstrip("ˈˌ"))
            uk_parts.append(uk.lstrip("ˈˌ"))
    return " ".join(us_parts), " ".join(uk_parts)


SLASH_ABBR = {"L/C", "B/L", "T/T", "D/P", "D/A", "O/A", "C/O", "P/L", "S/O", "D/O"}


def is_abbr_token(tok: str) -> bool:
    t = tok.strip(".,;:()[]")
    if t in SLASH_ABBR:
        return True
    if re.fullmatch(r"[A-Z]{2,8}(?:/[A-Z]{1,8})?", t):
        return True
    if re.fullmatch(r"[A-Z](?:/[A-Z])+", t):
        return True
    letters = re.sub(r"[^A-Za-z]", "", t)
    uppers = re.sub(r"[^A-Z]", "", t)
    if 2 <= len(letters) <= 8 and len(uppers) >= 2 and len(uppers) >= len(letters) - 1:
        return True
    return False


def lookup_word(tok: str) -> tuple[str, str] | None:
    raw = tok.strip(".,;:()[]\"'")
    if not raw:
        return None
    if is_abbr_token(raw):
        return spell_abbr(raw)
    key = raw.lower().rstrip("%")
    if key in WORD_IPA:
        return WORD_IPA[key]
    if re.fullmatch(r"\d+[a-z]+", key) and key in WORD_IPA:
        return WORD_IPA[key]
    if "-" in raw:
        parts = [lookup_word(p) for p in raw.split("-")]
        if all(parts):
            return (" ".join(p[0] for p in parts), " ".join(p[1] for p in parts))
    return None


def compose_ipa(phrase: str) -> tuple[str, str]:
    tokens = [t for t in re.split(r"\s+", phrase.strip()) if t]
    us_parts, uk_parts = [], []
    for tok in tokens:
        got = lookup_word(tok)
        if not got:
            return "", ""
        us_parts.append(got[0])
        uk_parts.append(got[1])
    return wrap_ipa(" ".join(us_parts)), wrap_ipa(" ".join(uk_parts))


def slug(word: str) -> str:
    s = re.sub(r"[^a-z0-9]+", "-", word.strip().lower()).strip("-")
    return s or "term"


def pron_note(us: str, uk: str) -> str:
    if us and uk and us != uk:
        return f"美音 {us}，英音 {uk}。"
    return ""


def load_parts() -> list[tuple]:
    rows: list[tuple] = []
    for name in (
        "scm_procurement",
        "scm_logistics",
        "scm_warehouse",
        "scm_customs",
        "scm_trade",
        "scm_contract",
        "scm_email",
    ):
        path = ROOT / "tools" / f"{name}.py"
        spec = importlib.util.spec_from_file_location(name, path)
        mod = importlib.util.module_from_spec(spec)
        assert spec.loader
        spec.loader.exec_module(mod)
        rows.extend(mod.ENTRIES)
    return rows


def build_words(rows: list[tuple]) -> list[dict]:
    seen_ids: dict[str, int] = {}
    seen_word: set[str] = set()
    out: list[dict] = []
    missing = 0
    for row in rows:
        code, word, pos, meaning, colo, example, us, uk, scenario = row
        word = word.strip()
        key = word.lower()
        if key in seen_word:
            continue
        seen_word.add(key)
        lid, lname = LIST_BY_CODE[code]
        us, uk = (us or "").strip(), (uk or "").strip()
        if not us or not uk:
            cu, ck = compose_ipa(word)
            us = wrap_ipa(us) or cu
            uk = wrap_ipa(uk) or ck
        else:
            us, uk = wrap_ipa(us), wrap_ipa(uk)
        if not us:
            missing += 1
        sid = "scm-" + slug(word)
        if sid in seen_ids:
            seen_ids[sid] += 1
            sid = f"{sid}-{seen_ids[sid]}"
        else:
            seen_ids[sid] = 1
        out.append(
            {
                "id": sid,
                "listId": lid,
                "word": word,
                "pos": pos,
                "meaning": meaning.strip(),
                "collocation": colo.strip(),
                "example": example.strip(),
                "scenario": (scenario or lname).strip(),
                "ipaUs": us,
                "ipaUk": uk or us,
                "syllables": "",
                "pronNote": pron_note(us, uk or us),
            }
        )
    print("unique", len(out), "missing_ipa", missing)
    return out


def main() -> None:
    rows = load_parts()
    words = build_words(rows)
    lists = [{"id": lid, "name": name} for _, lid, name in LISTS]
    counts = defaultdict(int)
    for w in words:
        counts[w["listId"]] += 1
    payload = (
        "(function (global) {\n"
        "  'use strict';\n"
        "  const SpeakDeck = (global.SpeakDeck = global.SpeakDeck || {});\n"
        "  SpeakDeck.VOCAB_LISTS = "
        + json.dumps(lists, ensure_ascii=False, separators=(",", ":"))
        + ";\n"
        "  SpeakDeck.VOCAB_WORDS = "
        + json.dumps(words, ensure_ascii=False, separators=(",", ":"))
        + ";\n"
        "})(window);\n"
    )
    OUT_JS.write_text(payload, encoding="utf-8")
    print("wrote", OUT_JS, "bytes", OUT_JS.stat().st_size, dict(counts))


if __name__ == "__main__":
    main()
