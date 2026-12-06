(function (global) {
  'use strict';

  const SpeakDeck = (global.SpeakDeck = global.SpeakDeck || {});
  const STORAGE_KEY = 'speakdeck.cover.v1';
  const DESKTOP_TITLE = 'SpeakDeck · 供应链商务口语';
  const COVER_TITLE = '备忘';
  const COVER_THEME = '#F7F3E8';
  const DESKTOP_THEME = '#F5F6FA';

  const NOTES = [
    {
      id: 'shopping',
      group: '今天',
      time: '09:14',
      title: '购物',
      preview: '牛奶、鸡蛋、酱油、纸巾',
      body: '牛奶\n鸡蛋\n酱油\n纸巾\n香蕉'
    },
    {
      id: 'todo',
      group: '今天',
      time: '11:02',
      title: '待办',
      preview: '交电费、回电话、取快递',
      body: '交电费\n回妈妈电话\n下班取快递\n把充电器放包里'
    },
    {
      id: 'locked',
      group: '今天',
      time: '13:20',
      title: '购物清单',
      preview: '此备忘录已锁定',
      locked: true
    },
    {
      id: 'meeting',
      group: '昨天',
      time: '16:48',
      title: '周三会议',
      preview: '下午 3 点，带上周报',
      body: '周三下午 3 点\n会议室 A\n带上周报和签到表'
    }
  ];

  const LOCK_SVG = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"></rect><path d="M8 11V8a4 4 0 0 1 8 0v3"></path></svg>';
  const LOCK_LG_SVG = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"></rect><path d="M8 11V8a4 4 0 0 1 8 0v3"></path></svg>';
  const BACKSPACE_SVG = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 4H8l-7 8 7 8h13a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2z"></path><line x1="18" y1="9" x2="12" y2="15"></line><line x1="12" y1="9" x2="18" y2="15"></line></svg>';

  let camouflage = false;
  let sessionUnlocked = false;
  let screen = 'list';
  let pinBuffer = '';
  let pinPending = '';
  let pinMode = 'unlock';
  let pinBusy = false;
  let pinError = '';
  let root = null;
  let main = null;
  let splash = null;

  function escapeHtml(str) {
    if (SpeakDeck.Utils && typeof SpeakDeck.Utils.escapeHtml === 'function') {
      return SpeakDeck.Utils.escapeHtml(str);
    }
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function isStandalone() {
    return global.navigator.standalone === true ||
      (global.matchMedia && (
        global.matchMedia('(display-mode: standalone)').matches ||
        global.matchMedia('(display-mode: fullscreen)').matches
      ));
  }

  function isIosDevice() {
    if (SpeakDeck.Utils && typeof SpeakDeck.Utils.isIosDevice === 'function') {
      return SpeakDeck.Utils.isIosDevice();
    }
    const ua = global.navigator.userAgent || '';
    if (/iPad|iPhone|iPod/.test(ua)) return true;
    return global.navigator.platform === 'MacIntel' && global.navigator.maxTouchPoints > 1;
  }

  function isCamouflageMode() {
    if (isStandalone()) return true;
    if (isIosDevice()) return true;
    return global.matchMedia && global.matchMedia('(max-width: 720px)').matches;
  }

  function setThemeColor(color) {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', color);
  }

  function applyCamouflageChrome() {
    document.body.classList.add('is-camouflage');
    document.title = COVER_TITLE;
    setThemeColor(COVER_THEME);
    const brand = document.querySelector('.brand-name');
    if (brand) brand.textContent = '摘录';
    const brandEl = document.querySelector('.brand');
    if (brandEl) brandEl.setAttribute('aria-label', '摘录');
    const lockBtn = document.getElementById('btnCoverLock');
    if (lockBtn) lockBtn.hidden = false;
    const changePin = document.getElementById('btnChangePin');
    if (changePin) changePin.hidden = false;
    const pinHint = document.getElementById('coverPinHint');
    if (pinHint) pinHint.hidden = false;
  }

  function readStore() {
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch (err) {
      return {};
    }
  }

  function writeStore(patch) {
    const next = Object.assign({}, readStore(), patch);
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch (err) {}
  }

  function fallbackHash(text) {
    let h = 2166136261;
    for (let i = 0; i < text.length; i += 1) {
      h ^= text.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return ('00000000' + (h >>> 0).toString(16)).slice(-8);
  }

  function hashPin(pin) {
    const payload = 'speakdeck.cover|' + pin;
    if (global.crypto && global.crypto.subtle && typeof global.TextEncoder === 'function') {
      return global.crypto.subtle.digest('SHA-256', new global.TextEncoder().encode(payload)).then(function (buf) {
        return Array.from(new Uint8Array(buf)).map(function (b) {
          return b.toString(16).padStart(2, '0');
        }).join('');
      });
    }
    return Promise.resolve(fallbackHash(payload));
  }

  function hasPin() {
    return Boolean(readStore().pinHash);
  }

  function setCoverVisible(visible) {
    if (!root) return;
    root.hidden = !visible;
    document.body.classList.toggle('is-cover-visible', visible);
    const shell = document.querySelector('.app-shell');
    if (shell) {
      if (visible) shell.setAttribute('inert', '');
      else shell.removeAttribute('inert');
    }
  }

  function hideSplash() {
    if (!splash) return;
    splash.classList.add('is-gone');
    global.setTimeout(function () {
      if (splash) splash.hidden = true;
    }, 240);
  }

  function renderList() {
    screen = 'list';
    let html = '<div class="cover-nav"><span></span><h1 class="cover-nav-title">备忘录</h1><button type="button" class="cover-nav-side is-end" data-cover-action="noop">编辑</button></div>';
    html += '<div class="cover-hero"><h2>备忘录</h2><div class="cover-search"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><line x1="21" y1="21" x2="16.5" y2="16.5"></line></svg>搜索</div></div><div class="cover-list">';
    let lastGroup = '';
    NOTES.forEach(function (note) {
      if (note.group !== lastGroup) {
        html += '<p class="cover-date">' + escapeHtml(note.group) + '</p>';
        lastGroup = note.group;
      }
      html += '<button type="button" class="cover-card" data-cover-note="' + note.id + '">';
      html += '<div class="cover-card-top"><span class="cover-card-title">';
      if (note.locked) html += '<span class="cover-lock-dot">' + LOCK_SVG + '</span>';
      html += escapeHtml(note.title) + '</span><span class="cover-card-time">' + escapeHtml(note.time) + '</span></div>';
      html += '<div class="cover-card-preview">' + escapeHtml(note.preview) + '</div></button>';
    });
    html += '</div>';
    main.innerHTML = html;
  }

  function renderNote(note) {
    screen = 'note';
    main.innerHTML =
      '<div class="cover-note">' +
        '<div class="cover-nav"><button type="button" class="cover-nav-side" data-cover-action="list" aria-label="返回备忘录">‹ 备忘录</button><h1 class="cover-nav-title"></h1><span></span></div>' +
        '<div class="cover-note-body"><h3 class="cover-note-title">' + escapeHtml(note.title) + '</h3>' + escapeHtml(note.body) + '</div>' +
      '</div>';
  }

  function pinTitle() {
    if (pinMode === 'setup') return pinPending ? '再次输入密码' : '设置密码';
    if (pinMode === 'change') return pinPending ? '再次输入新密码' : '设置新密码';
    return '此备忘录已锁定';
  }

  function pinSub() {
    if (pinError) return pinError;
    if (pinMode === 'setup' || pinMode === 'change') return '请输入四位数字密码';
    return '输入密码查看';
  }

  function syncPinView() {
    const titleEl = document.getElementById('coverPinTitle');
    const subEl = document.getElementById('coverPinSub');
    const dots = main ? main.querySelectorAll('.cover-pin-dot') : [];
    if (titleEl) titleEl.textContent = pinTitle();
    if (subEl) {
      subEl.textContent = pinSub();
      subEl.classList.toggle('is-error', Boolean(pinError));
    }
    dots.forEach(function (dot, idx) {
      dot.classList.toggle('is-on', idx < pinBuffer.length);
    });
  }

  function renderPin() {
    screen = 'pin';
    const dots = [0, 1, 2, 3].map(function (i) {
      return '<span class="cover-pin-dot' + (i < pinBuffer.length ? ' is-on' : '') + '"></span>';
    }).join('');
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'];
    const keyHtml = keys.map(function (key) {
      if (key === '') return '<span class="cover-key is-ghost" aria-hidden="true"></span>';
      if (key === 'del') return '<button type="button" class="cover-key is-ghost" data-cover-key="del" aria-label="删除">' + BACKSPACE_SVG + '</button>';
      return '<button type="button" class="cover-key" data-cover-key="' + key + '">' + key + '</button>';
    }).join('');
    const backAction = pinMode === 'change' ? 'cancel-change' : 'list';
    main.innerHTML =
      '<div class="cover-pin" id="coverPinPanel">' +
        '<div class="cover-nav" style="width:100%"><button type="button" class="cover-nav-side" data-cover-action="' + backAction + '" aria-label="返回备忘录">‹ 备忘录</button><span></span><span></span></div>' +
        '<div class="cover-pin-icon">' + LOCK_LG_SVG + '</div>' +
        '<h2 class="cover-pin-title" id="coverPinTitle">' + escapeHtml(pinTitle()) + '</h2>' +
        '<p class="cover-pin-sub' + (pinError ? ' is-error' : '') + '" id="coverPinSub" aria-live="polite">' + escapeHtml(pinSub()) + '</p>' +
        '<div class="cover-pin-dots" aria-hidden="true">' + dots + '</div>' +
        '<div class="cover-keys">' + keyHtml + '</div>' +
      '</div>';
  }

  function shakePin() {
    const panel = document.getElementById('coverPinPanel');
    if (!panel) return;
    panel.classList.remove('is-shake');
    void panel.offsetWidth;
    panel.classList.add('is-shake');
    global.setTimeout(function () {
      panel.classList.remove('is-shake');
    }, 400);
  }

  function openLockedFlow() {
    pinBuffer = '';
    pinPending = '';
    pinError = '';
    pinBusy = false;
    pinMode = hasPin() ? 'unlock' : 'setup';
    renderPin();
  }

  function finishUnlock() {
    sessionUnlocked = true;
    pinBuffer = '';
    pinPending = '';
    pinError = '';
    pinBusy = false;
    document.documentElement.classList.remove('cover-boot');
    setCoverVisible(false);
    const hint = document.getElementById('pwaInstallHint');
    if (hint) hint.hidden = true;
    if (splash) {
      splash.hidden = true;
      splash.classList.add('is-gone');
    }
  }

  function handlePinComplete(pin) {
    if (pinMode === 'setup' || pinMode === 'change') {
      if (!pinPending) {
        pinPending = pin;
        pinBuffer = '';
        pinError = '';
        pinBusy = false;
        syncPinView();
        return;
      }
      if (pinPending !== pin) {
        pinPending = '';
        pinBuffer = '';
        pinError = '两次输入不一致，请重新设置';
        shakePin();
        global.setTimeout(function () {
          pinBusy = false;
          syncPinView();
        }, 280);
        return;
      }
      hashPin(pin).then(function (digest) {
        writeStore({ pinHash: digest });
        pinPending = '';
        const wasChange = pinMode === 'change';
        finishUnlock();
        if (SpeakDeck.UI && SpeakDeck.UI.toast && wasChange) {
          SpeakDeck.UI.toast('已更新锁定密码', 'success');
        }
      });
      return;
    }

    hashPin(pin).then(function (digest) {
      if (digest === readStore().pinHash) {
        finishUnlock();
        return;
      }
      pinBuffer = '';
      pinError = '密码错误，请重试';
      shakePin();
      global.setTimeout(function () {
        pinBusy = false;
        syncPinView();
      }, 280);
    });
  }

  function onKey(key) {
    if (pinBusy) return;
    if (key === 'del') {
      if (!pinBuffer.length) return;
      pinBuffer = pinBuffer.slice(0, -1);
      syncPinView();
      return;
    }
    if (!/^\d$/.test(key) || pinBuffer.length >= 4) return;
    if (pinError) pinError = '';
    pinBuffer += key;
    syncPinView();
    if (pinBuffer.length === 4) {
      pinBusy = true;
      const pin = pinBuffer;
      global.setTimeout(function () {
        handlePinComplete(pin);
      }, 80);
    }
  }

  function onMainClick(evt) {
    const keyBtn = evt.target.closest('[data-cover-key]');
    if (keyBtn) {
      onKey(keyBtn.dataset.coverKey);
      return;
    }
    const actionBtn = evt.target.closest('[data-cover-action]');
    if (actionBtn) {
      const action = actionBtn.dataset.coverAction;
      if (action === 'list') {
        pinBuffer = '';
        pinPending = '';
        pinError = '';
        pinBusy = false;
        renderList();
      } else if (action === 'cancel-change') {
        pinBuffer = '';
        pinPending = '';
        pinError = '';
        pinBusy = false;
        finishUnlock();
      }
      return;
    }
    const noteBtn = evt.target.closest('[data-cover-note]');
    if (!noteBtn) return;
    const note = NOTES.filter(function (item) { return item.id === noteBtn.dataset.coverNote; })[0];
    if (!note) return;
    if (note.locked) {
      openLockedFlow();
      return;
    }
    renderNote(note);
  }

  function closeAppChrome() {
    if (SpeakDeck.Speech && SpeakDeck.Speech.stop) SpeakDeck.Speech.stop();
    if (SpeakDeck.UI && SpeakDeck.UI.closeAllModals) SpeakDeck.UI.closeAllModals();
  }

  function lock() {
    if (!camouflage) return;
    sessionUnlocked = false;
    pinBuffer = '';
    pinPending = '';
    pinError = '';
    pinBusy = false;
    pinMode = 'unlock';
    closeAppChrome();
    setCoverVisible(true);
    if (splash) {
      splash.hidden = true;
      splash.classList.add('is-gone');
    }
    renderList();
  }

  function startChangePin() {
    if (!camouflage) return;
    sessionUnlocked = true;
    pinBuffer = '';
    pinPending = '';
    pinError = '';
    pinBusy = false;
    pinMode = 'change';
    setCoverVisible(true);
    renderPin();
  }

  function onHide() {
    if (!camouflage) return;
    if (document.visibilityState === 'hidden') lock();
  }

  function bindPrivacy() {
    document.addEventListener('visibilitychange', onHide);
    global.addEventListener('pagehide', lock);
    global.addEventListener('freeze', lock);
  }

  function init() {
    camouflage = isCamouflageMode();
    root = document.getElementById('coverRoot');
    main = document.getElementById('coverMain');
    splash = document.getElementById('coverSplash');
    if (!camouflage) {
      document.documentElement.classList.remove('cover-boot');
      document.title = DESKTOP_TITLE;
      setThemeColor(DESKTOP_THEME);
      if (root) root.hidden = true;
      document.body.classList.remove('is-cover-visible', 'is-camouflage');
      return;
    }

    applyCamouflageChrome();
    if (!root || !main) return;
    sessionUnlocked = false;
    setCoverVisible(true);
    renderList();
    main.addEventListener('click', onMainClick);
    document.addEventListener('keydown', function (evt) {
      if (!root || root.hidden || screen !== 'pin') return;
      if (evt.key >= '0' && evt.key <= '9') {
        evt.preventDefault();
        onKey(evt.key);
      } else if (evt.key === 'Backspace') {
        evt.preventDefault();
        onKey('del');
      }
    });
    bindPrivacy();

    const delay = document.documentElement.classList.contains('cover-boot') ? 220 : 160;
    global.setTimeout(hideSplash, delay);
  }

  SpeakDeck.Cover = {
    init: init,
    lock: lock,
    unlock: finishUnlock,
    isLocked: function () {
      return camouflage && !sessionUnlocked;
    },
    isCamouflage: function () {
      return camouflage;
    },
    isShowing: function () {
      return Boolean(camouflage && root && !root.hidden);
    },
    isStandalone: isStandalone,
    isIosDevice: isIosDevice,
    changePin: startChangePin
  };
})(window);
