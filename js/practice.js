(function (global) {
  'use strict';

  const SpeakDeck = (global.SpeakDeck = global.SpeakDeck || {});

  const ICONS = {
    play: '<svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg>',
    playLg: '<svg viewBox="0 0 24 24" width="30" height="30" fill="currentColor" aria-hidden="true"><polygon points="7 4 21 12 7 20 7 4"></polygon></svg>',
    slow: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><polyline points="12 7 12 12 15 14"></polyline></svg>',
    loop: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="17 1 21 5 17 9"></polyline><path d="M3 11V9a4 4 0 0 1 4-4h14"></path><polyline points="7 23 3 19 7 15"></polyline><path d="M21 13v2a4 4 0 0 1-4 4H3"></path></svg>',
    speakerSm: '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path></svg>',
    edit: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>'
  };

  const escapeHtml = SpeakDeck.Utils.escapeHtml;
  const shuffle = SpeakDeck.Utils.shuffle;

  // Transient UI state per active card (resets cleanly on card change)
  let cardState = {
    key: '',
    revealed: false,
    options: [],
    selectedOptionId: null,
    autoPlayedKey: ''
  };

  let els = {};
  const zhPending = new Set();
  const zhFailed = new Set();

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
    let html = '<option value="all">全部词单 (' + totalCount + ')</option>';
    lists.forEach(function (l) {
      const count = SpeakDeck.Store.getWordsInList(l.id).length;
      html += '<option value="' + escapeHtml(l.id) + '">' + escapeHtml(l.name) + ' (' + count + ')</option>';
    });
    els.listSelect.innerHTML = html;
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
      let zh = String((((data || {}).responseData || {}).translatedText || '')).trim();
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
        ? '<p class="example-zh is-loading">正在加载中文翻译…</p>'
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

  function renderFlashcard(word) {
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
          '<p class="card-swipe-hint">点「生疏」或「已掌握」进入下一张，也可左右滑动</p>' +
        '</div>' +
        '<div class="card-action-bar">' +
          '<button type="button" class="btn btn-lg btn-danger-soft" data-action="mark-wrong">生疏</button>' +
          '<button type="button" class="btn btn-lg btn-success" data-action="mark-correct">已掌握</button>' +
        '</div>'
      )
      : (
        '<p class="card-kbd-hint">先听词典真人发音，对照音标开口。空格查看释义 · P 播放 · S 慢速</p>' +
        '<div class="card-action-bar is-single">' +
          '<button type="button" class="btn btn-lg btn-secondary" data-action="reveal">查看释义</button>' +
        '</div>'
      );

    els.stage.innerHTML =
      '<article class="study-card">' +
        '<div class="card-top-row">' +
          '<div class="card-tags">' + posTag + scenarioTag + statusTag + '</div>' +
          '<button type="button" class="icon-btn" data-action="edit-word" data-word-id="' + escapeHtml(word.id) + '" title="编辑单词" aria-label="编辑单词">' +
            ICONS.edit +
          '</button>' +
        '</div>' +
        '<div class="word-hero">' +
          '<h1 class="word-display" data-audio-action="word-play" title="点击跟读">' + escapeHtml(word.word) + '</h1>' +
          SpeakDeck.Pron.renderBlock(word, { showNote: false, showPos: false }) +
        '</div>' +
        '<div class="audio-dock">' +
          '<button type="button" class="audio-btn audio-btn-primary" data-audio-action="word-play" data-audio-tag="word-play">' +
            ICONS.play + '<span>播放</span>' +
          '</button>' +
          '<button type="button" class="audio-btn" data-audio-action="word-slow" data-audio-tag="word-slow">' +
            ICONS.slow + '<span>慢速</span>' +
          '</button>' +
          '<button type="button" class="audio-btn" data-audio-action="word-loop" data-audio-tag="word-loop">' +
            ICONS.loop + '<span>循环</span>' +
          '</button>' +
        '</div>' +
        revealSection +
      '</article>';
  }

  function renderListenQuiz(word) {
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

    const optionsHtml = cardState.options.map(function (opt) {
      let cls = 'quiz-option';
      if (answered) {
        if (opt.id === word.id) cls += ' is-correct';
        else if (opt.id === cardState.selectedOptionId) cls += ' is-wrong';
        else cls += ' is-dimmed';
      }
      return (
        '<button type="button" class="' + cls + '" data-quiz-option="' + escapeHtml(opt.id) + '"' + (answered ? ' disabled' : '') + '>' +
          '<span class="quiz-option-word">' + escapeHtml(opt.word) + '</span>' +
          (answered ? '<span class="quiz-option-meaning">' + escapeHtml(opt.meaning) + '</span>' : '') +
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
        '</div>' +
        '<div class="card-action-bar is-single">' +
          '<button type="button" class="btn btn-lg btn-primary" data-action="next-card">下一题</button>' +
        '</div>'
      )
      : '';

    const listenHint = answered
      ? ''
      : '<p class="listen-hint">听词典真人发音，选出你听到的词。听不清就点慢速，US / UK 会同步音标。</p>';

    els.stage.innerHTML =
      '<article class="study-card">' +
        '<div class="card-top-row">' +
          '<div class="card-tags">' + posTag + scenarioTag + statusTag + '</div>' +
          '<button type="button" class="icon-btn" data-action="edit-word" data-word-id="' + escapeHtml(word.id) + '" title="编辑单词" aria-label="编辑单词">' +
            ICONS.edit +
          '</button>' +
        '</div>' +
        '<div class="listen-stage">' +
          '<button type="button" class="listen-play-circle" data-audio-action="word-play" data-audio-tag="word-play" aria-label="播放发音">' +
            ICONS.playLg +
          '</button>' +
          '<div class="soundwave" id="listenWave" aria-hidden="true">' +
            '<span></span><span></span><span></span><span></span><span></span>' +
          '</div>' +
          listenHint +
          '<div class="audio-dock">' +
            '<button type="button" class="audio-btn" data-audio-action="word-slow" data-audio-tag="word-slow">' +
              ICONS.slow + '<span>慢速</span>' +
            '</button>' +
            '<button type="button" class="audio-btn" data-audio-action="word-loop" data-audio-tag="word-loop">' +
              ICONS.loop + '<span>循环</span>' +
            '</button>' +
          '</div>' +
        '</div>' +
        '<div class="quiz-options">' + optionsHtml + '</div>' +
        afterAnswer +
      '</article>';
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

    els.stage.innerHTML =
      '<div class="summary-card">' +
        '<h2 class="summary-title">本轮完成</h2>' +
        '<p class="summary-lead">对照音标再跟读一遍错词，比只看释义更不容易回生。</p>' +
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
    if (state.prefs.wrongOnly) {
      els.stage.innerHTML =
        '<div class="empty-card">' +
          '<h2 class="empty-title">这一词单还没有错词</h2>' +
          '<p class="empty-lead">先走完整词单，把生疏的标出来，再回来集中跟读。</p>' +
          '<button type="button" class="btn btn-primary" data-action="practice-all">练习全部单词</button>' +
        '</div>';
      return;
    }

    els.stage.innerHTML =
      '<div class="empty-card">' +
        '<h2 class="empty-title">这个词单还是空的</h2>' +
        '<p class="empty-lead">先加几个开会或汇报时会用到的词，再开始听音跟读。</p>' +
        '<button type="button" class="btn btn-primary" data-action="open-add-word">添加第一个单词</button>' +
      '</div>';
  }

  function syncAudioVisuals(speechStatus) {
    const buttons = els.stage.querySelectorAll('[data-audio-tag]');
    buttons.forEach(function (btn) {
      const tag = btn.dataset.audioTag;
      const isLoopBtn = tag === 'word-loop';
      btn.classList.toggle('is-looping', isLoopBtn && speechStatus.looping && speechStatus.activeTag === tag);
      btn.classList.toggle('is-active', !isLoopBtn && speechStatus.speaking && speechStatus.activeTag === tag);
    });

    const wave = els.stage.querySelector('#listenWave');
    if (wave) {
      wave.classList.toggle('is-playing', speechStatus.speaking);
    }
  }

  function renderLead(state) {
    if (!els.lead) return;
    els.lead.textContent = state.prefs.practiceMode === 'listen'
      ? '听音辨词：听清词典录音再选。慢速适合拆音节，US / UK 会同步音标和发音。'
      : '按真实对话跟读：先听词典发音，再开口说搭配和例句。采购催货、订舱、清关、谈条款，都能直接用。';
  }

  function render() {
    const state = SpeakDeck.Store.getState();
    renderToolbar(state);
    renderProgress(state);
    renderLead(state);

    if (state.session.completed) {
      SpeakDeck.Speech.stop();
      renderSummary(state);
      return;
    }

    const word = getCurrentWord(state);
    syncCardState(word, state);

    if (!word) {
      renderEmpty(state);
      return;
    }

    if (state.prefs.practiceMode === 'listen') {
      renderListenQuiz(word);
      if (state.prefs.activeView === 'practice' && cardState.autoPlayedKey !== cardState.key) {
        if (SpeakDeck.Speech.canAutoplay()) {
          cardState.autoPlayedKey = cardState.key;
          SpeakDeck.Speech.speak(word.word, { tag: 'word-play', auto: true });
        }
      }
    } else {
      renderFlashcard(word);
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

  function bindEvents() {
    els.listSelect.addEventListener('change', function () {
      SpeakDeck.Speech.stop();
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

    els.stage.addEventListener('touchstart', function (evt) {
      if (!evt.changedTouches || !evt.changedTouches.length) return;
      if (evt.target.closest('button, a, input, select, textarea')) {
        touchArmed = false;
        return;
      }
      touchArmed = true;
      touchX = evt.changedTouches[0].clientX;
      touchY = evt.changedTouches[0].clientY;
    }, { passive: true });

    els.stage.addEventListener('touchend', function (evt) {
      if (!touchArmed || !evt.changedTouches || !evt.changedTouches.length) return;
      touchArmed = false;
      const dx = evt.changedTouches[0].clientX - touchX;
      const dy = evt.changedTouches[0].clientY - touchY;
      if (Math.abs(dx) < 56 || Math.abs(dx) < Math.abs(dy) * 1.15) return;
      const state = SpeakDeck.Store.getState();
      if (state.prefs.activeView !== 'practice' || state.prefs.practiceMode !== 'flashcard') return;
      const word = getCurrentWord(state);
      if (!word || state.session.completed) return;
      if (!cardState.revealed) {
        cardState.revealed = true;
        render();
        return;
      }
      SpeakDeck.Speech.stop();
      SpeakDeck.Store.recordAnswer(word.id, dx > 0);
      SpeakDeck.Store.advanceSession();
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
        render();
      } else if (action === 'mark-correct' && word) {
        SpeakDeck.Speech.stop();
        SpeakDeck.Store.recordAnswer(word.id, true);
        SpeakDeck.Store.advanceSession();
      } else if (action === 'mark-wrong' && word) {
        SpeakDeck.Speech.stop();
        SpeakDeck.Store.recordAnswer(word.id, false);
        SpeakDeck.Store.advanceSession();
      } else if (action === 'next-card') {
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
        render();
      } else if (cardState.revealed && (key === '1' || key === 'arrowleft')) {
        evt.preventDefault();
        SpeakDeck.Speech.stop();
        SpeakDeck.Store.recordAnswer(word.id, false);
        SpeakDeck.Store.advanceSession();
      } else if (cardState.revealed && (key === '2' || key === 'arrowright')) {
        evt.preventDefault();
        SpeakDeck.Speech.stop();
        SpeakDeck.Store.recordAnswer(word.id, true);
        SpeakDeck.Store.advanceSession();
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
        progressFill: document.getElementById('practiceProgressFill'),
        counter: document.getElementById('practiceCounter'),
        masteredStat: document.getElementById('deckMasteredStat'),
        lead: document.getElementById('practiceLead'),
        stage: document.getElementById('practiceStage')
      };

      bindEvents();
      SpeakDeck.Speech.onStateChange(syncAudioVisuals);
      SpeakDeck.Store.subscribe(render);
      render();
    },
    handleKeydown: handleKeydown
  };
})(window);
