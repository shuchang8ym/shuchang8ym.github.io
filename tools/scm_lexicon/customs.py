# -*- coding: utf-8 -*-
from ._base import E

L = "list-customs"

ENTRIES = [
    E("customs", L, "名词", "海关", "customs authority; customs examination", "Customs selected our container for inspection."),
    E("clearance", L, "名词", "清关", "customs clearance; expedited clearance", "Clearance delayed missing origin certificate."),
    E("declaration", L, "名词", "申报", "customs declaration; import declaration", "File the declaration before cargo arrival."),
    E("tariff", L, "名词", "关税税率", "import tariff; tariff schedule", "New tariff rates apply from next Monday."),
    E("duty", L, "名词", "关税", "import duty; duty exemption", "Duty is payable before goods release."),
    E("HS code", L, "名词", "协调制度编码", "HS classification; HS code lookup", "Confirm the HS code with your broker."),
    E("broker", L, "名词", "报关行", "customs broker; licensed broker", "Our broker lodged the entry yesterday."),
    E("import license", L, "名词", "进口许可证", "import permit; license validity", "Obtain the import license before shipping."),
    E("export license", L, "名词", "出口许可证", "export control; export license", "Export license is required for dual-use items."),
    E("certificate of origin", L, "名词", "原产地证", "preferential CO; Form A", "Attach certificate of origin for FTA benefit."),
    E("FTA", L, "缩写", "自由贸易协定", "FTA qualification; FTA savings", "FTA savings depend on regional value content."),
    E("valuation", L, "名词", "海关估价", "customs valuation; transaction value", "Customs challenged our transfer pricing valuation."),
    E("bond", L, "名词", "保证金；海关担保", "customs bond; continuous bond", "A continuous bond covers multiple entries."),
    E("bonded", L, "形容词", "保税的", "bonded goods; bonded factory", "Bonded status defers duty until withdrawal."),
    E("quarantine inspection", L, "名词", "检验检疫", "CIQ inspection; quarantine release", "Quarantine inspection cleared the produce."),
    E("AEO", L, "缩写", "经认证的经营者", "AEO status; AEO mutual recognition", "AEO status speeds up clearance at partner ports."),
    E("sanction", L, "名词", "制裁", "sanctions screening; sanctioned party", "Sanctions screening flagged a consignee match."),
    E("embargo", L, "名词", "禁运", "trade embargo; embargoed country", "We cannot ship to an embargoed destination."),
    E("denied party", L, "名词", "受限方", "denied party screening; DPL hit", "Denied party screening is mandatory pre-shipment."),
    E("dual-use", L, "形容词", "军民两用的", "dual-use goods; export control", "Dual-use classification triggers extra licenses."),
    E("compliance", L, "名词", "合规", "trade compliance; compliance program", "Trade compliance owns classification updates."),
    E("harmonized code", L, "名词", "协调编码", "harmonized tariff; code ruling", "Request a binding code ruling if unclear."),
    E("anti-dumping", L, "名词", "反倾销", "AD duty; anti-dumping margin", "Anti-dumping duty applies to this HS line."),
    E("countervailing duty", L, "名词", "反补贴税", "CVD; countervailing investigation", "CVD may apply on subsidized imports."),
    E("drawback", L, "名词", "关税退还", "duty drawback; drawback claim", "File drawback after re-export with proof."),
    E("temporary import", L, "名词", "暂时进口", "ATA carnet; temporary admission", "Use temporary import for trade-show gear."),
    E("CITES", L, "缩写", "濒危物种贸易公约", "CITES permit; CITES species", "CITES permit is required for ivory substitutes."),
    E("inspection lot", L, "名词", "查验批次", "customs hold; inspection release", "Inspection lot released after document review."),
]