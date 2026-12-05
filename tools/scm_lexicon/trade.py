# -*- coding: utf-8 -*-
from ._base import E

L = "list-trade"

ENTRIES = [
    E("Incoterms", L, "名词", "国际贸易术语", "Incoterms 2020; agree Incoterms", "Agree Incoterms before fixing freight and insurance."),
    E("FOB", L, "缩写", "装运港船上交货", "FOB Shanghai; FOB port", "We buy FOB and book ocean freight ourselves."),
    E("CIF", L, "缩写", "成本加保险费运费", "CIF price; CIF destination", "Seller quoted CIF including marine insurance."),
    E("CFR", L, "缩写", "成本加运费", "CFR terms; CFR port", "CFR terms exclude insurance from the seller."),
    E("EXW", L, "缩写", "工厂交货", "EXW factory; EXW collection", "Buyer arranges pickup under EXW."),
    E("DAP", L, "缩写", "目的地交货", "DAP door; DAP incoterm", "We sell DAP to simplify customer receiving."),
    E("DDP", L, "缩写", "完税后交货", "DDP delivery; DDP import clearance", "DDP shifts import duty risk to the seller."),
    E("FCA", L, "缩写", "货交承运人", "FCA terminal; FCA named place", "FCA works well for air and LCL."),
    E("letter of credit", L, "名词", "信用证", "L/C at sight; irrevocable L/C", "Open an irrevocable letter of credit before production."),
    E("L/C", L, "缩写", "信用证", "confirm an L/C; L/C discrepancy", "The bank noted an L/C discrepancy on description."),
    E("bill of exchange", L, "名词", "汇票", "draft; sight draft", "They payable via sight draft under the contract."),
    E("documentary collection", L, "名词", "跟单托收", "D/P; D/A collection", "We used documentary collection for a trusted buyer."),
    E("D/P", L, "缩写", "付款交单", "D/P terms; documents against payment", "Release documents only under D/P."),
    E("D/A", L, "缩写", "承兑交单", "D/A terms; documents against acceptance", "D/A increases counterparty risk."),
    E("remittance", L, "名词", "汇款", "T/T remittance; advance remittance", "Advance remittance triggers production slot."),
    E("T/T", L, "缩写", "电汇", "T/T payment; T/T in advance", "They paid thirty percent by T/T in advance."),
    E("trade finance", L, "名词", "贸易融资", "trade finance facility; supply chain finance", "Trade finance covers working capital gap."),
    E("supply chain finance", L, "名词", "供应链融资", "SCF program; reverse factoring", "SCF extended supplier payment terms safely."),
    E("export credit", L, "名词", "出口信贷", "export credit agency; ECA cover", "ECA cover enabled the megaproject shipment."),
    E("ECA", L, "缩写", "出口信贷机构", "ECA guarantee; ECA approval", "ECA approval is pending environmental review."),
    E("open account", L, "名词", "赊销", "open account terms; sell on open account", "We sell on open account only after credit check."),
    E("counterparty", L, "名词", "交易对手", "creditworthy counterparty; counterparty risk", "Counterparty risk rose after the restructuring."),
    E("hedging", L, "名词", "对冲", "FX hedging; hedge exposure", "Hedge FX exposure on large euro purchases."),
    E("FX exposure", L, "名词", "外汇敞口", "natural hedge; FX exposure report", "Report FX exposure monthly to treasury."),
    E("pro forma invoice", L, "名词", "形式发票", "pro-forma; pro forma for customs", "Send a pro forma invoice for import license."),
    E("commercial invoice", L, "名词", "商业发票", "invoice value; commercial invoice details", "Commercial invoice must match the L/C."),
    E("packing list", L, "名词", "装箱单", "detailed packing list; packing list weight", "Packing list weights must match the B/L."),
    E("insurance certificate", L, "名词", "保险凭证", "marine insurance; insurance certificate", "Insurance certificate covers all risks per contract."),
    E("free trade zone", L, "名词", "自由贸易区", "FTZ; zone processing", "Process in the free trade zone to defer duty."),
    E("FTZ", L, "缩写", "自由贸易区", "FTZ operator; FTZ admission", "FTZ admission requires prior filing."),
    E("re-export", L, "动词", "再出口", "re-export permit; re-export declaration", "We will re-export the units after rework."),
]