(function (global) {
  'use strict';

  const SpeakDeck = (global.SpeakDeck = global.SpeakDeck || {});

  function escapeHtml(str) {
    return SpeakDeck.Utils ? SpeakDeck.Utils.escapeHtml(str) : String(str || '');
  }

  function getAccent(explicit) {
    if (explicit) return explicit;
    if (SpeakDeck.Store) {
      return SpeakDeck.Store.getState().prefs.accent || 'en-US';
    }
    return 'en-US';
  }

  function isUS(accent) {
    return getAccent(accent) !== 'en-GB';
  }

  function trimIpa(value) {
    return String(value || '').trim();
  }

  function primaryIpa(word, accent) {
    const us = trimIpa(word && word.ipaUs);
    const uk = trimIpa(word && word.ipaUk);
    if (isUS(accent)) return us || uk;
    return uk || us;
  }

  function secondaryIpa(word, accent) {
    const us = trimIpa(word && word.ipaUs);
    const uk = trimIpa(word && word.ipaUk);
    if (!us || !uk || us === uk) return '';
    return isUS(accent) ? uk : us;
  }

  function accentLabel(accent) {
    return isUS(accent) ? 'US' : 'UK';
  }

  function otherAccentLabel(accent) {
    return isUS(accent) ? 'UK' : 'US';
  }

  function renderBlock(word, options) {
    const opts = options || {};
    const accent = getAccent(opts.accent);
    const ipa = primaryIpa(word, accent);
    const other = secondaryIpa(word, accent);
    const syllables = String((word && word.syllables) || '').trim();
    const pos = String((word && word.pos) || '').trim();
    const note = String((word && word.pronNote) || '').trim();
    const compact = Boolean(opts.compact);
    const showIpa = opts.showIpa !== false;
    const showSyllables = opts.showSyllables !== false;
    const showNote = Boolean(opts.showNote) && note;
    const showPos = opts.showPos !== false && pos;

    if ((!ipa || !showIpa) && (!syllables || !showSyllables) && !showNote && !showPos) return '';

    const cls = 'pron-block' + (compact ? ' is-compact' : '');
    let html = '<div class="' + cls + '">';

    if (!compact && showPos) {
      html += '<span class="tag-pos">' + escapeHtml(pos) + '</span>';
    }

    if (showSyllables && syllables) {
      html +=
        '<p class="syllable-line" title="音节划分">' +
          escapeHtml(syllables) +
        '</p>';
    }

    if (showIpa && ipa) {
      html +=
        '<p class="ipa-line">' +
          '<span class="ipa-text" lang="en" translate="no">' + escapeHtml(ipa) + '</span>' +
          (other
            ? '<span class="ipa-badge" title="当前口音">' + accentLabel(accent) + '</span>'
            : '') +
        '</p>';
      if (other && !compact) {
        html +=
          '<p class="ipa-alt">' +
            '<span class="ipa-badge is-muted">' + otherAccentLabel(accent) + '</span>' +
            '<span class="ipa-text" lang="en" translate="no">' + escapeHtml(other) + '</span>' +
          '</p>';
      } else if (other && compact) {
        html +=
          '<p class="ipa-alt is-inline">' +
            otherAccentLabel(accent) + ' ' +
            '<span class="ipa-text" lang="en" translate="no">' + escapeHtml(other) + '</span>' +
          '</p>';
      }
    }

    if (compact && showPos) {
      html += '<span class="tag-pos is-inline">' + escapeHtml(pos) + '</span>';
    }

    if (showNote) {
      html += '<p class="pron-note">' + escapeHtml(note) + '</p>';
    }

    html += '</div>';
    return html;
  }

  SpeakDeck.Pron = {
    getAccent: getAccent,
    isUS: isUS,
    primaryIpa: primaryIpa,
    secondaryIpa: secondaryIpa,
    renderBlock: renderBlock
  };
})(window);
