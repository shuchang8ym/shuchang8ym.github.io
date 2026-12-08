(function (global) {
  'use strict';

  const SpeakDeck = (global.SpeakDeck = global.SpeakDeck || {});

  function F(token, ipa, phoneme, tip) {
    return { token: token, ipa: ipa, phoneme: phoneme, tip: tip };
  }

  function Ln(id, text, zh, ipa, focus) {
    return { id: id, text: text, zh: zh, ipa: ipa, focus: focus };
  }

  SpeakDeck.COURSE_SCENARIOS = ['采购供应', '物流运输', '高频开会', '商务邮件', '客户沟通'];

  SpeakDeck.COURSES = [
    {
      id: 'course-procurement',
      title: '采购询价',
      scenario: '采购供应',
      blurb: '从发 RFQ、密封投标到授标下 PO，用美音把询价谈成可执行条件。',
      minutes: 24,
      stages: [
        {
          id: 'proc-s1',
          title: '询价发出',
          goal: '把 RFQ 发出去，把截止时间和密封要求讲清楚。',
          lessons: [
            {
              id: 'proc-l1',
              title: '发出 RFQ',
              minutes: 3,
              focusLabel: '美音 r 与 æ',
              lines: [
                Ln(
                  'proc-l1-a',
                  "I'll send the RFQ this afternoon — can you revert by Friday?",
                  '我今天下午会发出询价函，你周五前能回复吗？',
                  "/aɪl send ðə ˌɑːr ef ˈkjuː ðɪs ˌæftərˈnuːn kæn ju rɪˈvɝːt baɪ ˈfraɪdeɪ/",
                  [
                    F('RFQ', '/ˌɑːr ef ˈkjuː/', 'r', 'RFQ 美音每个字母都带 r：R 读 /ɑːr/，不要读成英音 /ɑː/。'),
                    F('afternoon', '/ˌæftərˈnuːn/', 'æ', 'afternoon 的 a 是开口 /æ/，中间 /t̬ɚ/ 要卷舌，不要发成 /ɑːftə/。'),
                    F('revert', '/rɪˈvɝːt/', 'ɝː', 'revert 重音在 vert，美音 /ɝː/ 必须卷舌。')
                  ]
                ),
                Ln(
                  'proc-l1-b',
                  "We're going out to bid next week. Can you submit by Thursday?",
                  '我们下周要对外招标。你周四前能提交吗？',
                  "/wɪr ˈɡoʊɪŋ aʊt tə bɪd nekst wiːk kæn ju səbˈmɪt baɪ ˈθɝːzdeɪ/",
                  [
                    F('bid', '/bɪd/', 'ɪ', 'bid 是短元音 /ɪ/，不要拉长成 /biːd/。'),
                    F('Thursday', '/ˈθɝːzdeɪ/', 'θ', 'Thursday 词首 /θ/ 舌尖抵齿，元音是卷舌 /ɝː/，不要读成 /sɜːzdeɪ/。')
                  ]
                )
              ]
            },
            {
              id: 'proc-l2',
              title: '密封投标',
              minutes: 3,
              focusLabel: '浊 th 与短元音 ɪ',
              lines: [
                Ln(
                  'proc-l2-a',
                  "This is a sealed bid, so don't share numbers with the other vendors.",
                  '这是密封投标，所以不要把价格透露给其他供应商。',
                  "/ðɪs ɪz ə siːld bɪd soʊ doʊnt ʃer ˈnʌmbərz wɪð ði ˈʌðər ˈvendərz/",
                  [
                    F('This', '/ðɪs/', 'ð', 'This 词首浊 /ð/，不要读成 /dɪs/ 或 /zɪs/；元音是短 /ɪ/。'),
                    F('sealed', '/siːld/', 'iː', 'sealed 是长音 /iː/，词尾 dark l 要收住。'),
                    F('with', '/wɪð/', 'ð', 'with 职场口语多为浊 /ð/，不要读成 /wɪs/ 或 /wɪθ/ 过重。')
                  ]
                ),
                Ln(
                  'proc-l2-b',
                  'Please submit your tender in the portal before noon on the twelfth.',
                  '请在十二日中午前把标书提交到门户。',
                  "/pliːz səbˈmɪt jɔːr ˈtendər ɪn ðə ˈpɔːrtl bɪˈfɔːr nuːn ɑːn ðə twelfθ/",
                  [
                    F('tender', '/ˈtendər/', 'ɚ', 'tender 尾音美音 /ɚ/ 要卷舌，不要收成 /ə/。'),
                    F('your', '/jɔːr/', 'r', 'your 美音把 r 读出来：/jɔːr/。'),
                    F('twelfth', '/twelfθ/', 'θ', 'twelfth 词尾 /fθ/ 连续清辅音，th 仍是 /θ/，不要丢掉。')
                  ]
                )
              ]
            },
            {
              id: 'proc-l3',
              title: '评标授标',
              minutes: 3,
              focusLabel: '卷舌 /ɝː/ 与 /ɚ/',
              lines: [
                Ln(
                  'proc-l3-a',
                  "We'll finish bid evaluation on Monday, then I'll call the winner.",
                  '我们周一完成评标，然后我会通知中标方。',
                  "/wɪl ˈfɪnɪʃ bɪd ɪˌvæljuˈeɪʃən ɑːn ˈmʌndeɪ ðen aɪl kɔːl ðə ˈwɪnɚ/",
                  [
                    F('evaluation', '/ɪˌvæljuˈeɪʃən/', 'æ', 'evaluation 的 va 是 /æ/，主重音在 /ˈeɪ/。'),
                    F('winner', '/ˈwɪnɚ/', 'ɚ', 'winner 尾音 /ɚ/ 卷舌，不要读成 /ˈwɪnə/。')
                  ]
                ),
                Ln(
                  'proc-l3-b',
                  "We're ready to award the business to you, subject to the cost-down.",
                  '我们准备把这单给你，但前提是降本到位。',
                  "/wɪr ˈredi tu əˈwɔːrd ðə ˈbɪznɪs tə ju ˈsʌbdʒɪkt tə ðə kɑːst daʊn/",
                  [
                    F('award', '/əˈwɔːrd/', 'r', 'award 美音词尾 r 要发：/əˈwɔːrd/。'),
                    F('business', '/ˈbɪznɪs/', 'ɪ', 'business 两个音节都是短 /ɪ/，不要读成 /ˈbɪzniːs/。'),
                    F('cost-down', '/kɑːst daʊn/', 'ɑː', 'cost 美音 /kɑːst/（lot 元音），不要发成 /kɒst/ 或 /kɔːst/。')
                  ]
                )
              ]
            }
          ]
        },
        {
          id: 'proc-s2',
          title: '议价对齐',
          goal: '把单价、交期和产能说成可执行条件。',
          lessons: [
            {
              id: 'proc-l4',
              title: '谈单价',
              minutes: 3,
              focusLabel: 'æ 不要发成 e',
              lines: [
                Ln(
                  'proc-l4-a',
                  'Your unit price is high versus last year\'s award. Can you meet us in the middle?',
                  '你们单价比去年中标价高。能不能各让一步？',
                  "/jɔːr ˈjuːnɪt praɪs ɪz haɪ ˈvɝːsəs læst jɪrz əˈwɔːrd kæn ju miːt ʌs ɪn ðə ˈmɪdl/",
                  [
                    F('last', '/læst/', 'æ', 'last 美音 /læst/，a 是 /æ/，不要发成英音 /lɑːst/。'),
                    F('Can', '/kæn/', 'æ', 'can 开口 /æ/，不要发成 /ken/ 或弱读到听不清。'),
                    F('middle', '/ˈmɪdl/', 'l', 'middle 词尾 dark l，舌后抬，不要吞成 /ˈmɪdo/。')
                  ]
                ),
                Ln(
                  'proc-l4-b',
                  'If you hold the quote for thirty days, we can lock the volume.',
                  '如果报价能锁三十天，我们就可以把量定下来。',
                  "/ɪf ju hoʊld ðə kwoʊt fɔːr ˈθɝːti deɪz wi kæn lɑːk ðə ˈvɑːljuːm/",
                  [
                    F('hold', '/hoʊld/', 'oʊ', 'hold 是美音 goat /oʊ/，词尾 dark l。'),
                    F('thirty', '/ˈθɝːti/', 'ɝː', 'thirty 词首 /θ/，元音卷舌 /ɝː/，不要读成 /ˈsɜːti/。'),
                    F('volume', '/ˈvɑːljuːm/', 'ɑː', 'volume 美音 /ˈvɑːljuːm/，o 是 lot /ɑː/。')
                  ]
                )
              ]
            },
            {
              id: 'proc-l5',
              title: '交期产能',
              minutes: 2,
              focusLabel: '美音 lot=/ɑː/',
              lines: [
                Ln(
                  'proc-l5-a',
                  "What's your realistic lead time if we place the PO this Friday?",
                  '如果我们这周五下 PO，你们实际交期是多少？',
                  "/wʌts jɔːr rɪəˈlɪstɪk liːd taɪm ɪf wi pleɪs ðə ˌpiː ˈoʊ ðɪs ˈfraɪdeɪ/",
                  [
                    F('your', '/jɔːr/', 'r', 'your 美音 /jɔːr/，r 要读出来。'),
                    F('this', '/ðɪs/', 'ɪ', 'this 是短 /ɪ/ 加浊 /ð/，不要发成 /ðiːs/。'),
                    F('PO', '/ˌpiː ˈoʊ/', 'oʊ', 'PO 的 O 是美音 /oʊ/，不要发成英音 /əʊ/。')
                  ]
                ),
                Ln(
                  'proc-l5-b',
                  "Don't promise eight weeks if the line is already at capacity.",
                  '如果产线已经满载，就不要承诺八周交期。',
                  "/doʊnt ˈprɑːmɪs eɪt wiːks ɪf ðə laɪn ɪz ɔːlˈredi æt kəˈpæsəti/",
                  [
                    F('promise', '/ˈprɑːmɪs/', 'ɑː', 'promise 美音 o 是 /ɑː/，不要发成 /ˈprɒmɪs/。'),
                    F('already', '/ɔːlˈredi/', 'l', 'already 的 al 是 dark l，不要丢掉 l。'),
                    F('capacity', '/kəˈpæsəti/', 'æ', 'capacity 重音在 pa，元音 /æ/。')
                  ]
                )
              ]
            },
            {
              id: 'proc-l6',
              title: '样品质量',
              minutes: 3,
              focusLabel: '美音 /oʊ/ 与 /ð/',
              lines: [
                Ln(
                  'proc-l6-a',
                  "Please air the golden sample first. We won't mass-produce without sign-off.",
                  '请先空运金样。没有签批我们不会量产。',
                  "/pliːz er ðə ˈɡoʊldən ˈsæmpl fɝːst wi woʊnt mæs prəˈduːs wɪˈðaʊt ˈsaɪn ɔːf/",
                  [
                    F('golden', '/ˈɡoʊldən/', 'oʊ', 'golden 是美音 /oʊ/，不要发成 /əʊ/。'),
                    F('without', '/wɪˈðaʊt/', 'ð', 'without 中间浊 /ð/，不要读成 /wɪˈtaʊt/。'),
                    F('first', '/fɝːst/', 'ɝː', 'first 美音 /fɝːst/ 卷舌，不要读成 /fɜːst/。')
                  ]
                ),
                Ln(
                  'proc-l6-b',
                  "If it fails incoming inspection, we'll need a replacement lot this week.",
                  '如果来料检验不合格，我们这周就要补一批。',
                  "/ɪf ɪt feɪlz ˈɪnkʌmɪŋ ɪnˈspekʃən wɪl niːd ə rɪˈpleɪsmənt lɑːt ðɪs wiːk/",
                  [
                    F('inspection', '/ɪnˈspekʃən/', 'ɪ', 'inspection 词首 /ɪn/，不要发成 /iːn/。'),
                    F('lot', '/lɑːt/', 'ɑː', 'lot 美音 /lɑːt/，不要发成英音 /lɒt/。')
                  ]
                )
              ]
            }
          ]
        },
        {
          id: 'proc-s3',
          title: '下单闭环',
          goal: '用 PO、范围和书面确认把单落下来。',
          lessons: [
            {
              id: 'proc-l7',
              title: '下采购单',
              minutes: 3,
              focusLabel: '卷舌 r 与 ɪ',
              lines: [
                Ln(
                  'proc-l7-a',
                  "I'll issue the PO once legal signs off on the MSA.",
                  '法务在主协议上签字后，我就下 PO。',
                  "/aɪl ˈɪʃuː ðə ˌpiː ˈoʊ wʌns ˈliːɡəl saɪnz ɑːf ɑːn ðə ˌem es ˈeɪ/",
                  [
                    F('issue', '/ˈɪʃuː/', 'ɪ', 'issue 词首短 /ɪ/，/ʃ/ 不要读成 /s/。'),
                    F('legal', '/ˈliːɡəl/', 'l', 'legal 词尾 dark l，g 是 /ɡ/ 不是 /dʒ/。')
                  ]
                ),
                Ln(
                  'proc-l7-b',
                  "Don't start production until you have the PO number in writing.",
                  '在书面拿到 PO 号之前，不要开工。',
                  "/doʊnt stɑːrt prəˈdʌkʃən ənˈtɪl ju hæv ðə ˌpiː ˈoʊ ˈnʌmbər ɪn ˈraɪtɪŋ/",
                  [
                    F('start', '/stɑːrt/', 'r', 'start 美音 /stɑːrt/，r 要发出。'),
                    F('number', '/ˈnʌmbər/', 'ɚ', 'number 尾音 /ɚ/ 卷舌。'),
                    F('writing', '/ˈraɪtɪŋ/', 'r', 'writing 词首 r 要清晰，t 在美音里可略弹。')
                  ]
                )
              ]
            },
            {
              id: 'proc-l8',
              title: '范围变更',
              minutes: 2,
              focusLabel: '/oʊ/ 与卷舌 r',
              lines: [
                Ln(
                  'proc-l8-a',
                  "That's out of scope. If you want it, we need a change order.",
                  '那超出范围了。如果要做，必须走变更单。',
                  "/ðæts aʊt əv skoʊp ɪf ju wɑːnt ɪt wi niːd ə tʃeɪndʒ ˈɔːrdər/",
                  [
                    F('scope', '/skoʊp/', 'oʊ', 'scope 美音 /skoʊp/，o 是 /oʊ/。'),
                    F('want', '/wɑːnt/', 'ɑː', 'want 美音 /wɑːnt/，不要发成 /wɒnt/ 或 /wɔːnt/。'),
                    F('order', '/ˈɔːrdər/', 'r', 'order 两个 r 都要：/ˈɔːrdər/。')
                  ]
                ),
                Ln(
                  'proc-l8-b',
                  "Prices on the call-off are frozen for twelve months — that's the deal.",
                  '订单价格锁十二个月，这就是这笔交易。',
                  "/ˈpraɪsɪz ɑːn ðə kɔːl ɔːf ɑːr ˈfroʊzn fɔːr twelv mʌnθs ðæts ðə diːl/",
                  [
                    F('are', '/ɑːr/', 'r', 'are 美音 /ɑːr/，不要读成弱掉的 /ə/ 还不卷舌。'),
                    F('frozen', '/ˈfroʊzn/', 'oʊ', 'frozen 是 /oʊ/，z 是浊音。'),
                    F('months', '/mʌnθs/', 'θ', 'months 词尾 /θs/，th 不要丢。')
                  ]
                )
              ]
            },
            {
              id: 'proc-l9',
              title: '催确认',
              minutes: 2,
              focusLabel: 'æ 与 /ð/',
              lines: [
                Ln(
                  'proc-l9-a',
                  'Can you revert on the cost-down by close of business Thursday?',
                  '周四下班前能回复降本方案吗？',
                  "/kæn ju rɪˈvɝːt ɑːn ðə kɑːst daʊn baɪ kloʊs əv ˈbɪznɪs ˈθɝːzdeɪ/",
                  [
                    F('Can', '/kæn/', 'æ', 'Can 开口 /æ/。'),
                    F('revert', '/rɪˈvɝːt/', 'ɝː', 'revert 重音在 vert，/ɝː/ 卷舌。'),
                    F('Thursday', '/ˈθɝːzdeɪ/', 'θ', 'Thursday：/θ/ + 卷舌 /ɝː/。')
                  ]
                ),
                Ln(
                  'proc-l9-b',
                  "Just to confirm, we're awarding the housing, not the tooling.",
                  '确认一下：我们授的是壳体，不是工装。',
                  "/dʒʌst tə kənˈfɝːm wɪr əˈwɔːrdɪŋ ðə ˈhaʊzɪŋ nɑːt ðə ˈtuːlɪŋ/",
                  [
                    F('confirm', '/kənˈfɝːm/', 'ɝː', 'confirm 重音在 firm，美音 /ɝː/ 卷舌。'),
                    F('awarding', '/əˈwɔːrdɪŋ/', 'r', 'awarding 里的 r 要读出来。'),
                    F('not', '/nɑːt/', 'ɑː', 'not 美音 /nɑːt/，lot 元音。')
                  ]
                )
              ]
            }
          ]
        }
      ]
    },
    {
      id: 'course-logistics',
      title: '订舱发运',
      scenario: '物流运输',
      blurb: '锁舱、追船期、处理甩柜，用美音把物流指令一次说死。',
      minutes: 24,
      stages: [
        {
          id: 'log-s1',
          title: '订舱锁舱',
          goal: '把舱位、船期和截关问清楚并锁住。',
          lessons: [
            {
              id: 'log-l1',
              title: '要舱位',
              minutes: 3,
              focusLabel: '美音 /ʊ/ 与 r',
              lines: [
                Ln(
                  'log-l1-a',
                  "Can you book space on next week's sailing? We're already late.",
                  '下周那班船还能订到舱吗？我们已经晚了。',
                  "/kæn ju bʊk speɪs ɑːn nekst wiːks ˈseɪlɪŋ wɪr ɔːlˈredi leɪt/",
                  [
                    F('book', '/bʊk/', 'ʊ', 'book 是短 /ʊ/，不要发成 /buːk/。'),
                    F('space', '/speɪs/', 'eɪ', 'space 的 a 是 /eɪ/，s 清音。'),
                    F('already', '/ɔːlˈredi/', 'l', 'already 的 l 是 dark l，不要吞掉。')
                  ]
                ),
                Ln(
                  'log-l1-b',
                  'Please send the booking number as soon as the carrier confirms.',
                  '船司一确认，请马上把订舱号发我。',
                  "/pliːz send ðə ˈbʊkɪŋ ˈnʌmbər æz suːn æz ðə ˈkæriər kənˈfɝːmz/",
                  [
                    F('booking', '/ˈbʊkɪŋ/', 'ʊ', 'booking 仍是 /ʊ/， ing 是 /ɪŋ/。'),
                    F('number', '/ˈnʌmbər/', 'ɚ', 'number 尾音 /ɚ/ 卷舌。'),
                    F('confirms', '/kənˈfɝːmz/', 'ɝː', 'confirms 重音在 firm，/ɝː/ 卷舌。')
                  ]
                )
              ]
            },
            {
              id: 'log-l2',
              title: '确认锁舱',
              minutes: 3,
              focusLabel: '卷舌 /ɝː/ 与 ɪ',
              lines: [
                Ln(
                  'log-l2-a',
                  "I still don't have the booking confirmation. Is space actually held?",
                  '我还没收到订舱确认。舱位真的锁住了吗？',
                  "/aɪ stɪl doʊnt hæv ðə ˈbʊkɪŋ ˌkɑːnfərˈmeɪʃən ɪz speɪs ˈæktʃuəli held/",
                  [
                    F('still', '/stɪl/', 'ɪ', 'still 短 /ɪ/ + dark l，不要发成 /stiːl/。'),
                    F('confirmation', '/ˌkɑːnfərˈmeɪʃən/', 'ɑː', 'confirmation 的 con 美音偏 /ɑː/，中间 /fər/ 卷舌。'),
                    F('held', '/held/', 'e', 'held 词尾 /ld/ 收住，不要加元音。')
                  ]
                ),
                Ln(
                  'log-l2-b',
                  "If we miss Thursday's sailing, the next one is ten days out.",
                  '如果错过周四这班船，下一班要再等十天。',
                  "/ɪf wi mɪs ˈθɝːzdeɪz ˈseɪlɪŋ ðə nekst wʌn ɪz ten deɪz aʊt/",
                  [
                    F('miss', '/mɪs/', 'ɪ', 'miss 短 /ɪ/，不要拉成 /miːs/。'),
                    F('Thursday', '/ˈθɝːzdeɪ/', 'θ', 'Thursday：齿间 /θ/ + 卷舌 /ɝː/。'),
                    F('sailing', '/ˈseɪlɪŋ/', 'eɪ', 'sailing 是 /eɪ/，词尾 /ɪŋ/ 不要加 /g/。')
                  ]
                )
              ]
            },
            {
              id: 'log-l3',
              title: '截关时间',
              minutes: 2,
              focusLabel: '缩写 /iː/ 与 /oʊ/',
              lines: [
                Ln(
                  'log-l3-a',
                  'ETD slipped to Saturday. Can you still make the CY cutoff?',
                  'ETD 推迟到周六了。还能赶上码头截关吗？',
                  "/ˌiː tiː ˈdiː slɪpt tə ˈsætərdeɪ kæn ju stɪl meɪk ðə ˌsiː ˈwaɪ ˈkʌtɔːf/",
                  [
                    F('ETD', '/ˌiː tiː ˈdiː/', 'iː', 'ETD 三个字母都是长 /iː/，D 读 /diː/。'),
                    F('still', '/stɪl/', 'ɪ', 'still 短 /ɪ/ + dark l。'),
                    F('cutoff', '/ˈkʌtɔːf/', 'ʌ', 'cutoff 重音在 cut，/ʌ/ 不要发成 /ɑː/。')
                  ]
                ),
                Ln(
                  'log-l3-b',
                  "Don't roll the cargo. I need that sailing, not a best-effort wait-list.",
                  '不要甩柜。我要的是这班船，不是候补。',
                  "/doʊnt roʊl ðə ˈkɑːrɡoʊ aɪ niːd ðæt ˈseɪlɪŋ nɑːt ə best ˈefərt weɪt lɪst/",
                  [
                    F('roll', '/roʊl/', 'oʊ', 'roll 美音 /roʊl/，dark l。'),
                    F('cargo', '/ˈkɑːrɡoʊ/', 'r', 'cargo 美音 /ɑːr/ 带 r，词尾 /oʊ/。'),
                    F('not', '/nɑːt/', 'ɑː', 'not 美音 /nɑːt/。')
                  ]
                )
              ]
            }
          ]
        },
        {
          id: 'log-s2',
          title: '在途跟踪',
          goal: '用 ETD/ETA 同步延误，并提前排拖车。',
          lessons: [
            {
              id: 'log-l4',
              title: '船期延误',
              minutes: 3,
              focusLabel: '/æ/ 与 /oʊ/',
              lines: [
                Ln(
                  'log-l4-a',
                  'ETD slipped again. They sailed eighteen hours late.',
                  'ETD 又推迟了。他们晚开了十八个小时。',
                  "/ˌiː tiː ˈdiː slɪpt əˈɡen ðeɪ seɪld ˌeɪˈtiːn ˈaʊərz leɪt/",
                  [
                    F('slipped', '/slɪpt/', 'ɪ', 'slipped 短 /ɪ/，词尾 /pt/ 收住。'),
                    F('They', '/ðeɪ/', 'ð', 'They 浊 /ð/，不要读成 /deɪ/。'),
                    F('late', '/leɪt/', 'eɪ', 'late 是 /eɪ/，不要发成 /let/。')
                  ]
                ),
                Ln(
                  'log-l4-b',
                  "Flag me the moment ATD is in. Don't wait for the weekly update.",
                  'ATD 一出来就标给我。别等周报。',
                  "/flæɡ mi ðə ˈmoʊmənt ˌeɪ tiː ˈdiː ɪz ɪn doʊnt weɪt fɔːr ðə ˈwiːkli ˈʌpdeɪt/",
                  [
                    F('Flag', '/flæɡ/', 'æ', 'Flag 开口 /æ/，不要发成 /fleg/。'),
                    F('moment', '/ˈmoʊmənt/', 'oʊ', 'moment 美音 /oʊ/。'),
                    F("Don't", '/doʊnt/', 'oʊ', "Don't 是 /doʊnt/，o 走 goat。")
                  ]
                )
              ]
            },
            {
              id: 'log-l5',
              title: '到港预告',
              minutes: 3,
              focusLabel: 'r-colored 元音',
              lines: [
                Ln(
                  'log-l5-a',
                  "ETA into LA is the twenty-second. I'll need drayage lined up that day.",
                  '预计二十二号到洛杉矶。那天拖车要排好。',
                  "/ˌiː tiː ˈeɪ ˈɪntu ˌel ˈeɪ ɪz ðə ˈtwenti ˈsekənd aɪl niːd ˈdreɪɪdʒ laɪnd ʌp ðæt deɪ/",
                  [
                    F('ETA', '/ˌiː tiː ˈeɪ/', 'iː', 'ETA 字母长音，A 读 /eɪ/。'),
                    F('drayage', '/ˈdreɪɪdʒ/', 'eɪ', 'drayage 重音在 dray，词尾 /ɪdʒ/。'),
                    F('lined', '/laɪnd/', 'l', 'lined 词尾 /nd/ 收住，l 是清晰 /l/。')
                  ]
                ),
                Ln(
                  'log-l5-b',
                  "ATA was this morning. We're waiting on terminal release.",
                  'ATA 是今天早上。我们在等码头放行。',
                  "/ˌeɪ tiː ˈeɪ wəz ðɪs ˈmɔːrnɪŋ wɪr ˈweɪtɪŋ ɑːn ˈtɝːmɪnəl rɪˈliːs/",
                  [
                    F('this', '/ðɪs/', 'ð', 'this：浊 /ð/ + 短 /ɪ/。'),
                    F('morning', '/ˈmɔːrnɪŋ/', 'r', 'morning 美音 /ɔːr/ 带 r。'),
                    F('terminal', '/ˈtɝːmɪnəl/', 'ɝː', 'terminal 重音 ter 是 /ɝː/，词尾 dark l。')
                  ]
                )
              ]
            },
            {
              id: 'log-l6',
              title: '码头放行',
              minutes: 2,
              focusLabel: '闪音 t 与 /ɝː/',
              lines: [
                Ln(
                  'log-l6-a',
                  "We're waiting on terminal release before I dispatch the truck.",
                  '等码头放行后我再派车。',
                  "/wɪr ˈweɪtɪŋ ɑːn ˈtɝːmɪnəl rɪˈliːs bɪˈfɔːr aɪ dɪˈspætʃ ðə trʌk/",
                  [
                    F('waiting', '/ˈweɪt̬ɪŋ/', 'flap', 'waiting 美音 t 常弹成闪音 /t̬/，不要把 t 咬死。'),
                    F('terminal', '/ˈtɝːmɪnəl/', 'ɝː', 'terminal：/ɝː/ + dark l。'),
                    F('truck', '/trʌk/', 'ʌ', 'truck 是 /ʌ/，不要发成 /trɑːk/。')
                  ]
                ),
                Ln(
                  'log-l6-b',
                  "Don't send the truck until the broker says it's released.",
                  '报关行说放行之前，不要派车。',
                  "/doʊnt send ðə trʌk ənˈtɪl ðə ˈbroʊkər sez ɪts rɪˈliːst/",
                  [
                    F("Don't", '/doʊnt/', 'oʊ', "Don't 美音 /doʊnt/。"),
                    F('until', '/ənˈtɪl/', 'ɪ', 'until 重音在 til，短 /ɪ/ + dark l。'),
                    F('broker', '/ˈbroʊkər/', 'ɚ', 'broker：/oʊ/ + 尾音 /ɚ/。')
                  ]
                )
              ]
            }
          ]
        },
        {
          id: 'log-s3',
          title: '异常处理',
          goal: '甩柜、改配、加急时把指令说死。',
          lessons: [
            {
              id: 'log-l7',
              title: '甩柜改配',
              minutes: 3,
              focusLabel: '/oʊ/ 与 r',
              lines: [
                Ln(
                  'log-l7-a',
                  "We got rolled to next week's sailing. Please rebook and send the new number.",
                  '我们被甩到下周船了。请改订并把新舱位号发我。',
                  "/wi ɡɑːt roʊld tə nekst wiːks ˈseɪlɪŋ pliːz ˌriːˈbʊk ənd send ðə nuː ˈnʌmbər/",
                  [
                    F('rolled', '/roʊld/', 'oʊ', 'rolled 美音 /roʊld/，dark l。'),
                    F('rebook', '/ˌriːˈbʊk/', 'ʊ', 'rebook 后半仍是 /ʊ/，不要发成 /buːk/。'),
                    F('number', '/ˈnʌmbər/', 'ɚ', 'number 尾音卷舌 /ɚ/。')
                  ]
                ),
                Ln(
                  'log-l7-b',
                  'If space is gone, air the shortage and ocean the rest. I need a split today.',
                  '如果舱没了，短缺空运、其余海运。我今天就要拆单方案。',
                  "/ɪf speɪs ɪz ɡɔːn er ðə ˈʃɔːrtɪdʒ ənd ˈoʊʃən ðə rest aɪ niːd ə splɪt təˈdeɪ/",
                  [
                    F('space', '/speɪs/', 'eɪ', 'space /speɪs/。'),
                    F('shortage', '/ˈʃɔːrtɪdʒ/', 'r', 'shortage 美音 /ɔːr/ 带 r，词尾 /ɪdʒ/。'),
                    F('ocean', '/ˈoʊʃən/', 'oʊ', 'ocean 美音 /oʊ/，/ʃ/ 不要读成 /s/。')
                  ]
                )
              ]
            },
            {
              id: 'log-l8',
              title: '加急空运',
              minutes: 3,
              focusLabel: 'æ 与 /θ/',
              lines: [
                Ln(
                  'log-l8-a',
                  'Please air four hundred pieces and sea the rest, as discussed.',
                  '请空运四百件，其余海运，按我们谈过的来。',
                  "/pliːz er fɔːr ˈhʌndrəd ˈpiːsɪz ənd siː ðə rest æz dɪˈskʌst/",
                  [
                    F('air', '/er/', 'r', 'air 美音 /er/，r 要出来。'),
                    F('as', '/æz/', 'æ', 'as 开口 /æ/，s 浊化 /z/。'),
                    F('discussed', '/dɪˈskʌst/', 'ʌ', 'discussed 重音在 cuss，/ʌ/ 不是 /ɑː/。')
                  ]
                ),
                Ln(
                  'log-l8-b',
                  'I need a flight today, not a maybe on Thursday.',
                  '我今天就要航班，不要周四再看有没有。',
                  "/aɪ niːd ə flaɪt təˈdeɪ nɑːt ə ˈmeɪbi ɑːn ˈθɝːzdeɪ/",
                  [
                    F('need', '/niːd/', 'iː', 'need 长 /iː/，与 /ɪ/ 的 did 不同。'),
                    F('flight', '/flaɪt/', 'aɪ', 'flight 的 igh 是 /aɪ/，t 收住。'),
                    F('Thursday', '/ˈθɝːzdeɪ/', 'θ', 'Thursday：/θ/ + /ɝː/。')
                  ]
                )
              ]
            },
            {
              id: 'log-l9',
              title: '目的港衔接',
              minutes: 2,
              focusLabel: 'dark l 与 r',
              lines: [
                Ln(
                  'log-l9-a',
                  "Line up drayage for the twenty-second. Don't let the box sit at the terminal.",
                  '二十二号把拖车排上。别让箱子在码头压着。',
                  "/laɪn ʌp ˈdreɪɪdʒ fɔːr ðə ˈtwenti ˈsekənd doʊnt let ðə bɑːks sɪt æt ðə ˈtɝːmɪnəl/",
                  [
                    F('Line', '/laɪn/', 'l', 'Line 词尾 n 前的 l 要清晰。'),
                    F('terminal', '/ˈtɝːmɪnəl/', 'ɝː', 'terminal：卷舌 /ɝː/ + dark l。')
                  ]
                ),
                Ln(
                  'log-l9-b',
                  "Call me when the container is gated out. I'll handle the warehouse from there.",
                  '箱子出闸就打电话给我。后面仓库我来接。',
                  "/kɔːl mi wen ðə kənˈteɪnər ɪz ˈɡeɪtɪd aʊt aɪl ˈhændl ðə ˈwerhaʊs frʌm ðer/",
                  [
                    F('Call', '/kɔːl/', 'l', 'Call 是 /ɔː/ + dark l。'),
                    F('container', '/kənˈteɪnər/', 'ɚ', 'container 尾音 /ɚ/ 卷舌。'),
                    F('warehouse', '/ˈwerhaʊs/', 'r', 'warehouse 美音 ware 带 r：/wer/。')
                  ]
                )
              ]
            }
          ]
        }
      ]
    },
    {
      id: 'course-meetings',
      title: '会议对齐',
      scenario: '高频开会',
      blurb: '控场、拍板、会后闭环：用美音把开会短句说利落。',
      minutes: 24,
      stages: [
        {
          id: 'mtg-s1',
          title: '开会控场',
          goal: '把目标、时限和跑题管住，开场不散。',
          lessons: [
            {
              id: 'mtg-l1',
              title: '对齐目标',
              minutes: 3,
              focusLabel: '/æ/ 与 /ɑːn/',
              lines: [
                Ln(
                  'mtg-l1-a',
                  "Let's align on the launch timeline before we kick off.",
                  '开工前先把上线时间对齐。',
                  "/lets əˈlaɪn ɑːn ðə lɔːntʃ ˈtaɪmlaɪn bɪˈfɔːr wi kɪk ɑːf/",
                  [
                    F('align', '/əˈlaɪn/', 'aɪ', 'align 重音在 lign，gn 不发音。'),
                    F('on', '/ɑːn/', 'ɑː', 'on 美音 /ɑːn/，不要发成英音 /ɒn/。'),
                    F('kick', '/kɪk/', 'ɪ', 'kick 短 /ɪ/，不要发成 /kiːk/。')
                  ]
                ),
                Ln(
                  'mtg-l1-b',
                  'Let me recap the action items so everyone is on the same page.',
                  '我复述一下待办，确保大家都在同一口径。',
                  "/let mi ˈriːkæp ði ˈækʃən ˈaɪt̬əmz soʊ ˈevriwʌn ɪz ɑːn ðə seɪm peɪdʒ/",
                  [
                    F('recap', '/ˈriːkæp/', 'æ', 'recap 名词重音在 re，cap 是 /æ/ 不是 /e/。'),
                    F('action', '/ˈækʃən/', 'æ', 'action 开口 /æ/，/ʃ/ 不要读成 /s/。'),
                    F('on', '/ɑːn/', 'ɑː', 'on the same page 的 on 是 /ɑːn/。')
                  ]
                )
              ]
            },
            {
              id: 'mtg-l2',
              title: '时限硬停',
              minutes: 2,
              focusLabel: '卷舌 r 与 /ɑː/',
              lines: [
                Ln(
                  'mtg-l2-a',
                  "I have a hard stop at three, so let's cover the decision first.",
                  '我三点有硬截止，所以先把决策过掉。',
                  "/aɪ hæv ə hɑːrd stɑːp æt θriː soʊ lets ˈkʌvər ðə dɪˈsɪʒən fɝːst/",
                  [
                    F('hard', '/hɑːrd/', 'r', 'hard 美音 /hɑːrd/，r 要出来。'),
                    F('stop', '/stɑːp/', 'ɑː', 'stop 美音 /stɑːp/。'),
                    F('first', '/fɝːst/', 'ɝː', 'first 卷舌 /ɝː/。')
                  ]
                ),
                Ln(
                  'mtg-l2-b',
                  "Let's timebox this debate to five minutes and then make a call.",
                  '这场讨论就五分钟，到点拍板。',
                  "/lets ˈtaɪmbɑːks ðɪs dɪˈbeɪt tə faɪv ˈmɪnɪts ənd ðen meɪk ə kɔːl/",
                  [
                    F('timebox', '/ˈtaɪmbɑːks/', 'ɑː', 'timebox 的 box 美音 /bɑːks/。'),
                    F('this', '/ðɪs/', 'ð', 'this：/ð/ + /ɪ/。'),
                    F('call', '/kɔːl/', 'l', 'make a call 的 call 是 /kɔːl/ + dark l。')
                  ]
                )
              ]
            },
            {
              id: 'mtg-l3',
              title: '跑题停车',
              minutes: 3,
              focusLabel: '/ð/ 与 /ɑː/',
              lines: [
                Ln(
                  'mtg-l3-a',
                  "Good point — let's put that in the parking lot and finish the checklist first.",
                  '这点记下，先放进停车场，把清单过完。',
                  "/ɡʊd pɔɪnt lets pʊt ðæt ɪn ðə ˈpɑːrkɪŋ lɑːt ənd ˈfɪnɪʃ ðə ˈtʃeklɪst fɝːst/",
                  [
                    F('that', '/ðæt/', 'æ', 'that：浊 /ð/ + 开口 /æ/。'),
                    F('parking', '/ˈpɑːrkɪŋ/', 'r', 'parking 美音 /ɑːr/ 带 r。'),
                    F('lot', '/lɑːt/', 'ɑː', 'lot 美音 /lɑːt/。')
                  ]
                ),
                Ln(
                  'mtg-l3-b',
                  "We're short on time, so let's table this and pick it up on Friday.",
                  '时间不够，这个先搁置，周五再捡起来。',
                  "/wɪr ʃɔːrt ɑːn taɪm soʊ lets ˈteɪbəl ðɪs ənd pɪk ɪt ʌp ɑːn ˈfraɪdeɪ/",
                  [
                    F('short', '/ʃɔːrt/', 'r', 'short 美音 /ʃɔːrt/，r 要发。'),
                    F('table', '/ˈteɪbəl/', 'l', '美式 table = 先搁置。词尾 dark l。'),
                    F('this', '/ðɪs/', 'ð', 'this 浊 /ð/，不要读成 /dɪs/。')
                  ]
                )
              ]
            }
          ]
        },
        {
          id: 'mtg-s2',
          title: '推进决议',
          goal: '把待办落到人，该线下的不占全员。',
          lessons: [
            {
              id: 'mtg-l4',
              title: '待办拍板',
              minutes: 3,
              focusLabel: '闪音 t 与 æ',
              lines: [
                Ln(
                  'mtg-l4-a',
                  "That's an action item for me — I'll share the draft by end of day.",
                  '这条待办归我——我今天下班前发草稿。',
                  "/ðæts ən ˈækʃən ˈaɪt̬əm fɔːr mi aɪl ʃer ðə dræft baɪ end əv deɪ/",
                  [
                    F('action', '/ˈækʃən/', 'æ', 'action 开口 /æ/。'),
                    F('item', '/ˈaɪt̬əm/', 'flap', 'item 美音 t 常弹成 /t̬/，接近轻快的 d。'),
                    F('draft', '/dræft/', 'æ', 'draft 美音 /dræft/，a 是 /æ/ 不是英音 /ɑː/。')
                  ]
                ),
                Ln(
                  'mtg-l4-b',
                  'Please close the loop with the vendor once the contract is signed.',
                  '合同一签，请跟供应商闭环。',
                  "/pliːz kloʊz ðə luːp wɪð ðə ˈvendər wʌns ðə ˈkɑːntrækt ɪz saɪnd/",
                  [
                    F('close', '/kloʊz/', 'oʊ', 'close 作动词是 /kloʊz/，s 发 /z/。'),
                    F('loop', '/luːp/', 'uː', 'loop 长 /uː/。'),
                    F('vendor', '/ˈvendər/', 'ɚ', 'vendor 尾音 /ɚ/ 卷舌。')
                  ]
                )
              ]
            },
            {
              id: 'mtg-l5',
              title: '线下处理',
              minutes: 2,
              focusLabel: '/ɑː/ 与 /ð/',
              lines: [
                Ln(
                  'mtg-l5-a',
                  "Since this only affects two teams, let's take it offline after standup.",
                  '这只影响两个组，站会后我们线下聊。',
                  "/sɪns ðɪs ˈoʊnli əˈfekts tuː tiːmz lets teɪk ɪt ˌɑːfˈlaɪn ˈæftər ˈstændʌp/",
                  [
                    F('this', '/ðɪs/', 'ð', 'this：/ðɪs/。'),
                    F('offline', '/ˌɑːfˈlaɪn/', 'ɑː', 'offline 的 off 美音 /ɑːf/。'),
                    F('after', '/ˈæftər/', 'æ', 'after：/æ/ + 尾音 /ɚ/，不要发成英音 /ˈɑːftə/。')
                  ]
                ),
                Ln(
                  'mtg-l5-b',
                  "Feel free to chime in if I'm missing context from your side.",
                  '如果我漏了你们那边的背景，请随时补充。',
                  "/fiːl friː tə tʃaɪm ɪn ɪf aɪm ˈmɪsɪŋ ˈkɑːntekst frʌm jɔːr saɪd/",
                  [
                    F('chime', '/tʃaɪm/', 'tʃ', 'chime 词首 /tʃ/，不要读成 /ʃaɪm/。'),
                    F('missing', '/ˈmɪsɪŋ/', 'ɪ', 'missing 短 /ɪ/，词尾 /ŋ/ 不要加 /g/。'),
                    F('your', '/jɔːr/', 'r', 'your /jɔːr/。')
                  ]
                )
              ]
            },
            {
              id: 'mtg-l6',
              title: '同步口径',
              minutes: 3,
              focusLabel: 'ŋ 与 ɪ',
              lines: [
                Ln(
                  'mtg-l6-a',
                  "Let's sync up for ten minutes after lunch on the remaining blockers.",
                  '午饭后同步十分钟，把剩下的卡点过一下。',
                  "/lets sɪŋk ʌp fɔːr ten ˈmɪnɪts ˈæftər lʌntʃ ɑːn ðə rɪˈmeɪnɪŋ ˈblɑːkərz/",
                  [
                    F('sync', '/sɪŋk/', 'ɪ', 'sync 读 /sɪŋk/，词尾是 /k/ 不是 /s/。'),
                    F('after', '/ˈæftər/', 'æ', 'after 美音 /æftər/。'),
                    F('blockers', '/ˈblɑːkərz/', 'ɑː', 'blockers 美音 /ɑː/ + 尾音 /ɚz/。')
                  ]
                ),
                Ln(
                  'mtg-l6-b',
                  "I'll circle back this afternoon with the exact numbers.",
                  '我今天下午带准确数字再回来。',
                  "/aɪl ˈsɝːkəl bæk ðɪs ˌæftərˈnuːn wɪð ði ɪɡˈzækt ˈnʌmbərz/",
                  [
                    F('circle', '/ˈsɝːkəl/', 'ɝː', 'circle 重音 cir 是 /ɝː/，词尾 dark l。'),
                    F('back', '/bæk/', 'æ', 'back 开口 /æ/，不要发成 /bek/。'),
                    F('afternoon', '/ˌæftərˈnuːn/', 'æ', 'afternoon：/æ/ + 卷舌 /ɚ/。')
                  ]
                )
              ]
            }
          ]
        },
        {
          id: 'mtg-s3',
          title: '会后闭环',
          goal: '散会前把负责人和截止日说出口。',
          lessons: [
            {
              id: 'mtg-l7',
              title: '会后跟进',
              minutes: 3,
              focusLabel: '卷舌 r',
              lines: [
                Ln(
                  'mtg-l7-a',
                  "I'll touch base with legal this morning and report back.",
                  '我今早和法律对一下，然后回报。',
                  "/aɪl tʌtʃ beɪs wɪð ˈliːɡəl ðɪs ˈmɔːrnɪŋ ənd rɪˈpɔːrt bæk/",
                  [
                    F('touch', '/tʌtʃ/', 'tʃ', 'touch 是 /tʌtʃ/，词尾 /tʃ/ 不要读成 /ʃ/。'),
                    F('this', '/ðɪs/', 'ð', 'this /ðɪs/。'),
                    F('morning', '/ˈmɔːrnɪŋ/', 'r', 'morning 美音带 r。')
                  ]
                ),
                Ln(
                  'mtg-l7-b',
                  'Please close the loop with finance before we send the recap.',
                  '发纪要前，请先和财务闭环。',
                  "/pliːz kloʊz ðə luːp wɪð ˈfaɪnæns bɪˈfɔːr wi send ðə ˈriːkæp/",
                  [
                    F('close', '/kloʊz/', 'oʊ', 'close 动词 /kloʊz/。'),
                    F('finance', '/ˈfaɪnæns/', 'æ', 'finance 名词常重音在 fi，nance 是 /æ/。'),
                    F('recap', '/ˈriːkæp/', 'æ', 'recap 的 cap 是 /æ/。')
                  ]
                )
              ]
            },
            {
              id: 'mtg-l8',
              title: '纪要口径',
              minutes: 2,
              focusLabel: '/ð/ 与 /æ/',
              lines: [
                Ln(
                  'mtg-l8-a',
                  "Quick recap: we own the API, and design will send the final mock by Thursday.",
                  '快速回顾：API 归我们，设计周四前出终稿。',
                  "/kwɪk ˈriːkæp wi oʊn ði ˌeɪ piː ˈaɪ ənd dɪˈzaɪn wɪl send ðə ˈfaɪnl mɑːk baɪ ˈθɝːzdeɪ/",
                  [
                    F('Quick', '/kwɪk/', 'ɪ', 'Quick 短 /ɪ/。'),
                    F('recap', '/ˈriːkæp/', 'æ', 'recap /ˈriːkæp/。'),
                    F('Thursday', '/ˈθɝːzdeɪ/', 'θ', 'Thursday /θɝː/。')
                  ]
                ),
                Ln(
                  'mtg-l8-b',
                  "Let me recap the action items so we're not relying on memory.",
                  '我把待办再过一遍，别靠脑子记。',
                  "/let mi ˈriːkæp ði ˈækʃən ˈaɪt̬əmz soʊ wɪr nɑːt rɪˈlaɪɪŋ ɑːn ˈmeməri/",
                  [
                    F('action', '/ˈækʃən/', 'æ', 'action /æk/。'),
                    F('items', '/ˈaɪt̬əmz/', 'flap', 'items 美音 t 可闪音。'),
                    F('memory', '/ˈmeməri/', 'ɚ', 'memory 尾音节弱读，美音可带很轻的 r 色彩。')
                  ]
                )
              ]
            },
            {
              id: 'mtg-l9',
              title: '截止确认',
              minutes: 3,
              focusLabel: 'r 与 dark l',
              lines: [
                Ln(
                  'mtg-l9-a',
                  "I'll share the draft by end of day. Please revert if that date slips.",
                  '我今天下班前发草稿。日期若有变请回复。',
                  "/aɪl ʃer ðə dræft baɪ end əv deɪ pliːz rɪˈvɝːt ɪf ðæt deɪt slɪps/",
                  [
                    F('share', '/ʃer/', 'r', 'share 美音 /ʃer/。'),
                    F('draft', '/dræft/', 'æ', 'draft /æ/。'),
                    F('revert', '/rɪˈvɝːt/', 'ɝː', 'revert /ɝː/ 卷舌。')
                  ]
                ),
                Ln(
                  'mtg-l9-b',
                  "Next steps: I'll send the notes today, and you'll own the customer call.",
                  '下一步：我今天发纪要，客户电话你来主谈。',
                  "/nekst steps aɪl send ðə noʊts təˈdeɪ ənd jul oʊn ðə ˈkʌstəmər kɔːl/",
                  [
                    F('Next', '/nekst/', 'e', 'Next 词尾 /kst/ 收住。'),
                    F("you'll", '/juːl/', 'l', "you'll 词尾 dark l。"),
                    F('own', '/oʊn/', 'oʊ', 'own 美音 /oʊn/。')
                  ]
                )
              ]
            }
          ]
        }
      ]
    },
    {
      id: 'course-email',
      title: '客户邮件',
      scenario: '商务邮件',
      blurb: '会后落笔、催办、延误说明：把电话变成可执行的美式书面口径。',
      minutes: 24,
      stages: [
        {
          id: 'em-s1',
          title: '会后落笔',
          goal: '把电话纪要写成可执行邮件，不靠记忆。',
          lessons: [
            {
              id: 'em-l1',
              title: '会后纪要',
              minutes: 3,
              focusLabel: '/æ/ 与 r',
              lines: [
                Ln(
                  'em-l1-a',
                  "I'll drop you a note after this call with the dates so we're not relying on memory.",
                  '通话后我会把日期写成邮件，避免靠记忆。',
                  "/aɪl drɑːp ju ə noʊt ˈæftər ðɪs kɔːl wɪð ðə deɪts soʊ wɪr nɑːt rɪˈlaɪɪŋ ɑːn ˈmeməri/",
                  [
                    F('drop', '/drɑːp/', 'ɑː', 'drop 美音 /drɑːp/。'),
                    F('after', '/ˈæftər/', 'æ', 'after /æftər/，不要英音 /ɑːftə/。'),
                    F('this', '/ðɪs/', 'ð', 'this /ðɪs/。')
                  ]
                ),
                Ln(
                  'em-l1-b',
                  "I'll put the recovery date in writing before close of business.",
                  '我会在下班前把追件日期写成书面。',
                  "/aɪl pʊt ðə rɪˈkʌvəri deɪt ɪn ˈraɪtɪŋ bɪˈfɔːr kloʊs əv ˈbɪznɪs/",
                  [
                    F('put', '/pʊt/', 'ʊ', 'put 短 /ʊ/，不要发成 /pʌt/。'),
                    F('recovery', '/rɪˈkʌvəri/', 'ɚ', 'recovery 重音 cover，尾音轻卷。'),
                    F('writing', '/ˈraɪtɪŋ/', 'r', 'writing 词首 r 清晰。')
                  ]
                )
              ]
            },
            {
              id: 'em-l2',
              title: '纪要口径',
              minutes: 3,
              focusLabel: '/æ/ 与 /ɝː/',
              lines: [
                Ln(
                  'em-l2-a',
                  'As discussed, please air four hundred pieces and sea the rest.',
                  '按刚才谈的：空运四百件，其余海运。',
                  "/æz dɪˈskʌst pliːz er fɔːr ˈhʌndrəd ˈpiːsɪz ənd siː ðə rest/",
                  [
                    F('As', '/æz/', 'æ', 'As discussed 的 as 是 /æz/。'),
                    F('discussed', '/dɪˈskʌst/', 'ʌ', 'discussed 重音 cuss。'),
                    F('air', '/er/', 'r', 'air /er/ 带 r。')
                  ]
                ),
                Ln(
                  'em-l2-b',
                  "Further to our call, I'm sending the packing list and the B/L draft.",
                  '接刚才电话，装箱单和提单草稿我发过来。',
                  "/ˈfɝːðər tu aʊər kɔːl aɪm ˈsendɪŋ ðə ˈpækɪŋ lɪst ənd ðə ˌbi ˈel dræft/",
                  [
                    F('Further', '/ˈfɝːðər/', 'ɝː', 'Further：卷舌 /ɝː/ + 浊 /ð/。'),
                    F('our', '/aʊər/', 'r', 'our 美音 /aʊər/。'),
                    F('draft', '/dræft/', 'æ', 'draft /æ/。')
                  ]
                )
              ]
            },
            {
              id: 'em-l3',
              title: '抄送对齐',
              minutes: 2,
              focusLabel: '/uː/ 与 /ɑː/',
              lines: [
                Ln(
                  'em-l3-a',
                  'Just looping quality in so they see the deviation request.',
                  '我把质量抄进来，让他们看到偏差申请。',
                  "/dʒʌst ˈluːpɪŋ ˈkwɑːləti ɪn soʊ ðeɪ siː ðə ˌdiːviˈeɪʃən rɪˈkwest/",
                  [
                    F('looping', '/ˈluːpɪŋ/', 'uː', 'looping 长 /uː/。'),
                    F('they', '/ðeɪ/', 'ð', 'they 浊 /ð/。'),
                    F('quality', '/ˈkwɑːləti/', 'ɑː', 'quality 美音 /ɑː/，不要 /ɒ/。')
                  ]
                ),
                Ln(
                  'em-l3-b',
                  'Please copy me on the broker thread going forward.',
                  '之后报关行那条邮件请抄我。',
                  "/pliːz ˈkɑːpi mi ɑːn ðə ˈbroʊkər θred ˈɡoʊɪŋ ˈfɔːrwərd/",
                  [
                    F('copy', '/ˈkɑːpi/', 'ɑː', 'copy 美音 /ˈkɑːpi/。'),
                    F('broker', '/ˈbroʊkər/', 'ɚ', 'broker /oʊ/ + /ɚ/。'),
                    F('forward', '/ˈfɔːrwərd/', 'r', 'forward 两个 r 都要有色彩。')
                  ]
                )
              ]
            }
          ]
        },
        {
          id: 'em-s2',
          title: '催办跟进',
          goal: '催回复时清楚、不凶，把截止日写死。',
          lessons: [
            {
              id: 'em-l4',
              title: '催回复',
              minutes: 3,
              focusLabel: '/ɝː/ 与 /θ/',
              lines: [
                Ln(
                  'em-l4-a',
                  'Further to my email yesterday, I still need the OA today.',
                  '接昨天邮件，我今天仍需要订单确认。',
                  "/ˈfɝːðər tə maɪ ˈimeɪl ˈjestərdeɪ aɪ stɪl niːd ði ˌoʊ ˈeɪ təˈdeɪ/",
                  [
                    F('Further', '/ˈfɝːðər/', 'ɝː', 'Further /ɝːðər/。'),
                    F('still', '/stɪl/', 'ɪ', 'still 短 /ɪ/ + dark l。'),
                    F('need', '/niːd/', 'iː', 'need 长 /iː/，和 still 的 /ɪ/ 对照。')
                  ]
                ),
                Ln(
                  'em-l4-b',
                  'Please revert by close of business Thursday so I can lock the booking.',
                  '请周四下班前回我，我好把舱位锁死。',
                  "/pliːz rɪˈvɝːt baɪ kloʊs əv ˈbɪznɪs ˈθɝːzdeɪ soʊ aɪ kæn lɑːk ðə ˈbʊkɪŋ/",
                  [
                    F('revert', '/rɪˈvɝːt/', 'ɝː', 'revert /ɝː/。'),
                    F('Thursday', '/ˈθɝːzdeɪ/', 'θ', 'Thursday /θɝː/。'),
                    F('lock', '/lɑːk/', 'ɑː', 'lock 美音 /lɑːk/。')
                  ]
                )
              ]
            },
            {
              id: 'em-l5',
              title: '升级抄送',
              minutes: 2,
              focusLabel: 'r 与 /ɪ/',
              lines: [
                Ln(
                  'em-l5-a',
                  "Please loop me in on anything to the customer. I don't want surprises.",
                  '对客户的任何邮件请抄我。我不想有意外。',
                  "/pliːz luːp mi ɪn ɑːn ˈeniθɪŋ tə ðə ˈkʌstəmər aɪ doʊnt wɑːnt sərˈpraɪzɪz/",
                  [
                    F('loop', '/luːp/', 'uː', 'loop /luːp/。'),
                    F('anything', '/ˈeniθɪŋ/', 'θ', 'anything 里的 th 是 /θ/。'),
                    F('customer', '/ˈkʌstəmər/', 'ɚ', 'customer 尾音 /ɚ/。')
                  ]
                ),
                Ln(
                  'em-l5-b',
                  "I'm looping finance in so they see the recovery date in writing.",
                  '我把财务抄进来，让他们看到书面追件日期。',
                  "/aɪm ˈluːpɪŋ ˈfaɪnæns ɪn soʊ ðeɪ siː ðə rɪˈkʌvəri deɪt ɪn ˈraɪtɪŋ/",
                  [
                    F('looping', '/ˈluːpɪŋ/', 'uː', 'looping /uː/。'),
                    F('finance', '/ˈfaɪnæns/', 'æ', 'finance 的 nance /æ/。'),
                    F('writing', '/ˈraɪtɪŋ/', 'r', 'writing 词首 r。')
                  ]
                )
              ]
            },
            {
              id: 'em-l6',
              title: '书面确认',
              minutes: 3,
              focusLabel: '/aɪ/ 与 dark l',
              lines: [
                Ln(
                  'em-l6-a',
                  "I'll put that in writing before close of business so we have a paper trail.",
                  '下班前写成书面，这样我们有据可查。',
                  "/aɪl pʊt ðæt ɪn ˈraɪtɪŋ bɪˈfɔːr kloʊs əv ˈbɪznɪs soʊ wi hæv ə ˈpeɪpər treɪl/",
                  [
                    F("I'll", '/aɪl/', 'l', "I'll 词尾 dark l。"),
                    F('writing', '/ˈraɪtɪŋ/', 'aɪ', 'writing /aɪ/。'),
                    F('paper', '/ˈpeɪpər/', 'ɚ', 'paper 尾音 /ɚ/。')
                  ]
                ),
                Ln(
                  'em-l6-b',
                  'Just to confirm in writing: air four hundred, ocean the balance, Thursday cutoff.',
                  '书面确认：空运四百，其余海运，周四截关。',
                  "/dʒʌst tə kənˈfɝːm ɪn ˈraɪtɪŋ er fɔːr ˈhʌndrəd ˈoʊʃən ðə ˈbæləns ˈθɝːzdeɪ ˈkʌtɔːf/",
                  [
                    F('confirm', '/kənˈfɝːm/', 'ɝː', 'confirm /ɝː/。'),
                    F('writing', '/ˈraɪtɪŋ/', 'r', 'writing r。'),
                    F('Thursday', '/ˈθɝːzdeɪ/', 'θ', 'Thursday /θ/。')
                  ]
                )
              ]
            }
          ]
        },
        {
          id: 'em-s3',
          title: '难邮件',
          goal: '延误、让步和请求写得职业、可执行。',
          lessons: [
            {
              id: 'em-l7',
              title: '延误说明',
              minutes: 3,
              focusLabel: '/eɪ/ 与 /ð/',
              lines: [
                Ln(
                  'em-l7-a',
                  "The sailing rolled. I'll send a revised ETA after I talk to the carrier.",
                  '这班船甩柜了。我和船司谈完就发修订 ETA。',
                  "/ðə ˈseɪlɪŋ roʊld aɪl send ə rɪˈvaɪzd ˌiː tiː ˈeɪ ˈæftər aɪ tɔːk tə ðə ˈkæriər/",
                  [
                    F('sailing', '/ˈseɪlɪŋ/', 'eɪ', 'sailing /eɪ/。'),
                    F('rolled', '/roʊld/', 'oʊ', 'rolled /oʊ/。'),
                    F('carrier', '/ˈkæriər/', 'æ', 'carrier 开口 /æ/，尾音 /ɚ/。')
                  ]
                ),
                Ln(
                  'em-l7-b',
                  "I hear your concern on timing, and I'll come back with a recovery plan today.",
                  '我理解你对时间的担心，今天我会带回追件方案。',
                  "/aɪ hɪr jɔːr kənˈsɝːn ɑːn ˈtaɪmɪŋ ənd aɪl kʌm bæk wɪð ə rɪˈkʌvəri plæn təˈdeɪ/",
                  [
                    F('hear', '/hɪr/', 'r', 'hear 美音 /hɪr/。'),
                    F('concern', '/kənˈsɝːn/', 'ɝː', 'concern /ɝːn/。'),
                    F('back', '/bæk/', 'æ', 'back /æ/。')
                  ]
                )
              ]
            },
            {
              id: 'em-l8',
              title: '请求行动',
              minutes: 2,
              focusLabel: '/æ/ 与 /θ/',
              lines: [
                Ln(
                  'em-l8-a',
                  "Could you approve the air cost today so we don't miss Thursday's cutoff?",
                  '能否今天批准空运费，以免错过周四截关？',
                  "/kʊd ju əˈpruːv ði er kɑːst təˈdeɪ soʊ wi doʊnt mɪs ˈθɝːzdeɪz ˈkʌtɔːf/",
                  [
                    F('approve', '/əˈpruːv/', 'uː', 'approve 重音 prove，/uː/。'),
                    F('cost', '/kɑːst/', 'ɑː', 'cost /kɑːst/。'),
                    F('Thursday', '/ˈθɝːzdeɪ/', 'θ', 'Thursday /θɝː/。')
                  ]
                ),
                Ln(
                  'em-l8-b',
                  'Please confirm the quantity in writing so I can release the booking.',
                  '请书面确认数量，我好放订舱。',
                  "/pliːz kənˈfɝːm ðə ˈkwɑːntəti ɪn ˈraɪtɪŋ soʊ aɪ kæn rɪˈliːs ðə ˈbʊkɪŋ/",
                  [
                    F('confirm', '/kənˈfɝːm/', 'ɝː', 'confirm /ɝː/。'),
                    F('quantity', '/ˈkwɑːntəti/', 'ɑː', 'quantity 美音 /ɑː/。'),
                    F('booking', '/ˈbʊkɪŋ/', 'ʊ', 'booking /ʊ/。')
                  ]
                )
              ]
            },
            {
              id: 'em-l9',
              title: '收尾致谢',
              minutes: 3,
              focusLabel: '/æ/ 与 /θ/',
              lines: [
                Ln(
                  'em-l9-a',
                  'Thanks for following through on the packing list so quickly.',
                  '谢谢你这么快把装箱单落实到位。',
                  "/θæŋks fɔːr ˈfɑːloʊɪŋ θruː ɑːn ðə ˈpækɪŋ lɪst soʊ ˈkwɪkli/",
                  [
                    F('Thanks', '/θæŋks/', 'θ', 'Thanks：/θ/ + 开口 /æ/。'),
                    F('following', '/ˈfɑːloʊɪŋ/', 'ɑː', 'following 美音 /ɑː/ + /oʊ/。'),
                    F('through', '/θruː/', 'θ', 'through /θruː/，gh 不发音。')
                  ]
                ),
                Ln(
                  'em-l9-b',
                  'Happy to jump on a call tomorrow if that would unblock you.',
                  '如果能帮你解开卡点，我很乐意明天上个电话。',
                  "/ˈhæpi tə dʒʌmp ɑːn ə kɔːl təˈmɑːroʊ ɪf ðæt wʊd ˌʌnˈblɑːk ju/",
                  [
                    F('Happy', '/ˈhæpi/', 'æ', 'Happy 开口 /æ/。'),
                    F('call', '/kɔːl/', 'l', 'call dark l。'),
                    F('tomorrow', '/təˈmɑːroʊ/', 'ɑː', 'tomorrow 美音 /ɑː/ + 词尾 /oʊ/。')
                  ]
                )
              ]
            }
          ]
        }
      ]
    },
    {
      id: 'course-clients',
      title: '客户沟通',
      scenario: '客户沟通',
      blurb: '管预期、接住担心、把下一步约死：客户通话用美音说稳。',
      minutes: 24,
      stages: [
        {
          id: 'cli-s1',
          title: '预期管理',
          goal: '先把能做、不能做和时间讲清楚，避免后期翻车。',
          lessons: [
            {
              id: 'cli-l1',
              title: '管预期',
              minutes: 3,
              focusLabel: '/æ/ 与 /eɪ/',
              lines: [
                Ln(
                  'cli-l1-a',
                  'We should manage expectations on the timeline — two weeks is aggressive.',
                  '时间预期要管住——两周太紧了。',
                  "/wi ʃʊd ˈmænɪdʒ ˌekspekˈteɪʃənz ɑːn ðə ˈtaɪmlaɪn tuː wiːks ɪz əˈɡresɪv/",
                  [
                    F('manage', '/ˈmænɪdʒ/', 'æ', 'manage 开口 /æ/，g 读 /dʒ/。'),
                    F('expectations', '/ˌekspekˈteɪʃənz/', 'eɪ', 'expectations 主重音在 ta /teɪ/。'),
                    F('timeline', '/ˈtaɪmlaɪn/', 'aɪ', 'timeline 两个 /aɪ/。')
                  ]
                ),
                Ln(
                  'cli-l1-b',
                  "On our end, the integration is ready; we're waiting on your API keys.",
                  '我方集成已经好了；我们在等你们的 API 密钥。',
                  "/ɑːn aʊər end ði ˌɪntəˈɡreɪʃən ɪz ˈredi wɪr ˈweɪtɪŋ ɑːn jɔːr ˌeɪ piː ˈaɪ kiːz/",
                  [
                    F('On', '/ɑːn/', 'ɑː', 'On 美音 /ɑːn/。'),
                    F('our', '/aʊər/', 'r', 'our /aʊər/。'),
                    F('your', '/jɔːr/', 'r', 'your /jɔːr/。')
                  ]
                )
              ]
            },
            {
              id: 'cli-l2',
              title: '给范围',
              minutes: 3,
              focusLabel: '/ɔː/ 与 r',
              lines: [
                Ln(
                  'cli-l2-a',
                  'Can you give me a ballpark figure for the implementation cost?',
                  '实施费用能不能给个大概范围？',
                  "/kæn ju ɡɪv mi ə ˈbɔːlpɑːrk ˈfɪɡjər fɔːr ði ˌɪmpləmenˈteɪʃən kɑːst/",
                  [
                    F('ballpark', '/ˈbɔːlpɑːrk/', 'l', 'ballpark：dark l + 词尾 r。'),
                    F('figure', '/ˈfɪɡjər/', 'ɚ', 'figure 尾音 /ɚ/，不要读成 /ˈfɪɡə/。'),
                    F('cost', '/kɑːst/', 'ɑː', 'cost /kɑːst/。')
                  ]
                ),
                Ln(
                  'cli-l2-b',
                  'Our usual turnaround for a proposal is three business days.',
                  '方案通常三个工作日能交。',
                  "/aʊər ˈjuːʒuəl ˈtɝːnəraʊnd fɔːr ə prəˈpoʊzəl ɪz θriː ˈbɪznɪs deɪz/",
                  [
                    F('Our', '/aʊər/', 'r', 'Our /aʊər/。'),
                    F('turnaround', '/ˈtɝːnəraʊnd/', 'ɝː', 'turnaround 重音 turn 是 /ɝː/。'),
                    F('three', '/θriː/', 'θ', 'three 词首 /θ/，不要读成 /triː/。')
                  ]
                )
              ]
            },
            {
              id: 'cli-l3',
              title: '下一步',
              minutes: 2,
              focusLabel: '/æ/ 与 /oʊ/',
              lines: [
                Ln(
                  'cli-l3-a',
                  "Next steps: I'll send the proposal today, and you'll review it by Thursday.",
                  '下一步：我今天发方案，请你周四前看完。',
                  "/nekst steps aɪl send ðə prəˈpoʊzəl təˈdeɪ ənd jul rɪˈvjuː ɪt baɪ ˈθɝːzdeɪ/",
                  [
                    F('Next', '/nekst/', 'e', 'Next /nekst/。'),
                    F('proposal', '/prəˈpoʊzəl/', 'oʊ', 'proposal 重音 po 是 /oʊ/，词尾 dark l。'),
                    F('Thursday', '/ˈθɝːzdeɪ/', 'θ', 'Thursday /θɝː/。')
                  ]
                ),
                Ln(
                  'cli-l3-b',
                  'Let me come back with a revised timeline after I check with engineering.',
                  '我和工程核对后，再带修订时间表回来。',
                  "/let mi kʌm bæk wɪð ə rɪˈvaɪzd ˈtaɪmlaɪn ˈæftər aɪ tʃek wɪð ˌendʒəˈnɪrɪŋ/",
                  [
                    F('come', '/kʌm/', 'ʌ', 'come /ʌ/，不要发成 /kɑːm/。'),
                    F('back', '/bæk/', 'æ', 'back /æ/。'),
                    F('check', '/tʃek/', 'tʃ', 'check /tʃek/，不要读成 /ʃek/。')
                  ]
                )
              ]
            }
          ]
        },
        {
          id: 'cli-s2',
          title: '顾虑处理',
          goal: '接住担心，把方案和数字再核对后回复。',
          lessons: [
            {
              id: 'cli-l4',
              title: '接住担心',
              minutes: 3,
              focusLabel: '/ɝː/ 与 /ð/',
              lines: [
                Ln(
                  'cli-l4-a',
                  'I hear your concern about downtime, and we can schedule the cutover on a weekend.',
                  '我理解你对停机的担心，切换可以排在周末。',
                  "/aɪ hɪr jɔːr kənˈsɝːn əˈbaʊt ˈdaʊntaɪm ənd wi kæn ˈskedʒuːl ðə ˈkʌtoʊvər ɑːn ə ˈwiːkend/",
                  [
                    F('hear', '/hɪr/', 'r', 'hear /hɪr/。'),
                    F('concern', '/kənˈsɝːn/', 'ɝː', 'concern /ɝːn/。'),
                    F('schedule', '/ˈskedʒuːl/', 'e', '美音 schedule 是 /ˈskedʒuːl/，不是英音 /ˈʃedjuːl/。')
                  ]
                ),
                Ln(
                  'cli-l4-b',
                  "Legal is a key stakeholder here, so we shouldn't send this without their review.",
                  '法务是关键干系人，没他们审过不要外发。',
                  "/ˈliːɡəl ɪz ə kiː ˈsteɪkhoʊldɚ hɪr soʊ wi ˈʃʊdnt send ðɪs wɪˈðaʊt ðer rɪˈvjuː/",
                  [
                    F('Legal', '/ˈliːɡəl/', 'l', 'Legal 词尾 dark l。'),
                    F('stakeholder', '/ˈsteɪkhoʊldɚ/', 'ɚ', 'stakeholder 尾音 /ɚ/，hold 是 /oʊ/。'),
                    F('without', '/wɪˈðaʊt/', 'ð', 'without 浊 /ð/。')
                  ]
                )
              ]
            },
            {
              id: 'cli-l5',
              title: '核对数字',
              minutes: 3,
              focusLabel: '/ʌ/ 与 /tʃ/',
              lines: [
                Ln(
                  'cli-l5-a',
                  "I'll double-check the numbers with finance before we send the quote.",
                  '发报价前，我会和财务再对一遍数字。',
                  "/aɪl ˌdʌbəlˈtʃek ðə ˈnʌmbərz wɪð ˈfaɪnæns bɪˈfɔːr wi send ðə kwoʊt/",
                  [
                    F('double-check', '/ˌdʌbəlˈtʃek/', 'tʃ', 'double-check 主重音在 check，/tʃ/ 不要读成 /ʃ/。'),
                    F('numbers', '/ˈnʌmbərz/', 'ɚ', 'numbers /ɚz/。'),
                    F('quote', '/kwoʊt/', 'oʊ', 'quote /oʊ/。')
                  ]
                ),
                Ln(
                  'cli-l5-b',
                  'Let me come back with a revised number after I check inventory on our end.',
                  '我核对我方库存后，再带修订数字回来。',
                  "/let mi kʌm bæk wɪð ə rɪˈvaɪzd ˈnʌmbər ˈæftər aɪ tʃek ˈɪnvəntɔːri ɑːn aʊər end/",
                  [
                    F('come', '/kʌm/', 'ʌ', 'come /ʌ/。'),
                    F('back', '/bæk/', 'æ', 'back /æ/。'),
                    F('inventory', '/ˈɪnvəntɔːri/', 'ɪ', 'inventory 美音重音在 in，词尾有 r 色彩。')
                  ]
                )
              ]
            },
            {
              id: 'cli-l6',
              title: '承诺边界',
              minutes: 2,
              focusLabel: '/oʊ/ 与 /θ/',
              lines: [
                Ln(
                  'cli-l6-a',
                  "I don't want to over-promise. Two weeks is tight if your keys slip.",
                  '我不想过度承诺。如果密钥晚到，两周会很紧。',
                  "/aɪ doʊnt wɑːnt tə ˈoʊvər ˈprɑːmɪs tuː wiːks ɪz taɪt ɪf jɔːr kiːz slɪp/",
                  [
                    F("don't", '/doʊnt/', 'oʊ', "don't /doʊnt/。"),
                    F('over', '/ˈoʊvɚ/', 'oʊ', 'over /oʊ/ + /ɚ/。'),
                    F('promise', '/ˈprɑːmɪs/', 'ɑː', 'promise /ɑː/。')
                  ]
                ),
                Ln(
                  'cli-l6-b',
                  'We can do the setup this month, but the weekly review starts after go-live.',
                  '这个月可以做上线部署，但周度复盘从上线后才开始。',
                  "/wi kæn du ðə ˈsetʌp ðɪs mʌnθ bʌt ðə ˈwiːkli rɪˈvjuː stɑːrts ˈæftər ɡoʊ laɪv/",
                  [
                    F('can', '/kæn/', 'æ', 'can /æ/。'),
                    F('month', '/mʌnθ/', 'θ', 'month 词尾 /θ/。'),
                    F('after', '/ˈæftər/', 'æ', 'after /æftər/。')
                  ]
                )
              ]
            }
          ]
        },
        {
          id: 'cli-s3',
          title: '推进成交',
          goal: '把价值、跟进和会议约成下一步。',
          lessons: [
            {
              id: 'cli-l7',
              title: '讲价值',
              minutes: 3,
              focusLabel: '/æ/ 与 /uː/',
              lines: [
                Ln(
                  'cli-l7-a',
                  'The value-add of this package is the weekly optimization review, not just the setup.',
                  '这套方案的增值是每周优化复盘，不只是部署。',
                  "/ðə ˈvæljuː æd əv ðɪs ˈpækɪdʒ ɪz ðə ˈwiːkli ˌɑːptəməˈzeɪʃən rɪˈvjuː nɑːt dʒʌst ðə ˈsetʌp/",
                  [
                    F('value', '/ˈvæljuː/', 'æ', 'value 开口 /æ/，词尾 /juː/ 不要丢掉 /j/。'),
                    F('this', '/ðɪs/', 'ð', 'this /ðɪs/。'),
                    F('package', '/ˈpækɪdʒ/', 'æ', 'package /æ/，词尾 /dʒ/。')
                  ]
                ),
                Ln(
                  'cli-l7-b',
                  'What you get is a named owner on our end, not a ticket queue.',
                  '你得到的是我方具名负责人，不是工单队列。',
                  "/wʌt ju ɡet ɪz ə neɪmd ˈoʊnɚ ɑːn aʊər end nɑːt ə ˈtɪkɪt kjuː/",
                  [
                    F('named', '/neɪmd/', 'eɪ', 'named /eɪ/。'),
                    F('owner', '/ˈoʊnɚ/', 'ɚ', 'owner /oʊ/ + /ɚ/。'),
                    F('our', '/aʊər/', 'r', 'our /aʊər/。')
                  ]
                )
              ]
            },
            {
              id: 'cli-l8',
              title: '约会议',
              minutes: 2,
              focusLabel: '/æ/ 与 dark l',
              lines: [
                Ln(
                  'cli-l8-a',
                  'Happy to jump on a call tomorrow if that would unblock you.',
                  '如果能帮你解开卡点，我很乐意明天开个电话会。',
                  "/ˈhæpi tə dʒʌmp ɑːn ə kɔːl təˈmɑːroʊ ɪf ðæt wʊd ˌʌnˈblɑːk ju/",
                  [
                    F('Happy', '/ˈhæpi/', 'æ', 'Happy /æ/。'),
                    F('call', '/kɔːl/', 'l', 'call dark l。'),
                    F('tomorrow', '/təˈmɑːroʊ/', 'ɑː', 'tomorrow /ɑː/。')
                  ]
                ),
                Ln(
                  'cli-l8-b',
                  "I'll follow through on the contract changes today and send you a redline.",
                  '合同改动我今天跟到底，并给你发红线版。',
                  "/aɪl ˈfɑːloʊ θruː ɑːn ðə ˈkɑːntrækt tʃeɪndʒɪz təˈdeɪ ənd send ju ə ˈredlaɪn/",
                  [
                    F('follow', '/ˈfɑːloʊ/', 'ɑː', 'follow 美音 /ɑː/ + /oʊ/。'),
                    F('through', '/θruː/', 'θ', 'through /θruː/。'),
                    F('contract', '/ˈkɑːntrækt/', 'ɑː', 'contract 名词重音在 con，/ɑː/ 与 /æ/。')
                  ]
                )
              ]
            },
            {
              id: 'cli-l9',
              title: '收口确认',
              minutes: 3,
              focusLabel: 'r 与 /ɝː/',
              lines: [
                Ln(
                  'cli-l9-a',
                  "Thanks for following through so quickly. I'll send next steps before noon.",
                  '谢谢你跟得这么快。中午前我会把下一步发过来。',
                  "/θæŋks fɔːr ˈfɑːloʊɪŋ θruː soʊ ˈkwɪkli aɪl send nekst steps bɪˈfɔːr nuːn/",
                  [
                    F('Thanks', '/θæŋks/', 'θ', 'Thanks /θæŋks/。'),
                    F('following', '/ˈfɑːloʊɪŋ/', 'ɑː', 'following /ɑː/。'),
                    F('through', '/θruː/', 'θ', 'through /θruː/。')
                  ]
                ),
                Ln(
                  'cli-l9-b',
                  "On our end we're aligned. Please confirm the go-live date in writing.",
                  '我方已经对齐。请书面确认上线日期。',
                  "/ɑːn aʊər end wɪr əˈlaɪnd pliːz kənˈfɝːm ðə ɡoʊ laɪv deɪt ɪn ˈraɪtɪŋ/",
                  [
                    F('On', '/ɑːn/', 'ɑː', 'On /ɑːn/。'),
                    F('confirm', '/kənˈfɝːm/', 'ɝː', 'confirm /ɝː/。'),
                    F('writing', '/ˈraɪtɪŋ/', 'r', 'writing 词首 r。')
                  ]
                )
              ]
            }
          ]
        }
      ]
    }
  ];

  function getAll() {
    return SpeakDeck.COURSES;
  }

  function getById(courseId) {
    const list = SpeakDeck.COURSES || [];
    for (let i = 0; i < list.length; i += 1) {
      if (list[i].id === courseId) return list[i];
    }
    return null;
  }

  function getScenarios() {
    return SpeakDeck.COURSE_SCENARIOS.slice();
  }

  function flattenLessons(course) {
    const out = [];
    if (!course || !Array.isArray(course.stages)) return out;
    course.stages.forEach(function (stage, sIdx) {
      (stage.lessons || []).forEach(function (lesson, lIdx) {
        out.push({
          courseId: course.id,
          stageId: stage.id,
          stageTitle: stage.title,
          stageIndex: sIdx,
          lessonIndex: lIdx,
          lesson: lesson
        });
      });
    });
    return out;
  }

  function findLesson(courseId, lessonId) {
    const course = getById(courseId);
    if (!course) return null;
    for (let s = 0; s < course.stages.length; s += 1) {
      const stage = course.stages[s];
      for (let i = 0; i < stage.lessons.length; i += 1) {
        if (stage.lessons[i].id === lessonId) {
          return { course: course, stage: stage, lesson: stage.lessons[i] };
        }
      }
    }
    return null;
  }

  function findLine(courseId, lessonId, lineId) {
    if (lineId == null && lessonId) {
      lineId = lessonId;
      lessonId = null;
    }
    const course = getById(courseId);
    if (!course) return null;
    for (let s = 0; s < course.stages.length; s += 1) {
      const stage = course.stages[s];
      for (let i = 0; i < stage.lessons.length; i += 1) {
        const lesson = stage.lessons[i];
        if (lessonId && lesson.id !== lessonId) continue;
        for (let k = 0; k < lesson.lines.length; k += 1) {
          if (lesson.lines[k].id === lineId) {
            return {
              course: course,
              stage: stage,
              lesson: lesson,
              line: lesson.lines[k],
              lineIndex: k
            };
          }
        }
      }
    }
    return null;
  }

  function nextLesson(course, lessonId) {
    const list = flattenLessons(course);
    for (let i = 0; i < list.length; i += 1) {
      if (list[i].lesson.id === lessonId) {
        return list[i + 1] ? list[i + 1].lesson : null;
      }
    }
    return null;
  }

  SpeakDeck.CourseCatalog = {
    getAll: getAll,
    getById: getById,
    getScenarios: getScenarios,
    findLesson: findLesson,
    findLine: findLine,
    flattenLessons: flattenLessons,
    nextLesson: nextLesson
  };
})(window);
