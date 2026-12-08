(function (global) {
  'use strict';

  const SpeakDeck = (global.SpeakDeck = global.SpeakDeck || {});
  const MODEL_OPTS = { lang: 'en-US', ttsOnly: true, tag: 'course-model' };
  const MIC_LIMIT_MS = 8000;

  const ICONS = {
    play: '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg>',
    slow: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><polyline points="12 7 12 12 15 14"></polyline></svg>'
  };

  let els = {};
  let wasOn = false;
  let rec = null;
  let recToken = 0;
  let recTimer = null;
  let shadowTimer = null;
  let recStartedAt = 0;
  const lineScores = [];

  const ui = {
    screen: 'home',
    scenario: 'all',
    courseId: null,
    stageId: null,
    lessonId: null,
    lineIndex: 0,
    openStageIds: {},
    listening: false,
    micHint: '',
    interim: '',
    finalText: '',
    lastResult: null,
    fallbackMode: false,
    shadowPending: false,
    seenModelAudio: false,
    readyToShadow: false
  };

  function escapeHtml(str) {
    return SpeakDeck.Utils ? SpeakDeck.Utils.escapeHtml(str) : String(str || '');
  }

  function toast(msg, type) {
    if (SpeakDeck.UI && typeof SpeakDeck.UI.toast === 'function') {
      SpeakDeck.UI.toast(msg, type);
    }
  }

  function recEngine() {
    return global.SpeechRecognition || global.webkitSpeechRecognition || null;
  }

  function isCourseView() {
    return !!(SpeakDeck.Store && SpeakDeck.Store.getState().prefs.activeView === 'course');
  }

  function catalog() {
    return SpeakDeck.CourseCatalog;
  }

  function progress() {
    return SpeakDeck.CourseProgress;
  }

  function currentCourse() {
    return catalog().getById(ui.courseId);
  }

  function currentPack() {
    if (!ui.courseId || !ui.lessonId) return null;
    return catalog().findLesson(ui.courseId, ui.lessonId);
  }

  function currentLine() {
    const pack = currentPack();
    if (!pack || !pack.lesson) return null;
    const lines = pack.lesson.lines || [];
    return lines[ui.lineIndex] || lines[0] || null;
  }

  function speakModel(slow, keepShadow) {
    const line = currentLine();
    if (!line || !SpeakDeck.Speech) return;
    stopMic({ silent: true, keepShadow: keepShadow });
    const fn = slow ? SpeakDeck.Speech.speakSlow : SpeakDeck.Speech.speak;
    fn.call(SpeakDeck.Speech, line.text, Object.assign({}, MODEL_OPTS));
  }

  function stopSpeech() {
    if (SpeakDeck.Speech) SpeakDeck.Speech.stop();
  }

  function clearRecTimer() {
    if (recTimer !== null) {
      global.clearTimeout(recTimer);
      recTimer = null;
    }
  }

  function clearShadowTimer() {
    if (shadowTimer !== null) {
      global.clearTimeout(shadowTimer);
      shadowTimer = null;
    }
  }

  function stopMic(opts) {
    const silent = opts && opts.silent;
    if (!(opts && opts.keepShadow)) {
      ui.shadowPending = false;
      ui.seenModelAudio = false;
      clearShadowTimer();
    }
    clearRecTimer();
    recToken += 1;
    if (rec) {
      try { rec.onresult = null; } catch (err) {}
      try { rec.onerror = null; } catch (err2) {}
      try { rec.onend = null; } catch (err3) {}
      try { rec.abort(); } catch (err4) {}
      rec = null;
    }
    ui.listening = false;
    if (!silent) {
      if (!ui.micHint) ui.micHint = '';
    }
  }

  function teardownSession() {
    ui.shadowPending = false;
    ui.readyToShadow = false;
    ui.seenModelAudio = false;
    stopMic({ silent: true });
    stopSpeech();
  }

  function saveBreakpoint() {
    if (!ui.courseId || !ui.lessonId) return;
    const pack = currentPack();
    const stageId = ui.stageId || (pack && pack.stage ? pack.stage.id : '');
    progress().setBreakpoint(ui.courseId, stageId, ui.lessonId, ui.lineIndex);
  }

  function openHome() {
    teardownSession();
    saveBreakpoint();
    ui.screen = 'home';
    ui.lastResult = null;
    ui.fallbackMode = false;
    ui.interim = '';
    ui.finalText = '';
    ui.micHint = '';
    render();
  }

  function resetLineAttempt() {
    stopMic({ silent: true });
    stopSpeech();
    ui.lastResult = null;
    ui.fallbackMode = false;
    ui.interim = '';
    ui.finalText = '';
    ui.micHint = '';
    ui.readyToShadow = false;
    ui.shadowPending = false;
  }

  function openLesson(courseId, stageId, lessonId, lineIndex) {
    teardownSession();
    const pack = catalog().findLesson(courseId, lessonId);
    if (!pack) return;
    ui.screen = 'player';
    ui.courseId = courseId;
    ui.stageId = stageId || pack.stage.id;
    ui.lessonId = lessonId;
    ui.lineIndex = Math.max(0, Number(lineIndex) || 0);
    if (ui.lineIndex >= pack.lesson.lines.length) ui.lineIndex = 0;
    ui.openStageIds[ui.stageId] = true;
    ui.lastResult = null;
    ui.fallbackMode = false;
    ui.interim = '';
    ui.finalText = '';
    ui.micHint = '';
    lineScores.length = 0;
    saveBreakpoint();
    render();
  }

  function resumeLast() {
    const last = progress().getLast();
    if (!last || !last.courseId) return;
    openLesson(last.courseId, last.stageId, last.lessonId, last.lineIndex);
  }

  function focusTipsAsIssues(line) {
    return (line.focus || []).map(function (f) {
      return { token: f.token, kind: 'phoneme', tip: f.tip };
    });
  }

  function showFallback(line, reasonToast) {
    if (reasonToast) toast(reasonToast, 'error');
    ui.listening = false;
    ui.fallbackMode = true;
    ui.lastResult = {
      score: null,
      selfCheck: true,
      transcript: '',
      issues: focusTipsAsIssues(line),
      suggestions: (line.focus || []).map(function (f) { return f.tip; }).slice(0, 3),
      wordHits: 0,
      wordTotal: (line.text || '').split(/\s+/).filter(Boolean).length
    };
    ui.micHint = '当前无法录音，请对照要点自检';
    render();
  }

  function finishListen(spoken) {
    if (!ui.listening && !spoken) return;
    const started = recStartedAt;
    stopMic({ silent: true });
    const line = currentLine();
    if (!line) return;
    const text = String(spoken || ui.finalText || ui.interim || '').trim();
    const durationMs = started ? Date.now() - started : 0;
    const result = SpeakDeck.CourseScore.score(line, text, durationMs);
    ui.lastResult = result;
    ui.finalText = result.transcript || text;
    ui.interim = '';
    ui.micHint = text ? '识别完成' : '没有识别到语音';
    const pack = currentPack();
    progress().recordAttempt(
      ui.courseId,
      pack && pack.stage ? pack.stage.id : ui.stageId,
      ui.lessonId,
      line.id,
      line.text,
      result
    );
    lineScores[ui.lineIndex] = result.score;
    render();
  }

  function startMic() {
    const line = currentLine();
    const Rec = recEngine();
    if (!Rec) {
      showFallback(line, '当前浏览器不支持语音识别，已改为对照要点');
      return;
    }
    stopMic({ silent: true });
    stopSpeech();
    const token = ++recToken;
    recStartedAt = Date.now();
    ui.listening = true;
    ui.interim = '';
    ui.finalText = '';
    ui.lastResult = null;
    ui.fallbackMode = false;
    ui.micHint = '正在听… 请用美式英语说这一句';
    rec = new Rec();
    rec.lang = 'en-US';
    rec.interimResults = true;
    rec.continuous = true;
    rec.maxAlternatives = 1;

    rec.onresult = function (evt) {
      if (token !== recToken) return;
      let interim = '';
      let finalText = '';
      for (let i = evt.resultIndex; i < evt.results.length; i += 1) {
        const piece = evt.results[i][0] ? evt.results[i][0].transcript : '';
        if (evt.results[i].isFinal) finalText += piece + ' ';
        else interim += piece + ' ';
      }
      if (finalText.trim()) {
        ui.finalText = (ui.finalText + ' ' + finalText).replace(/\s+/g, ' ').trim();
      }
      ui.interim = interim.trim();
      patchMicUi();
    };

    rec.onerror = function (evt) {
      if (token !== recToken) return;
      const code = evt && evt.error;
      if (code === 'not-allowed' || code === 'service-not-allowed' || code === 'audio-capture') {
        showFallback(line, '麦克风不可用，已改为对照要点');
        return;
      }
      if (code === 'no-speech') {
        finishListen(ui.finalText);
      }
    };

    rec.onend = function () {
      if (token !== recToken) return;
      if (ui.listening) finishListen(ui.finalText || ui.interim);
    };

    try {
      rec.start();
    } catch (err) {
      showFallback(line, '无法启动识别，已改为对照要点');
      return;
    }

    recTimer = global.setTimeout(function () {
      if (token !== recToken) return;
      finishListen(ui.finalText || ui.interim);
    }, MIC_LIMIT_MS);
    patchMicUi();
  }

  function onSpeechState(status) {
    if (!ui.shadowPending) return;
    if (status.speaking || status.loading) ui.seenModelAudio = true;
    if (ui.seenModelAudio && !status.speaking && !status.loading && !status.activeTag) {
      ui.shadowPending = false;
      ui.seenModelAudio = false;
      ui.readyToShadow = true;
      clearShadowTimer();
      ui.micHint = '听完了，点「开始跟读」开口';
      render();
    }
  }

  function patchMicUi() {
    if (!els.player) return;
    const statusEl = els.player.querySelector('.course-mic-status');
    const transEl = els.player.querySelector('.course-transcript');
    if (!statusEl) {
      renderPlayer();
      return;
    }
    statusEl.textContent = ui.micHint || (ui.listening ? '正在听… 请用美式英语说这一句' : '');
    statusEl.classList.toggle('is-listen', ui.listening);
    statusEl.hidden = !ui.micHint && !ui.listening;
    if (transEl) {
      const shown = ui.finalText || ui.interim;
      transEl.textContent = shown || '';
      transEl.hidden = !shown;
    }
  }

  function renderResume() {
    const last = progress().getLast();
    if (!last || !last.courseId) return '';
    const pack = catalog().findLesson(last.courseId, last.lessonId);
    if (!pack) return '';
    const course = pack.course;
    const pct = progress().percent(course.id);
    const lineNo = (Number(last.lineIndex) || 0) + 1;
    const total = pack.lesson.lines.length;
    return (
      '<article class="course-resume-card">' +
        '<p class="course-resume-kicker">继续学习</p>' +
        '<h2 class="course-resume-title">' + escapeHtml(course.title) + ' · ' + escapeHtml(pack.lesson.title) + '</h2>' +
        '<p class="course-resume-meta">' +
          escapeHtml(course.scenario) + ' · ' + escapeHtml(pack.stage.title) +
          ' · 第 ' + lineNo + ' / ' + total + ' 句 · 课程 ' + pct + '%' +
        '</p>' +
        '<div class="course-resume-actions">' +
          '<button type="button" class="btn btn-primary" data-action="course-resume">接着练</button>' +
        '</div>' +
      '</article>'
    );
  }

  function renderChips() {
    const scenarios = catalog().getScenarios();
    let html = '<div class="course-scenario-row">';
    html += '<button type="button" class="course-chip' + (ui.scenario === 'all' ? ' is-active' : '') +
      '" data-action="course-chip" data-scenario="all">全部</button>';
    scenarios.forEach(function (name) {
      const active = ui.scenario === name;
      html += '<button type="button" class="course-chip' + (active ? ' is-active' : '') +
        '" data-action="course-chip" data-scenario="' + escapeHtml(name) + '">' +
        escapeHtml(name) + '</button>';
    });
    html += '</div>';
    return html;
  }

  function renderCourseCards() {
    const courses = catalog().getAll().filter(function (c) {
      return ui.scenario === 'all' || c.scenario === ui.scenario;
    });
    if (!courses.length) {
      return '<p class="course-empty">这个场景下还没有课程。</p>';
    }
    let html = '<div class="course-grid">';
    courses.forEach(function (course) {
      const flat = catalog().flattenLessons(course);
      const total = flat.length;
      let done = 0;
      flat.forEach(function (item) {
        if (progress().isLessonDone(course.id, item.lesson.id)) done += 1;
      });
      const pct = progress().percent(course.id);
      html +=
        '<button type="button" class="course-card" data-action="course-open" data-course-id="' + escapeHtml(course.id) + '">' +
          '<div class="course-card-top">' +
            '<h3 class="course-card-title">' + escapeHtml(course.title) + '</h3>' +
            '<p class="course-card-desc">' + escapeHtml(course.blurb) + '</p>' +
          '</div>' +
          '<div class="course-card-progress">' +
            '<div class="course-card-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '">' +
              '<div class="course-card-bar-fill" style="width:' + pct + '%"></div>' +
            '</div>' +
          '</div>' +
          '<p class="course-card-stat">' + done + ' / ' + total + ' 课时 · ' + course.minutes + ' 分钟</p>' +
        '</button>';
    });
    html += '</div>';
    return html;
  }

  function renderReviews() {
    const items = progress().getReviews();
    let html = '<h2 class="course-section-title">练习回顾</h2>';
    if (!items.length) {
      html += '<p class="course-empty">弱句会记在这里，方便碎时回看。</p>';
      return html;
    }
    html += '<div class="course-review-list">';
    items.forEach(function (item) {
      html +=
        '<button type="button" class="course-review-item" data-action="course-review"' +
          ' data-course-id="' + escapeHtml(item.courseId) + '"' +
          ' data-lesson-id="' + escapeHtml(item.lessonId) + '"' +
          ' data-line-id="' + escapeHtml(item.lineId || '') + '">' +
          '<span class="course-review-score' + (item.score < 70 ? ' is-danger' : ' is-pass') + '">' +
            escapeHtml(String(item.score)) + '</span>' +
          '<span class="course-review-text">' + escapeHtml(item.text) + '</span>' +
        '</button>';
    });
    html += '</div>';
    return html;
  }

  function renderHome() {
    if (!els.home) return;
    els.home.hidden = false;
    if (els.player) els.player.hidden = true;
    els.home.innerHTML =
      renderResume() +
      '<h2 class="course-section-title">电商采购 · 美音课</h2>' +
      '<p class="course-home-lead">按场景选课，每课时约 3 分钟。跟读或开口说，断点可续。</p>' +
      renderChips() +
      renderCourseCards() +
      renderReviews();
  }

  function renderStageList(course, currentLessonId) {
    let html = '<div class="course-stage-list">';
    course.stages.forEach(function (stage) {
      const open = !!ui.openStageIds[stage.id] || stage.id === ui.stageId;
      html += '<div class="course-stage' + (open ? ' is-open' : '') + '">';
      html +=
        '<button type="button" class="course-stage-head" data-action="course-open-stage" data-stage-id="' +
        escapeHtml(stage.id) + '">' + escapeHtml(stage.title) + '</button>';
      html += '<div class="course-stage-body">';
      stage.lessons.forEach(function (lesson) {
        const current = lesson.id === currentLessonId;
        const done = progress().isLessonDone(course.id, lesson.id);
        html +=
          '<button type="button" class="course-lesson-row' +
            (current ? ' is-current' : '') +
            (done ? ' is-done' : '') +
            '" data-action="course-open-lesson" data-lesson-id="' + escapeHtml(lesson.id) + '"' +
            ' data-stage-id="' + escapeHtml(stage.id) + '">' +
            escapeHtml(lesson.title) +
            (done ? ' · 已完成' : '') +
            ' · ' + lesson.minutes + ' 分钟' +
          '</button>';
      });
      html += '</div></div>';
    });
    html += '</div>';
    return html;
  }

  function renderScorePanel(line) {
    const result = ui.lastResult;
    if (!result) return '';
    const selfCheck = result.score == null || result.selfCheck;
    const display = selfCheck ? 70 : result.score;
    const kicker = selfCheck ? '对照要点' : '本次得分';
    let html =
      '<div class="course-score-panel">' +
        '<div class="course-score-ring' +
          (display >= 80 ? ' is-success' : (display < 60 ? ' is-danger' : '')) +
          '" data-score="' + display + '" aria-label="' + kicker + ' ' + display + '">' +
          '<span class="course-score-num">' + display + '</span>' +
        '</div>';
    const issues = result.issues || [];
    if (issues.length) {
      html += '<div class="course-issue-list">';
      issues.forEach(function (issue) {
        html +=
          '<div class="course-issue">' +
            '<span class="course-issue-word">' + escapeHtml(issue.token || '') + '</span>' +
            '<span class="course-issue-tip">' + escapeHtml(issue.tip || '') + '</span>' +
          '</div>';
      });
      html += '</div>';
    }
    (result.suggestions || []).forEach(function (tip) {
      html += '<p class="course-suggest">' + escapeHtml(tip) + '</p>';
    });
    if (selfCheck && !issues.length) {
      focusTipsAsIssues(line).forEach(function (issue) {
        html +=
          '<div class="course-issue">' +
            '<span class="course-issue-word">' + escapeHtml(issue.token) + '</span>' +
            '<span class="course-issue-tip">' + escapeHtml(issue.tip) + '</span>' +
          '</div>';
      });
    }
    html += '</div>';
    return html;
  }

  function renderPlayer() {
    if (!els.player) return;
    const pack = currentPack();
    const line = currentLine();
    if (!pack || !line) {
      openHome();
      return;
    }
    const course = pack.course;
    const stage = pack.stage;
    const lesson = pack.lesson;
    const total = lesson.lines.length;
    const idx = ui.lineIndex;
    const lastLine = idx >= total - 1;
    const shownText = ui.finalText || ui.interim;

    els.home.hidden = true;
    els.player.hidden = false;

    let focusHtml = '';
    if (line.focus && line.focus.length) {
      focusHtml = '<div class="course-focus-row">';
      line.focus.forEach(function (f) {
        focusHtml +=
          '<span class="course-focus-pill">' +
            escapeHtml(f.token) + ' ' + escapeHtml(f.ipa || '') +
          '</span>';
      });
      focusHtml += '</div>';
    }

    const listenClass = 'course-mic-status' + (ui.listening ? ' is-listen' : '');
    const statusText = ui.micHint || (ui.listening ? '正在听… 请用美式英语说这一句' : '');

    let actions =
      '<button type="button" class="btn btn-secondary" data-action="course-retry">再试一次</button>' +
      '<button type="button" class="btn btn-primary" data-action="course-next-line"' +
        (lastLine ? ' hidden' : '') + '>下一句</button>';
    if (lastLine) {
      actions += '<button type="button" class="btn btn-primary" data-action="course-next-lesson">下一课时</button>';
    }
    actions += '<button type="button" class="btn btn-success" data-action="course-mark-pass">先过关</button>';

    els.player.innerHTML =
      '<div class="course-player-top">' +
        '<button type="button" class="btn btn-secondary course-back-btn" data-action="course-back">返回课程</button>' +
        '<p class="course-player-crumb">' +
          escapeHtml(course.title) + ' · ' + escapeHtml(stage.title) + ' · ' + escapeHtml(lesson.title) +
        '</p>' +
        '<div class="course-player-progress" role="progressbar" aria-valuemin="0" aria-valuemax="' + total +
          '" aria-valuenow="' + (idx + 1) + '">第 ' + (idx + 1) + ' / ' + total + ' 句 · ' +
          escapeHtml(lesson.focusLabel || '') + '</div>' +
      '</div>' +
      renderStageList(course, lesson.id) +
      '<article class="course-line-card">' +
        '<p class="course-line-kicker">' + escapeHtml(lesson.focusLabel || '美音要点') + '</p>' +
        '<p class="course-line-en">' + escapeHtml(line.text) + '</p>' +
        '<p class="course-line-ipa">' + escapeHtml(line.ipa || '') + '</p>' +
        '<p class="course-line-zh">' + escapeHtml(line.zh || '') + '</p>' +
        focusHtml +
      '</article>' +
      '<div class="course-audio-row">' +
        '<button type="button" class="btn btn-primary" data-action="course-play">' + ICONS.play + '<span>播放</span></button>' +
        '<button type="button" class="btn btn-secondary" data-action="course-slow">' + ICONS.slow + '<span>慢速</span></button>' +
        '<button type="button" class="btn btn-secondary" data-action="course-shadow">跟读</button>' +
        '<button type="button" class="btn btn-primary" data-action="course-speak">开口说</button>' +
        (ui.readyToShadow && !ui.listening
          ? '<button type="button" class="btn btn-success" data-action="course-start-mic">开始跟读</button>'
          : '') +
        '<button type="button" class="btn btn-danger-soft" data-action="course-stop-mic"' +
          (ui.listening ? '' : ' hidden') + '>停止</button>' +
      '</div>' +
      '<p class="' + listenClass + '"' + (statusText ? '' : ' hidden') + '>' + escapeHtml(statusText) + '</p>' +
      '<p class="course-transcript"' + (shownText ? '' : ' hidden') + '>' + escapeHtml(shownText) + '</p>' +
      renderScorePanel(line) +
      '<div class="course-player-actions">' + actions + '</div>';
  }

  function render() {
    if (!els.view) return;
    if (ui.screen === 'player' && ui.courseId) renderPlayer();
    else renderHome();
  }

  function lessonAverageScore() {
    const pack = currentPack();
    const n = pack && pack.lesson ? pack.lesson.lines.length : 0;
    if (!n) return 70;
    let sum = 0;
    let count = 0;
    for (let i = 0; i < n; i += 1) {
      if (typeof lineScores[i] === 'number') {
        sum += lineScores[i];
        count += 1;
      }
    }
    if (!count && ui.lastResult && typeof ui.lastResult.score === 'number') return ui.lastResult.score;
    if (!count) return 70;
    return Math.round(sum / count);
  }

  function completeCurrentLesson(score) {
    const n = score == null ? 70 : score;
    progress().markLessonComplete(ui.courseId, ui.lessonId, n);
  }

  function goNextLine() {
    const pack = currentPack();
    if (!pack) return;
    const lines = pack.lesson.lines;
    if (ui.lineIndex + 1 < lines.length) {
      teardownSession();
      ui.lineIndex += 1;
      ui.lastResult = null;
      ui.fallbackMode = false;
      ui.interim = '';
      ui.finalText = '';
      ui.micHint = '';
      saveBreakpoint();
      render();
    }
  }

  function goNextLesson() {
    const course = currentCourse();
    if (!course) return;
    completeCurrentLesson(lessonAverageScore());
    const nxt = catalog().nextLesson(course, ui.lessonId);
    if (!nxt) {
      toast('本课程课时已练完', 'success');
      openHome();
      return;
    }
    const pack = catalog().findLesson(course.id, nxt.id);
    openLesson(course.id, pack ? pack.stage.id : ui.stageId, nxt.id, 0);
  }

  function markPass() {
    const line = currentLine();
    const pack = currentPack();
    if (!line || !pack) return;
    teardownSession();
    const result = {
      score: null,
      selfCheck: true,
      transcript: '',
      issues: focusTipsAsIssues(line),
      suggestions: (line.focus || []).map(function (f) { return f.tip; }).slice(0, 3),
      wordHits: 0,
      wordTotal: (line.text || '').split(/\s+/).filter(Boolean).length
    };
    progress().recordAttempt(ui.courseId, pack.stage.id, ui.lessonId, line.id, line.text, result);
    completeCurrentLesson(70);
    ui.fallbackMode = true;
    ui.lastResult = result;
    ui.micHint = '已按对照要点过关';
    toast('已过关，可继续下一课时', 'success');
    render();
  }

  function handleAction(btn) {
    const action = btn.dataset.action;
    if (action === 'course-resume') {
      resumeLast();
      return;
    }
    if (action === 'course-open') {
      const courseId = btn.dataset.courseId;
      const course = catalog().getById(courseId);
      if (!course) return;
      const bag = progress().getCourse(courseId);
      if (bag && bag.lessonId && catalog().findLesson(courseId, bag.lessonId)) {
        openLesson(courseId, bag.stageId, bag.lessonId, bag.lineIndex);
      } else {
        const first = course.stages[0].lessons[0];
        openLesson(courseId, course.stages[0].id, first.id, 0);
      }
      return;
    }
    if (action === 'course-chip') {
      ui.scenario = btn.dataset.scenario || 'all';
      render();
      return;
    }
    if (action === 'course-review') {
      const courseId = btn.dataset.courseId;
      const lessonId = btn.dataset.lessonId;
      const lineId = btn.dataset.lineId;
      const pack = catalog().findLesson(courseId, lessonId);
      if (!pack) return;
      let idx = 0;
      if (lineId) {
        const found = catalog().findLine(courseId, lessonId, lineId);
        if (found) idx = found.lineIndex;
      }
      openLesson(courseId, pack.stage.id, lessonId, idx);
      return;
    }
    if (action === 'course-back') {
      openHome();
      return;
    }
    if (action === 'course-open-stage') {
      const sid = btn.dataset.stageId;
      ui.openStageIds[sid] = !ui.openStageIds[sid];
      render();
      return;
    }
    if (action === 'course-open-lesson') {
      openLesson(ui.courseId, btn.dataset.stageId || ui.stageId, btn.dataset.lessonId, 0);
      return;
    }
    if (action === 'course-play') {
      ui.shadowPending = false;
      speakModel(false);
      return;
    }
    if (action === 'course-slow') {
      ui.shadowPending = false;
      speakModel(true);
      return;
    }
    if (action === 'course-shadow') {
      const line = currentLine();
      if (!line) return;
      if (!recEngine()) {
        showFallback(line, '当前浏览器不支持语音识别，已改为对照要点');
        return;
      }
      stopMic({ silent: true });
      ui.lastResult = null;
      ui.fallbackMode = false;
      ui.readyToShadow = false;
      ui.shadowPending = true;
      ui.seenModelAudio = false;
      ui.micHint = '先听示范，听完后点「开始跟读」';
      render();
      speakModel(false, true);
      clearShadowTimer();
      shadowTimer = global.setTimeout(function () {
        if (!ui.shadowPending) return;
        ui.shadowPending = false;
        ui.readyToShadow = true;
        ui.micHint = '听完了，点「开始跟读」开口';
        render();
      }, 8000);
      return;
    }
    if (action === 'course-speak' || action === 'course-start-mic') {
      ui.readyToShadow = false;
      ui.shadowPending = false;
      startMic();
      return;
    }
    if (action === 'course-stop-mic') {
      const leftover = ui.finalText || ui.interim;
      if (ui.listening && leftover) finishListen(leftover);
      else {
        stopMic({ silent: true });
        stopSpeech();
        ui.micHint = '';
        render();
      }
      return;
    }
    if (action === 'course-retry') {
      resetLineAttempt();
      render();
      return;
    }
    if (action === 'course-next-line') {
      goNextLine();
      return;
    }
    if (action === 'course-next-lesson') {
      goNextLesson();
      return;
    }
    if (action === 'course-mark-pass') {
      markPass();
    }
  }

  function ensureShell(view) {
    let home = document.getElementById('courseHome');
    if (!home) {
      home = document.createElement('div');
      home.id = 'courseHome';
      home.className = 'course-home';
      view.appendChild(home);
    }
    let player = document.getElementById('coursePlayer');
    if (!player) {
      player = document.createElement('div');
      player.id = 'coursePlayer';
      player.className = 'course-player';
      player.hidden = true;
      view.appendChild(player);
    }
    return { home: home, player: player };
  }

  function bindEvents() {
    els.view.addEventListener('click', function (evt) {
      const btn = evt.target.closest('[data-action]');
      if (!btn || !els.view.contains(btn)) return;
      if (String(btn.dataset.action || '').indexOf('course-') !== 0) return;
      handleAction(btn);
    });
  }

  SpeakDeck.Course = {
    init: function () {
      const view = document.getElementById('view-course');
      if (!view) return;
      const shell = ensureShell(view);
      els = {
        view: view,
        home: shell.home,
        player: shell.player
      };
      bindEvents();
      if (SpeakDeck.Speech && typeof SpeakDeck.Speech.onStateChange === 'function') {
        SpeakDeck.Speech.onStateChange(onSpeechState);
      }
      wasOn = isCourseView();
      SpeakDeck.Store.subscribe(function (state) {
        const on = state.prefs.activeView === 'course';
        if (on) render();
        else if (wasOn) teardownSession();
        wasOn = on;
      });
      render();
    }
  };
})(window);
