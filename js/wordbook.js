(function (global) {
  'use strict';

  const SpeakDeck = (global.SpeakDeck = global.SpeakDeck || {});

  const ICONS = {
    play: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path></svg>',
    slow: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><polyline points="12 7 12 12 15 14"></polyline></svg>',
    loop: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="17 1 21 5 17 9"></polyline><path d="M3 11V9a4 4 0 0 1 4-4h14"></path><polyline points="7 23 3 19 7 15"></polyline><path d="M21 13v2a4 4 0 0 1-4 4H3"></path></svg>',
    edit: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>',
    trash: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path><path d="M10 11v6"></path><path d="M14 11v6"></path></svg>'
  };

  const escapeHtml = SpeakDeck.Utils.escapeHtml;

  let searchQuery = '';
  let activeScenario = '';
  let pageIndex = 0;
  const PAGE_SIZE = 40;
  let els = {};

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
    SpeakDeck.Store.getWords().forEach(function (w) {
      if (w.scenario) set.add(w.scenario);
    });
    els.scenarioSuggestions.innerHTML = Array.from(set).map(function (sc) {
      return '<option value="' + escapeHtml(sc) + '"></option>';
    }).join('');
  }

  function openWordModal(wordId, preferredListId) {
    const state = SpeakDeck.Store.getState();
    const editing = wordId ? SpeakDeck.Store.getWordById(wordId) : null;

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

    SpeakDeck.UI.openModal('wordModal');
    global.setTimeout(function () {
      els.fieldWord.focus();
    }, 30);
  }

  function isBuiltinList(id) {
    return (SpeakDeck.VOCAB_LISTS || []).concat(SpeakDeck.SEED_LISTS || []).some(function (l) {
      return l.id === id;
    });
  }

  function openListModal(listId) {
    const editing = listId ? SpeakDeck.Store.getListById(listId) : null;
    const canDelete = editing && SpeakDeck.Store.getLists().length > 1 && !isBuiltinList(editing.id);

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
    let html =
      '<button type="button" class="list-tab' + (activeId === 'all' ? ' is-active' : '') + '" data-list-tab="all" role="tab" aria-selected="' + (activeId === 'all') + '">' +
        '<span>全部</span><span class="list-tab-count">' + state.words.length + '</span>' +
      '</button>';

    state.lists.forEach(function (l) {
      const count = SpeakDeck.Store.getWordsInList(l.id).length;
      const isAct = activeId === l.id;
      html +=
        '<button type="button" class="list-tab' + (isAct ? ' is-active' : '') + '" data-list-tab="' + escapeHtml(l.id) + '" role="tab" aria-selected="' + isAct + '">' +
          '<span>' + escapeHtml(l.name) + '</span><span class="list-tab-count">' + count + '</span>' +
        '</button>';
    });

    html +=
      '<button type="button" class="list-tab list-tab-add" data-action="new-list">+ 新建词单</button>';

    els.listTabs.innerHTML = html;
    els.btnManageList.hidden = activeId === 'all';
  }

  function renderScenarioChips(state) {
    const scenarios = SpeakDeck.Store.getScenarios(state.prefs.wordbookListId);
    if (activeScenario && scenarios.indexOf(activeScenario) === -1) {
      activeScenario = '';
    }
    if (!scenarios.length) {
      els.scenarioChips.innerHTML = '';
      return;
    }

    let html =
      '<button type="button" class="scenario-chip' + (!activeScenario ? ' is-active' : '') + '" data-scenario="">全部场景</button>';
    scenarios.forEach(function (sc) {
      html +=
        '<button type="button" class="scenario-chip' + (activeScenario === sc ? ' is-active' : '') + '" data-scenario="' + escapeHtml(sc) + '">' +
          escapeHtml(sc) +
        '</button>';
    });
    els.scenarioChips.innerHTML = html;
  }

  function getFilteredWords(state) {
    const words = SpeakDeck.Store.getWordsInList(state.prefs.wordbookListId);
    const q = searchQuery.trim().toLowerCase();
    return words.filter(function (w) {
      if (activeScenario && w.scenario !== activeScenario) return false;
      if (!q) return true;
      return (
        w.word.toLowerCase().includes(q) ||
        w.meaning.toLowerCase().includes(q) ||
        w.example.toLowerCase().includes(q) ||
        (w.exampleZh || '').toLowerCase().includes(q) ||
        String(w.collocation || '').toLowerCase().includes(q) ||
        w.scenario.toLowerCase().includes(q) ||
        String(w.ipaUs || '').toLowerCase().includes(q) ||
        String(w.ipaUk || '').toLowerCase().includes(q) ||
        String(w.syllables || '').toLowerCase().includes(q) ||
        String(w.pronNote || '').toLowerCase().includes(q) ||
        String(w.pos || '').toLowerCase().includes(q)
      );
    });
  }

  function renderWordList(state) {
    const listMap = {};
    state.lists.forEach(function (l) {
      listMap[l.id] = l.name;
    });

    const words = getFilteredWords(state);
    if (!words.length) {
      const emptyTitle = searchQuery || activeScenario ? '没有匹配的单词' : '词单还没有单词';
      const emptyLead = searchQuery || activeScenario
        ? '换个关键词，或清空场景筛选再试试。音标、音节和发音提示也可以搜。'
        : '供应链现场和商务沟通里会说出口的词都在这里。先选一个词单，再跟读。';
      els.wordList.innerHTML =
        '<div class="empty-card">' +
          '<h2 class="empty-title">' + emptyTitle + '</h2>' +
          '<p class="empty-lead">' + emptyLead + '</p>' +
          '<button type="button" class="btn btn-primary" data-wb-action="add-word">添加单词</button>' +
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
              '<span class="word-row-term" data-wb-audio="play" data-word-id="' + escapeHtml(w.id) + '" title="点击跟读">' + escapeHtml(w.word) + '</span>' +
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
            '<button type="button" class="icon-btn" data-wb-audio="loop" data-wb-tag="wb-loop-' + escapeHtml(w.id) + '" data-word-id="' + escapeHtml(w.id) + '" title="循环播放" aria-label="循环播放">' + ICONS.loop + '</button>' +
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
      const active = (speechStatus.speaking || speechStatus.looping) && speechStatus.activeTag === tag;
      btn.classList.toggle('is-speaking', active);
    });
  }

  function render() {
    const state = SpeakDeck.Store.getState();
    renderListTabs(state);
    renderScenarioChips(state);
    renderWordList(state);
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
      activeScenario = '';
      pageIndex = 0;
      SpeakDeck.Store.setPref('wordbookListId', tab.dataset.listTab, false);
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

    els.searchInput.addEventListener('input', function () {
      searchQuery = els.searchInput.value;
      pageIndex = 0;
      renderWordList(SpeakDeck.Store.getState());
    });

    els.scenarioChips.addEventListener('click', function (evt) {
      const chip = evt.target.closest('[data-scenario]');
      if (!chip) return;
      activeScenario = chip.dataset.scenario;
      pageIndex = 0;
      render();
    });

    els.wordList.addEventListener('click', function (evt) {
      const pageBtn = evt.target.closest('[data-wb-page]');
      if (pageBtn && !pageBtn.disabled) {
        pageIndex += Number(pageBtn.dataset.wbPage);
        renderWordList(SpeakDeck.Store.getState());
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
      } else if (action === 'edit') {
        openWordModal(wordId);
      } else if (action === 'delete') {
        const w = SpeakDeck.Store.getWordById(wordId);
        if (w && global.confirm('删除「' + w.word + '」？')) {
          SpeakDeck.Speech.stop();
          SpeakDeck.Store.deleteWord(wordId);
          SpeakDeck.UI.toast('已删除');
        }
      }
    });

    // Word Form Modal
    els.btnPreviewWordAudio.addEventListener('click', function () {
      const text = els.fieldWord.value.trim();
      if (!text) return;
      SpeakDeck.Speech.speak(text, { tag: 'modal-preview' });
    });

    els.wordForm.addEventListener('submit', function (evt) {
      evt.preventDefault();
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
      if (!payload.word || !payload.meaning) return;

      if (id) {
        SpeakDeck.Store.updateWord(id, payload);
        SpeakDeck.UI.toast('已保存修改');
      } else {
        SpeakDeck.Store.addWord(payload);
        SpeakDeck.UI.toast('已添加到词本');
      }
      SpeakDeck.UI.closeModal('wordModal');
    });

    els.btnDeleteWordInModal.addEventListener('click', function () {
      const id = els.fieldWordId.value;
      const w = SpeakDeck.Store.getWordById(id);
      if (w && global.confirm('删除「' + w.word + '」？')) {
        SpeakDeck.Speech.stop();
        SpeakDeck.Store.deleteWord(id);
        SpeakDeck.UI.closeModal('wordModal');
        SpeakDeck.UI.toast('已删除');
      }
    });

    // List Form Modal
    els.listForm.addEventListener('submit', function (evt) {
      evt.preventDefault();
      const id = els.fieldEditListId.value;
      const name = els.fieldListName.value.trim();
      if (!name) return;

      if (id) {
        SpeakDeck.Store.renameList(id, name);
        SpeakDeck.UI.toast('词单已更新');
      } else {
        SpeakDeck.Store.addList(name);
        SpeakDeck.UI.toast('已新建词单');
      }
      SpeakDeck.UI.closeModal('listModal');
    });

    els.btnDeleteListInModal.addEventListener('click', function () {
      const id = els.fieldEditListId.value;
      const list = SpeakDeck.Store.getListById(id);
      if (!list) return;
      if (global.confirm('删除词单「' + list.name + '」？词单内单词会移至其他词单。')) {
        SpeakDeck.Store.deleteList(id);
        SpeakDeck.UI.closeModal('listModal');
        SpeakDeck.UI.toast('已删除词单');
      }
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
      SpeakDeck.UI.toast('已导出词本');
    });

    els.inputImportJson.addEventListener('change', function () {
      const file = els.inputImportJson.files && els.inputImportJson.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = function () {
        try {
          const count = SpeakDeck.Store.importData(String(reader.result || ''));
          SpeakDeck.UI.closeModal('dataModal');
          SpeakDeck.UI.toast('已导入 ' + count + ' 个单词');
        } catch (err) {
          SpeakDeck.UI.toast(err.message || '导入失败');
        }
        els.inputImportJson.value = '';
      };
      reader.readAsText(file);
    });

    els.btnResetProgress.addEventListener('click', function () {
      if (global.confirm('重置所有单词的掌握与错词记录？单词本内容不会丢失。')) {
        SpeakDeck.Speech.stop();
        SpeakDeck.Store.resetProgress();
        SpeakDeck.UI.closeModal('dataModal');
        SpeakDeck.UI.toast('复习进度已重置');
      }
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
        scenarioChips: document.getElementById('scenarioFilterChips'),
        wordList: document.getElementById('wordListContainer'),
        wordModalTitle: document.getElementById('wordModalTitle'),
        wordForm: document.getElementById('wordForm'),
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
        scenarioSuggestions: document.getElementById('scenarioSuggestions'),
        btnPreviewWordAudio: document.getElementById('btnPreviewWordAudio'),
        btnDeleteWordInModal: document.getElementById('btnDeleteWordInModal'),
        listModalTitle: document.getElementById('listModalTitle'),
        listForm: document.getElementById('listForm'),
        fieldEditListId: document.getElementById('fieldEditListId'),
        fieldListName: document.getElementById('fieldListName'),
        btnDeleteListInModal: document.getElementById('btnDeleteListInModal'),
        btnExportJson: document.getElementById('btnExportJson'),
        inputImportJson: document.getElementById('inputImportJson'),
        btnResetProgress: document.getElementById('btnResetProgress')
      };

      bindEvents();
      SpeakDeck.Speech.onStateChange(syncAudioVisuals);
      SpeakDeck.Store.subscribe(render);
      render();
    },
    openWordModal: openWordModal
  };
})(window);
