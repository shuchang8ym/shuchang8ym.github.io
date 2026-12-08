(function (global) {
  'use strict';

  const SpeakDeck = (global.SpeakDeck = global.SpeakDeck || {});
  const MODEL_OPTS = { lang: 'en-US', ttsOnly: true, tag: 'course-dialog' };
  const TURN_LIMIT_MS = 10000;

  let root = null;
  let listenGen = 0;
  const ui = {
    open: false,
    sceneId: '',
    stepId: '',
    turns: [],
    listening: false,
    interim: '',
    finalText: '',
    micHint: '',
    lastUrl: '',
    lastScore: null,
    retries: 0,
    done: false,
    showHint: false
  };

  function escapeHtml(str) {
    return SpeakDeck.Utils ? SpeakDeck.Utils.escapeHtml(str) : String(str || '');
  }

  function toast(msg, type) {
    if (SpeakDeck.UI && typeof SpeakDeck.UI.toast === 'function') {
      SpeakDeck.UI.toast(msg, type);
    }
  }

  function scenes() {
    return Array.isArray(SpeakDeck.DIALOG_SCENES) ? SpeakDeck.DIALOG_SCENES : [];
  }

  function getScene(id) {
    const list = scenes();
    for (let i = 0; i < list.length; i += 1) {
      if (list[i].id === id) return list[i];
    }
    return null;
  }

  function currentScene() {
    return getScene(ui.sceneId);
  }

  function currentStep() {
    const scene = currentScene();
    if (!scene) return null;
    const steps = scene.steps || [];
    for (let i = 0; i < steps.length; i += 1) {
      if (steps[i].id === ui.stepId) return steps[i];
    }
    return null;
  }

  function stopSpeech() {
    if (SpeakDeck.Speech) SpeakDeck.Speech.stop();
  }

  function speakBot(text) {
    if (!text || !SpeakDeck.Speech) return;
    stopSpeech();
    if (SpeakDeck.CourseMic) SpeakDeck.CourseMic.stopPlayback();
    SpeakDeck.Speech.speak(text, Object.assign({}, MODEL_OPTS));
  }

  function abortMic() {
    listenGen += 1;
    ui.listening = false;
    if (SpeakDeck.CourseMic) SpeakDeck.CourseMic.abort();
  }

  function matchIntent(text, intents) {
    const raw = String(text || '').toLowerCase();
    if (!raw) return 'fallback';
    let bestId = 'fallback';
    let bestHits = 0;
    (intents || []).forEach(function (intent) {
      let hits = 0;
      (intent.keywords || []).forEach(function (kw) {
        if (kw && raw.indexOf(String(kw).toLowerCase()) !== -1) hits += 1;
      });
      if (hits > bestHits) {
        bestHits = hits;
        bestId = intent.id;
      }
    });
    return bestHits > 0 ? bestId : 'fallback';
  }

  function teardown() {
    abortMic();
    stopSpeech();
    if (SpeakDeck.CourseMic) {
      SpeakDeck.CourseMic.stopPlayback();
      SpeakDeck.CourseMic.release();
    }
    ui.listening = false;
    ui.interim = '';
    ui.finalText = '';
  }

  function resetSceneState(scene) {
    ui.sceneId = scene.id;
    ui.stepId = scene.steps && scene.steps[0] ? scene.steps[0].id : '';
    ui.turns = [{
      role: 'bot',
      en: scene.opening.en,
      zh: scene.opening.zh
    }];
    ui.listening = false;
    ui.interim = '';
    ui.finalText = '';
    ui.micHint = '对方先开口。听完后点「说话」用英语接。';
    ui.lastUrl = '';
    ui.lastScore = null;
    ui.retries = 0;
    ui.done = false;
    ui.showHint = false;
  }

  function renderMarked(en, marks) {
    if (!marks || !marks.length) return escapeHtml(en || '');
    return marks.map(function (part) {
      if (part.status === 'sep') return escapeHtml(part.text);
      if (part.status === 'bad') {
        return '<span class="course-word is-miss">' + escapeHtml(part.text) + '</span>';
      }
      return '<span class="course-word is-ok">' + escapeHtml(part.text) + '</span>';
    }).join('');
  }

  function render() {
    if (!root) return;
    const scene = currentScene();
    if (!ui.open || !scene) {
      root.hidden = true;
      root.innerHTML = '';
      return;
    }
    root.hidden = false;
    const step = currentStep();
    const stepIndex = scene.steps ? scene.steps.findIndex(function (s) { return s.id === ui.stepId; }) : -1;
    const total = (scene.steps || []).length;
    const shown = ui.finalText || ui.interim;
    const progressLabel = ui.done
      ? '已完成 ' + total + ' 轮'
      : ('第 ' + (stepIndex + 1) + ' / ' + total + ' 轮');

    let bubbles = '';
    ui.turns.forEach(function (turn) {
      if (turn.role === 'bot') {
        bubbles +=
          '<div class="course-bubble is-bot">' +
            '<p class="course-bubble-role">' + escapeHtml(scene.role) + '</p>' +
            '<p class="course-bubble-en">' + escapeHtml(turn.en) + '</p>' +
            (turn.zh ? '<p class="course-bubble-zh">' + escapeHtml(turn.zh) + '</p>' : '') +
          '</div>';
      } else {
        const scoreChip = typeof turn.score === 'number'
          ? '<span class="course-bubble-score' + (turn.score < 60 ? ' is-danger' : (turn.score >= 80 ? ' is-success' : '')) + '">' +
            turn.score + '</span>'
          : '';
        bubbles +=
          '<div class="course-bubble is-user">' +
            '<p class="course-bubble-role">你' + scoreChip + '</p>' +
            '<p class="course-bubble-en">' + renderMarked(turn.en, turn.marks) + '</p>' +
          '</div>';
      }
    });

    let hintBlock = '';
    if (ui.showHint && step && !ui.done) {
      hintBlock =
        '<div class="course-dialog-hint">' +
          '<p class="course-dialog-hint-kicker">可以这样说</p>' +
          '<p class="course-dialog-hint-en">' + escapeHtml(step.sample || '') + '</p>' +
          '<p class="course-dialog-hint-zh">' + escapeHtml(step.sampleZh || step.hintZh || '') + '</p>' +
        '</div>';
    }

    let scoreBlock = '';
    if (ui.lastScore && !ui.lastScore.selfCheck) {
      const display = ui.lastScore.score;
      scoreBlock =
        '<div class="course-score-panel course-dialog-score">' +
          '<div class="course-score-ring' +
            (display >= 80 ? ' is-success' : (display < 60 ? ' is-danger' : '')) +
            '"><span class="course-score-num">' + display + '</span></div>' +
          '<div class="course-issue-list">' +
            '<p class="course-score-basis-title">本轮开口接近度</p>' +
            '<p class="course-score-basis-note">' + escapeHtml(ui.lastScore.basis || '对照本轮目标句的识别对齐。') + '</p>' +
          '</div>' +
        '</div>';
    }

    const listenClass = 'course-mic-status' + (ui.listening ? ' is-listen' : '');
    const statusText = ui.micHint || (ui.listening ? '正在听… 请用英语说' : '');

    root.innerHTML =
      '<div class="course-player-top">' +
        '<button type="button" class="btn btn-secondary course-back-btn" data-action="course-back">返回课程</button>' +
        '<p class="course-player-crumb">' + escapeHtml(scene.title) + ' · ' + escapeHtml(scene.role) + '</p>' +
        '<div class="course-player-progress">' + escapeHtml(progressLabel) + ' · ' + escapeHtml(scene.goal) + '</div>' +
      '</div>' +
      '<div class="course-dialog-thread" id="courseDialogThread">' + bubbles + '</div>' +
      hintBlock +
      '<div class="course-audio-row">' +
        '<button type="button" class="btn btn-primary" data-action="course-dialog-play-bot">听对方</button>' +
        '<button type="button" class="btn btn-primary" data-action="course-dialog-speak"' +
          (ui.done || ui.listening ? ' disabled' : '') + '>说话</button>' +
        '<button type="button" class="btn btn-secondary" data-action="course-dialog-play-self"' +
          (ui.lastUrl ? '' : ' disabled') + '>听原声</button>' +
        '<button type="button" class="btn btn-secondary" data-action="course-dialog-hint"' +
          (ui.done ? ' disabled' : '') + '>' + (ui.showHint ? '收起提示' : '提示') + '</button>' +
        '<button type="button" class="btn btn-danger-soft" data-action="course-dialog-stop"' +
          (ui.listening ? '' : ' hidden') + '>停止</button>' +
      '</div>' +
      '<p class="' + listenClass + '"' + (statusText ? '' : ' hidden') + '>' + escapeHtml(statusText) + '</p>' +
      '<p class="course-transcript"' + (shown ? '' : ' hidden') + '>' + escapeHtml(shown) + '</p>' +
      scoreBlock +
      '<div class="course-dialog-actions">' +
        '<button type="button" class="btn btn-secondary" data-action="course-dialog-restart">再练一次</button>' +
        '<button type="button" class="btn btn-primary" data-action="course-back">结束</button>' +
      '</div>';

    const thread = root.querySelector('#courseDialogThread');
    if (thread) thread.scrollTop = thread.scrollHeight;
  }

  function lastBotText() {
    for (let i = ui.turns.length - 1; i >= 0; i -= 1) {
      if (ui.turns[i].role === 'bot') return ui.turns[i].en;
    }
    return '';
  }

  function applyUtterance(cap) {
    ui.listening = false;
    ui.interim = '';
    const spoken = String((cap && cap.transcript) || ui.finalText || '').trim();
    ui.finalText = spoken;
    ui.lastUrl = (cap && cap.url) || (SpeakDeck.CourseMic && SpeakDeck.CourseMic.lastUrl()) || '';

    if (cap && cap.permission) {
      ui.micHint = '麦克风不可用。可点「提示」对照目标句，或检查权限后再试。';
      toast('麦克风不可用，请在系统设置中允许本站使用麦克风', 'error');
      render();
      return;
    }
    if (cap && cap.error === 'no-engine') {
      ui.micHint = '当前浏览器不支持语音识别。Safari 或 Chrome 可开口说。';
      toast(ui.micHint, 'error');
      render();
      return;
    }
    if (!spoken) {
      ui.micHint = '没有识别到语音，请靠近话筒、说完后再停。';
      toast(ui.micHint, 'error');
      render();
      return;
    }

    const step = currentStep();
    const scene = currentScene();
    if (!step || !scene || ui.done) {
      render();
      return;
    }

    const intentId = matchIntent(spoken, step.intents);
    const reply = (step.replies && (step.replies[intentId] || step.replies.fallback)) || {
      en: "Sorry, I didn't catch that.",
      zh: '没听清，请再说一次。'
    };

    let scoreResult = null;
    if (step.sample && SpeakDeck.CourseScore) {
      scoreResult = SpeakDeck.CourseScore.score({ text: step.sample, focus: [] }, spoken, cap && cap.durationMs);
    }
    ui.lastScore = scoreResult;

    ui.turns.push({
      role: 'user',
      en: spoken,
      score: scoreResult ? scoreResult.score : null,
      marks: scoreResult ? scoreResult.marks : null
    });
    ui.turns.push({
      role: 'bot',
      en: reply.en,
      zh: reply.zh,
      intent: intentId
    });

    const advanced = (step.advanceOn || []).indexOf(intentId) !== -1;
    if (advanced) {
      ui.retries = 0;
      ui.showHint = false;
      const nextId = step.next ? step.next[intentId] : 'end';
      if (!nextId || nextId === 'end') {
        ui.done = true;
        ui.stepId = '';
        ui.micHint = '本轮对话结束。可听原声，或再练一次。';
        toast('对话完成', 'success');
      } else {
        ui.stepId = nextId;
        ui.micHint = '对方已回复，请继续说';
      }
    } else {
      ui.retries += 1;
      if (intentId === 'fallback') {
        ui.micHint = ui.retries >= 3
          ? '对方连续没听懂。点「提示」看可说的句子，再开口。'
          : '对方没听懂，换个说法，点出日期、数量或动作。';
        if (ui.retries >= 3) {
          ui.showHint = true;
          toast(ui.micHint, 'error');
        } else {
          toast('没听懂，请再说得具体一些', 'error');
        }
      } else {
        ui.micHint = '可以说得更具体一些';
      }
    }

    render();
    speakBot(reply.en);
  }

  function startSpeak() {
    if (ui.done) {
      toast('本轮已结束，可点「再练一次」', 'error');
      return;
    }
    if (!SpeakDeck.CourseMic || !SpeakDeck.CourseMic.recSupported()) {
      ui.micHint = '当前浏览器不支持语音识别。请用 Safari / Chrome，或点「提示」对照说。';
      ui.showHint = true;
      toast(ui.micHint, 'error');
      render();
      return;
    }
    const gen = ++listenGen;
    stopSpeech();
    if (SpeakDeck.CourseMic) SpeakDeck.CourseMic.stopPlayback();
    ui.listening = true;
    ui.interim = '';
    ui.finalText = '';
    ui.micHint = '正在听… 请用英语说';
    SpeakDeck.CourseMic.start({
      lang: 'en-US',
      limitMs: TURN_LIMIT_MS,
      clearLast: true,
      onWarn: function (msg) { toast(msg, 'error'); },
      onPatch: function (patch) {
        if (gen !== listenGen) return;
        ui.finalText = patch.transcript || '';
        ui.interim = patch.interim || '';
        const statusEl = root && root.querySelector('.course-mic-status');
        const transEl = root && root.querySelector('.course-transcript');
        if (statusEl) {
          statusEl.textContent = '正在听… 请用英语说';
          statusEl.classList.add('is-listen');
          statusEl.hidden = false;
        }
        if (transEl) {
          const shown = ui.finalText || ui.interim;
          transEl.textContent = shown;
          transEl.hidden = !shown;
        }
      },
      onFinish: function (cap) {
        if (gen !== listenGen) return;
        applyUtterance(cap || {});
      }
    });
    render();
  }

  function handle(btn) {
    const action = btn && btn.dataset ? btn.dataset.action : '';
    if (action === 'course-dialog-play-bot') {
      const text = lastBotText();
      if (!text) {
        toast('还没有对方的话', 'error');
        return;
      }
      abortMic();
      speakBot(text);
      ui.micHint = '正在播放对方的话';
      render();
      return;
    }
    if (action === 'course-dialog-speak') {
      startSpeak();
      return;
    }
    if (action === 'course-dialog-stop') {
      if (ui.listening && SpeakDeck.CourseMic) SpeakDeck.CourseMic.stop();
      else abortMic();
      return;
    }
    if (action === 'course-dialog-play-self') {
      if (!ui.lastUrl) {
        toast('这次没有录到原声，请再开口说一次', 'error');
        return;
      }
      abortMic();
      stopSpeech();
      SpeakDeck.CourseMic.play(ui.lastUrl).then(function () {
        ui.micHint = '正在播放你的原声';
        render();
      }).catch(function () {
        toast('原声播放失败，请再开口说一次', 'error');
      });
      return;
    }
    if (action === 'course-dialog-hint') {
      ui.showHint = !ui.showHint;
      render();
      return;
    }
    if (action === 'course-dialog-restart') {
      const scene = currentScene();
      if (!scene) return;
      teardown();
      resetSceneState(scene);
      render();
      speakBot(scene.opening.en);
    }
  }

  SpeakDeck.CourseDialog = {
    init: function (el) {
      root = el || document.getElementById('courseDialog');
    },
    list: function () {
      return scenes();
    },
    isOpen: function () {
      return ui.open;
    },
    open: function (id) {
      const scene = getScene(id);
      if (!scene || !root) return false;
      teardown();
      ui.open = true;
      resetSceneState(scene);
      render();
      speakBot(scene.opening.en);
      return true;
    },
    close: function () {
      if (!ui.open) {
        if (root) {
          root.hidden = true;
          root.innerHTML = '';
        }
        return;
      }
      ui.open = false;
      teardown();
      if (root) {
        root.hidden = true;
        root.innerHTML = '';
      }
    },
    handle: handle,
    render: render
  };
})(window);
