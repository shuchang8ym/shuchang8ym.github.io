(function (global) {
  'use strict';

  const SpeakDeck = (global.SpeakDeck = global.SpeakDeck || {});

  const CONTRACTIONS = [
    [/won't/g, 'will not'],
    [/can't/g, 'can not'],
    [/n't/g, ' not'],
    [/i'm/g, 'i am'],
    [/you're/g, 'you are'],
    [/we're/g, 'we are'],
    [/they're/g, 'they are'],
    [/it's/g, 'it is'],
    [/that's/g, 'that is'],
    [/what's/g, 'what is'],
    [/who's/g, 'who is'],
    [/let's/g, 'let us'],
    [/i'll/g, 'i will'],
    [/you'll/g, 'you will'],
    [/we'll/g, 'we will'],
    [/they'll/g, 'they will'],
    [/he'll/g, 'he will'],
    [/she'll/g, 'she will'],
    [/i've/g, 'i have'],
    [/you've/g, 'you have'],
    [/we've/g, 'we have'],
    [/they've/g, 'they have'],
    [/i'd/g, 'i would'],
    [/you'd/g, 'you would'],
    [/we'd/g, 'we would'],
    [/they'd/g, 'they would']
  ];

  const TH_WORDS = {
    the: 1, this: 1, that: 1, these: 1, those: 1, with: 1, without: 1, through: 1,
    thursday: 1, further: 1, they: 1, them: 1, then: 1, than: 1, think: 1, three: 1,
    both: 1, other: 1, their: 1, anything: 1, something: 1, thanks: 1, although: 1
  };
  const RHOTIC_WORDS = {
    for: 1, your: 1, our: 1, more: 1, before: 1, after: 1, number: 1, numbers: 1,
    confirm: 1, confirms: 1, revert: 1, afternoon: 1, order: 1, carrier: 1, broker: 1,
    terminal: 1, hard: 1, first: 1, concern: 1, further: 1, thursday: 1, morning: 1,
    forward: 1, vendor: 1, award: 1, awarding: 1, share: 1, parking: 1, turnaround: 1,
    forecast: 1, order: 1, chargeback: 1, scorecard: 1, markup: 1, markdown: 1,
    stakeholder: 1, remember: 1, paper: 1, owner: 1, over: 1, recover: 1, recovery: 1
  };
  const ASH_WORDS = {
    can: 1, back: 1, have: 1, that: 1, after: 1, last: 1, as: 1, happy: 1, manage: 1,
    action: 1, recap: 1, draft: 1, package: 1, value: 1, thanks: 1, capacity: 1,
    afternoon: 1, and: 1, flag: 1, packing: 1, campaign: 1, valid: 1,
    annual: 1, cancel: 1, actually: 1
  };
  const FLAP_WORDS = {
    better: 1, later: 1, item: 1, items: 1, waiting: 1, getting: 1, little: 1,
    total: 1, meeting: 1, water: 1, city: 1
  };
  const DARK_L_WORDS = {
    will: 1, call: 1, all: 1, hold: 1, still: 1, legal: 1, table: 1, circle: 1,
    until: 1, roll: 1, rolled: 1, full: 1, also: 1, ballpark: 1
  };
  const KIT_WORDS = {
    this: 1, if: 1, it: 1, bid: 1, business: 1, still: 1, miss: 1, kick: 1, with: 1,
    issue: 1, until: 1, inspection: 1, slip: 1, minutes: 1
  };

  function normalize(text) {
    let s = String(text || '').toLowerCase();
    s = s.replace(/[’‘]/g, "'");
    s = s.replace(/\bcannot\b/g, 'can not');
    for (let i = 0; i < CONTRACTIONS.length; i += 1) {
      s = s.replace(CONTRACTIONS[i][0], CONTRACTIONS[i][1]);
    }
    s = s.replace(/&/g, ' and ');
    s = s.replace(/[-/]/g, ' ');
    s = s.replace(/[^a-z0-9\s]/g, ' ');
    s = s.replace(/\s+/g, ' ').trim();
    return s;
  }

  function tokenize(text) {
    const raw = normalize(text).split(' ').filter(Boolean);
    return collapseSingles(raw);
  }

  function collapseSingles(tokens) {
    const out = [];
    let i = 0;
    while (i < tokens.length) {
      if (tokens[i].length === 1 && /[a-z]/.test(tokens[i])) {
        let acc = tokens[i];
        let j = i + 1;
        while (j < tokens.length && tokens[j].length === 1 && /[a-z0-9]/.test(tokens[j])) {
          acc += tokens[j];
          j += 1;
        }
        if (acc.length >= 2) {
          out.push(acc);
          i = j;
          continue;
        }
      }
      out.push(tokens[i]);
      i += 1;
    }
    return out;
  }

  function charDistance(a, b) {
    if (a === b) return 0;
    const n = a.length;
    const m = b.length;
    if (!n) return m;
    if (!m) return n;
    if (Math.abs(n - m) > 2) return 99;
    const dp = new Array(m + 1);
    for (let j = 0; j <= m; j += 1) dp[j] = j;
    for (let i = 1; i <= n; i += 1) {
      let prev = dp[0];
      dp[0] = i;
      for (let j = 1; j <= m; j += 1) {
        const tmp = dp[j];
        const cost = a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1;
        dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + cost);
        prev = tmp;
      }
    }
    return dp[m];
  }

  function wordsMatch(a, b) {
    if (a === b) return true;
    if (!a || !b) return false;
    if (a.length >= 4 && b.length >= 4) {
      if (a.indexOf(b) === 0 || b.indexOf(a) === 0) return true;
    }
    if (a.length >= 5 && b.length >= 5 && charDistance(a, b) <= 1) return true;
    return false;
  }

  function alignWords(target, said) {
    const n = target.length;
    const m = said.length;
    const dp = [];
    for (let i = 0; i <= n; i += 1) {
      dp[i] = new Array(m + 1);
      dp[i][0] = i;
    }
    for (let j = 0; j <= m; j += 1) dp[0][j] = j;
    for (let i = 1; i <= n; i += 1) {
      for (let j = 1; j <= m; j += 1) {
        if (wordsMatch(target[i - 1], said[j - 1])) {
          dp[i][j] = dp[i - 1][j - 1];
        } else {
          dp[i][j] = 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
        }
      }
    }
    const ops = [];
    let i = n;
    let j = m;
    while (i > 0 || j > 0) {
      if (i > 0 && j > 0 && wordsMatch(target[i - 1], said[j - 1])) {
        ops.push({ op: 'equal', target: target[i - 1], said: said[j - 1] });
        i -= 1;
        j -= 1;
      } else if (i > 0 && j > 0 && dp[i][j] === dp[i - 1][j - 1] + 1) {
        ops.push({ op: 'replace', target: target[i - 1], said: said[j - 1] });
        i -= 1;
        j -= 1;
      } else if (i > 0 && (j === 0 || dp[i][j] === dp[i - 1][j] + 1)) {
        ops.push({ op: 'delete', target: target[i - 1], said: '' });
        i -= 1;
      } else {
        ops.push({ op: 'insert', target: '', said: said[j - 1] });
        j -= 1;
      }
    }
    ops.reverse();
    return ops;
  }

  function tokenHit(focusTokens, saidSet, ops) {
    if (!focusTokens.length) return true;
    let allEqual = true;
    for (let i = 0; i < focusTokens.length; i += 1) {
      const tok = focusTokens[i];
      let matched = false;
      for (let k = 0; k < ops.length; k += 1) {
        if (ops[k].op === 'equal' && wordsMatch(ops[k].target, tok)) {
          matched = true;
          break;
        }
      }
      if (!matched && saidSet[tok]) matched = true;
      if (!matched) {
        allEqual = false;
        break;
      }
    }
    return allEqual;
  }

  function firstMissed(ops, dict) {
    for (let i = 0; i < ops.length; i += 1) {
      const op = ops[i];
      if ((op.op === 'delete' || op.op === 'replace') && dict[op.target]) {
        return op.target;
      }
    }
    return '';
  }

  function markSentence(lineText, ops, issues) {
    const badSet = {};
    function flag(token) {
      const toks = tokenize(token);
      if (!toks.length && token) badSet[String(token).toLowerCase()] = true;
      toks.forEach(function (t) {
        if (t) badSet[t] = true;
      });
    }
    (ops || []).forEach(function (op) {
      if ((op.op === 'delete' || op.op === 'replace') && op.target && op.target.length >= 2) {
        flag(op.target);
      }
    });
    (issues || []).forEach(function (issue) {
      if (issue && issue.token && issue.token !== '语音') flag(issue.token);
    });
    const parts = [];
    const re = /([A-Za-z0-9']+)|([^A-Za-z0-9']+)/g;
    let m;
    const raw = String(lineText || '');
    while ((m = re.exec(raw))) {
      if (m[2]) {
        parts.push({ text: m[2], status: 'sep' });
        continue;
      }
      const toks = tokenize(m[1]);
      let bad = false;
      if (!toks.length) {
        bad = !!badSet[m[1].toLowerCase()];
      } else {
        for (let i = 0; i < toks.length; i += 1) {
          if (badSet[toks[i]]) {
            bad = true;
            break;
          }
          const keys = Object.keys(badSet);
          for (let k = 0; k < keys.length; k += 1) {
            if (wordsMatch(toks[i], keys[k])) {
              bad = true;
              break;
            }
          }
          if (bad) break;
        }
      }
      parts.push({ text: m[1], status: bad ? 'bad' : 'ok' });
    }
    return parts;
  }

  function buildBreakdown(wordAcc, focusAcc, completeness, wordHits, wordTotal, focusHits, focusCount, missingCount, empty) {
    return [
      {
        id: 'accuracy',
        label: '词汇准确',
        weight: 60,
        score: empty ? 0 : Math.round(wordAcc * 100),
        detail: empty
          ? ('0/' + wordTotal + ' 个词命中')
          : (wordHits + '/' + wordTotal + ' 个词与范句对齐')
      },
      {
        id: 'focus',
        label: '重点音',
        weight: 25,
        score: empty ? 0 : Math.round(focusAcc * 100),
        detail: focusCount
          ? ((empty ? 0 : focusHits) + '/' + focusCount + ' 个要点读出')
          : '本句无单独重点音'
      },
      {
        id: 'complete',
        label: '完整度',
        weight: 15,
        score: empty ? 0 : Math.round(completeness * 100),
        detail: empty ? '没有识别到语音' : (missingCount ? ('漏读 ' + missingCount + ' 处') : '句子完整')
      }
    ];
  }

  function uniquePush(list, item, cap) {
    if (!item || !item.tip) return;
    for (let i = 0; i < list.length; i += 1) {
      if (list[i].token === item.token && list[i].kind === item.kind) return;
      if (list[i].tip === item.tip) return;
    }
    if (list.length < (cap || 6)) list.push(item);
  }

  function buildSuggestions(line, issues) {
    const tips = [];
    function add(text) {
      if (!text) return;
      if (tips.indexOf(text) !== -1) return;
      tips.push(text);
    }
    (issues || []).forEach(function (issue) {
      add(issue.tip);
    });
    (line.focus || []).forEach(function (f) {
      add(f.tip);
    });
    const raw = String(line.text || '');
    if (/(th|Th)/.test(raw)) {
      add('th：think / Thursday 用舌尖轻触齿间发 /θ/，the / this / that 发浊音 /ð/，不要用 /s/ 或 /d/ 代替。');
    }
    if (/r/i.test(raw)) {
      add('美音把 r 读出来：after / confirm / number 的尾音是 /ɚ/ 或 /ɝː/，不要收成英音的裸元音。');
    }
    if (/\b(can|back|that|after|happy|action|last)\b/i.test(raw)) {
      add('æ 要开口：can / back / after 是 /æ/，不要发成 /e/ 或英音 /ɑː/。');
    }
    return tips.slice(0, 3);
  }

  function score(targetLine, transcript, durationMs) {
    const line = targetLine || {};
    const rawTranscript = String(transcript || '').trim();
    const targetTokens = tokenize(line.text || '');
    const saidTokens = tokenize(rawTranscript);
    const wordTotal = targetTokens.length;

    const focus = Array.isArray(line.focus) ? line.focus : [];

    if (!rawTranscript) {
      const ops = alignWords(targetTokens, []);
      const issues = [{ token: '语音', kind: 'missing', tip: '没有识别到语音，请靠近话筒后完整说这一句。' }];
      return {
        score: 0,
        transcript: '',
        issues: issues,
        suggestions: buildSuggestions(line, []),
        wordHits: 0,
        wordTotal: wordTotal,
        marks: markSentence(line.text || '', ops, issues),
        breakdown: buildBreakdown(0, 0, 0, 0, wordTotal, 0, focus.length, wordTotal, true),
        basis: '综合：词汇准确 60% + 重点音 25% + 完整度 15%。按识别文本与范句对齐，读错或漏读的词会标红。'
      };
    }

    const ops = alignWords(targetTokens, saidTokens);
    let wordHits = 0;
    let missingCount = 0;
    const issues = [];

    ops.forEach(function (op) {
      if (op.op === 'equal') wordHits += 1;
      if (op.op === 'delete') {
        missingCount += 1;
        if (op.target && op.target.length > 3) {
          uniquePush(issues, {
            token: op.target,
            kind: 'missing',
            tip: '漏读了 ' + op.target + '，整句节奏会断，请按意群再跟一次。'
          });
        }
      }
      if (op.op === 'replace' && op.target && op.target.length > 2) {
        uniquePush(issues, {
          token: op.target,
          kind: 'replace',
          tip: '把 ' + op.target + ' 说成了 ' + (op.said || '其他词') + '，先看准再开口。'
        });
      }
    });

    const saidSet = {};
    saidTokens.forEach(function (t) { saidSet[t] = true; });

    let focusHits = 0;
    focus.forEach(function (f) {
      const fTokens = tokenize(f.token || '');
      if (tokenHit(fTokens, saidSet, ops)) {
        focusHits += 1;
      } else {
        uniquePush(issues, {
          token: f.token,
          kind: 'phoneme',
          tip: f.tip || ('请把 ' + f.token + ' 的美音发到位：' + (f.ipa || ''))
        });
      }
    });

    const thMiss = firstMissed(ops, TH_WORDS);
    if (thMiss) {
      uniquePush(issues, {
        token: thMiss,
        kind: 'phoneme',
        tip: 'th 分清：' + thMiss + ' 里是 /θ/ 或 /ð/，舌尖放在上下齿之间，不要读成 /s/、/z/ 或 /d/。'
      });
    }
    const rMiss = firstMissed(ops, RHOTIC_WORDS);
    if (rMiss) {
      uniquePush(issues, {
        token: rMiss,
        kind: 'phoneme',
        tip: '美音卷舌：' + rMiss + ' 的 r 要发出来，尾音是 /ɚ/ 或 /ɝː/，不要收成英式不卷舌。'
      });
    }
    const ashMiss = firstMissed(ops, ASH_WORDS);
    if (ashMiss) {
      uniquePush(issues, {
        token: ashMiss,
        kind: 'phoneme',
        tip: ashMiss + ' 的元音是美音 /æ/（开口、偏前），不要发成 /e/ 或英音 /ɑː/。'
      });
    }
    const flapMiss = firstMissed(ops, FLAP_WORDS);
    if (flapMiss) {
      uniquePush(issues, {
        token: flapMiss,
        kind: 'phoneme',
        tip: '美音闪音：' + flapMiss + ' 中间的 t 常弹成 /t̬/（接近轻快的 d），不要把 t 咬得过死。'
      });
    }
    const lMiss = firstMissed(ops, DARK_L_WORDS);
    if (lMiss) {
      uniquePush(issues, {
        token: lMiss,
        kind: 'phoneme',
        tip: 'dark l：' + lMiss + ' 词尾 /l/ 舌后抬、有共鸣，不要吞掉或改成 /o/。'
      });
    }
    const kitMiss = firstMissed(ops, KIT_WORDS);
    if (kitMiss) {
      uniquePush(issues, {
        token: kitMiss,
        kind: 'phoneme',
        tip: kitMiss + ' 是短元音 /ɪ/（this / bid / business），不要拉长成 /iː/。'
      });
    }

    const wordAcc = wordTotal ? wordHits / wordTotal : 0;
    const focusAcc = focus.length ? focusHits / focus.length : 1;
    const completeness = wordTotal ? (wordTotal - missingCount) / wordTotal : 0;
    let raw = wordAcc * 0.6 + focusAcc * 0.25 + completeness * 0.15;
    if (typeof durationMs === 'number' && durationMs > 0 && durationMs < 450 && wordAcc < 0.9) {
      raw *= 0.85;
    }
    const finalScore = Math.max(0, Math.min(100, Math.round(raw * 100)));

    const trimmedIssues = issues.slice(0, 6);
    return {
      score: finalScore,
      transcript: rawTranscript,
      issues: trimmedIssues,
      suggestions: buildSuggestions(line, issues),
      wordHits: wordHits,
      wordTotal: wordTotal,
      marks: markSentence(line.text || '', ops, trimmedIssues),
      breakdown: buildBreakdown(wordAcc, focusAcc, completeness, wordHits, wordTotal, focusHits, focus.length, missingCount, false),
      basis: '综合：词汇准确 60% + 重点音 25% + 完整度 15%。按识别文本与范句对齐，读错或漏读的词会标红。'
    };
  }

  SpeakDeck.CourseScore = {
    score: score
  };
})(window);
