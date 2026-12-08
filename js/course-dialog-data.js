(function (global) {
  'use strict';

  const SpeakDeck = (global.SpeakDeck = global.SpeakDeck || {});

  SpeakDeck.DIALOG_SCENES = [
    {
      id: 'dlg-otif',
      title: '催交期',
      role: '海外工厂销售 Chen',
      goal: '问清延误原因和新出厂日，并敲定补救。',
      minutes: 4,
      turns: 4,
      scenario: '交期履约',
      opening: {
        en: 'Hi, this is Chen from the factory. How can I help?',
        zh: '你好，我是工厂的 Chen。有什么可以帮你？'
      },
      steps: [
        {
          id: 's1',
          hintZh: '说明订单晚了，询问新的出厂日。',
          sample: "The PO is late. What's the new ex-factory date?",
          sampleZh: '这张 PO 晚了。新的出厂日是哪天？',
          intents: [
            { id: 'ask_delay', keywords: ['late', 'delay', 'behind', 'when', 'date', 'ready', 'ship', 'otif', 'ex-factory', 'ex factory', 'new'] },
            { id: 'greeting', keywords: ['hi', 'hello', 'hey'] }
          ],
          replies: {
            ask_delay: {
              en: "We're three days behind on materials. New ex-factory is Thursday.",
              zh: '原料晚了三天。新的出厂日是周四。'
            },
            greeting: {
              en: 'Hi. Are you calling about the shipment date?',
              zh: '你好。你是来问出货日的吗？'
            },
            fallback: {
              en: "Sorry, I didn't catch that. Could you ask about the new ship date?",
              zh: '没听清。请用英语问新的出货日。'
            }
          },
          next: { ask_delay: 's2', greeting: 's1', fallback: 's1' },
          advanceOn: ['ask_delay']
        },
        {
          id: 's2',
          hintZh: '追问原因，并点出 OTIF 会受影响。',
          sample: 'Why the delay? This will miss our OTIF.',
          sampleZh: '为什么延误？这会打掉我们的 OTIF。',
          intents: [
            { id: 'ask_why', keywords: ['why', 'reason', 'cause', 'otif', 'miss', 'impact', 'material', 'resin'] }
          ],
          replies: {
            ask_why: {
              en: 'The resin supplier slipped. We can air the first twenty percent if you cover the delta.',
              zh: '树脂供应商晚了。如果价差你来担，我们可以空运前 20%。'
            },
            fallback: {
              en: "Could you ask why it's late, or mention OTIF?",
              zh: '请追问延误原因，或提到 OTIF。'
            }
          },
          next: { ask_why: 's3', fallback: 's2' },
          advanceOn: ['ask_why']
        },
        {
          id: 's3',
          hintZh: '决定是否空运，并问运费谁承担。',
          sample: 'Air the first twenty percent. Who covers the air freight?',
          sampleZh: '前 20% 走空运。空运费谁承担？',
          intents: [
            { id: 'air', keywords: ['air', 'freight', 'cover', 'split', 'pay', 'cost', 'twenty', 'percent', 'approve'] }
          ],
          replies: {
            air: {
              en: "If you approve today, we split the air cost fifty-fifty. I'll send the revised ASN tonight.",
              zh: '你今天批准的话，空运费五五分。今晚我发修订 ASN。'
            },
            fallback: {
              en: 'Do you want to air part of the order, and who pays?',
              zh: '要不要空运一部分？运费谁出？'
            }
          },
          next: { air: 's4', fallback: 's3' },
          advanceOn: ['air']
        },
        {
          id: 's4',
          hintZh: '要求书面确认新日期和 ASN。',
          sample: 'Please send the revised ASN and the new date in writing.',
          sampleZh: '请把修订 ASN 和新日期书面发我。',
          intents: [
            { id: 'confirm', keywords: ['asn', 'writing', 'email', 'confirm', 'date', 'send', 'tonight', 'written'] }
          ],
          replies: {
            confirm: {
              en: "Got it. I'll email the ASN and Thursday ex-factory before close of business.",
              zh: '收到。下班前我会邮件发出 ASN 和周四出厂日。'
            },
            fallback: {
              en: 'Please ask me to confirm the ASN and the new date in writing.',
              zh: '请要求我书面确认 ASN 和新日期。'
            }
          },
          next: { confirm: 'end', fallback: 's4' },
          advanceOn: ['confirm']
        }
      ]
    },
    {
      id: 'dlg-rfq',
      title: '询价回复',
      role: '供应商客户经理 Lisa',
      goal: '把数量、条款和降本目标讲清楚，并要到报价时间。',
      minutes: 4,
      turns: 4,
      scenario: '采购询价',
      opening: {
        en: 'This is Lisa. We got your RFQ. What is the target?',
        zh: '我是 Lisa。收到你们的询价了。目标是什么？'
      },
      steps: [
        {
          id: 's1',
          hintZh: '报数量、规格，并给出报价截止日。',
          sample: "It's twenty thousand units, same spec. Need the quote by Friday.",
          sampleZh: '两万件，规格和上季一样，周五前要报价。',
          intents: [
            { id: 'volume', keywords: ['thousand', 'units', 'volume', 'spec', 'same', 'friday', 'quote', 'rfq', 'target'] },
            { id: 'greeting', keywords: ['hi', 'hello', 'hey'] }
          ],
          replies: {
            volume: {
              en: 'Twenty thousand, same spec. Should I include tooling amortization?',
              zh: '两万件，同规格。要不要把模具摊销算进去？'
            },
            greeting: {
              en: 'Hi. Can you share volume and the quote deadline?',
              zh: '你好。请说数量和报价截止日。'
            },
            fallback: {
              en: 'Please share the volume, spec, and when you need the quote.',
              zh: '请说明数量、规格，以及何时需要报价。'
            }
          },
          next: { volume: 's2', greeting: 's1', fallback: 's1' },
          advanceOn: ['volume']
        },
        {
          id: 's2',
          hintZh: '确认含模具，并要求 DDP 到华东仓。',
          sample: 'Yes, include tooling, and quote DDP to our East China DC.',
          sampleZh: '要含模具，请报 DDP 到我们华东仓。',
          intents: [
            { id: 'terms', keywords: ['tooling', 'include', 'ddp', 'dc', 'china', 'warehouse', 'freight', 'terms'] }
          ],
          replies: {
            terms: {
              en: 'Understood. Valid for fourteen days. Any cost-down target?',
              zh: '明白。报价有效十四天。有降本目标吗？'
            },
            fallback: {
              en: 'Should tooling be included, and is it DDP?',
              zh: '模具算不算进去？是不是 DDP？'
            }
          },
          next: { terms: 's3', fallback: 's2' },
          advanceOn: ['terms']
        },
        {
          id: 's3',
          hintZh: '给出降本百分比。',
          sample: 'We need at least eight percent off last year.',
          sampleZh: '要比去年至少低 8%。',
          intents: [
            { id: 'costdown', keywords: ['percent', 'eight', 'cost', 'down', 'off', 'lower', 'price', 'target'] }
          ],
          replies: {
            costdown: {
              en: 'Eight percent is tight. I can do five now and three more if we lock a six-month forecast.',
              zh: '8% 很紧。现在能 5%，如果锁六个月预测还能再降 3%。'
            },
            fallback: {
              en: 'What cost-down percent do you need versus last year?',
              zh: '对比去年，你要降几个点？'
            }
          },
          next: { costdown: 's4', fallback: 's3' },
          advanceOn: ['costdown']
        },
        {
          id: 's4',
          hintZh: '锁预测，并要求今天下午出报价。',
          sample: "Lock the six-month forecast. Please send the quote this afternoon.",
          sampleZh: '锁六个月预测。请今天下午把报价发来。',
          intents: [
            { id: 'lock', keywords: ['lock', 'forecast', 'send', 'quote', 'afternoon', 'today', 'revert', 'friday'] }
          ],
          replies: {
            lock: {
              en: "I'll send the quote this afternoon. Can you revert by Friday?",
              zh: '我今天下午发报价。你周五前能回复吗？'
            },
            fallback: {
              en: 'Do you want to lock the forecast, and when should I send the quote?',
              zh: '要不要锁预测？报价什么时候发？'
            }
          },
          next: { lock: 'end', fallback: 's4' },
          advanceOn: ['lock']
        }
      ]
    },
    {
      id: 'dlg-qc',
      title: '质量投诉',
      role: '工厂质量主管 Wei',
      goal: '说清批次和缺陷，并拿到返工或退货方案。',
      minutes: 4,
      turns: 4,
      scenario: '品质异常',
      opening: {
        en: 'Hi, I saw your quality claim. Which lot is this?',
        zh: '你好，我看到质量投诉了。是哪个批次？'
      },
      steps: [
        {
          id: 's1',
          hintZh: '报批次和不良现象、比例。',
          sample: 'Lot 2418. The stitching is off spec on about twelve percent.',
          sampleZh: '2418 批次。车缝大约 12% 超规。',
          intents: [
            { id: 'defect', keywords: ['lot', 'batch', 'stitch', 'defect', 'percent', 'fail', 'off spec', 'quality', 'claim'] },
            { id: 'greeting', keywords: ['hi', 'hello', 'hey'] }
          ],
          replies: {
            defect: {
              en: 'Twelve percent is high. Do you have photos and the AQL report?',
              zh: '12% 偏高。有照片和 AQL 报告吗？'
            },
            greeting: {
              en: 'Hi. Which lot, and what is the defect?',
              zh: '你好。哪个批次，缺陷是什么？'
            },
            fallback: {
              en: 'Please tell me the lot number and the defect rate.',
              zh: '请告诉我批次号和不良比例。'
            }
          },
          next: { defect: 's2', greeting: 's1', fallback: 's1' },
          advanceOn: ['defect']
        },
        {
          id: 's2',
          hintZh: '确认会发证据，并要求当天给方案。',
          sample: "Yes. I'll send photos and the AQL. We need a return or rework plan today.",
          sampleZh: '会发照片和 AQL。今天要退货或返工方案。',
          intents: [
            { id: 'plan', keywords: ['photo', 'aql', 'report', 'return', 'rework', 'rma', 'today', 'plan', 'send'] }
          ],
          replies: {
            plan: {
              en: 'We can rework in seventy-two hours or issue an RMA for the fail units. Which do you prefer?',
              zh: '可以 72 小时返工，或对不良品开 RMA。你选哪个？'
            },
            fallback: {
              en: 'Do you want rework or a return, and can you send the AQL?',
              zh: '要返工还是退货？AQL 能发过来吗？'
            }
          },
          next: { plan: 's3', fallback: 's2' },
          advanceOn: ['plan']
        },
        {
          id: 's3',
          hintZh: '选择返工，并要求下一批暂缓。',
          sample: "Rework the fail units, and don't ship the next lot until we sign off.",
          sampleZh: '不良品返工，下一批没签核先不要发。',
          intents: [
            { id: 'rework', keywords: ['rework', 'hold', 'next', 'lot', 'ship', 'sign', 'fail', 'stop'] }
          ],
          replies: {
            rework: {
              en: "Hold on the next lot. I'll send the rework SOP and the hold notice in an hour.",
              zh: '下一批先扣住。一小时内发返工 SOP 和暂缓通知。'
            },
            fallback: {
              en: 'Should we rework, and should the next lot be held?',
              zh: '要不要返工？下一批要不要暂缓？'
            }
          },
          next: { rework: 's4', fallback: 's3' },
          advanceOn: ['rework']
        },
        {
          id: 's4',
          hintZh: '要求补偿检验加班费用。',
          sample: 'Please also credit the inspection overtime.',
          sampleZh: '检验加班费也请给我们折让。',
          intents: [
            { id: 'credit', keywords: ['credit', 'overtime', 'inspect', 'cost', 'invoice', 'compensate', 'claim'] }
          ],
          replies: {
            credit: {
              en: "I'll add the overtime credit on the next invoice. Sorry for the miss.",
              zh: '加班费会在下张发票里折让。这次疏忽抱歉。'
            },
            fallback: {
              en: 'Do you need a credit for inspection overtime?',
              zh: '检验加班要不要折让？'
            }
          },
          next: { credit: 'end', fallback: 's4' },
          advanceOn: ['credit']
        }
      ]
    },
    {
      id: 'dlg-peak',
      title: '旺季加急',
      role: '仓库计划员 Sam',
      goal: '要到旺季增量、截单时间和 ASN 承诺。',
      minutes: 4,
      turns: 4,
      scenario: '大促备货',
      opening: {
        en: 'Warehouse here. Peak is next week. What is the ask?',
        zh: '这边是仓库。下周进入旺季。你要什么？'
      },
      steps: [
        {
          id: 's1',
          hintZh: '提出额外件数和截单节点。',
          sample: 'We need an extra thirty thousand units before the cutoff.',
          sampleZh: '截单前还要再加三万件。',
          intents: [
            { id: 'extra', keywords: ['extra', 'thousand', 'units', 'cutoff', 'peak', 'need', 'more', 'volume'] },
            { id: 'greeting', keywords: ['hi', 'hello', 'hey'] }
          ],
          replies: {
            extra: {
              en: 'Thirty thousand is a stretch. I can pull fifteen from buffer if you freeze the SKU mix.',
              zh: '三万有点紧。如果你锁 SKU 结构，我能从缓冲里挤出 1.5 万。'
            },
            greeting: {
              en: 'Hi. How many extra units, and by when?',
              zh: '你好。要加多少件，截止到什么时候？'
            },
            fallback: {
              en: 'Please tell me how many extra units you need before cutoff.',
              zh: '请说明截单前还要加多少件。'
            }
          },
          next: { extra: 's2', greeting: 's1', fallback: 's1' },
          advanceOn: ['extra']
        },
        {
          id: 's2',
          hintZh: '同意锁结构，并限制空运成本。',
          sample: 'Freeze the mix. Air the rest if needed, but cap the air cost.',
          sampleZh: '结构先锁。不够再空运，但要给空运费上限。',
          intents: [
            { id: 'freeze', keywords: ['freeze', 'mix', 'sku', 'air', 'cap', 'cost', 'rest', 'buffer'] }
          ],
          replies: {
            freeze: {
              en: "I'll cap air at two dollars a unit. Can you approve the PO bump today?",
              zh: '空运费我压到每件两美元。今天能批准加单吗？'
            },
            fallback: {
              en: 'Can you freeze the mix, and should we air the rest?',
              zh: '结构能锁吗？剩下的要不要空运？'
            }
          },
          next: { freeze: 's3', fallback: 's2' },
          advanceOn: ['freeze']
        },
        {
          id: 's3',
          hintZh: '批准加单，并要截单时间和 ASN。',
          sample: "I'll bump the PO today. Please confirm the cutoff and ASN.",
          sampleZh: '我今天加 PO。请确认截单时间和 ASN。',
          intents: [
            { id: 'approve', keywords: ['bump', 'po', 'approve', 'today', 'cutoff', 'asn', 'confirm'] }
          ],
          replies: {
            approve: {
              en: 'Cutoff is Friday 6 p.m. ASN will drop as soon as the first truck leaves.',
              zh: '截单是周五下午 6 点。第一辆车出门就发 ASN。'
            },
            fallback: {
              en: 'Will you approve the PO bump today? I can then confirm cutoff and ASN.',
              zh: '今天能批准加单吗？然后我确认截单和 ASN。'
            }
          },
          next: { approve: 's4', fallback: 's3' },
          advanceOn: ['approve']
        },
        {
          id: 's4',
          hintZh: '要求有延误立刻通知。',
          sample: 'Great. Ping me if anything slips.',
          sampleZh: '好。有任何延误马上告诉我。',
          intents: [
            { id: 'ping', keywords: ['ping', 'slip', 'delay', 'update', 'thanks', 'protect', 'cutoff', 'great'] }
          ],
          replies: {
            ping: {
              en: "Will do. We'll protect the cutoff. Thanks for the freeze.",
              zh: '好。我们会守住截单。谢谢你锁结构。'
            },
            fallback: {
              en: 'Should I ping you if anything slips?',
              zh: '如果有延误，要不要马上通知你？'
            }
          },
          next: { ping: 'end', fallback: 's4' },
          advanceOn: ['ping']
        }
      ]
    }
  ];
})(window);
