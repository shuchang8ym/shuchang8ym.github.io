(function (global) {
  'use strict';

  const SpeakDeck = (global.SpeakDeck = global.SpeakDeck || {});
  const DEFAULT_LIMIT_MS = 8000;

  let rec = null;
  let recToken = 0;
  let recTimer = null;
  let captureGen = 0;
  let mediaStream = null;
  let mediaRecorder = null;
  let chunks = [];
  let lastUrl = '';
  let lastBlob = null;
  let player = null;
  let listening = false;
  let transcript = '';
  let interim = '';
  let recError = '';
  let startedAt = 0;
  let recordWarned = false;
  let finishOnce = false;
  let session = 0;
  let onPatch = null;
  let onFinish = null;
  let onWarn = null;

  function recEngine() {
    return global.SpeechRecognition || global.webkitSpeechRecognition || null;
  }

  function captureSupported() {
    return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && global.MediaRecorder);
  }

  function pickMime() {
    if (!global.MediaRecorder) return '';
    const types = ['audio/mp4', 'audio/aac', 'audio/webm;codecs=opus', 'audio/webm', 'audio/ogg'];
    for (let i = 0; i < types.length; i += 1) {
      try {
        if (MediaRecorder.isTypeSupported(types[i])) return types[i];
      } catch (err) {}
    }
    return '';
  }

  function stopTracks() {
    if (!mediaStream) return;
    mediaStream.getTracks().forEach(function (track) {
      try { track.stop(); } catch (err) {}
    });
    mediaStream = null;
  }

  function revokeLast() {
    if (lastUrl) {
      try { URL.revokeObjectURL(lastUrl); } catch (err) {}
    }
    lastUrl = '';
    lastBlob = null;
  }

  function stopPlayback() {
    if (!player) return;
    try { player.pause(); } catch (err) {}
    try { player.removeAttribute('src'); } catch (err2) {}
    player = null;
  }

  function warnOnce(msg) {
    if (recordWarned || !msg) return;
    recordWarned = true;
    if (typeof onWarn === 'function') onWarn(msg);
  }

  function stopRecorder() {
    return new Promise(function (resolve) {
      const recorder = mediaRecorder;
      mediaRecorder = null;
      if (!recorder || recorder.state === 'inactive') {
        stopTracks();
        resolve();
        return;
      }
      let settled = false;
      function done() {
        if (settled) return;
        settled = true;
        stopTracks();
        resolve();
      }
      const timer = global.setTimeout(done, 900);
      recorder.onstop = function () {
        global.clearTimeout(timer);
        done();
      };
      try {
        if (recorder.state === 'recording') recorder.requestData();
      } catch (err) {}
      try {
        recorder.stop();
      } catch (err2) {
        global.clearTimeout(timer);
        done();
      }
    }).then(function () {
      if (!chunks.length) return;
      const type = (chunks[0] && chunks[0].type) || 'audio/mp4';
      lastBlob = new Blob(chunks, { type: type });
      chunks = [];
      if (lastUrl) {
        try { URL.revokeObjectURL(lastUrl); } catch (err) {}
      }
      lastUrl = URL.createObjectURL(lastBlob);
    });
  }

  function abortRecognition() {
    recToken += 1;
    if (recTimer !== null) {
      global.clearTimeout(recTimer);
      recTimer = null;
    }
    if (!rec) return;
    try { rec.onresult = null; } catch (err) {}
    try { rec.onerror = null; } catch (err2) {}
    try { rec.onend = null; } catch (err3) {}
    try { rec.abort(); } catch (err4) {}
    rec = null;
  }

  function startRecognition(lang) {
    const Rec = recEngine();
    if (!Rec) return false;
    const token = ++recToken;
    rec = new Rec();
    rec.lang = lang || 'en-US';
    rec.interimResults = true;
    rec.continuous = true;
    rec.maxAlternatives = 1;
    rec.onresult = function (evt) {
      if (token !== recToken) return;
      let nextInterim = '';
      let finalText = '';
      for (let i = evt.resultIndex; i < evt.results.length; i += 1) {
        const piece = evt.results[i][0] ? evt.results[i][0].transcript : '';
        if (evt.results[i].isFinal) finalText += piece + ' ';
        else nextInterim += piece + ' ';
      }
      if (finalText.trim()) {
        transcript = (transcript + ' ' + finalText).replace(/\s+/g, ' ').trim();
      }
      interim = nextInterim.trim();
      if (typeof onPatch === 'function') {
        onPatch({ transcript: transcript, interim: interim, listening: true });
      }
    };
    rec.onerror = function (evt) {
      if (token !== recToken) return;
      recError = (evt && evt.error) || 'error';
      if (recError === 'no-speech') {
        finish();
        return;
      }
      if (recError === 'not-allowed' || recError === 'service-not-allowed' || recError === 'audio-capture') {
        finish({ permission: true });
      }
    };
    rec.onend = function () {
      if (token !== recToken) return;
      if (listening) finish();
    };
    try {
      rec.start();
      return true;
    } catch (err) {
      rec = null;
      return false;
    }
  }

  function startCapture() {
    const gen = ++captureGen;
    if (!captureSupported()) {
      warnOnce('当前浏览器无法保存原声，仍可识别打分');
      return;
    }
    navigator.mediaDevices.getUserMedia({ audio: true, video: false }).then(function (stream) {
      if (gen !== captureGen || !listening) {
        stream.getTracks().forEach(function (track) {
          try { track.stop(); } catch (err) {}
        });
        return;
      }
      mediaStream = stream;
      chunks = [];
      const mime = pickMime();
      try {
        mediaRecorder = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
      } catch (err) {
        try {
          mediaRecorder = new MediaRecorder(stream);
        } catch (err2) {
          warnOnce('无法保存原声，请检查麦克风权限。仍可识别打分');
          stream.getTracks().forEach(function (track) {
            try { track.stop(); } catch (err3) {}
          });
          mediaStream = null;
          return;
        }
      }
      mediaRecorder.ondataavailable = function (evt) {
        if (evt && evt.data && evt.data.size) chunks.push(evt.data);
      };
      try {
        mediaRecorder.start(250);
      } catch (err4) {
        try {
          mediaRecorder.start();
        } catch (err5) {
          warnOnce('无法保存原声，仍可识别打分');
          mediaRecorder = null;
        }
      }
    }).catch(function () {
      if (gen !== captureGen) return;
      warnOnce('无法保存原声，请允许麦克风权限。仍可识别打分');
    });
  }

  function finish(extra) {
    if (finishOnce) return;
    finishOnce = true;
    listening = false;
    captureGen += 1;
    const sid = session;
    const cb = onFinish;
    abortRecognition();
    const spoken = String(transcript || interim || '').trim();
    const permission = !!(extra && extra.permission);
    const err = recError || (extra && extra.error) || '';
    const durationMs = startedAt ? Date.now() - startedAt : 0;
    stopRecorder().then(function () {
      if (sid !== session) return;
      if (typeof cb === 'function') {
        cb({
          transcript: spoken,
          url: lastUrl,
          blob: lastBlob,
          durationMs: durationMs,
          error: err,
          permission: permission
        });
      }
    });
  }

  function abortQuiet() {
    session += 1;
    finishOnce = true;
    listening = false;
    captureGen += 1;
    abortRecognition();
    stopRecorder();
  }

  SpeakDeck.CourseMic = {
    recSupported: function () {
      return !!recEngine();
    },
    captureSupported: captureSupported,
    lastUrl: function () {
      return lastUrl;
    },
    start: function (opts) {
      opts = opts || {};
      onPatch = opts.onPatch || null;
      onFinish = opts.onFinish || null;
      onWarn = opts.onWarn || null;
      abortQuiet();
      stopPlayback();
      if (opts.clearLast) revokeLast();
      chunks = [];
      transcript = '';
      interim = '';
      recError = '';
      finishOnce = false;
      listening = true;
      startedAt = Date.now();
      const recOk = startRecognition(opts.lang || 'en-US');
      if (!recOk) {
        listening = false;
        finishOnce = true;
        if (typeof onFinish === 'function') {
          onFinish({ transcript: '', url: '', blob: null, durationMs: 0, error: 'no-engine', permission: false });
        }
        return;
      }
      recTimer = global.setTimeout(function () {
        if (listening) finish();
      }, opts.limitMs || DEFAULT_LIMIT_MS);
      startCapture();
    },
    stop: function () {
      if (listening) finish();
    },
    abort: function () {
      abortQuiet();
    },
    play: function (url) {
      const src = url || lastUrl;
      if (!src) return Promise.reject(new Error('empty'));
      if (SpeakDeck.Speech) SpeakDeck.Speech.stop();
      stopPlayback();
      player = new Audio(src);
      player.setAttribute('playsinline', 'true');
      player.setAttribute('webkit-playsinline', 'true');
      const playPromise = player.play();
      if (playPromise && typeof playPromise.then === 'function') return playPromise;
      return Promise.resolve();
    },
    stopPlayback: stopPlayback,
    release: function () {
      abortQuiet();
      stopPlayback();
      revokeLast();
      stopTracks();
    }
  };
})(window);
