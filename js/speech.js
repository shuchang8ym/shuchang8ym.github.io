(function (global) {
  'use strict';

  const SpeakDeck = (global.SpeakDeck = global.SpeakDeck || {});
  const synth = global.speechSynthesis || null;

  let voices = [];
  let playToken = 0;
  let loopTimer = null;
  let player = null;
  let audioUnlocked = false;
  const listeners = new Set();

  const status = {
    speaking: false,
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

  function playbackRateFor(options) {
    const rate = options && typeof options.rate === 'number' ? options.rate : 1;
    if (rate <= 0.7) return 0.72;
    if (rate < 0.9) return 0.82;
    return 1;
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

  function stopAudio() {
    if (!player) return;
    try {
      player.pause();
      player.removeAttribute('src');
      player.load();
    } catch (err) {}
  }

  function stop() {
    playToken += 1;
    clearLoopTimer();
    stopAudio();
    if (synth) {
      try {
        synth.cancel();
      } catch (err) {}
    }
    if (status.speaking || status.looping || status.activeTag !== null) {
      status.speaking = false;
      status.looping = false;
      status.activeTag = null;
      status.activeText = '';
      emit();
    }
  }

  function runUtterance(text, options, token, onDone) {
    if (!synth || typeof global.SpeechSynthesisUtterance !== 'function') {
      if (onDone) onDone();
      return false;
    }

    const lang = options.lang || getAccent();
    const rate = typeof options.rate === 'number' ? Math.max(0.78, options.rate) : 0.98;
    const utterance = new global.SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.rate = rate;
    utterance.pitch = 1;

    const voice = pickVoice(lang);
    if (voice) utterance.voice = voice;

    let settled = false;
    function finish() {
      if (settled) return;
      settled = true;
      if (token !== playToken) return;
      if (onDone) onDone();
    }

    utterance.onend = finish;
    utterance.onerror = finish;

    try {
      synth.cancel();
      synth.speak(utterance);
    } catch (err) {
      finish();
      return false;
    }
    return true;
  }

  function playOnce(text, options, token, onDone) {
    const lang = options.lang || getAccent();
    const urls = dictionaryUrls(text, lang);
    const audio = ensurePlayer();
    const speed = playbackRateFor(options);
    let index = 0;
    let settled = false;

    function finish() {
      if (settled) return;
      settled = true;
      if (token !== playToken) return;
      if (onDone) onDone();
    }

    function detach() {
      audio.onended = null;
      audio.onerror = null;
      audio.onloadedmetadata = null;
    }

    function tryNext() {
      if (token !== playToken || settled) return;
      if (index >= urls.length) {
        detach();
        runUtterance(text, options, token, finish);
        return;
      }

      const url = urls[index];
      index += 1;
      detach();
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
    stop();

    const token = ++playToken;
    status.speaking = true;
    status.looping = false;
    status.activeTag = opts.tag || null;
    status.activeText = clean;
    emit();

    return playOnce(clean, opts, token, function () {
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
    status.speaking = true;
    status.looping = true;
    status.activeTag = opts.tag || 'loop';
    status.activeText = clean;
    emit();

    function cycle() {
      if (token !== playToken) return;
      status.speaking = true;
      emit();
      playOnce(clean, opts, token, function () {
        if (token !== playToken) return;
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
    speakSlow: function (text, options) {
      return speak(text, Object.assign({ rate: 0.62 }, options));
    },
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
