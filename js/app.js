(function (global) {
  'use strict';

  const SpeakDeck = (global.SpeakDeck = global.SpeakDeck || {});

  let toastRegion = null;

  function openModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.hidden = false;
  }

  function closeModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.hidden = true;
  }

  function closeAllModals() {
    document.querySelectorAll('.modal-backdrop').forEach(function (m) {
      m.hidden = true;
    });
  }

  function hasOpenModal() {
    return Array.from(document.querySelectorAll('.modal-backdrop')).some(function (m) {
      return !m.hidden;
    });
  }

  function toast(message) {
    if (!toastRegion) return;
    const node = document.createElement('div');
    node.className = 'toast';
    node.textContent = message;
    toastRegion.appendChild(node);
    global.setTimeout(function () {
      node.remove();
    }, 2000);
  }

  SpeakDeck.UI = {
    openModal: openModal,
    closeModal: closeModal,
    closeAllModals: closeAllModals,
    toast: toast
  };

  function syncShell(state) {
    const view = state.prefs.activeView === 'wordbook' ? 'wordbook' : 'practice';
    document.querySelectorAll('.view').forEach(function (section) {
      section.classList.toggle('is-active', section.id === 'view-' + view);
    });
    document.querySelectorAll('[data-nav]').forEach(function (btn) {
      btn.classList.toggle('is-active', btn.dataset.nav === view);
    });
    document.querySelectorAll('[data-accent]').forEach(function (btn) {
      btn.classList.toggle('is-active', btn.dataset.accent === state.prefs.accent);
    });
  }

  function bootstrap() {
    toastRegion = document.getElementById('toastRegion');

    document.querySelectorAll('[data-nav]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const target = btn.dataset.nav;
        if (SpeakDeck.Store.getState().prefs.activeView !== target) {
          SpeakDeck.Speech.stop();
          SpeakDeck.Store.setPref('activeView', target, false);
        }
      });
    });

    document.querySelectorAll('[data-accent]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        SpeakDeck.Speech.stop();
        SpeakDeck.Store.setPref('accent', btn.dataset.accent, false);
        toast(btn.dataset.accent === 'en-GB' ? '已切换英式发音，音标同步为 UK' : '已切换美式发音，音标同步为 US');
      });
    });

    const btnPronGuide = document.getElementById('btnPronGuide');
    if (btnPronGuide) {
      btnPronGuide.addEventListener('click', function () {
        openModal('pronGuideModal');
      });
    }

    document.getElementById('btnQuickAdd').addEventListener('click', function () {
      SpeakDeck.Wordbook.openWordModal(null);
    });

    document.getElementById('btnMobileAdd').addEventListener('click', function () {
      SpeakDeck.Wordbook.openWordModal(null);
    });

    const btnCoverLock = document.getElementById('btnCoverLock');
    if (btnCoverLock) {
      btnCoverLock.addEventListener('click', function () {
        if (SpeakDeck.Cover) SpeakDeck.Cover.lock();
      });
    }

    const btnChangePin = document.getElementById('btnChangePin');
    if (btnChangePin) {
      btnChangePin.addEventListener('click', function () {
        closeModal('dataModal');
        if (SpeakDeck.Cover) SpeakDeck.Cover.changePin();
      });
    }

    document.querySelectorAll('[data-close-modal]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        closeModal(btn.dataset.closeModal);
      });
    });

    document.querySelectorAll('.modal-backdrop').forEach(function (backdrop) {
      backdrop.addEventListener('click', function (evt) {
        if (evt.target === backdrop) {
          backdrop.hidden = true;
        }
      });
    });

    document.addEventListener('keydown', function (evt) {
      if (evt.key === 'Escape' && hasOpenModal()) {
        closeAllModals();
        return;
      }
      if (hasOpenModal()) return;
      if (SpeakDeck.Cover && SpeakDeck.Cover.isShowing()) return;
      const tag = evt.target && evt.target.tagName ? evt.target.tagName.toLowerCase() : '';
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      SpeakDeck.Practice.handleKeydown(evt);
    });

    SpeakDeck.Store.subscribe(syncShell);
    syncShell(SpeakDeck.Store.getState());
    SpeakDeck.Practice.init();
    SpeakDeck.Wordbook.init();
    if (SpeakDeck.Cover) SpeakDeck.Cover.init();

    const added = SpeakDeck.Store.consumeSeedMergeNotice();
    if (added && !(SpeakDeck.Cover && SpeakDeck.Cover.isCamouflage())) {
      toast(added > 200 ? '已切换为供应链商务口语词库' : '已补充 ' + added + ' 个单词');
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap);
  } else {
    bootstrap();
  }
})(window);
