// ==UserScript==
// @name         Messenger taskbar badge
// @namespace    https://github.com/kpontussvensson
// @version      1.0
// @homepageURL  https://github.com/kpontussvensson/userscripts
// @updateURL    https://raw.githubusercontent.com/kpontussvensson/userscripts/main/messenger-badge.user.js
// @downloadURL  https://raw.githubusercontent.com/kpontussvensson/userscripts/main/messenger-badge.user.js
// @description  Visar antal olästa meddelanden på Messenger-appens ikon i taskbaren
// @match        https://www.messenger.com/*
// @match        https://www.facebook.com/messages*
// @grant        none
// @noframes
// ==/UserScript==
(() => {
  let lastUnread = 0, shown = null;
  const set = v => {
    if (v === shown) return;
    shown = v;
    const p = v === null ? navigator.clearAppBadge()
            : v === 'dot' ? navigator.setAppBadge()
            : navigator.setAppBadge(v);
    p.catch(console.error);
  };
  setInterval(() => {
    const t = document.title;
    const m = t.match(/\((\d+)\+?\)/);
    if (m && Number(m[1]) > 0) {
      lastUnread = Date.now();
      set(Number(m[1]));
    } else if (/messaged you|sent you|skickade|skickat/i.test(t)) {
      lastUnread = Date.now();
      if (typeof shown !== 'number') set('dot');
    } else if (Date.now() - lastUnread > 5000) {
      set(null);
    }
  }, 1000);
})();
