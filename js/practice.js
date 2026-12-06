(function (global) {
  'use strict';

  const SpeakDeck = (global.SpeakDeck = global.SpeakDeck || {});

  const ICONS = {
    play: '<svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg>',
    playLg: '<svg viewBox="0 0 24 24" width="30" height="30" fill="currentColor" aria-hidden="true"><polygon points="7 4 21 12 7 20 7 4"></polygon></svg>',
    slow: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><polyline points="12 7 12 12 15 14"></polyline></svg>',
    loop: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="17 1 21 5 17 9"></polyline><path d="M3 11V9a4 4 0 0 1 4-4h14"></path><polyline points="7 23 3 19 7 15"></polyline><path d="M21 13v2a4 4 0 0 1-4 4H3"></path></svg>',
    speakerSm: '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path></svg>',
    edit: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>',
    check: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>',
    cross: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>',
    emptyDeck: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"></rect><line x1="8" y1="10" x2="16" y2="10"></line><line x1="8" y1="14" x2="13" y2="14"></line></svg>',
    checkCircle: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>'
  };

  const escapeHtml = SpeakDeck.Utils.escapeHtml;
  const shuffle = SpeakDeck.Utils.shuffle;

  let cardState = {
    key: '',
    revealed: false,
    options: [],
    selectedOptionId: null,
    autoPlayedKey: ''
  };

  let els = {};
  let lastListSelectSig = '';
  let lastRenderedCardKey = '';
  let advanceLockUntil = 0;
  const zhPending = new Set();
  const zhFailed = new Set();

  function canAdvanceNow() {
    const now = Date.now();
    if (now < advanceLockUntil) return false;
    advanceLockUntil = now + 180;
    return true;
  }

  function buildQuizOptions(targetWord) {
    const allWords = SpeakDeck.Store.getWords();
    const sameList = allWords.filter(function (w) {
      return w.id !== targetWord.id && w.listId === targetWord.listId;
    });
    const otherList = allWords.filter(function (w) {
      return w.id !== targetWord.id && w.listId !== targetWord.listId;
    });

    const distractors = [];
    const candidates = shuffle(sameList).concat(shuffle(otherList));
    for (let i = 0; i < candidates.length && distractors.length < 3; i += 1) {
      if (candidates[i].word.toLowerCase() !== targetWord.word.toLowerCase()) {
        distractors.push(candidates[i]);
      }
    }
    return shuffle([targetWord].concat(distractors));
  }

  function syncCardState(word, state) {
    const key = [
      state.prefs.practiceMode,
      state.session.index,
      word ? word.id : 'none',
      state.session.queue.length
    ].join(':');

    if (cardState.key !== key) {
      SpeakDeck.Speech.stop();
      cardState = {
        key: key,
        revealed: false,
        options: word && state.prefs.practiceMode === 'listen' ? buildQuizOptions(word) : [],
        selectedOptionId: null,
        autoPlayedKey: ''
      };
    }
  }

  function getCurrentWord(state) {
    if (state.session.completed || state.session.queue.length === 0) return null;
    const id = state.session.queue[state.session.index];
    return SpeakDeck.Store.getWordById(id);
  }

  function renderToolbar(state) {
    const lists = state.lists;
    const totalCount = state.words.length;
    const sig = SpeakDeck.Store.getDataVersion() + ':' + lists.map(function (l) {
      return l.id + '=' + l.name;
    }).join('|');

    if (sig !== lastListSelectSig) {
      let html = '<option value="all">全部词单 (' + totalCount + ')</option>';
      lists.forEach(function (l) {
        const count = SpeakDeck.Store.getListWordCount(l.id);
        html += '<option value="' + escapeHtml(l.id) + '">' + escapeHtml(l.name) + ' (' + count + ')</option>';
      });
      els.listSelect.innerHTML = html;
      lastListSelectSig = sig;
    }
    els.listSelect.value = state.prefs.practiceListId;

    els.modeBtns.forEach(function (btn) {
      const active = btn.dataset.mode === state.prefs.practiceMode;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    els.orderBtns.forEach(function (btn) {
      const active = btn.dataset.order === state.prefs.practiceOrder;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    const wrongCount = SpeakDeck.Store.getWrongCount(state.prefs.practiceListId);
    els.wrongCountBadge.textContent = String(wrongCount);
    els.btnWrongOnly.classList.toggle('is-active', state.prefs.wrongOnly);
    els.btnWrongOnly.classList.toggle('has-wrong', wrongCount > 0);
    els.btnWrongOnly.setAttribute('aria-pressed', state.prefs.wrongOnly ? 'true' : 'false');
  }

  function renderProgress(state) {
    const total = state.session.queue.length;
    const done = state.session.completed ? total : state.session.index;
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
    const mastered = SpeakDeck.Store.getMasteredCount(state.prefs.practiceListId);

    els.progressFill.style.width = pct + '%';
    if (els.progressTrack) {
      els.progressTrack.setAttribute('aria-valuenow', String(pct));
    }
    els.counter.textContent = total > 0
      ? (state.session.completed ? total : state.session.index + 1) + ' / ' + total
      : '0 / 0';
    els.masteredStat.textContent = '已掌握 ' + mastered;
  }

  function renderCollocation(word) {
    if (!word.collocation) return '';
    return (
      '<p class="collocation-line">' +
        '<span class="collocation-label">搭配</span>' +
        escapeHtml(word.collocation) +
      '</p>'
    );
  }

  function requestExampleZh(word) {
    if (!word || !word.example || word.exampleZh || zhPending.has(word.id) || zhFailed.has(word.id)) return;
    if (!SpeakDeck.Store || typeof SpeakDeck.Store.patchFields !== 'function') return;
    zhPending.add(word.id);
    const url = 'https://api.mymemory.translated.net/get?langpair=en|zh-CN&q='
      + encodeURIComponent(word.example.slice(0, 450));
    fetch(url).then(function (res) {
      return res.json();
    }).then(function (data) {
      const zh = String((((data || {}).responseData || {}).translatedText || '')).trim();
      if (!zh || /MYMEMORY WARNING/i.test(zh) || /QUOTA/i.test(zh)) {
        zhFailed.add(word.id);
        return;
      }
      if (zh.toLowerCase() === word.example.toLowerCase() || !/[\u4e00-\u9fff]/.test(zh)) {
        zhFailed.add(word.id);
        return;
      }
      SpeakDeck.Store.patchFields(word.id, { exampleZh: zh });
    }).catch(function () {
      zhFailed.add(word.id);
    }).then(function () {
      zhPending.delete(word.id);
    });
  }

  function renderExampleBox(word) {
    if (!word.example) return '';
    requestExampleZh(word);
    const zh = word.exampleZh
      ? '<p class="example-zh">' + escapeHtml(word.exampleZh) + '</p>'
      : (zhPending.has(word.id)
        ? '<p class="example-zh is-loading">正在翻译例句…</p>'
        : '');
    return (
      '<div class="example-box">' +
        '<div class="example-copy">' +
          '<p class="example-sentence">' + escapeHtml(word.example) + '</p>' +
          zh +
        '</div>' +
        '<div class="example-audio-btns">' +
          '<button type="button" class="mini-pill-btn" data-audio-action="example-play" data-audio-tag="example-play" aria-label="播放例句">' +
            ICONS.speakerSm + '<span>例句</span>' +
          '</button>' +
          '<button type="button" class="mini-pill-btn" data-audio-action="example-slow" data-audio-tag="example-slow" aria-label="慢速播放例句">' +
            '<span>慢速</span>' +
          '</button>' +
        '</div>' +
      '</div>'
    );
  }

  function renderFlashcard(word, isNewCard) {
    const scenarioTag = word.scenario
      ? '<span class="tag-scenario">' + escapeHtml(word.scenario) + '</span>'
      : '';
    const posTag = word.pos
      ? '<span class="tag-pos">' + escapeHtml(word.pos) + '</span>'
      : '';
    const statusTag = word.stats.inWrongBook
      ? '<span class="tag-status is-wrong">错词</span>'
      : (word.stats.mastered ? '<span class="tag-status is-mastered">已掌握</span>' : '');

    const revealSection = cardState.revealed
      ? (
        '<div class="reveal-panel">' +
          '<p class="meaning-text">' + escapeHtml(word.meaning) + '</p>' +
          renderCollocation(word) +
          SpeakDeck.Pron.renderBlock(word, { showNote: true, showPos: false, showIpa: false, showSyllables: false }) +
          renderExampleBox(word) +
        '</div>'
      )
      : '';

    const actionBar = cardState.revealed
      ? (
        '<div class="card-action-bar">' +
          '<button type="button" class="btn btn-lg btn-danger-soft" data-action="mark-wrong" title="快捷键：1 或 ←">生疏</button>' +
          '<button type="button" class="btn btn-lg btn-success" data-action="mark-correct" title="快捷键：2 或 →">已掌握</button>' +
        '</div>'
      )
      : (
        '<div class="card-action-bar is-single">' +
          '<button type="button" class="btn btn-lg btn-secondary" data-action="reveal" title="快捷键：空格">查看释义</button>' +
        '</div>'
      );

    const cardCls = 'study-card' + (isNewCard ? ' is-entering' : '');
    els.stage.classList.add('has-fixed-bar');
    els.stage.innerHTML =
      '<article class="' + cardCls + '" id="activeStudyCard">' +
        '<div class="card-top-row">' +
          '<div class="card-tags">' + posTag + scenarioTag + statusTag + '</div>' +
          '<button type="button" class="icon-btn" data-action="edit-word" data-word-id="' + escapeHtml(word.id) + '" title="编辑单词" aria-label="编辑单词">' +
            ICONS.edit +
          '</button>' +
        '</div>' +
        '<div class="word-hero">' +
          '<h1 class="word-display" data-audio-action="word-play" title="点击播放发音 (P)">' + escapeHtml(word.word) + '</h1>' +
          SpeakDeck.Pron.renderBlock(word, { showNote: false, showPos: false }) +
        '</div>' +
        '<div class="audio-dock">' +
          '<button type="button" class="audio-btn audio-btn-primary" data-audio-action="word-play" data-audio-tag="word-play" title="快捷键：P">' +
            ICONS.play + '<span>播放</span>' +
          '</button>' +
          '<button type="button" class="audio-btn" data-audio-action="word-slow" data-audio-tag="word-slow" title="快捷键：S">' +
            ICONS.slow + '<span>慢速</span>' +
          '</button>' +
          '<button type="button" class="audio-btn" data-audio-action="word-loop" data-audio-tag="word-loop" aria-pressed="false" title="快捷键：R">' +
            ICONS.loop + '<span>循环</span>' +
          '</button>' +
        '</div>' +
        revealSection +
      '</article>' +
      actionBar;
  }

  function renderListenQuiz(word, isNewCard) {
    const answered = cardState.selectedOptionId !== null;
    const scenarioTag = answered && word.scenario
      ? '<span class="tag-scenario">' + escapeHtml(word.scenario) + '</span>'
      : '';
    const posTag = answered && word.pos
      ? '<span class="tag-pos">' + escapeHtml(word.pos) + '</span>'
      : '';
    const statusTag = word.stats.inWrongBook
      ? '<span class="tag-status is-wrong">错词</span>'
      : '';

    const optionsHtml = cardState.options.map(function (opt, idx) {
      let cls = 'quiz-option';
      let rightMark = '<span class="quiz-option-index" aria-hidden="true">' + (idx + 1) + '</span>';
      if (answered) {
        if (opt.id === word.id) {
          cls += ' is-correct';
          rightMark = '<span class="quiz-option-mark" aria-label="正确">' + ICONS.check + '</span>';
        } else if (opt.id === cardState.selectedOptionId) {
          cls += ' is-wrong';
          rightMark = '<span class="quiz-option-mark" aria-label="错误">' + ICONS.cross + '</span>';
        } else {
          cls += ' is-dimmed';
          rightMark = '';
        }
      }
      return (
        '<button type="button" class="' + cls + '" data-quiz-option="' + escapeHtml(opt.id) + '"' + (answered ? ' disabled' : '') + '>' +
          '<span class="quiz-option-body">' +
            '<span class="quiz-option-word">' + escapeHtml(opt.word) + '</span>' +
            (answered ? '<span class="quiz-option-meaning">' + escapeHtml(opt.meaning) + '</span>' : '') +
          '</span>' +
          rightMark +
        '</button>'
      );
    }).join('');

    const afterAnswer = answered
      ? (
        '<div class="reveal-panel">' +
          '<p class="meaning-text">' + escapeHtml(word.word) + ' · ' + escapeHtml(word.meaning) + '</p>' +
          renderCollocation(word) +
          SpeakDeck.Pron.renderBlock(word, { showNote: true, showPos: false }) +
          renderExampleBox(word) +
        '</div>'
      )
      : '';

    const actionBar = answered
      ? (
        '<div class="card-action-bar is-single">' +
          '<button type="button" class="btn btn-lg btn-primary" data-action="next-card" title="快捷键：Enter 或空格">下一题</button>' +
        '</div>'
      )
      : '';

    const cardCls = 'study-card' + (isNewCard ? ' is-entering' : '');
    els.stage.classList.toggle('has-fixed-bar', answered);
    els.stage.innerHTML =
      '<article class="' + cardCls + '" id="activeStudyCard">' +
        '<div class="card-top-row">' +
          '<div class="card-tags">' + posTag + scenarioTag + statusTag + '</div>' +
          '<button type="button" class="icon-btn" data-action="edit-word" data-word-id="' + escapeHtml(word.id) + '" title="编辑单词" aria-label="编辑单词">' +
            ICONS.edit +
          '</button>' +
        '</div>' +
        '<div class="listen-stage">' +
          '<button type="button" class="listen-play-circle" data-audio-action="word-play" data-audio-tag="word-play" aria-label="播放发音" title="快捷键：P">' +
            ICONS.playLg +
          '</button>' +
          '<div class="soundwave" id="listenWave" aria-hidden="true">' +
            '<span></span><span></span><span></span><span></span><span></span>' +
          '</div>' +
          '<div class="audio-dock">' +
            '<button type="button" class="audio-btn" data-audio-action="word-slow" data-audio-tag="word-slow" title="快捷键：S">' +
              ICONS.slow + '<span>慢速</span>' +
            '</button>' +
            '<button type="button" class="audio-btn" data-audio-action="word-loop" data-audio-tag="word-loop" aria-pressed="false" title="快捷键：R">' +
              ICONS.loop + '<span>循环</span>' +
            '</button>' +
          '</div>' +
        '</div>' +
        '<div class="quiz-options">' + optionsHtml + '</div>' +
        afterAnswer +
      '</article>' +
      actionBar;
  }

  function renderSummary(state) {
    const total = state.session.queue.length;
    const correct = state.session.roundCorrect;
    const wrongIds = state.session.roundWrongIds;
    const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;

    const retryBtn = wrongIds.length > 0
      ? '<button type="button" class="btn btn-primary" data-action="retry-round-wrong">重练错词 (' + wrongIds.length + ')</button>'
      : '';

    const exitWrongBtn = state.prefs.wrongOnly
      ? '<button type="button" class="btn btn-secondary" data-action="practice-all">返回完整词单</button>'
      : '';

    els.stage.classList.remove('has-fixed-bar');
    els.stage.innerHTML =
      '<div class="summary-card">' +
        '<div class="empty-icon">' + ICONS.checkCircle + '</div>' +
        '<h2 class="summary-title">本轮完成</h2>' +
        '<div class="summary-stats">' +
          '<div class="stat-tile"><span class="stat-value is-success">' + correct + '</span><span class="stat-label">掌握</span></div>' +
          '<div class="stat-tile"><span class="stat-value is-danger">' + wrongIds.length + '</span><span class="stat-label">错词</span></div>' +
          '<div class="stat-tile"><span class="stat-value is-accent">' + accuracy + '%</span><span class="stat-label">正确率</span></div>' +
        '</div>' +
        '<div class="summary-actions">' +
          retryBtn +
          '<button type="button" class="btn ' + (retryBtn ? 'btn-secondary' : 'btn-primary') + '" data-action="restart-round">再来一轮</button>' +
          exitWrongBtn +
        '</div>' +
      '</div>';
  }

  function renderEmpty(state) {
    els.stage.classList.remove('has-fixed-bar');
    if (state.prefs.wrongOnly) {
      els.stage.innerHTML =
        '<div class="empty-card">' +
          '<div class="empty-icon">' + ICONS.checkCircle + '</div>' +
          '<h2 class="empty-title">当前词单暂无错词</h2>' +
          '<div class="empty-actions">' +
            '<button type="button" class="btn btn-primary" data-action="practice-all">练习全部单词</button>' +
          '</div>' +
        '</div>';
      return;
    }

    els.stage.innerHTML =
      '<div class="empty-card">' +
        '<div class="empty-icon">' + ICONS.emptyDeck + '</div>' +
        '<h2 class="empty-title">当前词单为空</h2>' +
        '<div class="empty-actions">' +
          '<button type="button" class="btn btn-primary" data-action="open-add-word">添加第一个单词</button>' +
        '</div>' +
      '</div>';
  }

  function syncAudioVisuals(speechStatus) {
    const buttons = els.stage.querySelectorAll('[data-audio-tag]');
    buttons.forEach(function (btn) {
      const tag = btn.dataset.audioTag;
      const isLoopBtn = tag === 'word-loop';
      const isTarget = speechStatus.activeTag === tag;
      const looping = isLoopBtn && speechStatus.looping && isTarget;
      const loading = !isLoopBtn && speechStatus.loading && isTarget;
      const active = !isLoopBtn && speechStatus.speaking && isTarget;

      btn.classList.toggle('is-looping', looping);
      btn.classList.toggle('is-loading', loading);
      btn.classList.toggle('is-active', active);
      if (isLoopBtn) {
        btn.setAttribute('aria-pressed', looping ? 'true' : 'false');
      }
    });

    const wave = els.stage.querySelector('#listenWave');
    if (wave) {
      wave.classList.toggle('is-playing', speechStatus.speaking);
      wave.classList.toggle('is-loading', !speechStatus.speaking && speechStatus.loading);
    }
  }

  function render(force) {
    const state = SpeakDeck.Store.getState();
    if (!force && state.prefs.activeView !== 'practice') {
      return;
    }

    renderToolbar(state);
    renderProgress(state);

    if (state.session.completed) {
      SpeakDeck.Speech.stop();
      lastRenderedCardKey = 'summary';
      renderSummary(state);
      return;
    }

    const word = getCurrentWord(state);
    syncCardState(word, state);

    if (!word) {
      lastRenderedCardKey = 'empty';
      renderEmpty(state);
      return;
    }

    const isNewCard = lastRenderedCardKey !== cardState.key;
    lastRenderedCardKey = cardState.key;

    if (state.prefs.practiceMode === 'listen') {
      renderListenQuiz(word, isNewCard);
      if (state.prefs.activeView === 'practice' && cardState.autoPlayedKey !== cardState.key) {
        if (SpeakDeck.Speech.canAutoplay()) {
          cardState.autoPlayedKey = cardState.key;
          SpeakDeck.Speech.speak(word.word, { tag: 'word-play', auto: true });
        }
      }
    } else {
      renderFlashcard(word, isNewCard);
    }

    syncAudioVisuals(SpeakDeck.Speech.getStatus());
  }

  function handleAudioAction(action, word) {
    if (!word) return;
    if (action === 'word-play') {
      SpeakDeck.Speech.speak(word.word, { tag: 'word-play' });
    } else if (action === 'word-slow') {
      SpeakDeck.Speech.speakSlow(word.word, { tag: 'word-slow' });
    } else if (action === 'word-loop') {
      SpeakDeck.Speech.toggleLoop(word.word, { tag: 'word-loop' });
    } else if (action === 'example-play' && word.example) {
      SpeakDeck.Speech.speak(word.example, { tag: 'example-play', ttsOnly: true });
    } else if (action === 'example-slow' && word.example) {
      SpeakDeck.Speech.speakSlow(word.example, { tag: 'example-slow', ttsOnly: true });
    }
  }

  function commitFlashcard(word, isCorrect) {
    if (!word || !canAdvanceNow()) return;
    SpeakDeck.Speech.stop();
    SpeakDeck.Store.recordAnswer(word.id, isCorrect, { advance: true });
  }

  function bindEvents() {
    els.listSelect.addEventListener('change', function () {
      SpeakDeck.Speech.stop();
      cardState.key = '';
      SpeakDeck.Store.startPracticeSession({
        listId: els.listSelect.value,
        wrongOnly: false
      });
    });

    els.modeBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        const mode = btn.dataset.mode;
        if (SpeakDeck.Store.getState().prefs.practiceMode === mode) return;
        SpeakDeck.Speech.stop();
        cardState.key = '';
        SpeakDeck.Store.setPref('practiceMode', mode, false);
      });
    });

    els.orderBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        const order = btn.dataset.order;
        SpeakDeck.Speech.stop();
        cardState.key = '';
        SpeakDeck.Store.setPref('practiceOrder', order, true);
      });
    });

    els.btnWrongOnly.addEventListener('click', function () {
      const state = SpeakDeck.Store.getState();
      const nextWrongOnly = !state.prefs.wrongOnly;
      if (nextWrongOnly && SpeakDeck.Store.getWrongCount(state.prefs.practiceListId) === 0) {
        SpeakDeck.UI.toast('当前词单暂无错词');
        return;
      }
      SpeakDeck.Speech.stop();
      cardState.key = '';
      SpeakDeck.Store.startPracticeSession({ wrongOnly: nextWrongOnly });
    });

    let touchX = 0;
    let touchY = 0;
    let touchArmed = false;
    let isDraggingCard = false;

    function resetSwipeVisual() {
      const card = els.stage.querySelector('#activeStudyCard');
      if (!card) return;
      card.classList.remove('is-swiping', 'is-swipe-right', 'is-swipe-left');
      card.style.transform = '';
    }

    els.stage.addEventListener('touchstart', function (evt) {
      if (!evt.changedTouches || !evt.changedTouches.length) return;
      if (evt.target.closest('button, a, input, select, textarea')) {
        touchArmed = false;
        return;
      }
      touchArmed = true;
      isDraggingCard = false;
      touchX = evt.changedTouches[0].clientX;
      touchY = evt.changedTouches[0].clientY;
    }, { passive: true });

    els.stage.addEventListener('touchmove', function (evt) {
      if (!touchArmed || !evt.changedTouches || !evt.changedTouches.length) return;
      const state = SpeakDeck.Store.getState();
      if (state.prefs.practiceMode !== 'flashcard' || !cardState.revealed) return;
      const dx = evt.changedTouches[0].clientX - touchX;
      const dy = evt.changedTouches[0].clientY - touchY;
      if (!isDraggingCard) {
        if (Math.abs(dx) < 12 || Math.abs(dx) < Math.abs(dy) * 1.1) return;
        isDraggingCard = true;
      }
      const card = els.stage.querySelector('#activeStudyCard');
      if (!card) return;
      const clamped = Math.max(-120, Math.min(120, dx * 0.55));
      const tilt = clamped * 0.03;
      card.classList.add('is-swiping');
      card.classList.toggle('is-swipe-right', dx >= 56);
      card.classList.toggle('is-swipe-left', dx <= -56);
      card.style.transform = 'translate3d(' + clamped.toFixed(1) + 'px, 0, 0) rotate(' + tilt.toFixed(2) + 'deg)';
    }, { passive: true });

    els.stage.addEventListener('touchcancel', function () {
      touchArmed = false;
      isDraggingCard = false;
      resetSwipeVisual();
    }, { passive: true });

    els.stage.addEventListener('touchend', function (evt) {
      if (!touchArmed || !evt.changedTouches || !evt.changedTouches.length) return;
      touchArmed = false;
      isDraggingCard = false;
      const dx = evt.changedTouches[0].clientX - touchX;
      const dy = evt.changedTouches[0].clientY - touchY;
      resetSwipeVisual();

      if (Math.abs(dx) < 56 || Math.abs(dx) < Math.abs(dy) * 1.15) return;
      const state = SpeakDeck.Store.getState();
      if (state.prefs.activeView !== 'practice' || state.prefs.practiceMode !== 'flashcard') return;
      const word = getCurrentWord(state);
      if (!word || state.session.completed) return;
      if (!cardState.revealed) {
        cardState.revealed = true;
        render(true);
        return;
      }
      commitFlashcard(word, dx > 0);
    }, { passive: true });

    els.stage.addEventListener('click', function (evt) {
      const state = SpeakDeck.Store.getState();
      const word = getCurrentWord(state);

      const audioEl = evt.target.closest('[data-audio-action]');
      if (audioEl) {
        handleAudioAction(audioEl.dataset.audioAction, word);
        return;
      }

      const optionEl = evt.target.closest('[data-quiz-option]');
      if (optionEl && word && cardState.selectedOptionId === null) {
        const pickedId = optionEl.dataset.quizOption;
        const isCorrect = pickedId === word.id;
        cardState.selectedOptionId = pickedId;
        SpeakDeck.Speech.stop();
        SpeakDeck.Store.recordAnswer(word.id, isCorrect);
        if (!isCorrect) {
          SpeakDeck.Speech.speak(word.word, { tag: 'word-play' });
        }
        return;
      }

      const actionEl = evt.target.closest('[data-action]');
      if (!actionEl) return;
      const action = actionEl.dataset.action;

      if (action === 'reveal') {
        cardState.revealed = true;
        render(true);
      } else if (action === 'mark-correct' && word) {
        commitFlashcard(word, true);
      } else if (action === 'mark-wrong' && word) {
        commitFlashcard(word, false);
      } else if (action === 'next-card') {
        if (!canAdvanceNow()) return;
        SpeakDeck.Speech.stop();
        SpeakDeck.Store.advanceSession();
      } else if (action === 'restart-round') {
        cardState.key = '';
        SpeakDeck.Store.startPracticeSession({});
      } else if (action === 'retry-round-wrong') {
        const wrongIds = state.session.roundWrongIds.slice();
        cardState.key = '';
        SpeakDeck.Store.startPracticeSession({
          wrongOnly: true,
          onlyIds: wrongIds
        });
      } else if (action === 'practice-all') {
        cardState.key = '';
        SpeakDeck.Store.startPracticeSession({ wrongOnly: false });
      } else if (action === 'open-add-word') {
        SpeakDeck.Wordbook.openWordModal(null, state.prefs.practiceListId);
      } else if (action === 'edit-word') {
        SpeakDeck.Wordbook.openWordModal(actionEl.dataset.wordId);
      }
    });
  }

  function handleKeydown(evt) {
    const state = SpeakDeck.Store.getState();
    if (state.prefs.activeView !== 'practice') return;
    if (state.session.completed) return;

    const word = getCurrentWord(state);
    if (!word) return;

    const key = evt.key.toLowerCase();
    if (key === 'p') {
      evt.preventDefault();
      handleAudioAction('word-play', word);
    } else if (key === 's') {
      evt.preventDefault();
      handleAudioAction('word-slow', word);
    } else if (key === 'r') {
      evt.preventDefault();
      handleAudioAction('word-loop', word);
    } else if (state.prefs.practiceMode === 'flashcard') {
      if (evt.code === 'Space' && !cardState.revealed) {
        evt.preventDefault();
        cardState.revealed = true;
        render(true);
      } else if (cardState.revealed && (key === '1' || key === 'arrowleft')) {
        evt.preventDefault();
        commitFlashcard(word, false);
      } else if (cardState.revealed && (key === '2' || key === 'arrowright')) {
        evt.preventDefault();
        commitFlashcard(word, true);
      }
    } else if (state.prefs.practiceMode === 'listen') {
      if (cardState.selectedOptionId === null && ['1', '2', '3', '4'].indexOf(key) !== -1) {
        const idx = Number(key) - 1;
        if (cardState.options[idx]) {
          evt.preventDefault();
          const pickedId = cardState.options[idx].id;
          const isCorrect = pickedId === word.id;
          cardState.selectedOptionId = pickedId;
          SpeakDeck.Speech.stop();
          SpeakDeck.Store.recordAnswer(word.id, isCorrect);
          if (!isCorrect) SpeakDeck.Speech.speak(word.word, { tag: 'word-play' });
        }
      } else if (cardState.selectedOptionId !== null && (evt.key === 'Enter' || evt.code === 'Space')) {
        evt.preventDefault();
        if (!canAdvanceNow()) return;
        SpeakDeck.Speech.stop();
        SpeakDeck.Store.advanceSession();
      }
    }
  }

  SpeakDeck.Practice = {
    init: function () {
      els = {
        listSelect: document.getElementById('practiceListSelect'),
        modeBtns: Array.from(document.querySelectorAll('#view-practice [data-mode]')),
        orderBtns: Array.from(document.querySelectorAll('#view-practice [data-order]')),
        btnWrongOnly: document.getElementById('btnWrongOnly'),
        wrongCountBadge: document.getElementById('wrongCountBadge'),
        progressTrack: document.getElementById('practiceProgressTrack'),
        progressFill: document.getElementById('practiceProgressFill'),
        counter: document.getElementById('practiceCounter'),
        masteredStat: document.getElementById('deckMasteredStat'),
        stage: document.getElementById('practiceStage')
      };

      bindEvents();
      SpeakDeck.Speech.onStateChange(function (status) {
        if (SpeakDeck.Store.getState().prefs.activeView === 'practice') {
          syncAudioVisuals(status);
        }
      });
      SpeakDeck.Store.subscribe(function (state) {
        if (state.prefs.activeView === 'practice') {
          render(true);
        }
      });
      render(false);
    },
    handleKeydown: handleKeydown
  };
})(window);
