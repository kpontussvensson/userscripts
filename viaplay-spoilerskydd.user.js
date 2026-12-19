// ==UserScript==
// @name         Viaplay Sport – spoilerskydd
// @namespace    https://github.com/kpontussvensson
// @version      3.0
// @homepageURL  https://github.com/kpontussvensson/userscripts
// @updateURL    https://raw.githubusercontent.com/kpontussvensson/userscripts/main/viaplay-spoilerskydd.user.js
// @downloadURL  https://raw.githubusercontent.com/kpontussvensson/userscripts/main/viaplay-spoilerskydd.user.js
// @description  Stoppar autoplay av förhandsvideon på viaplay.se/sport och visar thumbnailen i stället
// @match        https://viaplay.se/*
// @match        https://www.viaplay.se/*
// @run-at       document-start
// @grant        none
// ==/UserScript==

(() => {
  'use strict';

  // Sidor där skyddet ska gälla. Själva spelarsidan (när du klickar "Live"/"Från början")
  // lämnas orörd.
  const isProtectedPage = () => {
    const p = location.pathname;
    return p.startsWith('/sport') && !p.includes('/player');
  };

  // Viaplays CSS-moduler har hash i klassnamnen (t.ex. AutoPlayerWrapper_bgImage__68l1T),
  // så vi matchar bara på prefixet för att klara nya byggen.
  const SEL_CONTAINER = '[class*="AutoPlayerWrapper_playerContainer"]';
  const SEL_BG = '[class*="AutoPlayerWrapper_bgImage"]';

  const ACTIVE_CLASS = 'vss-active';
  const HIDDEN_CLASS = 'vss-hidden';
  const THUMB_CLASS = 'vss-thumb';

  const style = document.createElement('style');
  style.textContent = `
    /* Göm all video direkt, innan den hinner visa ställningen */
    html.${ACTIVE_CLASS} video,
    html.${ACTIVE_CLASS} .${HIDDEN_CLASS} {
      visibility: hidden !important;
      opacity: 0 !important;
    }
    /* Vår egen kopia av thumbnailen, längst bak i spelarrutan */
    .${THUMB_CLASS} {
      position: absolute; inset: 0;
      background-size: cover; background-position: center; background-repeat: no-repeat;
      border-radius: inherit;
      pointer-events: none;
    }
    html:not(.${ACTIVE_CLASS}) .${THUMB_CLASS} { display: none; }
  `;
  (document.head || document.documentElement).appendChild(style);

  // Spara thumbnail-adressen så länge Viaplay har den i DOM:en,
  // och lägg in vår egen kopia som ligger kvar även när videon tar över.
  function handleContainer(pc) {
    const bg = pc.querySelector(':scope > ' + SEL_BG);
    const url = bg && bg.style.backgroundImage;
    if (url && url !== 'none') pc.dataset.vssBg = url;
    if (!pc.dataset.vssBg) return;

    let thumb = pc.querySelector(':scope > .' + THUMB_CLASS);
    if (!thumb) {
      thumb = document.createElement('div');
      thumb.className = THUMB_CLASS;
      pc.insertBefore(thumb, pc.firstChild);
      if (getComputedStyle(pc).position === 'static') pc.style.position = 'relative';
    }
    if (thumb.style.backgroundImage !== pc.dataset.vssBg) {
      thumb.style.backgroundImage = pc.dataset.vssBg;
    }
  }

  function stopVideo(video) {
    if (!isProtectedPage()) return;
    try {
      video.muted = true;
      video.pause();
    } catch (_) {}
  }

  function guard(video) {
    if (video.dataset.vssGuarded) return;
    video.dataset.vssGuarded = '1';
    video.autoplay = false;
    // Viaplay försöker starta videon igen, så varje försök stoppas
    video.addEventListener('play', () => stopVideo(video), true);
    video.addEventListener('playing', () => stopVideo(video), true);
  }

  // Göm hela videons omslag (direkt barn till spelarrutan) så att dess svarta
  // bakgrund inte täcker thumbnailen.
  function hideVideoWrapper(video) {
    const pc = video.closest(SEL_CONTAINER);
    if (!pc) return;
    let el = video;
    while (el.parentElement && el.parentElement !== pc) el = el.parentElement;
    if (el.parentElement === pc) el.classList.add(HIDDEN_CLASS);
  }

  function scan() {
    const active = isProtectedPage();
    document.documentElement.classList.toggle(ACTIVE_CLASS, active);
    if (!active) return;

    document.querySelectorAll(SEL_CONTAINER).forEach(handleContainer);
    document.querySelectorAll('video').forEach((v) => {
      guard(v);
      if (!v.paused) stopVideo(v);
      hideVideoWrapper(v);
    });
  }

  let queued = false;
  const queueScan = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; scan(); });
  };

  new MutationObserver(queueScan).observe(document.documentElement, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['style', 'class'],
  });
  setInterval(scan, 1000); // fångar navigering inom sajten (SPA)
  scan();
})();
