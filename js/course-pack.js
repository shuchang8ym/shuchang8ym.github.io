(function (global) {
  'use strict';

  const SpeakDeck = (global.SpeakDeck = global.SpeakDeck || {});

  function F(token, ipa, phoneme, tip) {
    return { token: token, ipa: ipa, phoneme: phoneme, tip: tip };
  }

  function Ln(id, text, zh, ipa, focus) {
    return { id: id, text: text, zh: zh, ipa: ipa, focus: focus };
  }

  function Lesson(id, title, focusLabel, a, b) {
    return { id: id, title: title, minutes: 3, focusLabel: focusLabel, lines: [a, b] };
  }

  function Stage(id, title, goal, lessons) {
    return { id: id, title: title, goal: goal, lessons: lessons };
  }

  function Course(id, title, scenario, blurb, stages) {
    let minutes = 0;
    stages.forEach(function (s) {
      (s.lessons || []).forEach(function (l) {
        minutes += Number(l.minutes) || 3;
      });
    });
    return {
      id: id,
      title: title,
      scenario: scenario,
      blurb: blurb,
      minutes: minutes,
      stages: stages
    };
  }

  function findCourse(id) {
    const list = SpeakDeck.COURSES || [];
    for (let i = 0; i < list.length; i += 1) {
      if (list[i].id === id) return list[i];
    }
    return null;
  }

  function recount(course) {
    let n = 0;
    (course.stages || []).forEach(function (s) {
      (s.lessons || []).forEach(function (l) {
        n += Number(l.minutes) || 3;
      });
    });
    course.minutes = n;
  }

  function addStages(courseId, stages) {
    const course = findCourse(courseId);
    if (!course) return;
    stages.forEach(function (st) {
      course.stages.push(st);
    });
    recount(course);
  }

  function setMeta(courseId, patch) {
    const course = findCourse(courseId);
    if (!course || !patch) return;
    Object.keys(patch).forEach(function (key) {
      course[key] = patch[key];
    });
  }

  setMeta('course-procurement', {
    scenario: '采购询价',
    blurb: '头部电商采购：从发 RFQ、澄清规格到授标下 PO，把授权和交期一次问清。'
  });
  setMeta('course-logistics', {
    title: '跨境履约',
    scenario: '跨境履约',
    blurb: '订舱、保税、预约入库：把大促货期和异常用美音一次说死。'
  });
  setMeta('course-meetings', {
    scenario: '会议对齐',
    blurb: '对财务、法务、品类同步口径：开会短句清楚、可执行。'
  });
  setMeta('course-email', {
    title: '商务邮件口述',
    scenario: '商务邮件',
    blurb: '会后纪要、催样品、催 PI：把邮件口径练成能直接说出口的美音。'
  });
  setMeta('course-clients', {
    title: '供应商通话',
    scenario: '供应商通话',
    blurb: '周会、催交期、谈索赔：对海外工厂把问题和下一步说稳。'
  });

  addStages('course-procurement', [
    Stage('proc-s4', '电商选品', '把 1P 选品、授权、包材和条码在询价阶段就锁死。', [
      Lesson(
        'proc-l10',
        '1P 还是 3P',
        '数字与 r',
        Ln('proc-l10-a', "This SKU will go 1P on our marketplace, not 3P.", '这个 SKU 走我们平台 1P，不走 3P。',
          "/ðɪs ɛs keɪ ju wɪl ɡoʊ wʌn pi ɑːn aʊər ˈmɑːrkətpleɪs nɑːt θri pi/",
          [F('This', '/ðɪs/', 'ð', 'This 词首浊 /ð/，不要读成 /dɪs/。'), F('marketplace', '/ˈmɑːrkətpleɪs/', 'r', 'marketplace 美音 r 要发出来。')]),
        Ln('proc-l10-b', "Please quote FOB and DDP separately for the same MOQ.", '请按同一起订量，FOB 和 DDP 分开报价。',
          "/pliːz kwoʊt ɛf oʊ bi ænd di di pi ˈsɛprətli fɔːr ðə seɪm ɛm oʊ kju/",
          [F('quote', '/kwoʊt/', 'oʊ', 'quote 美音 /kwoʊt/，不要发成 /kɒt/。'), F('separately', '/ˈsɛprətli/', 'ɛ', 'separately 重音在第一音节。')])
      ),
      Lesson(
        'proc-l11',
        '品牌授权',
        '卷舌 /ɝː/',
        Ln('proc-l11-a', "We need a brand authorization letter before listing.", '上架前我们需要品牌授权书。',
          "/wi nid ə brænd ˌɔːθərəˈzeɪʃən ˈlɛtər bɪˈfɔːr ˈlɪstɪŋ/",
          [F('letter', '/ˈlɛtər/', 'ɚ', 'letter 尾音美音 /ɚ/ 要卷舌。'), F('before', '/bɪˈfɔːr/', 'r', 'before 词尾 r 要读出来。')]),
        Ln('proc-l11-b', "Without the trademark docs, compliance will block the SKU.", '没有商标文件，合规会卡住这个 SKU。',
          "/wɪˈðaʊt ðə ˈtreɪdmɑːrk dɑːks kəmˈplaɪəns wɪl blɑːk ðə ɛs keɪ ju/",
          [F('Without', '/wɪˈðaʊt/', 'ð', 'Without 中间是浊 /ð/。'), F('block', '/blɑːk/', 'ɑː', 'block 美音 /blɑːk/，lot 元音。')])
      ),
      Lesson(
        'proc-l12',
        '包材条码',
        'æ 与 dark l',
        Ln('proc-l12-a', "Inner pack must show our barcode and the country of origin.", '内包装必须印我们的条码和原产国。',
          "/ˈɪnər pæk mʌst ʃoʊ aʊər ˈbɑːrkoʊd ænd ðə ˈkʌntri əv ˈɔːrɪdʒɪn/",
          [F('pack', '/pæk/', 'æ', 'pack 开口 /æ/，不要发成 /pek/。'), F('barcode', '/ˈbɑːrkoʊd/', 'r', 'barcode 美音 r 要发。')]),
        Ln('proc-l12-b', "Can you send dielines for the gift box by Thursday?", '周四前能把礼盒刀版图发来吗？',
          "/kæn ju send ˈdaɪlaɪnz fɔːr ðə ɡɪft bɑːks baɪ ˈθɝːzdeɪ/",
          [F('Can', '/kæn/', 'æ', 'Can 开口 /æ/。'), F('Thursday', '/ˈθɝːzdeɪ/', 'θ', 'Thursday 词首 /θ/，元音卷舌 /ɝː/。')])
      ),
      Lesson(
        'proc-l13',
        '样品上架',
        'ɪ 与 r',
        Ln('proc-l13-a', "Send six listing samples with the final packaging.", '请寄六套最终包装的上架样品。',
          "/send sɪks ˈlɪstɪŋ ˈsæmpəlz wɪð ðə ˈfaɪnl ˈpækɪdʒɪŋ/",
          [F('six', '/sɪks/', 'ɪ', 'six 短 /ɪ/，不要拉成 /siːks/。'), F('samples', '/ˈsæmpəlz/', 'æ', 'samples 开口 /æ/。')]),
        Ln('proc-l13-b', "We'll shoot the detail page once the samples clear QC.", '样品过完质检，我们就拍详情页。',
          "/wɪl ʃut ðə ˈditeɪl peɪdʒ wʌns ðə ˈsæmpəlz klɪr kju si/",
          [F('detail', '/ˈditeɪl/', 'eɪ', '美音 detail 重音常在第一音节 /ˈditeɪl/。'), F('clear', '/klɪr/', 'r', 'clear 美音 r 要发。')])
      )
    ])
  ]);

  addStages('course-logistics', [
    Stage('log-s4', '保税入库', '把保税仓预约、ASN 和短少责任讲清楚。', [
      Lesson(
        'log-l10',
        '保税仓',
        'r 与 /ɔː/',
        Ln('log-l10-a', "Route this shipment into the bonded warehouse, not the general DC.", '这票货走保税仓，不要进普通 DC。',
          "/rut ðɪs ˈʃɪpmənt ˈɪntu ðə ˈbɑːndəd ˈwɛrhaʊs nɑːt ðə ˈdʒɛnərəl di si/",
          [F('Route', '/rut/', 'u', '美音 route 常读 /rut/。'), F('warehouse', '/ˈwɛrhaʊs/', 'ɛ', 'warehouse 第一音节 /wɛr/，r 要发。')]),
        Ln('log-l10-b', "We need the customs release before we can put it on hand.", '海关放行后我们才能上账面库存。',
          "/wi nid ðə ˈkʌstəmz rɪˈlis bɪˈfɔːr wi kæn pʊt ɪt ɑːn hænd/",
          [F('customs', '/ˈkʌstəmz/', 'ʌ', 'customs 重音在 cus。'), F('before', '/bɪˈfɔːr/', 'r', 'before 词尾 r。')])
      ),
      Lesson(
        'log-l11',
        '预约入库',
        'æ 与 ð',
        Ln('log-l11-a', "Book an inbound appointment for Thursday morning.", '请约周四上午的入库档期。',
          "/bʊk ən ˈɪnbaʊnd əˈpɔɪntmənt fɔːr ˈθɝːzdeɪ ˈmɔːrnɪŋ/",
          [F('inbound', '/ˈɪnbaʊnd/', 'ɪ', 'inbound 重音在 in。'), F('Thursday', '/ˈθɝːzdeɪ/', 'θ', 'Thursday /θɝː/。')]),
        Ln('log-l11-b', "Without an ASN, the warehouse will refuse the truck.", '没有 ASN，仓库会拒收这辆车。',
          "/wɪˈðaʊt ən eɪ ɛs ɛn ðə ˈwɛrhaʊs wɪl rɪˈfjuz ðə trʌk/",
          [F('Without', '/wɪˈðaʊt/', 'ð', 'Without 浊 /ð/。'), F('refuse', '/rɪˈfjuz/', 'u', '动词 refuse 重音在 fuse。')])
      ),
      Lesson(
        'log-l12',
        '短少破损',
        'ɔː 与 r',
        Ln('log-l12-a', "We're short forty cartons against the packing list.", '对照箱单，我们少了四十箱。',
          "/wɪr ʃɔːrt ˈfɔːrti ˈkɑːrtnz əˈɡɛnst ðə ˈpækɪŋ lɪst/",
          [F('short', '/ʃɔːrt/', 'r', 'short 美音 r 要发。'), F('forty', '/ˈfɔːrti/', 'r', 'forty 美音 /ˈfɔːrti/，不要读成 /ˈfɔːti/。')]),
        Ln('log-l12-b', "Please confirm if we should claim or wait for the replacement.", '请确认我们是索赔，还是等补货。',
          "/pliːz kənˈfɝːm ɪf wi ʃʊd kleɪm ɔːr weɪt fɔːr ðə rɪˈpleɪsmənt/",
          [F('confirm', '/kənˈfɝːm/', 'ɝː', 'confirm 重音在 firm，卷舌 /ɝː/。'), F('or', '/ɔːr/', 'r', 'or 美音 /ɔːr/。')])
      ),
      Lesson(
        'log-l13',
        '大促进口',
        'θ 与 æ',
        Ln('log-l13-a', "All 11.11 volume must arrive three days before the gate opens.", '双十一货量必须在开闸前三天到齐。',
          "/ɔːl ɪˈlɛvən ɪˈlɛvən ˈvɑːljum mʌst əˈraɪv θri deɪz bɪˈfɔːr ðə ɡeɪt ˈoʊpənz/",
          [F('All', '/ɔːl/', 'l', 'All 词尾 dark l。'), F('three', '/θri/', 'θ', 'three 词首 /θ/，不要读成 /sri/。')]),
        Ln('log-l13-b', "If you miss the cut-off, we will lose the campaign allocation.", '错过截仓，这次大促配额就没了。',
          "/ɪf ju mɪs ðə kʌt ɔːf wi wɪl luz ðə kæmˈpeɪn ˌæləˈkeɪʃən/",
          [F('miss', '/mɪs/', 'ɪ', 'miss 短 /ɪ/。'), F('campaign', '/kæmˈpeɪn/', 'æ', 'campaign 开口 /æ/，重音在 paign。')])
      )
    ])
  ]);

  addStages('course-meetings', [
    Stage('mtg-s4', '跨部门对齐', '对财务、法务、品类把数字和风险说清楚。', [
      Lesson(
        'mtg-l10',
        '对财务',
        'r 与 æ',
        Ln('mtg-l10-a', "Finance needs the cost-down in writing before they sign off.", '财务要看到书面降本才会签字。',
          "/ˈfaɪnæns nidz ðə kɑːst daʊn ɪn ˈraɪtɪŋ bɪˈfɔːr ðeɪ saɪn ɔːf/",
          [F('Finance', '/ˈfaɪnæns/', 'æ', '美音 finance 作部门名常读 /ˈfaɪnæns/。'), F('before', '/bɪˈfɔːr/', 'r', 'before 词尾 r。')]),
        Ln('mtg-l10-b', "I'll send the payment terms and the rebate math after this call.", '会后我把账期和返利测算发出来。',
          "/aɪl send ðə ˈpeɪmənt tɝːmz ænd ðə ˈribeɪt mæθ ˈæftər ðɪs kɔːl/",
          [F('terms', '/tɝːmz/', 'ɝː', 'terms 卷舌 /ɝː/。'), F('after', '/ˈæftər/', 'æ', 'after 开口 /æ/，尾音 /ɚ/。')])
      ),
      Lesson(
        'mtg-l11',
        '对法务',
        'ð 与 l',
        Ln('mtg-l11-a', "Legal still has comments on the liability cap.", '法务对责任上限还有意见。',
          "/ˈliɡəl stɪl hæz ˈkɑːments ɑːn ðə ˌlaɪəˈbɪləti kæp/",
          [F('Legal', '/ˈliɡəl/', 'l', 'Legal 词尾是弱读 /əl/。'), F('cap', '/kæp/', 'æ', 'cap 开口 /æ/。')]),
        Ln('mtg-l11-b', "Can we take the indemnity clause offline with counsel?", '赔偿条款能不能和法律线下过？',
          "/kæn wi teɪk ði ɪnˈdɛmnəti klɔːz ˈɔːflaɪn wɪð ˈkaʊnsəl/",
          [F('Can', '/kæn/', 'æ', 'Can /æ/。'), F('with', '/wɪð/', 'ð', 'with 浊 /ð/。')])
      ),
      Lesson(
        'mtg-l12',
        '对品类',
        'ɪ 与 r',
        Ln('mtg-l12-a', "Category wants a second source before we raise the forecast.", '品类要先有第二供方，才肯上调预测。',
          "/ˈkætəɡɔːri wɑːnts ə ˈsɛkənd sɔːrs bɪˈfɔːr wi reɪz ðə ˈfɔːrkæst/",
          [F('Category', '/ˈkætəɡɔːri/', 'æ', 'Category 开口 /æ/，美音词尾 r。'), F('source', '/sɔːrs/', 'r', 'source 美音 r 要发。')]),
        Ln('mtg-l12-b', "I'll align with the category lead and come back tomorrow.", '我去对品类负责人，明天给结论。',
          "/aɪl əˈlaɪn wɪð ðə ˈkætəɡɔːri lid ænd kʌm bæk təˈmɑːroʊ/",
          [F('align', '/əˈlaɪn/', 'aɪ', 'align 的 g 不发音。'), F('back', '/bæk/', 'æ', 'back 开口 /æ/。')])
      ),
      Lesson(
        'mtg-l13',
        '对仓库',
        'θ 与 r',
        Ln('mtg-l13-a', "Warehouse can take the inbound only after three p.m.", '仓库下午三点后才能收这票入库。',
          "/ˈwɛrhaʊs kæn teɪk ði ˈɪnbaʊnd ˈoʊnli ˈæftər θri pi ɛm/",
          [F('Warehouse', '/ˈwɛrhaʊs/', 'ɛ', 'warehouse /wɛr/。'), F('three', '/θri/', 'θ', 'three /θri/。')]),
        Ln('mtg-l13-b', "Please don't ship until they confirm the dock door.", '他们确认月台前，请不要发车。',
          "/pliːz doʊnt ʃɪp ənˈtɪl ðeɪ kənˈfɝːm ðə dɑːk dɔːr/",
          [F('until', '/ənˈtɪl/', 'ɪ', 'until 重音在 til。'), F('door', '/dɔːr/', 'r', 'door 美音 r。')])
      )
    ])
  ]);

  addStages('course-email', [
    Stage('em-s4', '催样品与 PI', '把催样品、催形式发票和改价说得清楚、不冲。', [
      Lesson(
        'em-l10',
        '催样品',
        'æ 与 r',
        Ln('em-l10-a', "Just checking in — have the listing samples shipped yet?", '跟进一下：上架样品发出去了吗？',
          "/dʒʌst ˈtʃɛkɪŋ ɪn hæv ðə ˈlɪstɪŋ ˈsæmpəlz ʃɪpt jɛt/",
          [F('checking', '/ˈtʃɛkɪŋ/', 'ɛ', 'checking 是 /tʃ/，不要读成 /ʃekɪŋ/。'), F('samples', '/ˈsæmpəlz/', 'æ', 'samples /æ/。')]),
        Ln('em-l10-b', "We need them in hand by Friday to book the photo studio.", '周五前要到货，才能约摄影棚。',
          "/wi nid ðəm ɪn hænd baɪ ˈfraɪdeɪ tə bʊk ðə ˈfoʊtoʊ ˈstudioʊ/",
          [F('them', '/ðəm/', 'ð', 'them 弱读常是 /ðəm/。'), F('Friday', '/ˈfraɪdeɪ/', 'aɪ', 'Friday /ˈfraɪdeɪ/。')])
      ),
      Lesson(
        'em-l11',
        '催 PI',
        'r 与 ɑː',
        Ln('em-l11-a', "Please send the PI with the agreed FOB and the payment terms.", '请按已谈妥的 FOB 和账期出 PI。',
          "/pliːz send ðə pi aɪ wɪð ði əˈɡrid ɛf oʊ bi ænd ðə ˈpeɪmənt tɝːmz/",
          [F('Please', '/pliːz/', 'iː', 'Please 长 /iː/。'), F('terms', '/tɝːmz/', 'ɝː', 'terms /ɝː/。')]),
        Ln('em-l11-b', "We can't raise the PO until the PI matches the quote.", 'PI 和报价对不上，我们没法下 PO。',
          "/wi kænt reɪz ðə pi oʊ ənˈtɪl ðə pi aɪ mætʃɪz ðə kwoʊt/",
          [F('can\'t', '/kænt/', 'æ', '美音 can\'t 常是 /kænt/。'), F('matches', '/mætʃɪz/', 'æ', 'matches 开口 /æ/。')])
      ),
      Lesson(
        'em-l12',
        '改价确认',
        'ð 与 ɪ',
        Ln('em-l12-a', "This price is valid only if we lock the 11.11 volume.", '这个价只有锁住双十一量才生效。',
          "/ðɪs praɪs ɪz ˈvælɪd ˈoʊnli ɪf wi lɑːk ði ɪˈlɛvən ɪˈlɛvən ˈvɑːljum/",
          [F('This', '/ðɪs/', 'ð', 'This /ðɪs/。'), F('valid', '/ˈvælɪd/', 'æ', 'valid 开口 /æ/。')]),
        Ln('em-l12-b', "Please confirm in writing so I can brief finance.", '请书面确认，我好同步财务。',
          "/pliːz kənˈfɝːm ɪn ˈraɪtɪŋ soʊ aɪ kæn brif ˈfaɪnæns/",
          [F('confirm', '/kənˈfɝːm/', 'ɝː', 'confirm /ɝː/。'), F('brief', '/brif/', 'i', 'brief /brif/。')])
      ),
      Lesson(
        'em-l13',
        '抄送升级',
        'oʊ 与 r',
        Ln('em-l13-a', "I'm looping in my category lead so we can close this today.", '我把品类负责人拉进来，争取今天收口。',
          "/aɪm ˈlupɪŋ ɪn maɪ ˈkætəɡɔːri lid soʊ wi kæn kloʊz ðɪs təˈdeɪ/",
          [F('looping', '/ˈlupɪŋ/', 'u', 'looping /lup/。'), F('close', '/kloʊz/', 'oʊ', 'close 动词是浊 /z/。')]),
        Ln('em-l13-b', "Please reply all so the thread stays in one place.", '请全部回复，让记录留在同一封邮件里。',
          "/pliːz rɪˈplaɪ ɔːl soʊ ðə θrɛd steɪz ɪn wʌn pleɪs/",
          [F('Please', '/pliːz/', 'iː', 'Please /pliːz/。'), F('thread', '/θrɛd/', 'θ', 'thread 词首 /θ/。')])
      )
    ])
  ]);

  addStages('course-clients', [
    Stage('cli-s4', '供应商周会', '周会里把缺货、品质和下一周承诺钉死。', [
      Lesson(
        'cli-l10',
        '周会开场',
        'r 与 æ',
        Ln('cli-l10-a', "Let's start with last week's OTIF and the open quality issues.", '先看上周 OTIF 和未关闭的品质问题。',
          "/lɛts stɑːrt wɪð læst wiks oʊ ti aɪ ɛf ænd ði ˈoʊpən ˈkwɑːləti ˈɪʃuz/",
          [F('start', '/stɑːrt/', 'r', 'start 美音 r。'), F('last', '/læst/', 'æ', 'last 美音开口 /æ/。')]),
        Ln('cli-l10-b', "I need a clear owner and a date on each item.", '每条都要有明确负责人和日期。',
          "/aɪ nid ə klɪr ˈoʊnər ænd ə deɪt ɑːn itʃ ˈaɪtəm/",
          [F('clear', '/klɪr/', 'r', 'clear /klɪr/。'), F('owner', '/ˈoʊnər/', 'ɚ', 'owner 尾音 /ɚ/。')])
      ),
      Lesson(
        'cli-l11',
        '催交期',
        'ɪ 与 θ',
        Ln('cli-l11-a', "You're still three days late on the first drop.", '第一批货你们还是晚了三天。',
          "/jʊr stɪl θri deɪz leɪt ɑːn ðə fɝːst drɑːp/",
          [F('still', '/stɪl/', 'ɪ', 'still 短 /ɪ/。'), F('three', '/θri/', 'θ', 'three /θ/。')]),
        Ln('cli-l11-b', "Can you air the shortage if ocean will miss 11.11?", '海运赶不上双十一的话，短缺部分能改空运吗？',
          "/kæn ju ɛr ðə ˈʃɔːrtɪdʒ ɪf ˈoʊʃən wɪl mɪs ɪˈlɛvən ɪˈlɛvən/",
          [F('Can', '/kæn/', 'æ', 'Can /æ/。'), F('shortage', '/ˈʃɔːrtɪdʒ/', 'r', 'shortage 美音 r。')])
      ),
      Lesson(
        'cli-l12',
        '谈索赔',
        'ð 与 r',
        Ln('cli-l12-a', "We'll issue a debit note for the late inbound chargeback.", '迟到入库的平台扣罚，我们会出借记单。',
          "/wɪl ˈɪʃu ə ˈdɛbɪt noʊt fɔːr ðə leɪt ˈɪnbaʊnd ˈtʃɑːrdʒbæk/",
          [F('debit', '/ˈdɛbɪt/', 'ɛ', 'debit /ˈdɛbɪt/，不要读成 debt。'), F('chargeback', '/ˈtʃɑːrdʒbæk/', 'r', 'chargeback 美音 r，back 是 /æ/。')]),
        Ln('cli-l12-b', "This is not a threat. It's how the marketplace bills us.", '这不是吓唬你，这是平台怎么扣我们的。',
          "/ðɪs ɪz nɑːt ə θrɛt ɪts haʊ ðə ˈmɑːrkətpleɪs bɪlz ʌs/",
          [F('This', '/ðɪs/', 'ð', 'This /ðɪs/。'), F('threat', '/θrɛt/', 'θ', 'threat 词首 /θ/。')])
      ),
      Lesson(
        'cli-l13',
        '锁下周',
        'oʊ 与 r',
        Ln('cli-l13-a', "For next week I need a firm production plan, not a hope.", '下周我要的是确定排产，不是希望。',
          "/fɔːr nɛkst wik aɪ nid ə fɝːm prəˈdʌkʃən plæn nɑːt ə hoʊp/",
          [F('For', '/fɔːr/', 'r', 'For /fɔːr/。'), F('firm', '/fɝːm/', 'ɝː', 'firm 卷舌 /ɝː/。')]),
        Ln('cli-l13-b', "If you can't hold it, say so now so I can dual-source.", '如果守不住，现在说，我好切第二供方。',
          "/ɪf ju kænt hoʊld ɪt seɪ soʊ naʊ soʊ aɪ kæn ˈdul sɔːrs/",
          [F('hold', '/hoʊld/', 'oʊ', 'hold /hoʊld/，dark l。'), F('source', '/sɔːrs/', 'r', 'source /sɔːrs/。')])
      )
    ])
  ]);

  const extraCourses = [
    Course('course-cost', '成本谈判', '成本谈判', '电商采购最硬的一场：拆成本、要降本、锁大促价，用美音把筹码说清楚。', [
      Stage('cost-s1', '开口要价', '把有效期、还价和最终轮说得干净。', [
        Lesson('cost-l1', '要实盘', 'ɝː 与 æ',
          Ln('cost-l1-a', "Can you send a firm quote valid for thirty days?", '能否给一个三十天有效的实盘？',
            "/kæn ju send ə fɝːm kwoʊt ˈvælɪd fɔːr ˈθɝːti deɪz/",
            [F('firm', '/fɝːm/', 'ɝː', 'firm 卷舌 /ɝː/。'), F('valid', '/ˈvælɪd/', 'æ', 'valid 开口 /æ/。')]),
          Ln('cost-l1-b', "I need FOB and the tooling cost broken out.", 'FOB 和模具费请拆开报。',
            "/aɪ nid ɛf oʊ bi ænd ðə ˈtulɪŋ kɑːst ˈbroʊkən aʊt/",
            [F('need', '/nid/', 'i', 'need /nid/。'), F('cost', '/kɑːst/', 'ɑː', 'cost 美音 /kɑːst/。')])),
        Lesson('cost-l2', '还价', 'ɪ 与 r',
          Ln('cost-l2-a', "That's a bit rich versus last year. What's the delta?", '比去年贵了些。差额是怎么来的？',
            "/ðæts ə bɪt rɪtʃ ˈvɝːsəs læst jɪr wʌts ðə ˈdɛltə/",
            [F('That\'s', '/ðæts/', 'æ', 'That 开口 /æ/，词首 /ð/。'), F('versus', '/ˈvɝːsəs/', 'ɝː', 'versus 美音 /ɝː/。')]),
          Ln('cost-l2-b', "Can you walk me through the increase line by line?", '能不能按行把涨价讲清楚？',
            "/kæn ju wɔːk mi θru ði ˈɪnkriːs laɪn baɪ laɪn/",
            [F('walk', '/wɔːk/', 'ɔː', 'walk 的 l 不发音。'), F('through', '/θru/', 'θ', 'through /θru/。')])),
        Lesson('cost-l3', '最终轮', 'æ 与 r',
          Ln('cost-l3-a', "Please come back with your best and final this round.", '这一轮请给最佳最终价。',
            "/pliːz kʌm bæk wɪð jɔːr bɛst ænd ˈfaɪnl ðɪs raʊnd/",
            [F('back', '/bæk/', 'æ', 'back /æ/。'), F('your', '/jɔːr/', 'r', 'your /jɔːr/。')]),
          Ln('cost-l3-b', "Don't leave money on the table if you want the volume.", '想拿量就别把利润留在桌上。',
            "/doʊnt liv ˈmʌni ɑːn ðə ˈteɪbəl ɪf ju wɑːnt ðə ˈvɑːljum/",
            [F('Don\'t', '/doʊnt/', 'oʊ', 'Don\'t /doʊnt/。'), F('volume', '/ˈvɑːljum/', 'ɑː', 'volume 美音 /ˈvɑːljum/。')])),
        Lesson('cost-l4', '再削一点', 'r 与 æ',
          Ln('cost-l4-a', "Can you sharpen the price by another three percent?", '还能再降三个点吗？',
            "/kæn ju ˈʃɑːrpən ðə praɪs baɪ əˈnʌðər θri pərˈsɛnt/",
            [F('sharpen', '/ˈʃɑːrpən/', 'r', 'sharpen 美音 r。'), F('another', '/əˈnʌðər/', 'ð', 'another 浊 /ð/，尾音 /ɚ/。')]),
          Ln('cost-l4-b', "If we add the 11.11 volume, that extra three percent matters.", '加上双十一量，这额外三个点很关键。',
            "/ɪf wi æd ði ɪˈlɛvən ɪˈlɛvən ˈvɑːljum ðæt ˈɛkstrə θri pərˈsɛnt ˈmætərz/",
            [F('add', '/æd/', 'æ', 'add /æ/。'), F('matters', '/ˈmætərz/', 'æ', 'matters /æ/ 加卷舌。')]))
      ]),
      Stage('cost-s2', '拆成本', '用 should-cost 和 TCO 把水分挤出来。', [
        Lesson('cost-l5', '目标成本', 'ʊ 与 æ',
          Ln('cost-l5-a', "Our should-cost says eight sixty. Help me understand the gap.", '我们的目标成本是八点六。请帮我看差额。',
            "/aʊər ʃʊd kɑːst sɛz eɪt ˈsɪksti hɛlp mi ˌʌndərˈstænd ðə ɡæp/",
            [F('should', '/ʃʊd/', 'ʊ', 'should 短 /ʊ/。'), F('gap', '/ɡæp/', 'æ', 'gap /æ/。')]),
          Ln('cost-l5-b', "I'm not attacking your margin. I need the cost drivers.", '我不是在打你的毛利，我要看成本驱动项。',
            "/aɪm nɑːt əˈtækɪŋ jɔːr ˈmɑːrdʒən aɪ nid ðə kɑːst ˈdraɪvərz/",
            [F('not', '/nɑːt/', 'ɑː', 'not 美音 /nɑːt/。'), F('margin', '/ˈmɑːrdʒən/', 'r', 'margin 美音 r。')])),
        Lesson('cost-l6', '公开账本', 'ʊ 与 r',
          Ln('cost-l6-a', "If we go open-book, we can jointly attack the resin line.", '如果公开账本，我们可以一起打树脂这一项。',
            "/ɪf wi ɡoʊ ˈoʊpən bʊk wi kæn ˈdʒɔɪntli əˈtæk ðə ˈrɛzən laɪn/",
            [F('book', '/bʊk/', 'ʊ', 'book 短 /ʊ/，不要发成 /buːk/。'), F('resin', '/ˈrɛzən/', 'ɛ', 'resin /ˈrɛzən/。')]),
          Ln('cost-l6-b', "We'll sign an NDA first if that's the blocker.", '如果卡在保密，我们先签 NDA。',
            "/wɪl saɪn ən ɛn di eɪ fɝːst ɪf ðæts ðə ˈblɑːkər/",
            [F('first', '/fɝːst/', 'ɝː', 'first /ɝː/。'), F('blocker', '/ˈblɑːkər/', 'ɑː', 'blocker /ɑː/ 加 /ɚ/。')])),
        Lesson('cost-l7', '拆 BOM', 'æ 与 ɝː',
          Ln('cost-l7-a', "Walk me through material versus conversion on this SKU.", '请把这个 SKU 的材料和加工费拆开讲。',
            "/wɔːk mi θru məˈtɪriəl ˈvɝːsəs kənˈvɝːʒən ɑːn ðɪs ɛs keɪ ju/",
            [F('material', '/məˈtɪriəl/', 'ɪ', 'material 第二音节 /ˈtɪr/。'), F('versus', '/ˈvɝːsəs/', 'ɝː', 'versus /ɝː/。')]),
          Ln('cost-l7-b', "Where is the money — resin, labor, or packing?", '钱花在树脂、人工还是包装上？',
            "/wɛr ɪz ðə ˈmʌni ˈrɛzən ˈleɪbər ɔːr ˈpækɪŋ/",
            [F('Where', '/wɛr/', 'r', 'Where /wɛr/。'), F('packing', '/ˈpækɪŋ/', 'æ', 'packing /æ/。')])),
        Lesson('cost-l8', '总拥有成本', 'oʊ 与 ɑː',
          Ln('cost-l8-a', "Don't just look at unit price. TCO with freight is higher.", '别只看单价。加上运费的总拥有成本更高。',
            "/doʊnt dʒʌst lʊk æt ˈjunɪt praɪs ti si oʊ wɪð freɪt ɪz ˈhaɪər/",
            [F('Don\'t', '/doʊnt/', 'oʊ', 'Don\'t /oʊ/。'), F('look', '/lʊk/', 'ʊ', 'look 短 /ʊ/。')]),
          Ln('cost-l8-b', "A cheaper quote that fails QC costs us more in peak.", '便宜但过不了质检的报价，大促时更亏。',
            "/ə ˈtʃipər kwoʊt ðæt feɪlz kju si kɑːsts ʌs mɔːr ɪn pik/",
            [F('cheaper', '/ˈtʃipər/', 'ɚ', 'cheaper /ɚ/。'), F('costs', '/kɑːsts/', 'ɑː', 'costs /kɑːsts/。')]))
      ]),
      Stage('cost-s3', '谈判筹码', '用走位、对赌和第二供方把价格打到位。', [
        Lesson('cost-l9', '底线', 'ɑː 与 r',
          Ln('cost-l9-a', "Twelve twenty is our walk-away on this SKU.", '这个 SKU 十二块二是我们的底线。',
            "/twɛlv ˈtwɛnti ɪz aʊər wɔːk əˈweɪ ɑːn ðɪs ɛs keɪ ju/",
            [F('Twelve', '/twɛlv/', 'ɛ', 'Twelve /ɛ/。'), F('our', '/aʊər/', 'r', 'our 美音常是 /aʊər/。')]),
          Ln('cost-l9-b', "Below that, we dual-source. I'm being direct.", '低于这个价我们就双供。我直说。',
            "/bɪˈloʊ ðæt wi ˈdul sɔːrs aɪm ˈbiɪŋ dəˈrɛkt/",
            [F('Below', '/bɪˈloʊ/', 'oʊ', 'Below /oʊ/。'), F('source', '/sɔːrs/', 'r', 'source /sɔːrs/。')])),
        Lesson('cost-l10', '对赌量', 'ɪ 与 æ',
          Ln('cost-l10-a', "If we give you the 11.11 volume, can you hold this price?", '如果双十一量给你，这个价能守住吗？',
            "/ɪf wi ɡɪv ju ði ɪˈlɛvən ɪˈlɛvən ˈvɑːljum kæn ju hoʊld ðɪs praɪs/",
            [F('If', '/ɪf/', 'ɪ', 'If 短 /ɪ/。'), F('hold', '/hoʊld/', 'oʊ', 'hold /oʊld/。')]),
          Ln('cost-l10-b', "The volume is real, but only if you commit on this call.", '量是真的，但你要在这通电话里承诺。',
            "/ðə ˈvɑːljum ɪz ril bʌt ˈoʊnli ɪf ju kəˈmɪt ɑːn ðɪs kɔːl/",
            [F('real', '/ril/', 'i', 'real 常读 /ril/。'), F('commit', '/kəˈmɪt/', 'ɪ', 'commit 重音在 mit。')])),
        Lesson('cost-l11', '各让一步', 'ɪ 与 ð',
          Ln('cost-l11-a', "We're at twelve forty. You're at thirteen ten.", '我们是十二块四，你们是十三块一。',
            "/wɪr æt twɛlv ˈfɔːrti jʊr æt θɝːˈtin tɛn/",
            [F('We\'re', '/wɪr/', 'r', 'We\'re /wɪr/。'), F('thirteen', '/θɝːˈtin/', 'θ', 'thirteen 词首 /θ/，重音在 teen。')]),
          Ln('cost-l11-b', "Can we meet in the middle and close today?", '能不能各让一步，今天收口？',
            "/kæn wi mit ɪn ðə ˈmɪdl ænd kloʊz təˈdeɪ/",
            [F('meet', '/mit/', 'i', 'meet /mit/。'), F('middle', '/ˈmɪdl/', 'ɪ', 'middle 短 /ɪ/，flap 感。')])),
        Lesson('cost-l12', '备选方案', 'æ 与 r',
          Ln('cost-l12-a', "We've got a BATNA in Vietnam, so we're not stuck.", '我们在越南有备选，所以不是没退路。',
            "/wiv ɡɑːt ə ˈbætnə ɪn ˌviɛtˈnɑːm soʊ wɪr nɑːt stʌk/",
            [F('got', '/ɡɑːt/', 'ɑː', 'got 美音 /ɡɑːt/。'), F('BATNA', '/ˈbætnə/', 'æ', 'BATNA 开口 /æ/。')]),
          Ln('cost-l12-b', "I'd rather award you. Help me defend this internally.", '我更想把单给你。帮我在内部站得住。',
            "/aɪd ˈræðər əˈwɔːrd ju hɛlp mi dɪˈfɛnd ðɪs ɪnˈtɝːnəli/",
            [F('rather', '/ˈræðər/', 'æ', 'rather 美音 /æ/。'), F('internally', '/ɪnˈtɝːnəli/', 'ɝː', 'internally /ɝː/。')]))
      ]),
      Stage('cost-s4', '年度机制', '把次年降本、返利和锁价写进合作框架。', [
        Lesson('cost-l13', '次年降本', 'ɪ 与 ɑː',
          Ln('cost-l13-a', "We need a five percent cost-down in year two.", '第二年我们需要百分之五的降本。',
            "/wi nid ə faɪv pərˈsɛnt kɑːst daʊn ɪn jɪr tu/",
            [F('need', '/nid/', 'i', 'need /nid/。'), F('year', '/jɪr/', 'r', 'year /jɪr/。')]),
          Ln('cost-l13-b', "Can you commit on this call, not in a later email?", '能不能这通电话就承诺，不要拖到邮件？',
            "/kæn ju kəˈmɪt ɑːn ðɪs kɔːl nɑːt ɪn ə ˈleɪtər ˈimeɪl/",
            [F('commit', '/kəˈmɪt/', 'ɪ', 'commit 短 /ɪ/。'), F('later', '/ˈleɪtər/', 'ɚ', 'later 美音 /t̬ɚ/。')])),
        Lesson('cost-l14', '返利', 'eɪ 与 æ',
          Ln('cost-l14-a', "We'll do a volume rebate if you hit the annual target.", '达到年量目标，我们给返利。',
            "/wɪl du ə ˈvɑːljum ˈribeɪt ɪf ju hɪt ði ˈænjuəl ˈtɑːrɡət/",
            [F('rebate', '/ˈribeɪt/', 'eɪ', 'rebate 美音常重音在前 /ˈribeɪt/。'), F('annual', '/ˈænjuəl/', 'æ', 'annual /æ/。')]),
          Ln('cost-l14-b', "The rebate is paid after we close the year, not monthly.", '返利是年结后付，不是按月。',
            "/ðə ˈribeɪt ɪz peɪd ˈæftər wi kloʊz ðə jɪr nɑːt ˈmʌnθli/",
            [F('after', '/ˈæftər/', 'æ', 'after /æftər/。'), F('monthly', '/ˈmʌnθli/', 'θ', 'monthly 有 /θ/。')])),
        Lesson('cost-l15', '锁价', 'ɑː 与 r',
          Ln('cost-l15-a', "Can you lock this FOB through Q1, including the peak?", '这个 FOB 能锁到一季度、含大促吗？',
            "/kæn ju lɑːk ðɪs ɛf oʊ bi θru kju wʌn ɪnˈkludɪŋ ðə pik/",
            [F('lock', '/lɑːk/', 'ɑː', 'lock /lɑːk/。'), F('through', '/θru/', 'θ', 'through /θru/。')]),
          Ln('cost-l15-b', "Resin moves are on you within a three percent band.", '树脂波动在三个点以内由你们承担。',
            "/ˈrɛzən muvz ɑːr ɑːn ju wɪðˈɪn ə θri pərˈsɛnt bænd/",
            [F('on', '/ɑːn/', 'ɑː', 'on /ɑːn/。'), F('band', '/bænd/', 'æ', 'band /æ/。')])),
        Lesson('cost-l16', '账期', 'æ 与 æ',
          Ln('cost-l16-a', "Net sixty is standard for us on 1P product.", '我们 1P 货标准账期是六十天。',
            "/nɛt ˈsɪksti ɪz ˈstændərd fɔːr ʌs ɑːn wʌn pi ˈprɑːdʌkt/",
            [F('Net', '/nɛt/', 'ɛ', 'Net /nɛt/。'), F('standard', '/ˈstændərd/', 'æ', 'standard /æ/ 加 /ɚ/。')]),
          Ln('cost-l16-b', "We can't do TT in advance on this category.", '这个品类我们不能做预付电汇。',
            "/wi kænt du ti ti ɪn ədˈvæns ɑːn ðɪs ˈkætəɡɔːri/",
            [F('can\'t', '/kænt/', 'æ', 'can\'t /kænt/。'), F('advance', '/ədˈvæns/', 'æ', '美音 advance 常是 /ædˈvæns/ 或 /ədˈvæns/。')]))
      ])
    ]),

    Course('course-vendor', '供应商管理', '供应商管理', '导入、OTIF、季审和风险：把工厂当绩效对象来管，而不是只催货。', [
      Stage('ven-s1', '导入准入', '把审核、保密和主协议在出货前做完。', [
        Lesson('ven-l1', '导入清单', 'r 与 æ',
          Ln('ven-l1-a', "Before the first PO, please complete the onboarding pack.", '第一张 PO 前，请把导入材料做完。',
            "/bɪˈfɔːr ðə fɝːst pi oʊ pliːz kəmˈplit ði ɑːnˈbɔːrdɪŋ pæk/",
            [F('Before', '/bɪˈfɔːr/', 'r', 'Before /r/。'), F('pack', '/pæk/', 'æ', 'pack /æ/。')]),
          Ln('ven-l1-b', "We need bank details, contacts, and the factory address.", '我们要银行信息、对接人和工厂地址。',
            "/wi nid bæŋk ˈditeɪlz ˈkɑːntækts ænd ðə ˈfæktəri ˈædrɛs/",
            [F('bank', '/bæŋk/', 'æ', 'bank /æ/。'), F('factory', '/ˈfæktəri/', 'æ', 'factory /æ/。')])),
        Lesson('ven-l2', '验厂', 'æ 与 ɪ',
          Ln('ven-l2-a', "Our audit team can visit in the second week of May.", '验厂团队五月第二周可以去。',
            "/aʊər ˈɔːdɪt tim kæn ˈvɪzɪt ɪn ðə ˈsɛkənd wik əv meɪ/",
            [F('audit', '/ˈɔːdɪt/', 'ɔː', 'audit /ˈɔːdɪt/。'), F('visit', '/ˈvɪzɪt/', 'ɪ', 'visit 两个短 /ɪ/。')]),
          Ln('ven-l2-b', "Please keep one production line available for the walk-through.", '请留一条产线方便现场走看。',
            "/pliːz kip wʌn prəˈdʌkʃən laɪn əˈveɪləbəl fɔːr ðə wɔːk θru/",
            [F('keep', '/kip/', 'i', 'keep /kip/。'), F('available', '/əˈveɪləbəl/', 'eɪ', 'available 重音在 vai。')])),
        Lesson('ven-l3', '保密协议', 'æ 与 r',
          Ln('ven-l3-a', "I'll send the NDA this afternoon. Please sign by Friday.", '我今天下午发 NDA，请周五前签回。',
            "/aɪl send ði ɛn di eɪ ðɪs ˌæftərˈnuːn pliːz saɪn baɪ ˈfraɪdeɪ/",
            [F('send', '/send/', 'ɛ', 'send /ɛ/。'), F('afternoon', '/ˌæftərˈnuːn/', 'æ', 'afternoon /æ/ 加 /ɚ/。')]),
          Ln('ven-l3-b', "We can't share the forecast until the NDA is back.", 'NDA 没回来，预测不能给。',
            "/wi kænt ʃɛr ðə ˈfɔːrkæst ənˈtɪl ði ɛn di eɪ ɪz bæk/",
            [F('share', '/ʃɛr/', 'r', 'share /ʃɛr/。'), F('forecast', '/ˈfɔːrkæst/', 'r', 'forecast 美音 r，后半 /æ/。')])),
        Lesson('ven-l4', '主协议', 'æ 与 r',
          Ln('ven-l4-a', "The MSA covers quality, IP, and the payment terms.", '主协议覆盖品质、知识产权和账期。',
            "/ði ɛm ɛs eɪ ˈkʌvərz ˈkwɑːləti aɪ pi ænd ðə ˈpeɪmənt tɝːmz/",
            [F('covers', '/ˈkʌvərz/', 'ɚ', 'covers /ɚ/。'), F('terms', '/tɝːmz/', 'ɝː', 'terms /ɝː/。')]),
          Ln('ven-l4-b', "Legal will not approve a PO without the MSA.", '没有主协议，法务不会批 PO。',
            "/ˈliɡəl wɪl nɑːt əˈpruv ə pi oʊ wɪˈðaʊt ði ɛm ɛs eɪ/",
            [F('Legal', '/ˈliɡəl/', 'l', 'Legal /əl/。'), F('without', '/wɪˈðaʊt/', 'ð', 'without /ð/。')]))
      ]),
      Stage('ven-s2', '绩效管理', '用 OTIF 和季审把工厂管起来。', [
        Lesson('ven-l5', 'OTIF', 'ɑː 与 æ',
          Ln('ven-l5-a', "Your OTIF last month was eighty-two percent. That's below the bar.", '你们上月 OTIF 百分之八十二，低于门槛。',
            "/jɔːr oʊ ti aɪ ɛf læst mʌnθ wəz ˈeɪti tu pərˈsɛnt ðæts bɪˈloʊ ðə bɑːr/",
            [F('Your', '/jɔːr/', 'r', 'Your /jɔːr/。'), F('last', '/læst/', 'æ', 'last /æ/。')]),
          Ln('ven-l5-b', "We need ninety-five on time and in full for peak.", '大促我们要百分之九十五准时且完整。',
            "/wi nid ˈnaɪnti faɪv ɑːn taɪm ænd ɪn fʊl fɔːr pik/",
            [F('need', '/nid/', 'i', 'need /nid/。'), F('full', '/fʊl/', 'ʊ', 'full 短 /ʊ/，dark l。')])),
        Lesson('ven-l6', '满足率', 'ɪ 与 r',
          Ln('ven-l6-a', "Fill rate dropped because the navy color was short.", '满足率下降是因为藏青色缺货。',
            "/fɪl reɪt drɑːpt bɪˈkɔːz ðə ˈneɪvi ˈkʌlər wəz ʃɔːrt/",
            [F('Fill', '/fɪl/', 'ɪ', 'Fill 短 /ɪ/。'), F('short', '/ʃɔːrt/', 'r', 'short /r/。')]),
          Ln('ven-l6-b', "Please rebuild safety stock on the top ten SKUs.", '请把前十 SKU 的安全库存补回来。',
            "/pliːz ˌriˈbɪld ˈseɪfti stɑːk ɑːn ðə tɑːp tɛn ɛs keɪ juz/",
            [F('Please', '/pliːz/', 'iː', 'Please /iː/。'), F('stock', '/stɑːk/', 'ɑː', 'stock /ɑːk/。')])),
        Lesson('ven-l7', '计分卡', 'ɔː 与 r',
          Ln('ven-l7-a', "I'll share the scorecard before the QBR on Friday.", '周五季审前我会把计分卡发你。',
            "/aɪl ʃɛr ðə ˈskɔːrkɑːrd bɪˈfɔːr ðə kju bi ɑːr ɑːn ˈfraɪdeɪ/",
            [F('share', '/ʃɛr/', 'r', 'share /ʃɛr/。'), F('scorecard', '/ˈskɔːrkɑːrd/', 'r', 'scorecard 两个 r 都要发。')]),
          Ln('ven-l7-b', "Quality and delivery each count thirty percent.", '品质和交付各占百分之三十。',
            "/ˈkwɑːləti ænd dɪˈlɪvəri itʃ kaʊnt ˈθɝːti pərˈsɛnt/",
            [F('Quality', '/ˈkwɑːləti/', 'ɑː', 'Quality 美音 /ɑː/。'), F('thirty', '/ˈθɝːti/', 'θ', 'thirty /θɝː/。')])),
        Lesson('ven-l8', '季审', 'ɝː 与 æ',
          Ln('ven-l8-a', "In the QBR I want root causes, not just slides.", '季审我要根因，不要只放片子。',
            "/ɪn ðə kju bi ɑːr aɪ wɑːnt rut ˈkɑːzəz nɑːt dʒʌst slaɪdz/",
            [F('want', '/wɑːnt/', 'ɑː', 'want /wɑːnt/。'), F('causes', '/ˈkɑːzəz/', 'ɑː', 'causes /ɑː/。')]),
          Ln('ven-l8-b', "Come with a ninety-day action plan we can track weekly.", '请带一个可按周跟踪的九十天行动计划。',
            "/kʌm wɪð ə ˈnaɪnti deɪ ˈækʃən plæn wi kæn træk ˈwikli/",
            [F('with', '/wɪð/', 'ð', 'with /ð/。'), F('action', '/ˈækʃən/', 'æ', 'action /æ/。')]))
      ]),
      Stage('ven-s3', '风险管理', '产能、双供和合规不能等到爆了再管。', [
        Lesson('ven-l9', '产能', 'æ 与 ɪ',
          Ln('ven-l9-a', "What's your real capacity through November, not the brochure number?", '十一月前真实产能是多少，不要手册数字？',
            "/wʌts jɔːr ril kəˈpæsəti θru noʊˈvɛmbər nɑːt ðə broʊˈʃʊr ˈnʌmbər/",
            [F('capacity', '/kəˈpæsəti/', 'æ', 'capacity 开口 /æ/。'), F('November', '/noʊˈvɛmbər/', 'ɚ', 'November /ɚ/。')]),
          Ln('ven-l9-b', "If you are already at ninety percent, we have a problem.", '如果已经打到百分之九十，我们就有风险。',
            "/ɪf ju ɑːr ɔːlˈrɛdi æt ˈnaɪnti pərˈsɛnt wi hæv ə ˈprɑːbləm/",
            [F('are', '/ɑːr/', 'r', 'are /ɑːr/。'), F('have', '/hæv/', 'æ', 'have /æ/。')])),
        Lesson('ven-l10', '双供', 'ɝː 与 r',
          Ln('ven-l10-a', "We're adding a second source for the hero SKU.", '爆款 SKU 我们会加第二供方。',
            "/wɪr ˈædɪŋ ə ˈsɛkənd sɔːrs fɔːr ðə ˈhɪroʊ ɛs keɪ ju/",
            [F('We\'re', '/wɪr/', 'r', 'We\'re /wɪr/。'), F('second', '/ˈsɛkənd/', 'ɛ', 'second /ɛ/。')]),
          Ln('ven-l10-b', "This is risk control, not a punishment.", '这是风控，不是惩罚。',
            "/ðɪs ɪz rɪsk kənˈtroʊl nɑːt ə ˈpʌnɪʃmənt/",
            [F('This', '/ðɪs/', 'ð', 'This /ðɪs/。'), F('control', '/kənˈtroʊl/', 'oʊ', 'control 重音在 trol。')])),
        Lesson('ven-l11', '合规验厂', 'æ 与 r',
          Ln('ven-l11-a', "CSR audit is mandatory before we scale this vendor.", '放量前必须过社会责任验厂。',
            "/si ɛs ɑːr ˈɔːdɪt ɪz ˈmændətɔːri bɪˈfɔːr wi skeɪl ðɪs ˈvɛndər/",
            [F('mandatory', '/ˈmændətɔːri/', 'æ', 'mandatory /æ/。'), F('vendor', '/ˈvɛndər/', 'ɚ', 'vendor /ɚ/。')]),
          Ln('ven-l11-b', "A failed audit will freeze new POs.", '验厂不通过会冻结新订单。',
            "/ə feɪld ˈɔːdɪt wɪl friz nu pi oʊz/",
            [F('failed', '/feɪld/', 'eɪ', 'failed /eɪ/。'), F('freeze', '/friz/', 'i', 'freeze /friz/。')])),
        Lesson('ven-l12', '财务健康', 'ɝː 与 æ',
          Ln('ven-l12-a', "Our risk team flagged a concern on your cash cycle.", '风控对你们的现金周期有提醒。',
            "/aʊər rɪsk tim flæɡd ə kənˈsɝːn ɑːn jɔːr kæʃ ˈsaɪkəl/",
            [F('flagged', '/flæɡd/', 'æ', 'flagged /æ/。'), F('concern', '/kənˈsɝːn/', 'ɝː', 'concern /ɝː/。')]),
          Ln('ven-l12-b', "Please share a simple production cash plan for Q4.", '请给一份四季度简单的生产资金计划。',
            "/pliːz ʃɛr ə ˈsɪmpəl prəˈdʌkʃən kæʃ plæn fɔːr kju fɔːr/",
            [F('share', '/ʃɛr/', 'r', 'share /ʃɛr/。'), F('cash', '/kæʃ/', 'æ', 'cash /æ/。')]))
      ]),
      Stage('ven-s4', '协同节奏', '预测共享和升级路径要先讲清楚。', [
        Lesson('ven-l13', '预测共享', 'ɔː 与 æ',
          Ln('ven-l13-a', "I'll send a thirteen-week forecast every Monday.", '每周一发十三周预测。',
            "/aɪl send ə ˈθɝːtin wik ˈfɔːrkæst ˈɛvri ˈmʌndeɪ/",
            [F('thirteen', '/ˈθɝːtin/', 'θ', 'thirteen /θɝː/。'), F('forecast', '/ˈfɔːrkæst/', 'æ', 'forecast 后半 /æ/。')]),
          Ln('ven-l13-b', "Treat the first four weeks as firm, the rest as a plan.", '前四周当确认量，后面当计划。',
            "/trit ðə fɝːst fɔːr wiks æz fɝːm ðə rɛst æz ə plæn/",
            [F('Treat', '/trit/', 'i', 'Treat /trit/。'), F('firm', '/fɝːm/', 'ɝː', 'firm /ɝː/。')])),
        Lesson('ven-l14', '周会节奏', 'ɛ 与 r',
          Ln('ven-l14-a', "Let's keep a thirty-minute vendor call every Tuesday.", '每周二固定三十分钟供应商通话。',
            "/lɛts kip ə ˈθɝːti ˈmɪnət ˈvɛndər kɔːl ˈɛvri ˈtuzdeɪ/",
            [F('Let\'s', '/lɛts/', 'ɛ', 'Let\'s /ɛ/。'), F('vendor', '/ˈvɛndər/', 'ɚ', 'vendor /ɚ/。')]),
          Ln('ven-l14-b', "Come with exceptions only. Don't read the whole sheet.", '只讲例外，不要把整张表念一遍。',
            "/kʌm wɪð ɪkˈsɛpʃənz ˈoʊnli doʊnt rid ðə hoʊl ʃit/",
            [F('with', '/wɪð/', 'ð', 'with /ð/。'), F('whole', '/hoʊl/', 'oʊ', 'whole /hoʊl/，w 不发音。')])),
        Lesson('ven-l15', '升级路径', 'eɪ 与 r',
          Ln('ven-l15-a', "If we miss two drops, I escalate to your plant manager.", '连续两批延误，我升级到厂长。',
            "/ɪf wi mɪs tu drɑːps aɪ ˈɛskəleɪt tə jɔːr plænt ˈmænɪdʒər/",
            [F('miss', '/mɪs/', 'ɪ', 'miss /ɪ/。'), F('manager', '/ˈmænɪdʒər/', 'æ', 'manager /æ/ 加 /ɚ/。')]),
          Ln('ven-l15-b', "Please give me a direct number for peak week.", '大促周请给我一个直拨电话。',
            "/pliːz ɡɪv mi ə dəˈrɛkt ˈnʌmbər fɔːr pik wik/",
            [F('give', '/ɡɪv/', 'ɪ', 'give /ɪ/。'), F('number', '/ˈnʌmbər/', 'ɚ', 'number /ɚ/。')])),
        Lesson('ven-l16', '门户协同', 'ɔː 与 æ',
          Ln('ven-l16-a', "Upload the ASN and the invoice in the vendor portal.", '请在供应商门户上传 ASN 和发票。',
            "/ˈʌploʊd ði eɪ ɛs ɛn ænd ði ˈɪnvɔɪs ɪn ðə ˈvɛndər ˈpɔːrtl/",
            [F('Upload', '/ˈʌploʊd/', 'ʌ', 'Upload 重音在 up。'), F('portal', '/ˈpɔːrtl/', 'ɔː', 'portal /ɔːr/。')]),
          Ln('ven-l16-b', "Don't send critical dates only by WeChat.", '关键日期不要只发微信。',
            "/doʊnt send ˈkrɪtɪkəl deɪts ˈoʊnli baɪ ˈwitʃæt/",
            [F('Don\'t', '/doʊnt/', 'oʊ', 'Don\'t /oʊ/。'), F('dates', '/deɪts/', 'eɪ', 'dates /eɪ/。')]))
      ])
    ]),

    Course('course-quality', '品质交期', '品质交期', '来料、NCR、交期延误和平台扣罚：采购日常里最容易说软的部分。', [
      Stage('qty-s1', '来料检验', '把抽检、扣货和让步接收说清楚。', [
        Lesson('qty-l1', '抽检标准', 'eɪ 与 æ',
          Ln('qty-l1-a', "We inspect incoming lots at AQL 1.5 on critical defects.", '来料按 AQL 1.5 查致命缺陷。',
            "/wi ɪnˈspɛkt ˈɪnkʌmɪŋ lɑːts æt eɪ kju ɛl wʌn faɪv ɑːn ˈkrɪtɪkəl ˈdifɛkts/",
            [F('inspect', '/ɪnˈspɛkt/', 'ɛ', 'inspect 重音在 spect。'), F('lots', '/lɑːts/', 'ɑː', 'lots /ɑː/。')]),
          Ln('qty-l1-b', "Please pack a golden sample in every carton lot.", '每批货请放一套金样。',
            "/pliːz pæk ə ˈɡoʊldən ˈsæmpəl ɪn ˈɛvri ˈkɑːrtən lɑːt/",
            [F('pack', '/pæk/', 'æ', 'pack /æ/。'), F('sample', '/ˈsæmpəl/', 'æ', 'sample /æ/。')])),
        Lesson('qty-l2', '扣货', 'oʊ 与 æ',
          Ln('qty-l2-a', "QC put this lot on hold. Do not ship more until we release it.", '质检已扣这批货。放行前不要再发。',
            "/kju si pʊt ðɪs lɑːt ɑːn hoʊld du nɑːt ʃɪp mɔːr ənˈtɪl wi rɪˈlis ɪt/",
            [F('put', '/pʊt/', 'ʊ', 'put 短 /ʊ/。'), F('hold', '/hoʊld/', 'oʊ', 'hold /oʊld/。')]),
          Ln('qty-l2-b', "I'll send photos of the scratch and the color shade.", '我把划痕和色差照片发你。',
            "/aɪl send ˈfoʊtoʊz əv ðə skrætʃ ænd ðə ˈkʌlər ʃeɪd/",
            [F('send', '/send/', 'ɛ', 'send /ɛ/。'), F('scratch', '/skrætʃ/', 'æ', 'scratch /æ/。')])),
        Lesson('qty-l3', '让步接收', 'ɪ 与 r',
          Ln('qty-l3-a', "We can use it with a deviation, but the next lot must be clean.", '可以让步接收，但下一批必须干净。',
            "/wi kæn juz ɪt wɪð ə ˌdiviˈeɪʃən bʌt ðə nɛkst lɑːt mʌst bi klin/",
            [F('with', '/wɪð/', 'ð', 'with /ð/。'), F('clean', '/klin/', 'i', 'clean /klin/。')]),
          Ln('qty-l3-b', "Please confirm you accept the debit for the rework.", '请确认返工费用你们认账。',
            "/pliːz kənˈfɝːm ju əkˈsɛpt ðə ˈdɛbɪt fɔːr ðə ˈriwɝːk/",
            [F('confirm', '/kənˈfɝːm/', 'ɝː', 'confirm /ɝː/。'), F('rework', '/ˈriwɝːk/', 'ɝː', 'rework /ɝː/。')])),
        Lesson('qty-l4', '停线风险', 'ɪ 与 æ',
          Ln('qty-l4-a', "If this repeats, we will stop inbound on this SKU.", '如果再犯，这个 SKU 我们停收。',
            "/ɪf ðɪs rɪˈpits wi wɪl stɑːp ˈɪnbaʊnd ɑːn ðɪs ɛs keɪ ju/",
            [F('If', '/ɪf/', 'ɪ', 'If /ɪ/。'), F('stop', '/stɑːp/', 'ɑː', 'stop /ɑː/。')]),
          Ln('qty-l4-b', "That is not a warning for show. We did it last quarter.", '这不是说说。上个季度我们就这么干过。',
            "/ðæt ɪz nɑːt ə ˈwɔːrnɪŋ fɔːr ʃoʊ wi dɪd ɪt læst ˈkɔːrtər/",
            [F('That', '/ðæt/', 'æ', 'That /ðæt/。'), F('warning', '/ˈwɔːrnɪŋ/', 'r', 'warning /r/。')]))
      ]),
      Stage('qty-s2', '异常闭环', 'NCR 和 8D 要有根因，不要只有道歉。', [
        Lesson('qty-l5', '开 NCR', 'ɑː 与 r',
          Ln('qty-l5-a', "I'm raising an NCR on lot twenty-four.", '我给二十四批开一张 NCR。',
            "/aɪm ˈreɪzɪŋ ən ɛn si ɑːr ɑːn lɑːt ˈtwɛnti fɔːr/",
            [F('raising', '/ˈreɪzɪŋ/', 'eɪ', 'raising /eɪ/。'), F('lot', '/lɑːt/', 'ɑː', 'lot /ɑː/。')]),
          Ln('qty-l5-b', "Please acknowledge it today and name an owner.", '请今天确认，并指定负责人。',
            "/pliːz əkˈnɑːlɪdʒ ɪt təˈdeɪ ænd neɪm ən ˈoʊnər/",
            [F('acknowledge', '/əkˈnɑːlɪdʒ/', 'ɑː', 'acknowledge /ɑː/，d 常不重读。'), F('owner', '/ˈoʊnər/', 'ɚ', 'owner /ɚ/。')])),
        Lesson('qty-l6', '8D 报告', 'u 与 æ',
          Ln('qty-l6-a', "I need an 8D with root cause, not a sorry email.", '我要带根因的 8D，不是一封道歉邮件。',
            "/aɪ nid ən eɪt di wɪð rut kɑːz nɑːt ə ˈsɑːri ˈimeɪl/",
            [F('need', '/nid/', 'i', 'need /nid/。'), F('cause', '/kɑːz/', 'ɑː', 'cause /kɑːz/。')]),
          Ln('qty-l6-b', "Containment first. Then tell me why it escaped.", '先围堵。再告诉我为什么漏出去。',
            "/kənˈteɪnmənt fɝːst ðen tɛl mi waɪ ɪt ɪˈskeɪpt/",
            [F('first', '/fɝːst/', 'ɝː', 'first /ɝː/。'), F('escaped', '/ɪˈskeɪpt/', 'eɪ', 'escaped /eɪ/。')])),
        Lesson('qty-l7', '纠正措施', 'æ 与 ɪ',
          Ln('qty-l7-a', "What's the corrective action and when does it land?", '纠正措施是什么，什么时候落地？',
            "/wʌts ðə kəˈrɛktɪv ˈækʃən ænd wɛn dʌz ɪt lænd/",
            [F('action', '/ˈækʃən/', 'æ', 'action /æ/。'), F('land', '/lænd/', 'æ', 'land /æ/。')]),
          Ln('qty-l7-b', "If you change the process, update the work instruction.", '如果改工艺，请更新作业指导书。',
            "/ɪf ju tʃeɪndʒ ðə ˈprɑːsɛs ˈʌpdeɪt ðə wɝːk ɪnˈstrʌkʃən/",
            [F('change', '/tʃeɪndʒ/', 'eɪ', 'change /tʃeɪndʒ/。'), F('work', '/wɝːk/', 'ɝː', 'work /ɝː/。')])),
        Lesson('qty-l8', '再发预防', 'ɪ 与 æ',
          Ln('qty-l8-a', "How do we stop this from happening on the next PO?", '下一张 PO 怎么避免再发生？',
            "/haʊ du wi stɑːp ðɪs frəm ˈhæpənɪŋ ɑːn ðə nɛkst pi oʊ/",
            [F('stop', '/stɑːp/', 'ɑː', 'stop /ɑː/。'), F('happening', '/ˈhæpənɪŋ/', 'æ', 'happening /æ/。')]),
          Ln('qty-l8-b', "Add a checkpoint. Don't just train people.", '加一个卡点，不要只做培训。',
            "/æd ə ˈtʃɛkpɔɪnt doʊnt dʒʌst treɪn ˈpipəl/",
            [F('Add', '/æd/', 'æ', 'Add /æ/。'), F('just', '/dʒʌst/', 'ʌ', 'just /ʌ/。')]))
      ]),
      Stage('qty-s3', '交期异常', '延误要给新日期，而不是再等等。', [
        Lesson('qty-l9', '交期滑动', 'ɪ 与 ɪ',
          Ln('qty-l9-a', "The lead time slipped again. What's the new ex-factory date?", '交期又滑了。新的出厂日是哪天？',
            "/ðə lid taɪm slɪpt əˈɡɛn wʌts ðə nu ɛks ˈfæktəri deɪt/",
            [F('lead', '/lid/', 'i', 'lead time 的 lead 读 /lid/。'), F('slipped', '/slɪpt/', 'ɪ', 'slipped 短 /ɪ/。')]),
          Ln('qty-l9-b', "Give me a date you can actually hit, not a best case.", '给我一个你真能做到的日期，不要最优情况。',
            "/ɡɪv mi ə deɪt ju kæn ˈæktʃuəli hɪt nɑːt ə bɛst keɪs/",
            [F('Give', '/ɡɪv/', 'ɪ', 'Give /ɪ/。'), F('actually', '/ˈæktʃuəli/', 'æ', 'actually /æ/。')])),
        Lesson('qty-l10', '加急', 'ɛ 与 r',
          Ln('qty-l10-a', "Can you expedite two thousand units by air for the weekend?", '周末前两千件能改空运加急吗？',
            "/kæn ju ˈɛkspədaɪt tu ˈθaʊzənd ˈjunəts baɪ ɛr fɔːr ðə ˈwikɛnd/",
            [F('expedite', '/ˈɛkspədaɪt/', 'ɛ', 'expedite 重音在 ex。'), F('air', '/ɛr/', 'r', 'air /ɛr/。')]),
          Ln('qty-l10-b', "We'll cover the air delta if you own the delay.", '如果延误是你们的责任，空运差价我们承担。',
            "/wɪl ˈkʌvər ði ɛr ˈdɛltə ɪf ju oʊn ðə dɪˈleɪ/",
            [F('cover', '/ˈkʌvər/', 'ɚ', 'cover /ɚ/。'), F('delay', '/dɪˈleɪ/', 'eɪ', 'delay 重音在 lay。')])),
        Lesson('qty-l11', '分批出货', 'ɝː 与 æ',
          Ln('qty-l11-a', "Ship the confirmed pieces first. Don't wait for the full lot.", '确认好的先发，不要等整批。',
            "/ʃɪp ðə kənˈfɝːmd ˈpisəz fɝːst doʊnt weɪt fɔːr ðə fʊl lɑːt/",
            [F('confirmed', '/kənˈfɝːmd/', 'ɝː', 'confirmed /ɝː/。'), F('first', '/fɝːst/', 'ɝː', 'first /ɝː/。')]),
          Ln('qty-l11-b', "I can live with a split shipment. I can't live with silence.", '分批我能接受，没有消息不行。',
            "/aɪ kæn lɪv wɪð ə splɪt ˈʃɪpmənt aɪ kænt lɪv wɪð ˈsaɪləns/",
            [F('live', '/lɪv/', 'ɪ', 'live with 动词读 /lɪv/。'), F('can\'t', '/kænt/', 'æ', 'can\'t /æ/。')])),
        Lesson('qty-l12', '产能冲突', 'ɑː 与 æ',
          Ln('qty-l12-a', "If another customer is jumping the line, I need to know now.", '如果别的客户在插单，我现在就要知道。',
            "/ɪf əˈnʌðər ˈkʌstəmər ɪz ˈdʒʌmpɪŋ ðə laɪn aɪ nid tə noʊ naʊ/",
            [F('another', '/əˈnʌðər/', 'ð', 'another /ð/。'), F('line', '/laɪn/', 'aɪ', 'line /aɪ/。')]),
          Ln('qty-l12-b', "Our peak cannot slip because of someone else's rush.", '我们的大促不能因为别人的加急而滑期。',
            "/aʊər pik ˈkænɑːt slɪp bɪˈkɔːz əv ˈsʌmwʌn ˈɛlsəz rʌʃ/",
            [F('cannot', '/ˈkænɑːt/', 'æ', 'cannot 前半 /æ/。'), F('slip', '/slɪp/', 'ɪ', 'slip /ɪ/。')]))
      ]),
      Stage('qty-s4', '索赔扣罚', '把平台扣罚和补货责任讲明白。', [
        Lesson('qty-l13', '借记单', 'ɛ 与 æ',
          Ln('qty-l13-a', "We'll issue a debit note for the inspection overtime.", '超时检验费用我们会出借记单。',
            "/wɪl ˈɪʃu ə ˈdɛbɪt noʊt fɔːr ði ɪnˈspɛkʃən ˌoʊvərˈtaɪm/",
            [F('debit', '/ˈdɛbɪt/', 'ɛ', 'debit /ˈdɛbɪt/。'), F('overtime', '/ˌoʊvərˈtaɪm/', 'ɚ', 'overtime /ɚ/。')]),
          Ln('qty-l13-b', "Please confirm you accept it so finance can post.", '请确认认账，财务才能入账。',
            "/pliːz kənˈfɝːm ju əkˈsɛpt ɪt soʊ ˈfaɪnæns kæn poʊst/",
            [F('confirm', '/kənˈfɝːm/', 'ɝː', 'confirm /ɝː/。'), F('post', '/poʊst/', 'oʊ', 'post /oʊ/。')])),
        Lesson('qty-l14', '平台扣点', 'ɑː 与 æ',
          Ln('qty-l14-a', "The marketplace charged us a late inbound fee.", '平台扣了我们迟到入库费。',
            "/ðə ˈmɑːrkətpleɪs tʃɑːrdʒd ʌs ə leɪt ˈɪnbaʊnd fi/",
            [F('marketplace', '/ˈmɑːrkətpleɪs/', 'r', 'marketplace /r/。'), F('charged', '/tʃɑːrdʒd/', 'r', 'charged /r/。')]),
          Ln('qty-l14-b', "That chargeback flows to you because the truck missed the slot.", '因为车错过档期，这笔扣罚转到你们。',
            "/ðæt ˈtʃɑːrdʒbæk floʊz tə ju bɪˈkɔːz ðə trʌk mɪst ðə slɑːt/",
            [F('That', '/ðæt/', 'æ', 'That /æ/。'), F('missed', '/mɪst/', 'ɪ', 'missed /ɪ/。')])),
        Lesson('qty-l15', '补货', 'eɪ 与 æ',
          Ln('qty-l15-a', "Please ship replacements in two days, same lot quality.", '请两天内发替换货，品质要同一批次标准。',
            "/pliːz ʃɪp rɪˈpleɪsmənts ɪn tu deɪz seɪm lɑːt ˈkwɑːləti/",
            [F('Please', '/pliːz/', 'iː', 'Please /iː/。'), F('same', '/seɪm/', 'eɪ', 'same /eɪ/。')]),
          Ln('qty-l15-b', "Do not mix the replacement with the next regular PO.", '替换货不要和下一张正常 PO 混发。',
            "/du nɑːt mɪks ðə rɪˈpleɪsmənt wɪð ðə nɛkst ˈrɛɡjələr pi oʊ/",
            [F('not', '/nɑːt/', 'ɑː', 'not /ɑː/。'), F('regular', '/ˈrɛɡjələr/', 'ɛ', 'regular /ɛ/ 加 /ɚ/。')])),
        Lesson('qty-l16', '收口', 'ɪ 与 r',
          Ln('qty-l16-a', "Once the debit is accepted, we can reopen the SKU.", '借记单一认，我们就能重新打开这个 SKU。',
            "/wʌns ðə ˈdɛbɪt ɪz əkˈsɛptəd wi kæn ˌriˈoʊpən ðə ɛs keɪ ju/",
            [F('Once', '/wʌns/', 'ʌ', 'Once /ʌ/。'), F('accepted', '/əkˈsɛptəd/', 'ɛ', 'accepted 重音在 cep。')]),
          Ln('qty-l16-b', "I want this closed before the weekly vendor call.", '我想在供应商周会前收口。',
            "/aɪ wɑːnt ðɪs kloʊzd bɪˈfɔːr ðə ˈwikli ˈvɛndər kɔːl/",
            [F('want', '/wɑːnt/', 'ɑː', 'want /ɑː/。'), F('closed', '/kloʊzd/', 'oʊ', 'closed 动词浊 /z/。')]))
      ])
    ]),

    Course('course-peak', '大促补货', '电商补货', '预测、锁量、补货和 1P 入库：双十一这类峰值是采购英语最常用的战场。', [
      Stage('peak-s1', '预测协同', '把可卖周数和预测偏差讲明白。', [
        Lesson('peak-l1', '可卖周数', 'i 与 ɪ',
          Ln('peak-l1-a', "We're at two weeks of cover on the hero SKU. That's too tight.", '爆款只剩两周库存，太紧了。',
            "/wɪr æt tu wiks əv ˈkʌvər ɑːn ðə ˈhɪroʊ ɛs keɪ ju ðæts tu taɪt/",
            [F('We\'re', '/wɪr/', 'r', 'We\'re /wɪr/。'), F('weeks', '/wiks/', 'i', 'weeks /wiks/。')]),
          Ln('peak-l1-b', "Please raise the build so we can hold four weeks through peak.", '请加产，让我们大促期能保四周库存。',
            "/pliːz reɪz ðə bɪld soʊ wi kæn hoʊld fɔːr wiks θru pik/",
            [F('raise', '/reɪz/', 'eɪ', 'raise /eɪz/。'), F('hold', '/hoʊld/', 'oʊ', 'hold /oʊld/。')])),
        Lesson('peak-l2', '预测偏差', 'ɔː 与 æ',
          Ln('peak-l2-a', "Sell-through beat the forecast by thirty percent last week.", '上周售罄率比预测高了百分之三十。',
            "/sɛl θru bit ðə ˈfɔːrkæst baɪ ˈθɝːti pərˈsɛnt læst wik/",
            [F('beat', '/bit/', 'i', 'beat /bit/。'), F('forecast', '/ˈfɔːrkæst/', 'æ', 'forecast /æ/。')]),
          Ln('peak-l2-b', "Don't wait for the monthly number. React on the daily curve.", '别等月报，看日曲线就要动。',
            "/doʊnt weɪt fɔːr ðə ˈmʌnθli ˈnʌmbər riˈækt ɑːn ðə ˈdeɪli kɝːv/",
            [F('Don\'t', '/doʊnt/', 'oʊ', 'Don\'t /oʊ/。'), F('daily', '/ˈdeɪli/', 'eɪ', 'daily /eɪ/。')])),
        Lesson('peak-l3', '共享预测', 'ɝː 与 æ',
          Ln('peak-l3-a', "I'll send a thirteen-week forecast with peak marked in red.", '我发十三周预测，大促周用红色标出。',
            "/aɪl send ə ˈθɝːtin wik ˈfɔːrkæst wɪð pik mɑːrkt ɪn rɛd/",
            [F('thirteen', '/ˈθɝːtin/', 'θ', 'thirteen /θ/。'), F('marked', '/mɑːrkt/', 'ɑː', 'marked /ɑːr/。')]),
          Ln('peak-l3-b', "Treat week one to four as a purchase signal.", '第一到四周当作采购信号。',
            "/trit wik wʌn tə fɔːr æz ə ˈpɝːtʃəs ˈsɪɡnəl/",
            [F('Treat', '/trit/', 'i', 'Treat /trit/。'), F('purchase', '/ˈpɝːtʃəs/', 'ɝː', 'purchase /ɝː/。')])),
        Lesson('peak-l4', '滞销', 'eɪ 与 ɪ',
          Ln('peak-l4-a', "The gray color is aging. Please stop the extra run.", '灰色在积压，请停掉加单。',
            "/ðə ɡreɪ ˈkʌlər ɪz ˈeɪdʒɪŋ pliːz stɑːp ði ˈɛkstrə rʌn/",
            [F('gray', '/ɡreɪ/', 'eɪ', '美音 gray /ɡreɪ/。'), F('aging', '/ˈeɪdʒɪŋ/', 'eɪ', 'aging /eɪ/。')]),
          Ln('peak-l4-b', "We'll markdown it. Don't send more into the DC.", '我们会做促销价。不要再往 DC 送。',
            "/wɪl ˈmɑːrkdaʊn ɪt doʊnt send mɔːr ˈɪntu ðə di si/",
            [F('markdown', '/ˈmɑːrkdaʊn/', 'r', 'markdown /r/。'), F('more', '/mɔːr/', 'r', 'more /r/。')]))
      ]),
      Stage('peak-s2', '锁大促量', '把 11.11 锁量和缓冲库存谈死。', [
        Lesson('peak-l5', '锁量', 'ɑː 与 æ',
          Ln('peak-l5-a', "I need you to lock fifty thousand units for 11.11.", '双十一我要你锁五万件。',
            "/aɪ nid ju tə lɑːk ˈfɪfti ˈθaʊzənd ˈjunəts fɔːr ɪˈlɛvən ɪˈlɛvən/",
            [F('lock', '/lɑːk/', 'ɑː', 'lock /ɑː/。'), F('fifty', '/ˈfɪfti/', 'ɪ', 'fifty 短 /ɪ/。')]),
          Ln('peak-l5-b', "This is a hold, not a wish. I will send the PO today.", '这是锁量，不是愿望。PO 今天就下。',
            "/ðɪs ɪz ə hoʊld nɑːt ə wɪʃ aɪ wɪl send ðə pi oʊ təˈdeɪ/",
            [F('This', '/ðɪs/', 'ð', 'This /ð/。'), F('hold', '/hoʊld/', 'oʊ', 'hold /oʊld/。')])),
        Lesson('peak-l6', '缓冲', 'ʌ 与 æ',
          Ln('peak-l6-a', "Build a twenty percent buffer on top of the forecast.", '在预测之上再做百分之二十缓冲。',
            "/bɪld ə ˈtwɛnti pərˈsɛnt ˈbʌfər ɑːn tɑːp əv ðə ˈfɔːrkæst/",
            [F('Build', '/bɪld/', 'ɪ', 'Build /ɪ/。'), F('buffer', '/ˈbʌfər/', 'ʌ', 'buffer /ʌ/ 加 /ɚ/。')]),
          Ln('peak-l6-b', "If we stock out on day one, we will not recover the GMV.", '第一天断货，GMV 就补不回来。',
            "/ɪf wi stɑːk aʊt ɑːn deɪ wʌn wi wɪl nɑːt rɪˈkʌvər ðə dʒi ɛm vi/",
            [F('stock', '/stɑːk/', 'ɑː', 'stock /ɑː/。'), F('recover', '/rɪˈkʌvər/', 'ʌ', 'recover 重音在 cov。')])),
        Lesson('peak-l7', '配额', 'æ 与 eɪ',
          Ln('peak-l7-a', "Campaign allocation is fixed on Friday. Don't miss it.", '大促配额周五锁定，别错过。',
            "/kæmˈpeɪn ˌæləˈkeɪʃən ɪz fɪkst ɑːn ˈfraɪdeɪ doʊnt mɪs ɪt/",
            [F('Campaign', '/kæmˈpeɪn/', 'æ', 'Campaign /æ/。'), F('fixed', '/fɪkst/', 'ɪ', 'fixed /ɪ/。')]),
          Ln('peak-l7-b', "No stock, no traffic. That's how the platform works.", '没有货就没有流量。平台就是这样。',
            "/noʊ stɑːk noʊ ˈtræfɪk ðæts haʊ ðə ˈplætfɔːrm wɝːks/",
            [F('stock', '/stɑːk/', 'ɑː', 'stock /ɑː/。'), F('traffic', '/ˈtræfɪk/', 'æ', 'traffic /æ/。')])),
        Lesson('peak-l8', '开闸', 'eɪ 与 r',
          Ln('peak-l8-a', "Goods must be on hand three days before the gate opens.", '开闸前三天货必须在库。',
            "/ɡʊdz mʌst bi ɑːn hænd θri deɪz bɪˈfɔːr ðə ɡeɪt ˈoʊpənz/",
            [F('must', '/mʌst/', 'ʌ', 'must /ʌ/。'), F('gate', '/ɡeɪt/', 'eɪ', 'gate /eɪ/。')]),
          Ln('peak-l8-b', "Late inbound during peak is worse than a small overstock.", '大促迟到入库，比略微多备更伤。',
            "/leɪt ˈɪnbaʊnd ˈdʊrɪŋ pik ɪz wɝːs ðæn ə smɔːl ˈoʊvərstɑːk/",
            [F('Late', '/leɪt/', 'eɪ', 'Late /eɪ/。'), F('worse', '/wɝːs/', 'ɝː', 'worse /ɝː/。')]))
      ]),
      Stage('peak-s3', '日常补货', '把补货点、起订和积压处理好。', [
        Lesson('peak-l9', '补货点', 'ɛ 与 ɪ',
          Ln('peak-l9-a', "Reorder when we hit three weeks of cover, not when we stock out.", '可卖周数到三周就补，不要断了再补。',
            "/riˈɔːrdər wɛn wi hɪt θri wiks əv ˈkʌvər nɑːt wɛn wi stɑːk aʊt/",
            [F('Reorder', '/riˈɔːrdər/', 'r', 'Reorder 两个 r。'), F('hit', '/hɪt/', 'ɪ', 'hit /ɪ/。')]),
          Ln('peak-l9-b', "I'll drop a replenishment PO every Tuesday.", '每周二下补货 PO。',
            "/aɪl drɑːp ə rɪˈplɛnɪʃmənt pi oʊ ˈɛvri ˈtuzdeɪ/",
            [F('drop', '/drɑːp/', 'ɑː', 'drop /ɑː/。'), F('replenishment', '/rɪˈplɛnɪʃmənt/', 'ɛ', 'replenishment 重音在 plen。')])),
        Lesson('peak-l10', '起订量', 'oʊ 与 æ',
          Ln('peak-l10-a', "Your MOQ is too high for this long-tail SKU.", '这个长尾 SKU 起订量太高了。',
            "/jɔːr ɛm oʊ kju ɪz tu haɪ fɔːr ðɪs lɔŋ teɪl ɛs keɪ ju/",
            [F('Your', '/jɔːr/', 'r', 'Your /r/。'), F('too', '/tu/', 'u', 'too /tu/。')]),
          Ln('peak-l10-b', "Can we split colors to hit the MOQ without extra gray?", '能不能拆颜色凑起订，不要多做灰色？',
            "/kæn wi splɪt ˈkʌlərz tə hɪt ði ɛm oʊ kju wɪˈðaʊt ˈɛkstrə ɡreɪ/",
            [F('Can', '/kæn/', 'æ', 'Can /æ/。'), F('split', '/splɪt/', 'ɪ', 'split /ɪ/。')])),
        Lesson('peak-l11', '积压处理', 'eɪ 与 æ',
          Ln('peak-l11-a', "We have ninety days of aging on the old pack.", '旧包装已经积压九十天。',
            "/wi hæv ˈnaɪnti deɪz əv ˈeɪdʒɪŋ ɑːn ði oʊld pæk/",
            [F('have', '/hæv/', 'æ', 'have /æ/。'), F('aging', '/ˈeɪdʒɪŋ/', 'eɪ', 'aging /eɪ/。')]),
          Ln('peak-l11-b', "Please take back the slow movers or fund a markdown.", '滞销请退货，或者出钱做降价。',
            "/pliːz teɪk bæk ðə sloʊ ˈmuvərz ɔːr fʌnd ə ˈmɑːrkdaʊn/",
            [F('take', '/teɪk/', 'eɪ', 'take /eɪ/。'), F('back', '/bæk/', 'æ', 'back /æ/。')])),
        Lesson('peak-l12', '取消风险', 'æ 与 ɪ',
          Ln('peak-l12-a', "If sell-through stays weak, I will cut the next drop.", '如果售罄还弱，下一批我砍。',
            "/ɪf sɛl θru steɪz wik aɪ wɪl kʌt ðə nɛkst drɑːp/",
            [F('If', '/ɪf/', 'ɪ', 'If /ɪ/。'), F('cut', '/kʌt/', 'ʌ', 'cut /ʌ/。')]),
          Ln('peak-l12-b', "I'll give you a five-day notice before I cancel.", '取消前我会提前五天通知。',
            "/aɪl ɡɪv ju ə faɪv deɪ ˈnoʊtɪs bɪˈfɔːr aɪ ˈkænsəl/",
            [F('give', '/ɡɪv/', 'ɪ', 'give /ɪ/。'), F('cancel', '/ˈkænsəl/', 'æ', 'cancel /æ/。')]))
      ]),
      Stage('peak-s4', '1P 入库', '平台仓预约和迟到扣罚是电商采购的日常。', [
        Lesson('peak-l13', '预约', 'ɔɪ 与 r',
          Ln('peak-l13-a', "Book the inbound slot two days before the truck leaves.", '车出发前两天先约入库档期。',
            "/bʊk ði ˈɪnbaʊnd slɑːt tu deɪz bɪˈfɔːr ðə trʌk livz/",
            [F('Book', '/bʊk/', 'ʊ', 'Book /ʊ/。'), F('before', '/bɪˈfɔːr/', 'r', 'before /r/。')]),
          Ln('peak-l13-b', "No appointment, no unload. The DC will bounce the truck.", '没有预约就不能卸。仓库会把车退回去。',
            "/noʊ əˈpɔɪntmənt noʊ ʌnˈloʊd ðə di si wɪl baʊns ðə trʌk/",
            [F('appointment', '/əˈpɔɪntmənt/', 'ɔɪ', 'appointment /ɔɪ/。'), F('bounce', '/baʊns/', 'aʊ', 'bounce /aʊ/。')])),
        Lesson('peak-l14', 'ASN', 'æ 与 ɛ',
          Ln('peak-l14-a', "Send the ASN before the truck arrives, not after.", '车到之前发 ASN，不要到了再发。',
            "/send ði eɪ ɛs ɛn bɪˈfɔːr ðə trʌk əˈraɪvz nɑːt ˈæftər/",
            [F('Send', '/send/', 'ɛ', 'Send /ɛ/。'), F('after', '/ˈæftər/', 'æ', 'after /æ/。')]),
          Ln('peak-l14-b', "Wrong carton labels will fail receiving.", '箱唛错了会收货失败。',
            "/rɔŋ ˈkɑːrtən ˈleɪbəlz wɪl feɪl rɪˈsivɪŋ/",
            [F('Wrong', '/rɔŋ/', 'ɔ', 'Wrong /ɔ/。'), F('labels', '/ˈleɪbəlz/', 'eɪ', 'labels /eɪ/。')])),
        Lesson('peak-l15', '迟到扣罚', 'eɪ 与 æ',
          Ln('peak-l15-a', "A missed slot triggers a late inbound chargeback.", '错过档期会触发迟到入库扣罚。',
            "/ə mɪst slɑːt ˈtrɪɡərz ə leɪt ˈɪnbaʊnd ˈtʃɑːrdʒbæk/",
            [F('missed', '/mɪst/', 'ɪ', 'missed /ɪ/。'), F('triggers', '/ˈtrɪɡərz/', 'ɪ', 'triggers /ɪ/ 加 /ɚ/。')]),
          Ln('peak-l15-b', "I will pass that fee to you if the delay is yours.", '如果延误在你们，费用转给你们。',
            "/aɪ wɪl pæs ðæt fi tə ju ɪf ðə dɪˈleɪ ɪz jʊrz/",
            [F('pass', '/pæs/', 'æ', 'pass 美音 /æ/。'), F('yours', '/jʊrz/', 'r', 'yours /r/。')])),
        Lesson('peak-l16', '开闸当天', 'eɪ 与 ɪ',
          Ln('peak-l16-a', "On gate-open day I need hourly stock checks.", '开闸当天我要按小时看库存。',
            "/ɑːn ɡeɪt ˈoʊpən deɪ aɪ nid ˈaʊərli stɑːk tʃɛks/",
            [F('On', '/ɑːn/', 'ɑː', 'On /ɑː/。'), F('hourly', '/ˈaʊərli/', 'r', 'hourly /aʊər/。')]),
          Ln('peak-l16-b', "If a size stocks out, tell me in minutes, not in the evening.", '某个尺码断了，几分钟内告诉我，不要拖到晚上。',
            "/ɪf ə saɪz stɑːks aʊt tɛl mi ɪn ˈmɪnəts nɑːt ɪn ði ˈivnɪŋ/",
            [F('size', '/saɪz/', 'aɪ', 'size /aɪz/。'), F('minutes', '/ˈmɪnəts/', 'ɪ', 'minutes /ɪ/。')]))
      ])
    ]),

    Course('course-spoken', '职场美音', '职场美音', '采购每天都要用的标准口语：数字、对齐、反对、汇报，按美音把口齿练稳。', [
      Stage('spk-s1', '数字与日期', '把采购数字说清楚，避免五万和五十万听混。', [
        Lesson('spk-l1', '大数字', 'ɪ 与 aʊ',
          Ln('spk-l1-a', "We need fifty thousand units, not fifteen thousand.", '我们要五万件，不是一万五。',
            "/wi nid ˈfɪfti ˈθaʊzənd ˈjunəts nɑːt ˈfɪftin ˈθaʊzənd/",
            [F('fifty', '/ˈfɪfti/', 'ɪ', 'fifty 重音在第一音节，词尾是 /i/。'), F('fifteen', '/ˌfɪfˈtin/', 'i', 'fifteen 重音在 teen。')]),
          Ln('spk-l1-b', "That's one hundred twenty thousand for the full peak.", '整个大促是十二万件。',
            "/ðæts wʌn ˈhʌndrəd ˈtwɛnti ˈθaʊzənd fɔːr ðə fʊl pik/",
            [F('That\'s', '/ðæts/', 'æ', 'That\'s /æ/。'), F('hundred', '/ˈhʌndrəd/', 'ʌ', 'hundred /ʌ/。')])),
        Lesson('spk-l2', '价格', 'ɝː 与 ɪ',
          Ln('spk-l2-a', "The unit price is twelve dollars and forty cents.", '单价是十二美元四十美分。',
            "/ðə ˈjunɪt praɪs ɪz twɛlv ˈdɑːlərz ænd ˈfɔːrti sɛnts/",
            [F('unit', '/ˈjunɪt/', 'u', 'unit /ˈjunɪt/。'), F('dollars', '/ˈdɑːlərz/', 'ɑː', 'dollars /ɑː/ 加 /ɚ/。')]),
          Ln('spk-l2-b', "Please say the number twice if it's over ten thousand.", '超过一万的数字请说两遍。',
            "/pliːz seɪ ðə ˈnʌmbər twaɪs ɪf ɪts ˈoʊvər tɛn ˈθaʊzənd/",
            [F('Please', '/pliːz/', 'iː', 'Please /iː/。'), F('number', '/ˈnʌmbər/', 'ɚ', 'number /ɚ/。')])),
        Lesson('spk-l3', '日期', 'ɝː 与 eɪ',
          Ln('spk-l3-a', "Ex-factory is Thursday, November thirteenth.", '出厂日是十一月十三日，周四。',
            "/ɛks ˈfæktəri ɪz ˈθɝːzdeɪ noʊˈvɛmbər ˈθɝːtinθ/",
            [F('Thursday', '/ˈθɝːzdeɪ/', 'θ', 'Thursday /θɝː/。'), F('thirteenth', '/ˌθɝːˈtinθ/', 'θ', 'thirteenth 两个 /θ/。')]),
          Ln('spk-l3-b', "I need it on the thirteenth, not the thirtieth.", '我要十三号，不是三十号。',
            "/aɪ nid ɪt ɑːn ðə ˈθɝːtinθ nɑːt ðə ˈθɝːtiəθ/",
            [F('need', '/nid/', 'i', 'need /nid/。'), F('thirtieth', '/ˈθɝːtiəθ/', 'θ', 'thirtieth 和 thirteenth 差在重音和结尾。')])),
        Lesson('spk-l4', '双十一', 'ɛ 与 æ',
          Ln('spk-l4-a', "Lock the quantity for November eleventh.", '把十一月十一日的量锁住。',
            "/lɑːk ðə ˈkwɑːntəti fɔːr noʊˈvɛmbər ɪˈlɛvənθ/",
            [F('Lock', '/lɑːk/', 'ɑː', 'Lock /ɑː/。'), F('eleventh', '/ɪˈlɛvənθ/', 'ɛ', 'eleventh 重音在 lev。')]),
          Ln('spk-l4-b', "Say eleven eleven if that's easier on the call.", '电话里说 eleven eleven 也可以。',
            "/seɪ ɪˈlɛvən ɪˈlɛvən ɪf ðæts ˈiziər ɑːn ðə kɔːl/",
            [F('Say', '/seɪ/', 'eɪ', 'Say /eɪ/。'), F('easier', '/ˈiziər/', 'i', 'easier /iziər/。')]))
      ]),
      Stage('spk-s2', '对齐与确认', '先确认听懂，再往下谈。', [
        Lesson('spk-l5', '确认理解', 'ʌ 与 æ',
          Ln('spk-l5-a', "Just to make sure we're on the same page.", '先确认我们理解一致。',
            "/dʒʌst tə meɪk ʃʊr wɪr ɑːn ðə seɪm peɪdʒ/",
            [F('Just', '/dʒʌst/', 'ʌ', 'Just /ʌ/。'), F('sure', '/ʃʊr/', 'ʊ', 'sure 美音 /ʃʊr/。')]),
          Ln('spk-l5-b', "You're locking fifty thousand at twelve forty FOB. Right?", '你是按十二块四 FOB 锁五万，对吗？',
            "/jʊr ˈlɑːkɪŋ ˈfɪfti ˈθaʊzənd æt twɛlv ˈfɔːrti ɛf oʊ bi raɪt/",
            [F('You\'re', '/jʊr/', 'r', 'You\'re /jʊr/。'), F('Right', '/raɪt/', 'r', 'Right /r/。')])),
        Lesson('spk-l6', '没听清', 'ɑː 与 ɑː',
          Ln('spk-l6-a', "Sorry, I didn't catch the date. Can you say it again?", '抱歉，日期没听清。请再说一遍。',
            "/ˈsɑːri aɪ ˈdɪdnt kætʃ ðə deɪt kæn ju seɪ ɪt əˈɡɛn/",
            [F('Sorry', '/ˈsɑːri/', 'ɑː', '美音 sorry 常是 /ˈsɑːri/。'), F('catch', '/kætʃ/', 'æ', 'catch /æ/。')]),
          Ln('spk-l6-b', "Was that Thursday the thirteenth or the thirtieth?", '是十三号周四，还是三十号？',
            "/wəz ðæt ˈθɝːzdeɪ ðə ˈθɝːtinθ ɔːr ðə ˈθɝːtiəθ/",
            [F('Was', '/wəz/', 'ə', 'Was 弱读 /wəz/。'), F('or', '/ɔːr/', 'r', 'or /ɔːr/。')])),
        Lesson('spk-l7', '复述', 'i 与 æ',
          Ln('spk-l7-a', "Let me recap: PO today, ex-factory next Thursday.", '我复述一下：今天下 PO，下周四出厂。',
            "/lɛt mi ˈrikæp pi oʊ təˈdeɪ ɛks ˈfæktəri nɛkst ˈθɝːzdeɪ/",
            [F('Let', '/lɛt/', 'ɛ', 'Let /ɛ/。'), F('recap', '/ˈrikæp/', 'æ', 'recap 美音常 /ˈrikæp/。')]),
          Ln('spk-l7-b', "If I missed anything, jump in now.", '如果我漏了，现在补。',
            "/ɪf aɪ mɪst ˈɛniθɪŋ dʒʌmp ɪn naʊ/",
            [F('If', '/ɪf/', 'ɪ', 'If /ɪ/。'), F('anything', '/ˈɛniθɪŋ/', 'θ', 'anything 有 /θ/。')])),
        Lesson('spk-l8', '跟进', 'eɪ 与 æ',
          Ln('spk-l8-a', "I'll send a short recap in writing after the call.", '会后我发一封简短书面纪要。',
            "/aɪl send ə ʃɔːrt ˈrikæp ɪn ˈraɪtɪŋ ˈæftər ðə kɔːl/",
            [F('send', '/send/', 'ɛ', 'send /ɛ/。'), F('after', '/ˈæftər/', 'æ', 'after /æ/。')]),
          Ln('spk-l8-b', "Please reply with a yes if the recap is correct.", '如果纪要无误，请回一个 yes。',
            "/pliːz rɪˈplaɪ wɪð ə jɛs ɪf ðə ˈrikæp ɪz kəˈrɛkt/",
            [F('Please', '/pliːz/', 'iː', 'Please /iː/。'), F('with', '/wɪð/', 'ð', 'with /ð/。')]))
      ]),
      Stage('spk-s3', '反对与加压', '礼貌但清楚：不同意、先搁置、要承诺。', [
        Lesson('spk-l9', '听不懂先停', 'ɑː 与 ɑː',
          Ln('spk-l9-a', "I'm not sure I follow. Can you say that another way?", '我没跟上。能否换种说法？',
            "/aɪm nɑːt ʃʊr aɪ ˈfɑːloʊ kæn ju seɪ ðæt əˈnʌðər weɪ/",
            [F('not', '/nɑːt/', 'ɑː', 'not /ɑː/。'), F('follow', '/ˈfɑːloʊ/', 'ɑː', 'follow 美音 /ɑː/。')]),
          Ln('spk-l9-b', "I want to be precise, not fast.", '我要准确，不要图快。',
            "/aɪ wɑːnt tə bi prəˈsaɪs nɑːt fæst/",
            [F('want', '/wɑːnt/', 'ɑː', 'want /ɑː/。'), F('fast', '/fæst/', 'æ', 'fast 美音 /æ/。')])),
        Lesson('spk-l10', '先搁置', 'ɑː 与 r',
          Ln('spk-l10-a', "Can we park this and finish the price first?", '这个先搁置，先把价格收口？',
            "/kæn wi pɑːrk ðɪs ænd ˈfɪnɪʃ ðə praɪs fɝːst/",
            [F('park', '/pɑːrk/', 'r', 'park 美音 r。'), F('first', '/fɝːst/', 'ɝː', 'first /ɝː/。')]),
          Ln('spk-l10-b', "Let's take the legal point offline after this call.", '法律点我们会后线下谈。',
            "/lɛts teɪk ðə ˈliɡəl pɔɪnt ˈɔːflaɪn ˈæftər ðɪs kɔːl/",
            [F('Let\'s', '/lɛts/', 'ɛ', 'Let\'s /ɛ/。'), F('offline', '/ˈɔːflaɪn/', 'ɔː', 'offline /ɔː/。')])),
        Lesson('spk-l11', '有保留的不同意', 'ɪ 与 ʌ',
          Ln('spk-l11-a', "I hear you, but I can't sign off at that price.", '我理解，但那个价我签不了。',
            "/aɪ hɪr ju bʌt aɪ kænt saɪn ɔːf æt ðæt praɪs/",
            [F('hear', '/hɪr/', 'r', 'hear /hɪr/。'), F('but', '/bʌt/', 'ʌ', 'but /ʌ/。')]),
          Ln('spk-l11-b', "If we do this, finance will not approve it.", '这样做财务不会批。',
            "/ɪf wi du ðɪs ˈfaɪnæns wɪl nɑːt əˈpruv ɪt/",
            [F('If', '/ɪf/', 'ɪ', 'If /ɪ/。'), F('approve', '/əˈpruv/', 'u', 'approve /u/。')])),
        Lesson('spk-l12', '要承诺', 'ɪ 与 ɝː',
          Ln('spk-l12-a', "I need a yes or no on this call.", '这通电话我要一个是或否。',
            "/aɪ nid ə jɛs ɔːr noʊ ɑːn ðɪs kɔːl/",
            [F('need', '/nid/', 'i', 'need /nid/。'), F('or', '/ɔːr/', 'r', 'or /ɔːr/。')]),
          Ln('spk-l12-b', "If you need to check internally, give me a time today.", '如果要内部确认，今天给我一个时间点。',
            "/ɪf ju nid tə tʃɛk ɪnˈtɝːnəli ɡɪv mi ə taɪm təˈdeɪ/",
            [F('check', '/tʃɛk/', 'ɛ', 'check /tʃɛk/。'), F('internally', '/ɪnˈtɝːnəli/', 'ɝː', 'internally /ɝː/。')]))
      ]),
      Stage('spk-s4', '汇报口径', '对内同步进展：按计划、有风险、我来跟。', [
        Lesson('spk-l13', '按计划', 'æ 与 ɪ',
          Ln('spk-l13-a', "We're tracking to the plan on this vendor.", '这个供应商目前按计划走。',
            "/wɪr ˈtrækɪŋ tə ðə plæn ɑːn ðɪs ˈvɛndər/",
            [F('We\'re', '/wɪr/', 'r', 'We\'re /wɪr/。'), F('tracking', '/ˈtrækɪŋ/', 'æ', 'tracking /æ/。')]),
          Ln('spk-l13-b', "No issue on quality. Delivery is the only watch-out.", '品质没问题，交付是唯一要盯的。',
            "/noʊ ˈɪʃu ɑːn ˈkwɑːləti dɪˈlɪvəri ɪz ði ˈoʊnli wɑːtʃ aʊt/",
            [F('issue', '/ˈɪʃu/', 'ɪ', 'issue 美音常 /ˈɪʃu/。'), F('only', '/ˈoʊnli/', 'oʊ', 'only /oʊ/。')])),
        Lesson('spk-l14', '有风险', 'ɪ 与 æ',
          Ln('spk-l14-a', "We're slipping two days. I've asked them to expedite.", '我们在滑两天。我已经让他们加急。',
            "/wɪr ˈslɪpɪŋ tu deɪz aɪv æskt ðəm tə ˈɛkspədaɪt/",
            [F('slipping', '/ˈslɪpɪŋ/', 'ɪ', 'slipping /ɪ/。'), F('asked', '/æskt/', 'æ', 'asked 美音 /æskt/。')]),
          Ln('spk-l14-b', "Risk is medium. I'll update again tomorrow morning.", '风险中等。明早再更新。',
            "/rɪsk ɪz ˈmidiəm aɪl ˈʌpdeɪt əˈɡɛn təˈmɑːroʊ ˈmɔːrnɪŋ/",
            [F('Risk', '/rɪsk/', 'ɪ', 'Risk /ɪ/。'), F('medium', '/ˈmidiəm/', 'i', 'medium /i/。')])),
        Lesson('spk-l15', '我来跟', 'oʊ 与 æ',
          Ln('spk-l15-a', "I'll own the action and close it by Friday.", '这条我负责，周五前收口。',
            "/aɪl oʊn ði ˈækʃən ænd kloʊz ɪt baɪ ˈfraɪdeɪ/",
            [F('own', '/oʊn/', 'oʊ', 'own /oʊn/。'), F('action', '/ˈækʃən/', 'æ', 'action /æ/。')]),
          Ln('spk-l15-b', "No need to chase. I'll ping you when it's done.", '不用催我，完成了我会戳你。',
            "/noʊ nid tə tʃeɪs aɪl pɪŋ ju wɛn ɪts dʌn/",
            [F('No', '/noʊ/', 'oʊ', 'No /oʊ/。'), F('ping', '/pɪŋ/', 'ɪ', 'ping /ɪ/，不要加 /g/。')])),
        Lesson('spk-l16', '要决策', 'ɪ 与 r',
          Ln('spk-l16-a', "I need a decision today: award or dual-source.", '今天要决策：授标还是双供。',
            "/aɪ nid ə dɪˈsɪʒən təˈdeɪ əˈwɔːrd ɔːr ˈdul sɔːrs/",
            [F('need', '/nid/', 'i', 'need /nid/。'), F('decision', '/dɪˈsɪʒən/', 'ɪ', 'decision 重音在 ci。')]),
          Ln('spk-l16-b', "If we wait until next week, we miss the peak window.", '再等到下周，大促窗口就没了。',
            "/ɪf wi weɪt ənˈtɪl nɛkst wik wi mɪs ðə pik ˈwɪndoʊ/",
            [F('wait', '/weɪt/', 'eɪ', 'wait /eɪ/。'), F('window', '/ˈwɪndoʊ/', 'ɪ', 'window /ɪ/。')]))
      ])
    ])
  ];

  extraCourses.forEach(function (course) {
    SpeakDeck.COURSES.push(course);
  });

  SpeakDeck.COURSE_SCENARIOS = [
    '采购询价',
    '成本谈判',
    '供应商管理',
    '品质交期',
    '电商补货',
    '跨境履约',
    '会议对齐',
    '商务邮件',
    '供应商通话',
    '职场美音'
  ];
})(window);
