(function (global) {
  'use strict';

  const SpeakDeck = (global.SpeakDeck = global.SpeakDeck || {});

  const ICONS = {
    play: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path></svg>',
    slow: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><polyline points="12 7 12 12 15 14"></polyline></svg>',
    loop: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="17 1 21 5 17 9"></polyline><path d="M3 11V9a4 4 0 0 1 4-4h14"></path><polyline points="7 23 3 19 7 15"></polyline><path d="M21 13v2a4 4 0 0 1-4 4H3"></path></svg>',
    edit: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>',
    trash: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path><path d="M10 11v6"></path><path d="M14 11v6"></path></svg>',
    searchEmpty: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>',
    bookEmpty: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>'
  };

  const escapeHtml = SpeakDeck.Utils.escapeHtml;

  let searchQuery = '';
  let activeScenario = '';
  let pageIndex = 0;
  const PAGE_SIZE = 40;
  let els = {};
  let searchTimer = null;
  let isComposing = false;
  let lastTabsSig = '';
  let lastChipsSig = '';
  let isSavingWord = false;
  let isSavingList = false;
  let isImporting = false;

  function showFormError(errEl, fieldEl, message) {
    if (errEl) {
      errEl.textContent = message;
      errEl.hidden = false;
    }
    if (fieldEl) {
      fieldEl.classList.add('is-invalid');
      fieldEl.setAttribute('aria-invalid', 'true');
      fieldEl.focus();
    }
  }

  function clearFormError(errEl, fields) {
    if (errEl) {
      errEl.hidden = true;
      errEl.textContent = '';
    }
    (fields || []).forEach(function (f) {
      if (!f) return;
      f.classList.remove('is-invalid');
      f.removeAttribute('aria-invalid');
    });
  }

  function populateListSelect(selectedId) {
    const lists = SpeakDeck.Store.getLists();
    els.fieldListId.innerHTML = lists.map(function (l) {
      return '<option value="' + escapeHtml(l.id) + '">' + escapeHtml(l.name) + '</option>';
    }).join('');
    if (selectedId && SpeakDeck.Store.getListById(selectedId)) {
      els.fieldListId.value = selectedId;
    } else if (lists.length) {
      els.fieldListId.value = lists[0].id;
    }
  }

  function populatePosSelect() {
    const options = ['<option value="">不标注</option>'].concat(
      (SpeakDeck.POS_OPTIONS || []).map(function (p) {
        return '<option value="' + escapeHtml(p) + '">' + escapeHtml(p) + '</option>';
      })
    );
    els.fieldPos.innerHTML = options.join('');
  }

  function populateScenarioSuggestions() {
    const set = new Set(SpeakDeck.SCENARIO_SUGGESTIONS || []);
    SpeakDeck.Store.getScenarios('all').forEach(function (sc) {
      set.add(sc);
    });
    els.scenarioSuggestions.innerHTML = Array.from(set).map(function (sc) {
      return '<option value="' + escapeHtml(sc) + '"></option>';
    }).join('');
  }

  function openWordModal(wordId, preferredListId) {
    const state = SpeakDeck.Store.getState();
    const editing = wordId ? SpeakDeck.Store.getWordById(wordId) : null;

    clearFormError(els.wordFormError, [els.fieldWord, els.fieldMeaning]);
    populatePosSelect();
    populateScenarioSuggestions();
    const defaultList = editing
      ? editing.listId
      : (preferredListId && preferredListId !== 'all'
          ? preferredListId
          : (state.prefs.wordbookListId !== 'all' ? state.prefs.wordbookListId : state.lists[0].id));
    populateListSelect(defaultList);

    els.wordModalTitle.textContent = editing ? '编辑单词' : '添加单词';
    els.fieldWordId.value = editing ? editing.id : '';
    els.fieldWord.value = editing ? editing.word : '';
    els.fieldMeaning.value = editing ? editing.meaning : '';
    els.fieldCollocation.value = editing ? (editing.collocation || '') : '';
    els.fieldExample.value = editing ? editing.example : '';
    els.fieldExampleZh.value = editing ? (editing.exampleZh || '') : '';
    els.fieldScenario.value = editing ? editing.scenario : '';
    els.fieldPos.value = editing && editing.pos ? editing.pos : '';
    els.fieldIpaUs.value = editing ? editing.ipaUs : '';
    els.fieldIpaUk.value = editing ? editing.ipaUk : '';
    els.fieldSyllables.value = editing ? editing.syllables : '';
    els.fieldPronNote.value = editing ? editing.pronNote : '';
    els.btnDeleteWordInModal.hidden = !editing;

    if (els.pronDisclosure) {
      const hasPron = Boolean(editing && (editing.ipaUs || editing.ipaUk || editing.syllables || editing.pos || editing.pronNote));
      els.pronDisclosure.open = hasPron;
    }

    SpeakDeck.UI.openModal('wordModal');
    global.setTimeout(function () {
      els.fieldWord.focus();
    }, 30);
  }

  function openListModal(listId) {
    const editing = listId ? SpeakDeck.Store.getListById(listId) : null;
    const canDelete = editing && SpeakDeck.Store.getLists().length > 1 && !SpeakDeck.Store.isBuiltinList(editing.id);

    clearFormError(els.listFormError, [els.fieldListName]);
    els.listModalTitle.textContent = editing ? '编辑词单' : '新建词单';
    els.fieldEditListId.value = editing ? editing.id : '';
    els.fieldListName.value = editing ? editing.name : '';
    els.btnDeleteListInModal.hidden = !canDelete;

    SpeakDeck.UI.openModal('listModal');
    global.setTimeout(function () {
      els.fieldListName.focus();
    }, 30);
  }

  function renderListTabs(state) {
    const activeId = state.prefs.wordbookListId;
    const sig = SpeakDeck.Store.getDataVersion() + ':' + activeId + ':' + state.lists.map(function (l) {
      return l.id + '=' + l.name;
    }).join('|');

    if (sig !== lastTabsSig) {
      let html =
        '<button type="button" class="list-tab' + (activeId === 'all' ? ' is-active' : '') + '" data-list-tab="all" role="tab" aria-selected="' + (activeId === 'all') + '">' +
          '<span>全部</span><span class="list-tab-count">' + state.words.length + '</span>' +
        '</button>';

      state.lists.forEach(function (l) {
        const count = SpeakDeck.Store.getListWordCount(l.id);
        const isAct = activeId === l.id;
        html +=
          '<button type="button" class="list-tab' + (isAct ? ' is-active' : '') + '" data-list-tab="' + escapeHtml(l.id) + '" role="tab" aria-selected="' + isAct + '">' +
            '<span>' + escapeHtml(l.name) + '</span><span class="list-tab-count">' + count + '</span>' +
          '</button>';
      });

      html +=
        '<button type="button" class="list-tab list-tab-add" data-action="new-list">+ 新建词单</button>';

      els.listTabs.innerHTML = html;
      lastTabsSig = sig;
    }

    els.btnManageList.hidden = activeId === 'all';
  }

  function renderScenarioChips(state) {
    const scenarios = SpeakDeck.Store.getScenarios(state.prefs.wordbookListId);
    if (activeScenario && scenarios.indexOf(activeScenario) === -1) {
      activeScenario = '';
    }
    const sig = state.prefs.wordbookListId + ':' + activeScenario + ':' + scenarios.join('|');
    if (sig === lastChipsSig) return;
    lastChipsSig = sig;

    if (!scenarios.length) {
      els.scenarioChips.innerHTML = '';
      return;
    }

    let html =
      '<button type="button" class="scenario-chip' + (!activeScenario ? ' is-active' : '') + '" data-scenario="" aria-pressed="' + (!activeScenario) + '">全部场景</button>';
    scenarios.forEach(function (sc) {
      const active = activeScenario === sc;
      html +=
        '<button type="button" class="scenario-chip' + (active ? ' is-active' : '') + '" data-scenario="' + escapeHtml(sc) + '" aria-pressed="' + active + '">' +
          escapeHtml(sc) +
        '</button>';
    });
    els.scenarioChips.innerHTML = html;
  }

  function getFilteredWords(state) {
    const words = SpeakDeck.Store.getWordsInList(state.prefs.wordbookListId);
    const q = searchQuery.trim().toLowerCase();
    if (!q && !activeScenario) return words;

    return words.filter(function (w) {
      if (activeScenario && w.scenario !== activeScenario) return false;
      if (!q) return true;
      return SpeakDeck.Store.getSearchHaystack(w.id).indexOf(q) !== -1;
    });
  }

  function syncSearchChrome(filteredCount) {
    const hasQuery = searchQuery.trim().length > 0;
    const isFiltering = hasQuery || Boolean(activeScenario);
    if (els.btnClearSearch) {
      els.btnClearSearch.hidden = !hasQuery;
    }
    if (els.searchCount) {
      els.searchCount.hidden = !isFiltering;
      els.searchCount.textContent = filteredCount + ' 词';
    }
  }

  function renderWordList(state) {
    const listMap = {};
    state.lists.forEach(function (l) {
      listMap[l.id] = l.name;
    });

    const words = getFilteredWords(state);
    syncSearchChrome(words.length);

    if (!words.length) {
      const filtering = Boolean(searchQuery.trim() || activeScenario);
      const actions = filtering
        ? '<button type="button" class="btn btn-primary" data-wb-action="clear-filters">清空筛选</button>' +
          '<button type="button" class="btn btn-secondary" data-wb-action="add-word">添加单词</button>'
        : '<button type="button" class="btn btn-primary" data-wb-action="add-word">添加单词</button>';
      els.wordList.innerHTML =
        '<div class="empty-card">' +
          '<div class="empty-icon">' + (filtering ? ICONS.searchEmpty : ICONS.bookEmpty) + '</div>' +
          '<h2 class="empty-title">' + (filtering ? '未找到匹配词条' : '词单还没有单词') + '</h2>' +
          '<div class="empty-actions">' + actions + '</div>' +
        '</div>';
      return;
    }

    const showListTag = state.prefs.wordbookListId === 'all';
    const pages = Math.max(1, Math.ceil(words.length / PAGE_SIZE));
    if (pageIndex > pages - 1) pageIndex = pages - 1;
    if (pageIndex < 0) pageIndex = 0;
    const slice = words.slice(pageIndex * PAGE_SIZE, (pageIndex + 1) * PAGE_SIZE);
    const pager = pages > 1
      ? '<div class="pager">' +
          '<button type="button" class="btn btn-secondary btn-sm" data-wb-page="-1"' + (pageIndex === 0 ? ' disabled' : '') + '>上一页</button>' +
          '<span class="pager-meta">' + (pageIndex + 1) + ' / ' + pages + ' · ' + words.length + ' 词</span>' +
          '<button type="button" class="btn btn-secondary btn-sm" data-wb-page="1"' + (pageIndex >= pages - 1 ? ' disabled' : '') + '>下一页</button>' +
        '</div>'
      : '';

    els.wordList.innerHTML = slice.map(function (w) {
      const scenarioTag = w.scenario
        ? '<span class="tag-scenario">' + escapeHtml(w.scenario) + '</span>'
        : '';
      const posTag = w.pos
        ? '<span class="tag-pos">' + escapeHtml(w.pos) + '</span>'
        : '';
      const listTag = showListTag && listMap[w.listId]
        ? '<span class="word-row-list-tag">' + escapeHtml(listMap[w.listId]) + '</span>'
        : '';
      const statusTag = w.stats.inWrongBook
        ? '<span class="tag-status is-wrong">错词</span>'
        : (w.stats.mastered ? '<span class="tag-status is-mastered">已掌握</span>' : '');
      const coloHtml = w.collocation
        ? '<p class="word-row-colo">搭配 · ' + escapeHtml(w.collocation) + '</p>'
        : '';
      const exampleHtml = w.example
        ? '<p class="word-row-example" data-wb-audio="example" data-word-id="' + escapeHtml(w.id) + '" title="点击播放例句">' + escapeHtml(w.example) + '</p>' +
          (w.exampleZh ? '<p class="word-row-example-zh">' + escapeHtml(w.exampleZh) + '</p>' : '')
        : '';

      return (
        '<article class="word-row" data-word-id="' + escapeHtml(w.id) + '">' +
          '<div class="word-row-main">' +
            '<div class="word-row-top">' +
              '<span class="word-row-term" data-wb-audio="play" data-word-id="' + escapeHtml(w.id) + '" title="点击播放发音">' + escapeHtml(w.word) + '</span>' +
              '<span class="word-row-meaning">' + escapeHtml(w.meaning) + '</span>' +
            '</div>' +
            SpeakDeck.Pron.renderBlock(w, { compact: true, showNote: false, showPos: false }) +
            coloHtml +
            exampleHtml +
            '<div class="word-row-meta">' + posTag + scenarioTag + listTag + statusTag + '</div>' +
          '</div>' +
          '<div class="word-row-actions">' +
            '<button type="button" class="icon-btn" data-wb-audio="play" data-wb-tag="wb-play-' + escapeHtml(w.id) + '" data-word-id="' + escapeHtml(w.id) + '" title="播放" aria-label="播放发音">' + ICONS.play + '</button>' +
            '<button type="button" class="icon-btn" data-wb-audio="slow" data-wb-tag="wb-slow-' + escapeHtml(w.id) + '" data-word-id="' + escapeHtml(w.id) + '" title="慢速播放" aria-label="慢速播放">' + ICONS.slow + '</button>' +
            '<button type="button" class="icon-btn" data-wb-audio="loop" data-wb-tag="wb-loop-' + escapeHtml(w.id) + '" data-word-id="' + escapeHtml(w.id) + '" title="循环播放" aria-label="循环播放" aria-pressed="false">' + ICONS.loop + '</button>' +
            '<button type="button" class="icon-btn" data-wb-action="edit" data-word-id="' + escapeHtml(w.id) + '" title="编辑" aria-label="编辑">' + ICONS.edit + '</button>' +
            '<button type="button" class="icon-btn" data-wb-action="delete" data-word-id="' + escapeHtml(w.id) + '" title="删除" aria-label="删除">' + ICONS.trash + '</button>' +
          '</div>' +
        '</article>'
      );
    }).join('') + pager;
  }

  function syncAudioVisuals(speechStatus) {
    const btns = els.wordList.querySelectorAll('[data-wb-tag]');
    btns.forEach(function (btn) {
      const tag = btn.dataset.wbTag;
      const isTarget = speechStatus.activeTag === tag;
      const isLoop = btn.dataset.wbAudio === 'loop';
      const speaking = (speechStatus.speaking || speechStatus.looping) && isTarget;
      const loading = !speechStatus.speaking && speechStatus.loading && isTarget;
      btn.classList.toggle('is-speaking', speaking);
      btn.classList.toggle('is-loading', loading);
      if (isLoop) {
        btn.setAttribute('aria-pressed', (speechStatus.looping && isTarget) ? 'true' : 'false');
      }
    });
  }

  function render(force) {
    const state = SpeakDeck.Store.getState();
    if (!force && state.prefs.activeView !== 'wordbook') {
      return;
    }
    renderListTabs(state);
    renderScenarioChips(state);
    renderWordList(state);
    syncAudioVisuals(SpeakDeck.Speech.getStatus());
  }

  function applySearchNow() {
    if (searchTimer !== null) {
      global.clearTimeout(searchTimer);
      searchTimer = null;
    }
    searchQuery = els.searchInput.value;
    pageIndex = 0;
    renderWordList(SpeakDeck.Store.getState());
    syncAudioVisuals(SpeakDeck.Speech.getStatus());
  }

  function bindEvents() {
    els.listTabs.addEventListener('click', function (evt) {
      const newBtn = evt.target.closest('[data-action="new-list"]');
      if (newBtn) {
        openListModal(null);
        return;
      }
      const tab = evt.target.closest('[data-list-tab]');
      if (!tab) return;
      if (SpeakDeck.Store.getState().prefs.wordbookListId === tab.dataset.listTab) return;
      activeScenario = '';
      pageIndex = 0;
      SpeakDeck.Store.setPref('wordbookListId', tab.dataset.listTab, false);
      const activeTab = els.listTabs.querySelector('[data-list-tab].is-active');
      if (activeTab && typeof activeTab.scrollIntoView === 'function') {
        activeTab.scrollIntoView({ inline: 'nearest', block: 'nearest', behavior: 'smooth' });
      }
    });

    els.btnManageList.addEventListener('click', function () {
      const activeId = SpeakDeck.Store.getState().prefs.wordbookListId;
      if (activeId !== 'all') openListModal(activeId);
    });

    els.btnReviewCurrentList.addEventListener('click', function () {
      const activeId = SpeakDeck.Store.getState().prefs.wordbookListId;
      const words = SpeakDeck.Store.getWordsInList(activeId);
      if (!words.length) {
        SpeakDeck.UI.toast('当前词单还没有单词');
        return;
      }
      SpeakDeck.Speech.stop();
      SpeakDeck.Store.startPracticeSession({
        listId: activeId,
        wrongOnly: false
      });
    });

    els.btnDataMenu.addEventListener('click', function () {
      SpeakDeck.UI.openModal('dataModal');
    });

    els.searchInput.addEventListener('compositionstart', function () {
      isComposing = true;
    });

    els.searchInput.addEventListener('compositionend', function () {
      isComposing = false;
      applySearchNow();
    });

    els.searchInput.addEventListener('input', function () {
      if (isComposing) return;
      if (!els.searchInput.value) {
        applySearchNow();
        return;
      }
      if (els.btnClearSearch) els.btnClearSearch.hidden = false;
      if (searchTimer !== null) global.clearTimeout(searchTimer);
      searchTimer = global.setTimeout(applySearchNow, 90);
    });

    els.searchInput.addEventListener('keydown', function (evt) {
      if (evt.key === 'Escape' && els.searchInput.value) {
        evt.preventDefault();
        els.searchInput.value = '';
        applySearchNow();
      } else if (evt.key === 'Enter') {
        evt.preventDefault();
        applySearchNow();
      }
    });

    if (els.btnClearSearch) {
      els.btnClearSearch.addEventListener('click', function () {
        els.searchInput.value = '';
        applySearchNow();
        els.searchInput.focus();
      });
    }

    els.scenarioChips.addEventListener('click', function (evt) {
      const chip = evt.target.closest('[data-scenario]');
      if (!chip) return;
      const next = chip.dataset.scenario;
      if (activeScenario === next) return;
      activeScenario = next;
      pageIndex = 0;
      render(true);
    });

    els.wordList.addEventListener('click', function (evt) {
      const pageBtn = evt.target.closest('[data-wb-page]');
      if (pageBtn && !pageBtn.disabled) {
        pageIndex += Number(pageBtn.dataset.wbPage);
        renderWordList(SpeakDeck.Store.getState());
        syncAudioVisuals(SpeakDeck.Speech.getStatus());
        els.wordList.scrollIntoView({ block: 'start', behavior: 'smooth' });
        return;
      }

      const audioBtn = evt.target.closest('[data-wb-audio]');
      if (audioBtn) {
        const word = SpeakDeck.Store.getWordById(audioBtn.dataset.wordId);
        if (!word) return;
        const type = audioBtn.dataset.wbAudio;
        if (type === 'play') {
          SpeakDeck.Speech.speak(word.word, { tag: 'wb-play-' + word.id });
        } else if (type === 'slow') {
          SpeakDeck.Speech.speakSlow(word.word, { tag: 'wb-slow-' + word.id });
        } else if (type === 'loop') {
          SpeakDeck.Speech.toggleLoop(word.word, { tag: 'wb-loop-' + word.id });
        } else if (type === 'example' && word.example) {
          SpeakDeck.Speech.speak(word.example, { tag: 'wb-ex-' + word.id, ttsOnly: true });
        }
        return;
      }

      const actionBtn = evt.target.closest('[data-wb-action]');
      if (!actionBtn) return;
      const action = actionBtn.dataset.wbAction;
      const wordId = actionBtn.dataset.wordId;

      if (action === 'add-word') {
        openWordModal(null);
      } else if (action === 'clear-filters') {
        searchQuery = '';
        activeScenario = '';
        pageIndex = 0;
        els.searchInput.value = '';
        render(true);
        els.searchInput.focus();
      } else if (action === 'edit') {
        openWordModal(wordId);
      } else if (action === 'delete') {
        const w = SpeakDeck.Store.getWordById(wordId);
        if (!w) return;
        SpeakDeck.UI.confirm({
          title: '删除单词',
          message: '确定删除「' + w.word + '」？',
          confirmText: '删除',
          danger: true
        }).then(function (ok) {
          if (!ok) return;
          SpeakDeck.Speech.stop();
          SpeakDeck.Store.deleteWord(wordId);
          SpeakDeck.UI.toast('已删除');
        });
      }
    });

    // Word Form Modal
    els.btnPreviewWordAudio.addEventListener('click', function () {
      const text = els.fieldWord.value.trim();
      if (!text) {
        showFormError(els.wordFormError, els.fieldWord, '请先输入单词或短语再试听');
        return;
      }
      SpeakDeck.Speech.speak(text, { tag: 'modal-preview' });
    });

    [els.fieldWord, els.fieldMeaning].forEach(function (field) {
      field.addEventListener('input', function () {
        if (field.classList.contains('is-invalid')) {
          clearFormError(els.wordFormError, [field]);
        }
      });
    });

    els.wordForm.addEventListener('submit', function (evt) {
      evt.preventDefault();
      if (isSavingWord) return;

      const id = els.fieldWordId.value;
      const payload = {
        word: els.fieldWord.value.trim(),
        meaning: els.fieldMeaning.value.trim(),
        collocation: els.fieldCollocation.value.trim(),
        example: els.fieldExample.value.trim(),
        exampleZh: els.fieldExampleZh.value.trim(),
        scenario: els.fieldScenario.value.trim(),
        pos: els.fieldPos.value.trim(),
        ipaUs: els.fieldIpaUs.value.trim(),
        ipaUk: els.fieldIpaUk.value.trim(),
        syllables: els.fieldSyllables.value.trim(),
        pronNote: els.fieldPronNote.value.trim(),
        listId: els.fieldListId.value
      };

      clearFormError(els.wordFormError, [els.fieldWord, els.fieldMeaning]);
      if (!payload.word) {
        showFormError(els.wordFormError, els.fieldWord, '请输入单词或短语');
        return;
      }
      if (!payload.meaning) {
        showFormError(els.wordFormError, els.fieldMeaning, '请输入中文释义');
        return;
      }

      isSavingWord = true;
      try {
        if (id) {
          SpeakDeck.Store.updateWord(id, payload);
          SpeakDeck.UI.toast('已保存修改', 'success');
        } else {
          SpeakDeck.Store.addWord(payload);
          SpeakDeck.UI.toast('已添加到词本', 'success');
        }
        SpeakDeck.UI.closeModal('wordModal');
      } finally {
        isSavingWord = false;
      }
    });

    els.btnDeleteWordInModal.addEventListener('click', function () {
      const id = els.fieldWordId.value;
      const w = SpeakDeck.Store.getWordById(id);
      if (!w) return;
      SpeakDeck.UI.confirm({
        title: '删除单词',
        message: '确定删除「' + w.word + '」？',
        confirmText: '删除',
        danger: true
      }).then(function (ok) {
        if (!ok) return;
        SpeakDeck.Speech.stop();
        SpeakDeck.Store.deleteWord(id);
        SpeakDeck.UI.closeModal('wordModal');
        SpeakDeck.UI.toast('已删除');
      });
    });

    // List Form Modal
    els.fieldListName.addEventListener('input', function () {
      if (els.fieldListName.classList.contains('is-invalid')) {
        clearFormError(els.listFormError, [els.fieldListName]);
      }
    });

    els.listForm.addEventListener('submit', function (evt) {
      evt.preventDefault();
      if (isSavingList) return;

      const id = els.fieldEditListId.value;
      const name = els.fieldListName.value.trim();
      clearFormError(els.listFormError, [els.fieldListName]);
      if (!name) {
        showFormError(els.listFormError, els.fieldListName, '请输入词单名称');
        return;
      }

      isSavingList = true;
      try {
        if (id) {
          SpeakDeck.Store.renameList(id, name);
          SpeakDeck.UI.toast('词单已更新', 'success');
        } else {
          SpeakDeck.Store.addList(name);
          SpeakDeck.UI.toast('已新建词单', 'success');
        }
        SpeakDeck.UI.closeModal('listModal');
      } finally {
        isSavingList = false;
      }
    });

    els.btnDeleteListInModal.addEventListener('click', function () {
      const id = els.fieldEditListId.value;
      const list = SpeakDeck.Store.getListById(id);
      if (!list) return;
      SpeakDeck.UI.confirm({
        title: '删除词单',
        message: '删除「' + list.name + '」后，词单内单词会移至其他词单。',
        confirmText: '删除词单',
        danger: true
      }).then(function (ok) {
        if (!ok) return;
        SpeakDeck.Store.deleteList(id);
        SpeakDeck.UI.closeModal('listModal');
        SpeakDeck.UI.toast('已删除词单');
      });
    });

    // Data Import / Export / Reset
    els.btnExportJson.addEventListener('click', function () {
      const json = SpeakDeck.Store.exportData();
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'speakdeck-wordbook.json';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      SpeakDeck.UI.closeModal('dataModal');
      SpeakDeck.UI.toast('已导出词本备份', 'success');
    });

    if (els.labelImportJson) {
      els.labelImportJson.addEventListener('keydown', function (evt) {
        if (evt.key === 'Enter' || evt.code === 'Space') {
          evt.preventDefault();
          els.inputImportJson.click();
        }
      });
    }

    els.inputImportJson.addEventListener('change', function () {
      if (isImporting) return;
      const file = els.inputImportJson.files && els.inputImportJson.files[0];
      if (!file) return;

      isImporting = true;
      if (els.labelImportJson) els.labelImportJson.classList.add('is-busy');
      if (els.importJsonText) els.importJsonText.textContent = '正在导入…';

      function resetImportUi() {
        isImporting = false;
        els.inputImportJson.value = '';
        if (els.labelImportJson) els.labelImportJson.classList.remove('is-busy');
        if (els.importJsonText) els.importJsonText.textContent = '导入 JSON 备份';
      }

      const reader = new FileReader();
      reader.onload = function () {
        try {
          const count = SpeakDeck.Store.importData(String(reader.result || ''));
          SpeakDeck.UI.closeModal('dataModal');
          SpeakDeck.UI.toast('已导入 ' + count + ' 个单词', 'success');
        } catch (err) {
          SpeakDeck.UI.toast(err.message || '导入失败，请检查文件格式', 'error');
        }
        resetImportUi();
      };
      reader.onerror = function () {
        SpeakDeck.UI.toast('文件读取失败，请重试', 'error');
        resetImportUi();
      };
      reader.readAsText(file);
    });

    els.btnResetProgress.addEventListener('click', function () {
      SpeakDeck.UI.confirm({
        title: '重置复习进度',
        message: '将清空所有单词的掌握与错词标记，单词和音标内容保留。',
        confirmText: '确认重置',
        danger: true
      }).then(function (ok) {
        if (!ok) return;
        SpeakDeck.Speech.stop();
        SpeakDeck.Store.resetProgress();
        SpeakDeck.UI.closeModal('dataModal');
        SpeakDeck.UI.toast('复习进度已重置');
      });
    });
  }

  SpeakDeck.Wordbook = {
    init: function () {
      els = {
        listTabs: document.getElementById('listTabsContainer'),
        btnManageList: document.getElementById('btnManageList'),
        btnReviewCurrentList: document.getElementById('btnReviewCurrentList'),
        btnDataMenu: document.getElementById('btnDataMenu'),
        searchInput: document.getElementById('wordSearchInput'),
        searchCount: document.getElementById('wordSearchCount'),
        btnClearSearch: document.getElementById('btnClearSearch'),
        scenarioChips: document.getElementById('scenarioFilterChips'),
        wordList: document.getElementById('wordListContainer'),
        wordModalTitle: document.getElementById('wordModalTitle'),
        wordForm: document.getElementById('wordForm'),
        wordFormError: document.getElementById('wordFormError'),
        fieldWordId: document.getElementById('fieldWordId'),
        fieldWord: document.getElementById('fieldWord'),
        fieldMeaning: document.getElementById('fieldMeaning'),
        fieldCollocation: document.getElementById('fieldCollocation'),
        fieldExample: document.getElementById('fieldExample'),
        fieldExampleZh: document.getElementById('fieldExampleZh'),
        fieldScenario: document.getElementById('fieldScenario'),
        fieldPos: document.getElementById('fieldPos'),
        fieldIpaUs: document.getElementById('fieldIpaUs'),
        fieldIpaUk: document.getElementById('fieldIpaUk'),
        fieldSyllables: document.getElementById('fieldSyllables'),
        fieldPronNote: document.getElementById('fieldPronNote'),
        fieldListId: document.getElementById('fieldListId'),
        pronDisclosure: document.getElementById('pronDisclosure'),
        scenarioSuggestions: document.getElementById('scenarioSuggestions'),
        btnPreviewWordAudio: document.getElementById('btnPreviewWordAudio'),
        btnDeleteWordInModal: document.getElementById('btnDeleteWordInModal'),
        listModalTitle: document.getElementById('listModalTitle'),
        listForm: document.getElementById('listForm'),
        listFormError: document.getElementById('listFormError'),
        fieldEditListId: document.getElementById('fieldEditListId'),
        fieldListName: document.getElementById('fieldListName'),
        btnDeleteListInModal: document.getElementById('btnDeleteListInModal'),
        btnExportJson: document.getElementById('btnExportJson'),
        labelImportJson: document.getElementById('labelImportJson'),
        importJsonText: document.getElementById('importJsonText'),
        inputImportJson: document.getElementById('inputImportJson'),
        btnResetProgress: document.getElementById('btnResetProgress')
      };

      bindEvents();
      SpeakDeck.Speech.onStateChange(function (status) {
        if (SpeakDeck.Store.getState().prefs.activeView === 'wordbook') {
          syncAudioVisuals(status);
        }
      });
      SpeakDeck.Store.subscribe(function (state) {
        if (state.prefs.activeView === 'wordbook') {
          render(true);
        }
      });
      render(false);
    },
    openWordModal: openWordModal
  };
})(window);
