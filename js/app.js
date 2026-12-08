(function (global) {
  'use strict';

  const SpeakDeck = (global.SpeakDeck = global.SpeakDeck || {});

  let toastRegion = null;
  const openStack = [];
  const focusReturnMap = new Map();
  let confirmResolver = null;

  const FOCUSABLE_SELECTOR = 'button:not([disabled]), [href], input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])';

  function syncBodyModalLock() {
    document.body.classList.toggle('is-modal-open', openStack.length > 0);
  }

  function getFocusable(container) {
    return Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR)).filter(function (el) {
      return !el.hidden && el.offsetParent !== null;
    });
  }

  function openModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    if (el.hidden) {
      focusReturnMap.set(id, document.activeElement);
    }
    el.hidden = false;
    const idx = openStack.indexOf(id);
    if (idx !== -1) openStack.splice(idx, 1);
    openStack.push(id);
    syncBodyModalLock();
  }

  function closeModal(id) {
    const el = document.getElementById(id);
    if (!el || el.hidden) return;
    el.hidden = true;
    const idx = openStack.indexOf(id);
    if (idx !== -1) openStack.splice(idx, 1);
    syncBodyModalLock();

    if (id === 'confirmModal' && confirmResolver) {
      const resolve = confirmResolver;
      confirmResolver = null;
      resolve(false);
    }

    const prevFocus = focusReturnMap.get(id);
    focusReturnMap.delete(id);
    if (prevFocus && typeof prevFocus.focus === 'function' && document.contains(prevFocus)) {
      global.setTimeout(function () {
        if (!openStack.length || openStack[openStack.length - 1] !== id) {
          prevFocus.focus();
        }
      }, 0);
    }
  }

  function closeTopModal() {
    if (!openStack.length) return;
    closeModal(openStack[openStack.length - 1]);
  }

  function closeAllModals() {
    while (openStack.length) {
      closeModal(openStack[openStack.length - 1]);
    }
    document.querySelectorAll('.modal-backdrop').forEach(function (m) {
      m.hidden = true;
    });
    syncBodyModalLock();
  }

  function hasOpenModal() {
    return openStack.length > 0;
  }

  function confirmDialog(options) {
    const opts = options || {};
    const modal = document.getElementById('confirmModal');
    const titleEl = document.getElementById('confirmModalTitle');
    const msgEl = document.getElementById('confirmModalMessage');
    const okBtn = document.getElementById('btnConfirmOk');
    const cancelBtn = document.getElementById('btnConfirmCancel');

    if (!modal || !titleEl || !msgEl || !okBtn || !cancelBtn) {
      return Promise.resolve(global.confirm(opts.message || '确认此操作？'));
    }

    if (confirmResolver) {
      const prev = confirmResolver;
      confirmResolver = null;
      prev(false);
    }

    titleEl.textContent = opts.title || '确认操作';
    msgEl.textContent = opts.message || '';
    okBtn.textContent = opts.confirmText || '确认';
    okBtn.className = 'btn ' + (opts.danger === false ? 'btn-primary' : 'btn-danger');
    openModal('confirmModal');

    global.setTimeout(function () {
      cancelBtn.focus();
    }, 20);

    return new Promise(function (resolve) {
      confirmResolver = resolve;
    });
  }

  function finishConfirm(result) {
    const resolve = confirmResolver;
    confirmResolver = null;
    closeModal('confirmModal');
    if (resolve) resolve(Boolean(result));
  }

  function removeToastNode(node) {
    if (!node || !node.parentNode) return;
    node.classList.add('is-leaving');
    global.setTimeout(function () {
      if (node.parentNode) node.remove();
    }, 180);
  }

  function toast(message, type) {
    if (!toastRegion || !message) return;
    const tone = type === 'success' || type === 'error' ? type : 'info';
    const existing = toastRegion.querySelectorAll('.toast:not(.is-leaving)');
    if (existing.length >= 2) {
      removeToastNode(existing[0]);
    }

    const node = document.createElement('div');
    node.className = 'toast toast-' + tone;
    node.setAttribute('role', tone === 'error' ? 'alert' : 'status');
    node.textContent = message;
    toastRegion.appendChild(node);

    const duration = tone === 'error' ? 2800 : 2000;
    global.setTimeout(function () {
      removeToastNode(node);
    }, duration);
  }

  SpeakDeck.UI = {
    openModal: openModal,
    closeModal: closeModal,
    closeAllModals: closeAllModals,
    confirm: confirmDialog,
    toast: toast
  };

  function syncShell(state) {
    const view = state.prefs.activeView === 'wordbook' ? 'wordbook' : (state.prefs.activeView === 'course' ? 'course' : 'practice');
    document.querySelectorAll('.view').forEach(function (section) {
      section.classList.toggle('is-active', section.id === 'view-' + view);
    });
    document.querySelectorAll('[data-nav]').forEach(function (btn) {
      const active = btn.dataset.nav === view;
      btn.classList.toggle('is-active', active);
      if (active) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    });
    document.querySelectorAll('[data-accent]').forEach(function (btn) {
      const active = btn.dataset.accent === state.prefs.accent;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  function handleModalTabTrap(evt) {
    if (evt.key !== 'Tab' || !openStack.length) return;
    const topId = openStack[openStack.length - 1];
    const modal = document.getElementById(topId);
    if (!modal) return;
    const focusables = getFocusable(modal);
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];

    if (evt.shiftKey && (document.activeElement === first || !modal.contains(document.activeElement))) {
      evt.preventDefault();
      last.focus();
    } else if (!evt.shiftKey && (document.activeElement === last || !modal.contains(document.activeElement))) {
      evt.preventDefault();
      first.focus();
    }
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
        const nextAccent = btn.dataset.accent;
        if (SpeakDeck.Store.getState().prefs.accent === nextAccent) return;
        SpeakDeck.Speech.stop();
        SpeakDeck.Store.setPref('accent', nextAccent, false);
        toast(nextAccent === 'en-GB' ? '已切换英式发音 (UK)' : '已切换美式发音 (US)');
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

    const btnConfirmOk = document.getElementById('btnConfirmOk');
    const btnConfirmCancel = document.getElementById('btnConfirmCancel');
    const btnConfirmClose = document.getElementById('btnConfirmClose');
    if (btnConfirmOk) btnConfirmOk.addEventListener('click', function () { finishConfirm(true); });
    if (btnConfirmCancel) btnConfirmCancel.addEventListener('click', function () { finishConfirm(false); });
    if (btnConfirmClose) btnConfirmClose.addEventListener('click', function () { finishConfirm(false); });

    document.querySelectorAll('[data-close-modal]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        closeModal(btn.dataset.closeModal);
      });
    });

    document.querySelectorAll('.modal-backdrop').forEach(function (backdrop) {
      backdrop.addEventListener('click', function (evt) {
        if (evt.target === backdrop) {
          closeModal(backdrop.id);
        }
      });
    });

    document.addEventListener('keydown', function (evt) {
      if (hasOpenModal()) {
        if (evt.key === 'Escape') {
          evt.preventDefault();
          closeTopModal();
        } else {
          handleModalTabTrap(evt);
        }
        return;
      }
      if (SpeakDeck.Cover && SpeakDeck.Cover.isShowing()) return;
      const tag = evt.target && evt.target.tagName ? evt.target.tagName.toLowerCase() : '';
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (SpeakDeck.Store.getState().prefs.activeView === 'course') return;
      SpeakDeck.Practice.handleKeydown(evt);
    });

    SpeakDeck.Store.subscribe(syncShell);
    syncShell(SpeakDeck.Store.getState());
    SpeakDeck.Practice.init();
    SpeakDeck.Wordbook.init();
    if (SpeakDeck.Course) SpeakDeck.Course.init();
    if (SpeakDeck.Cover) SpeakDeck.Cover.init();

    const added = SpeakDeck.Store.consumeSeedMergeNotice();
    if (added && !(SpeakDeck.Cover && SpeakDeck.Cover.isCamouflage())) {
      toast(added > 200 ? '已切换为供应链商务口语词库' : '已补充 ' + added + ' 个单词', 'success');
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap);
  } else {
    bootstrap();
  }
})(window);
