(function (global) {
  'use strict';

  const SpeakDeck = (global.SpeakDeck = global.SpeakDeck || {});
  const HINT_KEY = 'speakdeck.pwa.hint';

  function registerWorker() {
    if (!('serviceWorker' in global.navigator)) return;
    global.navigator.serviceWorker.register('./sw.js').catch(function () {});
  }

  function hintAllowed() {
    if (!SpeakDeck.Cover) return false;
    if (!SpeakDeck.Cover.isIosDevice()) return false;
    if (SpeakDeck.Cover.isStandalone()) return false;
    try {
      if (global.localStorage.getItem(HINT_KEY) === '1') return false;
    } catch (err) {}
    return true;
  }

  function hideHint(persist) {
    const el = document.getElementById('pwaInstallHint');
    if (el) el.hidden = true;
    if (persist) {
      try {
        global.localStorage.setItem(HINT_KEY, '1');
      } catch (err) {}
    }
  }

  function showHint() {
    const el = document.getElementById('pwaInstallHint');
    if (!el || !hintAllowed()) return;
    el.hidden = false;
    const closeBtn = document.getElementById('pwaInstallClose');
    if (closeBtn) {
      closeBtn.addEventListener('click', function () {
        hideHint(true);
      });
    }
  }

  function init() {
    registerWorker();
    global.setTimeout(showHint, 900);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
