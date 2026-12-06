(function (global) {
  'use strict';

  const SpeakDeck = (global.SpeakDeck = global.SpeakDeck || {});
  const STORAGE_KEY = 'speakdeck.v2.state';
  const LEGACY_KEY = 'speakdeck.v1.state';

  function createId(prefix) {
    return prefix + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7);
  }

  function shuffle(items) {
    const arr = items.slice();
    for (let i = arr.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function isIosDevice() {
    const ua = global.navigator.userAgent || '';
    if (/iPad|iPhone|iPod/.test(ua)) return true;
    return global.navigator.platform === 'MacIntel' && global.navigator.maxTouchPoints > 1;
  }

  SpeakDeck.Utils = {
    shuffle: shuffle,
    escapeHtml: escapeHtml,
    isIosDevice: isIosDevice
  };

  const SEED_LISTS = (SpeakDeck.VOCAB_LISTS || []).concat(SpeakDeck.SEED_LISTS || []);
  const SEED_WORDS = (SpeakDeck.VOCAB_WORDS || []).concat(SpeakDeck.SEED_WORDS || []);
  const SEED_LIST_ID_SET = new Set(SEED_LISTS.map(function (l) { return l.id; }));
  const SEED_ID_SET = new Set(SEED_WORDS.map(function (w) { return w.id; }));

  function allSeedLists() {
    return SEED_LISTS;
  }

  function allSeedWords() {
    return SEED_WORDS;
  }

  function defaultPrefs() {
    return {
      activeView: 'practice',
      accent: 'en-US',
      practiceListId: 'list-procurement',
      practiceMode: 'flashcard',
      practiceOrder: 'sequential',
      wrongOnly: false,
      wordbookListId: 'all'
    };
  }

  function emptyStats() {
    return {
      reviewed: 0,
      correct: 0,
      wrong: 0,
      inWrongBook: false,
      mastered: false,
      lastReviewedAt: null
    };
  }

  function normalizeWord(raw, fallbackListId) {
    const stats = raw && raw.stats ? raw.stats : {};
    return {
      id: raw.id || createId('w'),
      listId: raw.listId || fallbackListId,
      word: String(raw.word || '').trim(),
      meaning: String(raw.meaning || '').trim(),
      example: String(raw.example || '').trim(),
      exampleZh: String(raw.exampleZh || '').trim(),
      collocation: String(raw.collocation || '').trim(),
      scenario: String(raw.scenario || '').trim(),
      pos: String(raw.pos || '').trim(),
      ipaUs: String(raw.ipaUs || '').trim(),
      ipaUk: String(raw.ipaUk || '').trim(),
      syllables: String(raw.syllables || '').trim(),
      pronNote: String(raw.pronNote || '').trim(),
      createdAt: typeof raw.createdAt === 'number' ? raw.createdAt : Date.now(),
      stats: {
        reviewed: Number(stats.reviewed) || 0,
        correct: Number(stats.correct) || 0,
        wrong: Number(stats.wrong) || 0,
        inWrongBook: Boolean(stats.inWrongBook),
        mastered: Boolean(stats.mastered),
        lastReviewedAt: stats.lastReviewedAt || null
      }
    };
  }

  function applyOverride(word, override) {
    if (!override) return word;
    ['word', 'meaning', 'example', 'exampleZh', 'collocation', 'scenario', 'pos', 'ipaUs', 'ipaUk', 'syllables', 'pronNote', 'listId'].forEach(function (key) {
      if (override[key] !== undefined) word[key] = override[key];
    });
    return word;
  }

  function assembleState(saved) {
    const bag = saved || {};
    const seedLists = allSeedLists().map(function (l) {
      return { id: l.id, name: l.name };
    });
    const seedListIds = new Set(seedLists.map(function (l) { return l.id; }));
    const userLists = Array.isArray(bag.lists) ? bag.lists.filter(function (l) {
      return l && l.id && !seedListIds.has(l.id);
    }).map(function (l) {
      return { id: String(l.id), name: String(l.name || '未命名词单') };
    }) : [];
    const lists = seedLists.concat(userLists);
    const validListIds = new Set(lists.map(function (l) { return l.id; }));
    const fallbackListId = lists[0] ? lists[0].id : 'list-procurement';
    const deleted = new Set(Array.isArray(bag.deletedSeedIds) ? bag.deletedSeedIds : []);
    const statsMap = bag.stats && typeof bag.stats === 'object' ? bag.stats : {};
    const overrides = bag.overrides && typeof bag.overrides === 'object' ? bag.overrides : {};
    const now = Date.now();

    const words = allSeedWords()
      .filter(function (seed) { return !deleted.has(seed.id); })
      .map(function (seed, idx) {
        const word = normalizeWord({
          id: seed.id,
          listId: seed.listId,
          word: seed.word,
          meaning: seed.meaning,
          example: seed.example,
          exampleZh: seed.exampleZh,
          collocation: seed.collocation,
          scenario: seed.scenario,
          pos: seed.pos,
          ipaUs: seed.ipaUs,
          ipaUk: seed.ipaUk,
          syllables: seed.syllables,
          pronNote: seed.pronNote,
          createdAt: now - (idx + 1) * 10,
          stats: statsMap[seed.id] || emptyStats()
        }, seed.listId);
        applyOverride(word, overrides[seed.id]);
        if (!validListIds.has(word.listId)) word.listId = fallbackListId;
        return word;
      });

    const custom = Array.isArray(bag.customWords) ? bag.customWords : [];
    custom.forEach(function (raw) {
      const word = normalizeWord(raw, fallbackListId);
      if (!word.word || deleted.has(word.id)) return;
      if (!validListIds.has(word.listId)) word.listId = fallbackListId;
      words.push(word);
    });

    const prefs = Object.assign({}, defaultPrefs(), bag.prefs || {});
    prefs.accent = prefs.accent === 'en-GB' ? 'en-GB' : 'en-US';
    if (prefs.practiceListId !== 'all' && !validListIds.has(prefs.practiceListId)) {
      prefs.practiceListId = 'list-procurement';
    }
    if (prefs.wordbookListId !== 'all' && !validListIds.has(prefs.wordbookListId)) {
      prefs.wordbookListId = 'all';
    }

    const wordIds = new Set(words.map(function (w) { return w.id; }));
    const rawSession = bag.session || {};
    const queue = Array.isArray(rawSession.queue)
      ? rawSession.queue.filter(function (id) { return wordIds.has(id); })
      : [];

    return {
      version: 2,
      seedRevision: Number(SpeakDeck.SEED_REVISION) || 4,
      lists: lists,
      words: words,
      prefs: prefs,
      overrides: overrides,
      deletedSeedIds: Array.from(deleted),
      session: {
        queue: queue,
        index: Math.max(0, Math.min(Number(rawSession.index) || 0, queue.length)),
        completed: Boolean(rawSession.completed) && queue.length > 0,
        roundCorrect: Number(rawSession.roundCorrect) || 0,
        roundWrongIds: Array.isArray(rawSession.roundWrongIds)
          ? rawSession.roundWrongIds.filter(function (id) { return wordIds.has(id); })
          : []
      }
    };
  }

  function readLegacyBag() {
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY) || global.localStorage.getItem(LEGACY_KEY);
      if (!raw) return { prefs: defaultPrefs(), _added: allSeedWords().length };
      const parsed = JSON.parse(raw);
      if (!parsed) return { prefs: defaultPrefs(), _added: allSeedWords().length };

      if (parsed.version === 2 || parsed.stats) {
        const prev = Number(parsed.seedRevision) || 0;
        const added = prev < (SpeakDeck.SEED_REVISION || 7) ? allSeedWords().length : 0;
        if (parsed.prefs && added) {
          parsed.prefs.practiceListId = 'list-procurement';
        }
        parsed._added = added;
        return parsed;
      }

      const stats = {};
      const customWords = [];
      (parsed.words || []).forEach(function (w) {
        if (!w || !w.id) return;
        if (SEED_ID_SET.has(w.id)) {
          if (w.stats) stats[w.id] = w.stats;
        } else {
          customWords.push(w);
        }
      });
      const userLists = (parsed.lists || []).filter(function (l) {
        return l && l.id && !SEED_LIST_ID_SET.has(l.id);
      });
      return {
        prefs: parsed.prefs || defaultPrefs(),
        session: { queue: [], index: 0, completed: false, roundCorrect: 0, roundWrongIds: [] },
        lists: userLists,
        customWords: customWords,
        stats: stats,
        overrides: {},
        deletedSeedIds: [],
        _added: allSeedWords().length
      };
    } catch (err) {
      return { prefs: defaultPrefs(), _added: allSeedWords().length };
    }
  }

  const loadedBag = readLegacyBag();
  let pendingSeedToast = Number(loadedBag._added) || 0;
  delete loadedBag._added;
  let state = assembleState(loadedBag);
  const listeners = new Set();
  let wordIndex = new Map();
  let listWordsMap = new Map();
  let wrongCountMap = new Map();
  let masteredCountMap = new Map();
  let scenariosByList = new Map();
  let searchHaystackMap = new Map();
  let dataVersion = 1;

  function buildSearchHaystack(w) {
    return [
      w.word,
      w.meaning,
      w.example,
      w.exampleZh,
      w.collocation,
      w.scenario,
      w.ipaUs,
      w.ipaUk,
      w.syllables,
      w.pronNote,
      w.pos
    ].join('\n').toLowerCase();
  }

  function reindex() {
    wordIndex = new Map();
    listWordsMap = new Map();
    wrongCountMap = new Map();
    masteredCountMap = new Map();
    scenariosByList = new Map();
    searchHaystackMap = new Map();

    const allScenarios = new Set();
    let totalWrong = 0;
    let totalMastered = 0;

    state.words.forEach(function (w) {
      wordIndex.set(w.id, w);
      searchHaystackMap.set(w.id, buildSearchHaystack(w));

      let bucket = listWordsMap.get(w.listId);
      if (!bucket) {
        bucket = [];
        listWordsMap.set(w.listId, bucket);
      }
      bucket.push(w);

      if (w.stats.inWrongBook) {
        totalWrong += 1;
        wrongCountMap.set(w.listId, (wrongCountMap.get(w.listId) || 0) + 1);
      }
      if (w.stats.mastered) {
        totalMastered += 1;
        masteredCountMap.set(w.listId, (masteredCountMap.get(w.listId) || 0) + 1);
      }
      if (w.scenario) {
        allScenarios.add(w.scenario);
        let scSet = scenariosByList.get(w.listId);
        if (!scSet) {
          scSet = new Set();
          scenariosByList.set(w.listId, scSet);
        }
        scSet.add(w.scenario);
      }
    });

    wrongCountMap.set('all', totalWrong);
    masteredCountMap.set('all', totalMastered);
    scenariosByList.set('all', Array.from(allScenarios));
    scenariosByList.forEach(function (val, key) {
      if (val instanceof Set) scenariosByList.set(key, Array.from(val));
    });
    dataVersion += 1;
  }

  function compactPayload() {
    const stats = {};
    const customWords = [];
    state.words.forEach(function (w) {
      if (SEED_ID_SET.has(w.id)) {
        const st = w.stats || emptyStats();
        if (st.reviewed || st.correct || st.wrong || st.inWrongBook || st.mastered) {
          stats[w.id] = st;
        }
      } else {
        customWords.push(w);
      }
    });
    return {
      version: 2,
      seedRevision: state.seedRevision,
      prefs: state.prefs,
      session: state.session,
      lists: state.lists.filter(function (l) { return !SEED_LIST_ID_SET.has(l.id); }),
      customWords: customWords,
      stats: stats,
      overrides: state.overrides || {},
      deletedSeedIds: state.deletedSeedIds || []
    };
  }

  function save() {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(compactPayload()));
    } catch (err) {
      // Storage quota or private mode fallback: keep in memory
    }
  }

  function notify(opts) {
    if (!opts || !opts.skipReindex) {
      reindex();
    }
    save();
    listeners.forEach(function (fn) {
      fn(state);
    });
  }

  reindex();

  function getPoolWords(listId, wrongOnly) {
    const base = (!listId || listId === 'all') ? state.words : (listWordsMap.get(listId) || []);
    if (!wrongOnly) return base.slice();
    return base.filter(function (w) {
      return w.stats.inWrongBook;
    });
  }

  function rebuildSession(options) {
    const opts = options || {};
    const listId = opts.listId !== undefined ? opts.listId : state.prefs.practiceListId;
    const order = opts.order !== undefined ? opts.order : state.prefs.practiceOrder;
    const wrongOnly = opts.wrongOnly !== undefined ? opts.wrongOnly : state.prefs.wrongOnly;

    let pool = getPoolWords(listId, wrongOnly);
    if (opts.onlyIds && Array.isArray(opts.onlyIds)) {
      const idSet = new Set(opts.onlyIds);
      pool = state.words.filter(function (w) { return idSet.has(w.id); });
    }

    let ids = pool.map(function (w) { return w.id; });
    if (order === 'random') {
      ids = shuffle(ids);
    }

    state.session = {
      queue: ids,
      index: 0,
      completed: false,
      roundCorrect: 0,
      roundWrongIds: []
    };
  }

  function ensureValidSession() {
    const pool = getPoolWords(state.prefs.practiceListId, state.prefs.wrongOnly);
    const poolIds = new Set(pool.map(function (w) { return w.id; }));

    if (state.session.queue.length === 0 && pool.length > 0 && !state.session.completed) {
      rebuildSession();
      return;
    }

    // Remove any deleted or out-of-scope words from current queue
    const nextQueue = state.session.queue.filter(function (id) { return poolIds.has(id); });
    if (nextQueue.length !== state.session.queue.length) {
      state.session.queue = nextQueue;
      if (state.session.index >= nextQueue.length) {
        state.session.index = Math.max(0, nextQueue.length - 1);
      }
      if (nextQueue.length === 0) {
        state.session.completed = false;
      }
    }
  }

  if (pendingSeedToast && (!state.session.queue.length || state.session.completed || state.session.index === 0)) {
    rebuildSession();
  }
  ensureValidSession();
  save();

  SpeakDeck.Store = {
    subscribe: function (fn) {
      listeners.add(fn);
      return function () { listeners.delete(fn); };
    },

    getState: function () {
      return state;
    },

    getLists: function () {
      return state.lists;
    },

    isBuiltinList: function (id) {
      return SEED_LIST_ID_SET.has(id);
    },

    getListById: function (id) {
      return state.lists.find(function (l) { return l.id === id; }) || null;
    },

    getWords: function () {
      return state.words;
    },

    getWordById: function (id) {
      return wordIndex.get(id) || null;
    },

    getDataVersion: function () {
      return dataVersion;
    },

    getWordsInList: function (listId) {
      if (!listId || listId === 'all') return state.words;
      return listWordsMap.get(listId) || [];
    },

    getListWordCount: function (listId) {
      if (!listId || listId === 'all') return state.words.length;
      const bucket = listWordsMap.get(listId);
      return bucket ? bucket.length : 0;
    },

    getWrongCount: function (listId) {
      const key = listId || state.prefs.practiceListId || 'all';
      return wrongCountMap.get(key) || 0;
    },

    getMasteredCount: function (listId) {
      const key = listId || state.prefs.practiceListId || 'all';
      return masteredCountMap.get(key) || 0;
    },

    getSearchHaystack: function (wordId) {
      return searchHaystackMap.get(wordId) || '';
    },

    consumeSeedMergeNotice: function () {
      const count = pendingSeedToast;
      pendingSeedToast = 0;
      return count;
    },

    getScenarios: function (listId) {
      const key = listId || 'all';
      return scenariosByList.get(key) || [];
    },

    setPref: function (key, value, shouldRebuildSession) {
      if (state.prefs[key] === value && !shouldRebuildSession) return;
      state.prefs[key] = value;
      if (shouldRebuildSession) {
        rebuildSession();
      }
      notify({ skipReindex: true });
    },

    startPracticeSession: function (options) {
      const opts = options || {};
      if (opts.listId !== undefined) state.prefs.practiceListId = opts.listId;
      if (opts.mode !== undefined) state.prefs.practiceMode = opts.mode;
      if (opts.order !== undefined) state.prefs.practiceOrder = opts.order;
      if (opts.wrongOnly !== undefined) state.prefs.wrongOnly = opts.wrongOnly;
      state.prefs.activeView = 'practice';
      rebuildSession(opts);
      notify({ skipReindex: true });
    },

    recordAnswer: function (wordId, isCorrect, options) {
      const word = this.getWordById(wordId);
      if (!word) return;

      word.stats.reviewed += 1;
      word.stats.lastReviewedAt = Date.now();

      if (isCorrect) {
        word.stats.correct += 1;
        word.stats.mastered = true;
        word.stats.inWrongBook = false;
        state.session.roundCorrect += 1;
      } else {
        word.stats.wrong += 1;
        word.stats.mastered = false;
        word.stats.inWrongBook = true;
        if (state.session.roundWrongIds.indexOf(wordId) === -1) {
          state.session.roundWrongIds.push(wordId);
        }
      }

      if (options && options.advance) {
        if (state.session.index + 1 < state.session.queue.length) {
          state.session.index += 1;
        } else {
          state.session.completed = true;
        }
      }
      notify();
    },

    advanceSession: function () {
      if (state.session.index + 1 < state.session.queue.length) {
        state.session.index += 1;
      } else {
        state.session.completed = true;
      }
      notify({ skipReindex: true });
    },

    addWord: function (payload) {
      const listId = payload.listId && this.getListById(payload.listId)
        ? payload.listId
        : state.lists[0].id;
      const newWord = normalizeWord({
        id: createId('w'),
        listId: listId,
        word: payload.word,
        meaning: payload.meaning,
        example: payload.example,
        exampleZh: payload.exampleZh,
        collocation: payload.collocation,
        scenario: payload.scenario,
        pos: payload.pos,
        ipaUs: payload.ipaUs,
        ipaUk: payload.ipaUk,
        syllables: payload.syllables,
        pronNote: payload.pronNote,
        createdAt: Date.now()
      }, listId);

      state.words.unshift(newWord);

      // Include newly added word into active practice session if matching scope & not completed
      const inScope = (state.prefs.practiceListId === 'all' || state.prefs.practiceListId === listId) &&
        !state.prefs.wrongOnly;
      if (inScope && !state.session.completed) {
        state.session.queue.push(newWord.id);
      }

      notify();
      return newWord;
    },

    patchFields: function (id, patch) {
      const word = this.getWordById(id);
      if (!word || !patch) return null;
      const keys = ['word', 'meaning', 'example', 'exampleZh', 'collocation', 'scenario', 'pos', 'ipaUs', 'ipaUk', 'syllables', 'pronNote', 'listId'];
      keys.forEach(function (key) {
        if (patch[key] === undefined) return;
        word[key] = String(patch[key] || '').trim();
      });
      if (SEED_ID_SET.has(id)) {
        state.overrides[id] = Object.assign({}, state.overrides[id] || {}, patch);
      }
      notify();
      return word;
    },

    updateWord: function (id, payload) {
      const word = this.getWordById(id);
      if (!word) return null;
      word.word = String(payload.word || '').trim();
      word.meaning = String(payload.meaning || '').trim();
      word.example = String(payload.example || '').trim();
      word.exampleZh = String(payload.exampleZh || '').trim();
      word.collocation = String(payload.collocation || '').trim();
      word.scenario = String(payload.scenario || '').trim();
      word.pos = String(payload.pos || '').trim();
      word.ipaUs = String(payload.ipaUs || '').trim();
      word.ipaUk = String(payload.ipaUk || '').trim();
      word.syllables = String(payload.syllables || '').trim();
      word.pronNote = String(payload.pronNote || '').trim();
      if (payload.listId && this.getListById(payload.listId)) {
        word.listId = payload.listId;
      }
      if (SEED_ID_SET.has(id)) {
        state.overrides[id] = {
          word: word.word,
          meaning: word.meaning,
          example: word.example,
          exampleZh: word.exampleZh,
          collocation: word.collocation,
          scenario: word.scenario,
          pos: word.pos,
          ipaUs: word.ipaUs,
          ipaUk: word.ipaUk,
          syllables: word.syllables,
          pronNote: word.pronNote,
          listId: word.listId
        };
      }
      ensureValidSession();
      notify();
      return word;
    },

    deleteWord: function (id) {
      const idx = state.words.findIndex(function (w) { return w.id === id; });
      if (idx === -1) return false;
      if (SEED_ID_SET.has(id) && state.deletedSeedIds.indexOf(id) === -1) {
        state.deletedSeedIds.push(id);
      }
      delete state.overrides[id];
      state.words.splice(idx, 1);

      const qIdx = state.session.queue.indexOf(id);
      if (qIdx !== -1) {
        state.session.queue.splice(qIdx, 1);
        if (qIdx < state.session.index) {
          state.session.index = Math.max(0, state.session.index - 1);
        } else if (state.session.index >= state.session.queue.length) {
          if (state.session.queue.length === 0) {
            state.session.index = 0;
            state.session.completed = false;
          } else {
            state.session.completed = true;
          }
        }
      }
      state.session.roundWrongIds = state.session.roundWrongIds.filter(function (wid) {
        return wid !== id;
      });
      notify();
      return true;
    },

    addList: function (name) {
      const clean = String(name || '').trim();
      if (!clean) return null;
      const list = { id: createId('list'), name: clean };
      state.lists.push(list);
      state.prefs.wordbookListId = list.id;
      notify();
      return list;
    },

    renameList: function (id, name) {
      const list = this.getListById(id);
      const clean = String(name || '').trim();
      if (!list || !clean) return null;
      list.name = clean;
      notify();
      return list;
    },

    deleteList: function (id) {
      if (SEED_LIST_ID_SET.has(id)) return false;
      if (state.lists.length <= 1) return false;
      const idx = state.lists.findIndex(function (l) { return l.id === id; });
      if (idx === -1) return false;

      state.lists.splice(idx, 1);
      const fallbackId = state.lists[0].id;
      state.words.forEach(function (w) {
        if (w.listId === id) w.listId = fallbackId;
      });

      if (state.prefs.wordbookListId === id) state.prefs.wordbookListId = 'all';
      if (state.prefs.practiceListId === id) {
        state.prefs.practiceListId = 'all';
        rebuildSession();
      }
      notify();
      return true;
    },

    resetProgress: function () {
      state.words.forEach(function (w) {
        w.stats = {
          reviewed: 0,
          correct: 0,
          wrong: 0,
          inWrongBook: false,
          mastered: false,
          lastReviewedAt: null
        };
      });
      state.prefs.wrongOnly = false;
      rebuildSession();
      notify();
    },

    exportData: function () {
      return JSON.stringify({
        exportedAt: new Date().toISOString(),
        version: 1,
        lists: state.lists,
        words: state.words
      }, null, 2);
    },

    importData: function (jsonText) {
      let parsed;
      try {
        parsed = JSON.parse(jsonText);
      } catch (err) {
        throw new Error('JSON 格式有误，无法解析');
      }
      if (!parsed || typeof parsed !== 'object' || (!Array.isArray(parsed.words) && !Array.isArray(parsed.customWords) && !parsed.stats)) {
        throw new Error('不是有效的 SpeakDeck 备份文件');
      }
      const stats = parsed.stats && typeof parsed.stats === 'object' ? parsed.stats : {};
      const customWords = Array.isArray(parsed.customWords) ? parsed.customWords.slice() : [];
      if (Array.isArray(parsed.words)) {
        parsed.words.forEach(function (w) {
          if (!w || !w.id) return;
          if (SEED_ID_SET.has(w.id)) {
            if (w.stats) stats[w.id] = w.stats;
          } else {
            customWords.push(w);
          }
        });
      }
      const bag = {
        prefs: Object.assign({}, state.prefs, parsed.prefs || {}),
        session: { queue: [], index: 0, completed: false, roundCorrect: 0, roundWrongIds: [] },
        lists: parsed.lists || [],
        customWords: customWords,
        stats: stats,
        overrides: parsed.overrides || {},
        deletedSeedIds: parsed.deletedSeedIds || []
      };
      bag.prefs.wrongOnly = false;
      state = assembleState(bag);
      rebuildSession();
      notify();
      return state.words.length;
    }
  };
})(window);
