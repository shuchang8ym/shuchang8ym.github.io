# -*- coding: utf-8 -*-
from ._base import E

L = "list-email"

ENTRIES = [
    E("please find attached", L, "短语", "请查收附件", "please find attached; attached please find", "Please find attached the revised quotation."),
    E("as per", L, "短语", "依照；按照", "as per our discussion; as per contract", "As per our call, we will ship on Friday."),
    E("follow up", L, "动词短语", "跟进", "follow up on; follow-up email", "I will follow up once customs clears the lot."),
    E("kindly", L, "副词", "请（礼貌）", "kindly confirm; kindly advise", "Kindly confirm receipt of this message."),
    E("acknowledge receipt", L, "动词短语", "确认收到", "acknowledge receipt of; please acknowledge", "Please acknowledge receipt of the PO."),
    E("for your reference", L, "短语", "供您参考", "FYR; for your reference", "For your reference, ETA is still May twelfth."),
    E("per our conversation", L, "短语", "正如我们沟通的那样", "per our call; per our meeting", "Per our conversation, payment will be net forty-five."),
    E("circulate", L, "动词", "传阅；分发", "circulate for review; circulate the deck", "I will circulate the minutes by EOD."),
    E("EOD", L, "缩写", "当日下班前", "by EOD; EOD today", "Send the tracker update by EOD Frankfurt time."),
    E("COB", L, "缩写", "当日收盘前", "by COB; COB Friday", "Need your approval by COB tomorrow."),
    E("action item", L, "名词", "行动项", "action items; open action item", "Action items are listed in the table below."),
    E("loop in", L, "动词短语", "拉某人进群/邮件", "loop in finance; loop someone in", "Loop in procurement on the schedule risk."),
    E("touch base", L, "动词短语", "简短沟通", "touch base next week; quick touch base", "Let us touch base after the supplier audit."),
    E("align on", L, "动词短语", "就…达成一致", "align on timeline; align on scope", "Can we align on cut-off times before Friday?"),
    E("reach out", L, "动词短语", "联系", "reach out to; feel free to reach out", "I will reach out to the forwarder for status."),
    E("escalate", L, "动词", "升级处理", "escalate to management; escalate the issue", "We may escalate if clearance slips again."),
    E("appreciate your prompt response", L, "短语", "感谢尽快回复", "prompt reply appreciated", "We appreciate your prompt response on the discrepancy."),
    E("look forward to", L, "动词短语", "期待", "look forward to hearing; look forward to your feedback", "I look forward to your confirmation."),
    E("please advise", L, "短语", "请告知", "please advise status; kindly advise", "Please advise whether we should roll the booking."),
    E("at your earliest convenience", L, "短语", "在您方便时尽早", "earliest convenience; when convenient", "Reply at your earliest convenience with the AWB."),
    E("with regard to", L, "短语", "关于", "with regard to shipment; regarding", "With regard to invoice 8842, see comments below."),
    E("inquiry", L, "名词", "询问", "general inquiry; status inquiry", "This email is a status inquiry on lot 2210."),
    E("discrepancy", L, "名词", "差异；不符", "invoice discrepancy; quantity discrepancy", "We found a quantity discrepancy at receiving."),
    E("clarification", L, "名词", "澄清", "seek clarification; need clarification", "We need clarification on the HS description."),
    E("per attached", L, "短语", "如附件所示", "per the attachment; see attached", "Pricing is per attached breakdown."),
    E("bullet points below", L, "短语", "如下要点", "summarized below; bullets below", "Key updates are in the bullet points below."),
    E("best regards", L, "短语", "此致敬礼（邮件结尾）", "kind regards; best regards", "Best regards, and thank you for the support."),
    E("dear team", L, "短语", "各位同事（抬头）", "dear all; hi team", "Dear team, please see the routing change."),
    E("cc", L, "缩写", "抄送", "cc finance; copied on email", "I cc procurement for visibility."),
    E("thread", L, "名词", "邮件线程", "email thread; continue the thread", "Continuing the thread on delayed containers."),
]