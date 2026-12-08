(function (global) {
  'use strict';

  const SpeakDeck = (global.SpeakDeck = global.SpeakDeck || {});
  const synth = global.speechSynthesis || null;

  let voices = [];
  let playToken = 0;
  let loopTimer = null;
  let loadTimer = null;
  let player = null;
  let audioUnlocked = false;
  const listeners = new Set();
  const DEFAULT_RATE = 0.86;
  const DEFAULT_PITCH = 1;

  const status = {
    speaking: false,
    loading: false,
    looping: false,
    activeTag: null,
    activeText: ''
  };

  function emit() {
    const snapshot = Object.assign({}, status);
    listeners.forEach(function (fn) {
      fn(snapshot);
    });
  }

  function loadVoices() {
    if (!synth) return;
    const list = synth.getVoices();
    if (list && list.length) {
      voices = list;
    }
  }

  if (synth) {
    loadVoices();
    if (typeof synth.addEventListener === 'function') {
      synth.addEventListener('voiceschanged', loadVoices);
    } else if ('onvoiceschanged' in synth) {
      synth.onvoiceschanged = loadVoices;
    }
  }

  function scoreVoice(voice, targetLang) {
    const lang = (voice.lang || '').replace('_', '-').toLowerCase();
    const target = targetLang.toLowerCase();
    const name = (voice.name || '').toLowerCase();
    let score = 0;

    if (lang === target) score += 60;
    else if (lang.startsWith(target.slice(0, 2))) score += 25;
    else return -1;

    if (name.includes('online') && (name.includes('natural') || name.includes('neural'))) score += 80;
    else if (name.includes('natural') || name.includes('neural')) score += 50;
    if (name.includes('aria') || name.includes('jenny') || name.includes('andrew') || name.includes('emma')) score += 28;
    if (name.includes('ava') || name.includes('guy') || name.includes('sonia') || name.includes('libby') || name.includes('ryan')) score += 24;
    if (name.includes('enhanced') || name.includes('premium') || name.includes('multilingual')) score += 18;
    if (name.includes('samantha') || name.includes('daniel') || name.includes('martha') || name.includes('moira')) score += 8;
    if (name.includes('google')) score -= 20;
    if (name.includes('david') || name.includes('zira') || name.includes('mark') || name.includes('hazel')) score -= 30;
    if (voice.localService) score -= 8;
    return score;
  }

  function pickVoice(targetLang) {
    if (!voices.length) loadVoices();
    let best = null;
    let bestScore = -1;
    for (let i = 0; i < voices.length; i += 1) {
      const s = scoreVoice(voices[i], targetLang);
      if (s > bestScore) {
        bestScore = s;
        best = voices[i];
      }
    }
    return best;
  }

  function getAccent() {
    if (SpeakDeck.Store) {
      return SpeakDeck.Store.getState().prefs.accent || 'en-US';
    }
    return 'en-US';
  }

  function ensurePlayer() {
    if (!player) {
      player = new global.Audio();
      player.preload = 'auto';
      player.playsInline = true;
      player.setAttribute('playsinline', '');
    }
    return player;
  }

  function dictionaryUrls(text, lang) {
    const q = encodeURIComponent(text);
    const type = lang === 'en-GB' ? '1' : '2';
    return [
      'https://dict.youdao.com/dictvoice?audio=' + q + '&type=' + type,
      'https://dict.youdao.com/dictvoice?le=en&audio=' + q + '&type=' + type
    ];
  }

  function isSentence(text) {
    const t = String(text || '').trim();
    if (!t) return false;
    if (t.length >= 28) return true;
    return t.split(/\s+/).filter(Boolean).length >= 4;
  }

  function isIosDevice() {
    if (SpeakDeck.Utils && typeof SpeakDeck.Utils.isIosDevice === 'function') {
      return SpeakDeck.Utils.isIosDevice();
    }
    const ua = global.navigator.userAgent || '';
    if (/iPad|iPhone|iPod/.test(ua)) return true;
    return global.navigator.platform === 'MacIntel' && global.navigator.maxTouchPoints > 1;
  }

  function resolveRate(options) {
    if (options && typeof options.rate === 'number' && isFinite(options.rate)) {
      return Math.max(0.82, Math.min(1, options.rate));
    }
    return DEFAULT_RATE;
  }

  function playbackRateFor(options, kind) {
    if (kind === 'word') return 1;
    return resolveRate(options);
  }

  function spokenForm(text) {
    return String(text || '')
      .replace(/\s*—\s*/g, ', ')
      .replace(/\s*–\s*/g, ', ')
      .replace(/\s+--\s+/g, ', ')
      .replace(/\s{2,}/g, ' ')
      .trim();
  }

  function splitSpokenPhrases(text) {
    const src = String(text || '').trim();
    if (src.length < 32) return [src];
    const chunks = [];
    let buf = '';
    for (let i = 0; i < src.length; i += 1) {
      buf += src.charAt(i);
      const ch = src.charAt(i);
      const next = src.charAt(i + 1);
      const isBreak = (
        ((ch === ',' || ch === ';') && next === ' ') ||
        ((ch === '.' || ch === '?' || ch === '!') && (next === ' ' || next === ''))
      );
      if (!isBreak) continue;
      const leftWords = buf.trim().split(/\s+/).filter(Boolean).length;
      const rest = src.slice(i + 1).trim();
      const rightWords = rest.split(/\s+/).filter(Boolean).length;
      if (leftWords >= 4 && rightWords >= 3) {
        chunks.push(buf.trim());
        buf = '';
      }
    }
    const tail = buf.trim();
    if (tail) chunks.push(tail);
    return chunks.length > 1 ? chunks : [src];
  }

  function applyPitchPreserve(audio) {
    try {
      audio.preservesPitch = true;
    } catch (err) {}
    try {
      audio.webkitPreservesPitch = true;
    } catch (err) {}
    try {
      audio.mozPreservesPitch = true;
    } catch (err) {}
  }

  function clearLoopTimer() {
    if (loopTimer !== null) {
      global.clearTimeout(loopTimer);
      loopTimer = null;
    }
  }

  function clearLoadTimer() {
    if (loadTimer !== null) {
      global.clearTimeout(loadTimer);
      loadTimer = null;
    }
  }

  function setActiveState(loading, speaking) {
    if (status.loading === loading && status.speaking === speaking) return;
    status.loading = loading;
    status.speaking = speaking;
    emit();
  }

  function notifyAudioError(opts) {
    if (opts && opts.auto) return;
    if (SpeakDeck.UI && typeof SpeakDeck.UI.toast === 'function') {
      SpeakDeck.UI.toast('发音暂不可用，请检查网络或系统语音', 'error');
    }
  }

  function stopAudio() {
    clearLoadTimer();
    if (!player) return;
    try {
      player.onplaying = null;
      player.onended = null;
      player.onerror = null;
      player.onloadedmetadata = null;
      player.pause();
      player.removeAttribute('src');
      player.load();
    } catch (err) {}
  }

  function stop(opts) {
    playToken += 1;
    clearLoopTimer();
    stopAudio();
    const keepSynth = opts && opts.keepSynth;
    if (synth && !keepSynth) {
      try {
        synth.cancel();
      } catch (err) {}
    }
    if (status.speaking || status.loading || status.looping || status.activeTag !== null) {
      status.speaking = false;
      status.loading = false;
      status.looping = false;
      status.activeTag = null;
      status.activeText = '';
      emit();
    }
  }

  function runUtterance(text, options, token, onDone) {
    if (!synth || typeof global.SpeechSynthesisUtterance !== 'function') {
      notifyAudioError(options);
      if (onDone) onDone();
      return false;
    }

    const lang = options.lang || getAccent();
    const rate = resolveRate(options);
    const spoken = spokenForm(text);
    const phrases = (!isIosDevice() && (options.ttsOnly || isSentence(spoken)))
      ? splitSpokenPhrases(spoken)
      : [spoken];
    const voice = pickVoice(lang);

    let settled = false;
    function finish(hadError) {
      if (settled) return;
      settled = true;
      if (token !== playToken) return;
      if (hadError && !status.speaking) {
        notifyAudioError(options);
      }
      if (onDone) onDone();
    }

    function makeUtterance(piece, isLast) {
      const utterance = new global.SpeechSynthesisUtterance(piece);
      utterance.lang = lang;
      utterance.rate = rate;
      utterance.pitch = DEFAULT_PITCH;
      utterance.volume = 1;
      if (voice) utterance.voice = voice;
      utterance.onstart = function () {
        if (token !== playToken) return;
        setActiveState(false, true);
      };
      utterance.onend = function () {
        if (isLast) finish(false);
      };
      utterance.onerror = function (evt) {
        const code = evt && evt.error;
        finish(code !== 'canceled' && code !== 'interrupted');
      };
      return utterance;
    }

    try {
      if (synth.paused) synth.resume();
    } catch (err) {}

    // iOS drops the next utterance if cancel() runs in the same tap.
    if (!isIosDevice()) {
      try {
        synth.cancel();
      } catch (err) {}
    }

    try {
      setActiveState(false, true);
      for (let i = 0; i < phrases.length; i += 1) {
        synth.speak(makeUtterance(phrases[i], i === phrases.length - 1));
      }
      if (isIosDevice()) {
        try { synth.resume(); } catch (err2) {}
      }
    } catch (err) {
      finish(true);
      return false;
    }
    return true;
  }

  function googleTtsUrl(text, lang) {
    const clean = String(text || '').trim();
    if (!clean || clean.length > 180) return '';
    const tl = lang === 'en-GB' ? 'en-GB' : 'en';
    return 'https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=' + tl + '&q=' + encodeURIComponent(clean);
  }

  function playOnce(text, options, token, onDone) {
    const opts = options || {};
    if (opts.ttsOnly || isSentence(text)) {
      let audioTookOver = false;
      runUtterance(text, opts, token, function () {
        if (!audioTookOver && onDone) onDone();
      });

      const hosted = googleTtsUrl(text, opts.lang || getAccent());
      if (!hosted) return true;
      const audio = ensurePlayer();
      audio.onplaying = function () {
        if (token !== playToken) return;
        setActiveState(false, true);
      };
      audio.onended = function () {
        if (token !== playToken) return;
        if (onDone) onDone();
      };
      audio.onerror = function () {};
      try {
        audio.src = hosted;
        audio.playbackRate = playbackRateFor(opts);
        applyPitchPreserve(audio);
        const playPromise = audio.play();
        if (playPromise && typeof playPromise.then === 'function') {
          playPromise.then(function () {
            if (token !== playToken) return;
            audioTookOver = true;
            setActiveState(false, true);
            if (synth) {
              try { synth.cancel(); } catch (err) {}
            }
          }).catch(function () {});
        }
      } catch (err) {}
      return true;
    }

    const lang = opts.lang || getAccent();
    const urls = dictionaryUrls(text, lang);
    const audio = ensurePlayer();
    const speed = playbackRateFor(options, 'word');
    let index = 0;
    let settled = false;

    function finish() {
      if (settled) return;
      settled = true;
      clearLoadTimer();
      if (token !== playToken) return;
      if (onDone) onDone();
    }

    function detach() {
      clearLoadTimer();
      audio.onplaying = null;
      audio.onended = null;
      audio.onerror = null;
      audio.onloadedmetadata = null;
    }

    function tryNext() {
      if (token !== playToken || settled) return;
      if (index >= urls.length) {
        detach();
        runUtterance(text, opts, token, finish);
        return;
      }

      const url = urls[index];
      index += 1;
      detach();
      setActiveState(true, false);

      loadTimer = global.setTimeout(function () {
        if (token !== playToken || settled) return;
        tryNext();
      }, 4500);

      audio.onplaying = function () {
        if (token !== playToken || settled) return;
        clearLoadTimer();
        setActiveState(false, true);
      };
      audio.onerror = function () {
        tryNext();
      };
      audio.onloadedmetadata = function () {
        if (token !== playToken) return;
        if (!isFinite(audio.duration) || audio.duration < 0.12) {
          tryNext();
        }
      };
      audio.onended = function () {
        detach();
        finish();
      };
      try {
        audio.src = url;
        audio.playbackRate = speed;
        applyPitchPreserve(audio);
        const playPromise = audio.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(function () {
            tryNext();
          });
        }
      } catch (err) {
        tryNext();
      }
    }

    tryNext();
    return true;
  }

  function speak(text, options) {
    const clean = String(text || '').trim();
    if (!clean) return false;
    const opts = options || {};
    if (opts.auto && !audioUnlocked) return false;
    if (!opts.auto) audioUnlocked = true;
    stop({ keepSynth: isIosDevice() });

    const token = ++playToken;
    status.loading = true;
    status.speaking = false;
    status.looping = false;
    status.activeTag = opts.tag || null;
    status.activeText = clean;
    emit();

    return playOnce(clean, opts, token, function () {
      status.loading = false;
      status.speaking = false;
      status.activeTag = null;
      status.activeText = '';
      emit();
    });
  }

  function startLoop(text, options) {
    const clean = String(text || '').trim();
    if (!clean) return false;
    const opts = options || {};
    const intervalMs = typeof opts.intervalMs === 'number' ? opts.intervalMs : 550;

    audioUnlocked = true;
    stop();
    const token = ++playToken;
    status.loading = true;
    status.speaking = false;
    status.looping = true;
    status.activeTag = opts.tag || 'loop';
    status.activeText = clean;
    emit();

    function cycle() {
      if (token !== playToken) return;
      status.loading = true;
      status.speaking = false;
      emit();
      playOnce(clean, opts, token, function () {
        if (token !== playToken) return;
        status.loading = false;
        status.speaking = false;
        emit();
        clearLoopTimer();
        loopTimer = global.setTimeout(cycle, intervalMs);
      });
    }

    cycle();
    return true;
  }

  function toggleLoop(text, options) {
    const clean = String(text || '').trim();
    const tag = (options && options.tag) || 'loop';
    if (status.looping && status.activeText === clean && status.activeTag === tag) {
      stop();
      return false;
    }
    return startLoop(clean, Object.assign({ tag: tag }, options));
  }

  SpeakDeck.Speech = {
    speak: speak,
    toggleLoop: toggleLoop,
    stop: stop,
    getStatus: function () {
      return Object.assign({}, status);
    },
    canAutoplay: function () {
      return audioUnlocked;
    },
    onStateChange: function (cb) {
      listeners.add(cb);
      return function () { listeners.delete(cb); };
    }
  };
})(window);
