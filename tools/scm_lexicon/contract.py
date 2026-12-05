# -*- coding: utf-8 -*-
from ._base import E

L = "list-contract"

ENTRIES = [
    E("contract", L, "名词", "合同", "master contract; sign the contract", "Legal circulated the draft contract this morning."),
    E("agreement", L, "名词", "协议", "framework agreement; mutual agreement", "We need a framework agreement before pilot orders."),
    E("clause", L, "名词", "条款", "indemnity clause; force majeure clause", "Negotiate the liability cap clause carefully."),
    E("warranty", L, "名词", "质保；担保", "warranty period; extended warranty", "Warranty covers defects for twelve months."),
    E("liability", L, "名词", "责任", "limit of liability; joint liability", "We capped liability at contract value."),
    E("indemnity", L, "名词", "赔偿", "indemnify; indemnity obligation", "Supplier must indemnify us for IP infringement."),
    E("breach", L, "名词", "违约", "material breach; breach notice", "Late delivery may constitute material breach."),
    E("termination", L, "名词", "终止", "terminate for convenience; termination notice", "Either party may terminate with ninety days notice."),
    E("force majeure", L, "名词", "不可抗力", "force majeure event; FM notice", "Port closure qualifies as force majeure."),
    E("governing law", L, "名词", "适用法律", "governing law clause; jurisdiction", "Governing law is English law per the MSA."),
    E("jurisdiction", L, "名词", "管辖权", "exclusive jurisdiction; arbitration seat", "Parties agreed arbitration in Singapore."),
    E("arbitration", L, "名词", "仲裁", "ICC arbitration; arbitration clause", "Disputes go to arbitration before litigation."),
    E("confidentiality", L, "名词", "保密", "NDA; confidentiality obligation", "Sign the NDA before sharing BOM details."),
    E("NDA", L, "缩写", "保密协议", "mutual NDA; NDA term", "NDA survives termination for five years."),
    E("MSA", L, "缩写", "主服务协议", "MSA schedule; under the MSA", "SOW references the signed MSA."),
    E("SOW", L, "缩写", "工作说明书", "statement of work; SOW milestone", "SOW defines deliverables and acceptance."),
    E("acceptance", L, "名词", "验收", "acceptance criteria; user acceptance", "Payment ties to acceptance test results."),
    E("milestone", L, "名词", "里程碑", "payment milestone; milestone delivery", "Invoice after each milestone delivery."),
    E("penalty", L, "名词", "罚金", "late penalty; liquidated damages", "Late penalty is zero point five percent per week."),
    E("liquidated damages", L, "名词", "约定损害赔偿金", "LD clause; LD cap", "LD cap is ten percent of order value."),
    E("change order", L, "名词", "变更单", "CO approval; scope change order", "No work starts without a signed change order."),
    E("amendment", L, "名词", "修正案", "contract amendment; first amendment", "Issue amendment two for extended volume."),
    E("assignment", L, "名词", "转让", "assignment clause; assign rights", "Assignment requires prior written consent."),
    E("subcontract", L, "动词", "分包", "subcontract without consent; approved subcontractor", "You may not subcontract critical processes."),
    E("intellectual property", L, "名词", "知识产权", "IP ownership; background IP", "Foreground IP belongs to the customer."),
    E("exclusivity", L, "名词", "独家", "exclusive supply; exclusivity period", "Exclusivity lasts twelve months in EMEA."),
    E("non-compete", L, "名词", "竞业限制", "non-compete clause; non-compete period", "Non-compete applies to key engineers only."),
    E("audit rights", L, "名词", "审计权", "audit rights clause; on-site audit", "We reserve audit rights with reasonable notice."),
    E("representations and warranties", L, "名词", "陈述与保证", "reps and warranties; warranty disclaimer", "Reps and warranties survive closing."),
    E("entire agreement", L, "名词", "完整协议条款", "entire agreement clause; integration clause", "Entire agreement supersedes prior emails."),
    E("counterpart", L, "名词", "签约方；副本签署", "execute in counterparts; counterparty signature", "Sign counterparts by electronic signature."),
]