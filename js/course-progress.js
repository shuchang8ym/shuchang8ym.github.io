(function (global) {
  'use strict';

  const SpeakDeck = (global.SpeakDeck = global.SpeakDeck || {});
  const STORAGE_KEY = 'speakdeck.course.v1';
  const REVIEW_CAP = 40;

  function now() {
    return Date.now();
  }

  function emptyState() {
    return {
      version: 1,
      last: null,
      courses: {}
    };
  }

  function emptyCourse(at) {
    return {
      startedAt: at,
      updatedAt: at,
      stageId: '',
      lessonId: '',
      lineIndex: 0,
      completed: {},
      reviews: []
    };
  }

  function load() {
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return emptyState();
      const parsed = JSON.parse(raw);
      if (!parsed || parsed.version !== 1 || typeof parsed !== 'object') return emptyState();
      if (!parsed.courses || typeof parsed.courses !== 'object') parsed.courses = {};
      if (parsed.last && typeof parsed.last !== 'object') parsed.last = null;
      return parsed;
    } catch (err) {
      return emptyState();
    }
  }

  let state = load();

  function save() {
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      // 配额或无痕模式：仅保留内存
    }
  }

  function ensureCourse(courseId, at) {
    const ts = typeof at === 'number' ? at : now();
    if (!state.courses[courseId]) {
      state.courses[courseId] = emptyCourse(ts);
    }
    return state.courses[courseId];
  }

  function lessonTotal(courseId) {
    const cat = SpeakDeck.CourseCatalog;
    if (!cat || typeof cat.getById !== 'function') return 9;
    const course = cat.getById(courseId);
    if (!course) return 9;
    return cat.flattenLessons(course).length;
  }

  function numericScore(result) {
    if (!result || result.score == null || result.score === '') return 70;
    const n = Number(result.score);
    if (!isFinite(n)) return 70;
    return Math.max(0, Math.min(100, Math.round(n)));
  }

  function isSelfCheck(result) {
    return !result || result.score == null || result.selfCheck === true;
  }

  SpeakDeck.CourseProgress = {
    getLast: function () {
      return state.last || null;
    },

    getCourse: function (courseId) {
      return state.courses[courseId] || null;
    },

    percent: function (courseId) {
      const bag = state.courses[courseId];
      const total = lessonTotal(courseId);
      if (!total) return 0;
      const done = bag && bag.completed ? Object.keys(bag.completed).length : 0;
      return Math.max(0, Math.min(100, Math.round((done / total) * 100)));
    },

    isLessonDone: function (courseId, lessonId) {
      const bag = state.courses[courseId];
      return !!(bag && bag.completed && bag.completed[lessonId]);
    },

    setBreakpoint: function (courseId, stageId, lessonId, lineIndex) {
      if (!courseId) return;
      const at = now();
      const bag = ensureCourse(courseId, at);
      bag.updatedAt = at;
      bag.stageId = stageId || bag.stageId;
      bag.lessonId = lessonId || bag.lessonId;
      bag.lineIndex = Math.max(0, Number(lineIndex) || 0);
      state.last = {
        courseId: courseId,
        stageId: bag.stageId,
        lessonId: bag.lessonId,
        lineIndex: bag.lineIndex,
        at: at
      };
      save();
    },

    recordAttempt: function (courseId, stageId, lessonId, lineId, text, result) {
      if (!courseId || !lessonId) return;
      const at = now();
      const bag = ensureCourse(courseId, at);
      bag.updatedAt = at;
      if (stageId) bag.stageId = stageId;
      bag.lessonId = lessonId;

      const score = numericScore(result);
      const selfCheck = isSelfCheck(result);

      if (bag.completed[lessonId]) {
        const rec = bag.completed[lessonId];
        rec.last = score;
        rec.attempts = (Number(rec.attempts) || 0) + 1;
        rec.at = at;
        if (typeof rec.best !== 'number' || score > rec.best) rec.best = score;
      }

      if (!selfCheck && score < 85) {
        const entry = {
          courseId: courseId,
          lessonId: lessonId,
          lineId: lineId || '',
          text: String(text || ''),
          score: score,
          transcript: result && result.transcript ? String(result.transcript) : '',
          issues: result && Array.isArray(result.issues) ? result.issues : [],
          at: at
        };
        const prev = Array.isArray(bag.reviews) ? bag.reviews : [];
        const next = prev.filter(function (item) {
          return !(item && item.lineId === entry.lineId && item.lessonId === lessonId);
        });
        next.unshift(entry);
        bag.reviews = next.slice(0, REVIEW_CAP);
      }

      state.last = {
        courseId: courseId,
        stageId: bag.stageId,
        lessonId: bag.lessonId,
        lineIndex: bag.lineIndex,
        at: at
      };
      save();
    },

    markLessonComplete: function (courseId, lessonId, score) {
      if (!courseId || !lessonId) return;
      const at = now();
      const bag = ensureCourse(courseId, at);
      bag.updatedAt = at;
      bag.lessonId = lessonId;
      const n = score == null ? 70 : numericScore({ score: score });
      const prev = bag.completed[lessonId];
      const attempts = prev ? (Number(prev.attempts) || 0) + 1 : 1;
      const best = prev && typeof prev.best === 'number' ? Math.max(prev.best, n) : n;
      bag.completed[lessonId] = {
        best: best,
        last: n,
        attempts: attempts,
        at: at
      };
      save();
    },

    getReviews: function () {
      const all = [];
      Object.keys(state.courses).forEach(function (cid) {
        const bag = state.courses[cid];
        if (!bag || !Array.isArray(bag.reviews)) return;
        bag.reviews.forEach(function (item) {
          if (!item || typeof item.score !== 'number' || item.score >= 85) return;
          all.push(item);
        });
      });
      all.sort(function (a, b) {
        return (b.at || 0) - (a.at || 0);
      });
      return all.slice(0, 20);
    }
  };
})(window);
