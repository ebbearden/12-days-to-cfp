/* CFP Countdown: helper for the page that holds the calendar's iframe.
   Load it on that page (in the CMS: a "Custom Script" block with this file's URL in the Script field).
   1. Sizes the calendar's iframe to fit its content at every screen width, so nothing is cut off and there is no inner scrollbar.
   2. Closes an opened card when someone taps anywhere on the page outside the calendar.
   3. Makes card links work on this page: add #day-5 (the number on the card) or #gameday to this page's address
      and the calendar scrolls into view with that card open. */
(function () {
  if (window.__cfp12Helper) return;
  window.__cfp12Helper = true;
  var frames = [];

  window.addEventListener('message', function (e) {
    if (!e.data || e.data.type !== 'cfp12:height' || !(e.data.height > 0)) return;
    var all = document.getElementsByTagName('iframe');
    for (var i = 0; i < all.length; i++) {
      if (all[i].contentWindow !== e.source) continue;
      all[i].style.height = Math.ceil(e.data.height) + 'px';
      if (frames.indexOf(all[i]) < 0) { frames.push(all[i]); whenLoaded(sendLink); }
    }
  });

  /* ---------- card links: pass this page's #day-5 / #gameday to the calendar, and scroll to what it opens ---------- */
  var LINK = /^#(?:day-?\d{1,2}|gameday)$/i;
  function sendLink() {
    if (!LINK.test(window.location.hash || '')) return;
    for (var i = 0; i < frames.length; i++) {
      try { frames[i].contentWindow.postMessage({ type: 'cfp12:open', hash: window.location.hash }, '*'); } catch (err) {}
    }
  }
  // wait for the page to finish loading (3 seconds at most), so what sits above the calendar has stopped moving
  function whenLoaded(fn) {
    if (document.readyState === 'complete') { fn(); return; }
    var done = false, once = function () { if (!done) { done = true; fn(); } };
    window.addEventListener('load', once);
    setTimeout(once, 3000);
  }
  window.addEventListener('hashchange', sendLink);

  // height of a header stuck to the top of the screen, so the card is not opened underneath it
  function topInset() {
    var inset = 0, el = document.elementFromPoint(window.innerWidth / 2, 2);
    for (; el && el !== document.documentElement; el = el.parentElement) {
      var pos = window.getComputedStyle(el).position;
      if (pos !== 'fixed' && pos !== 'sticky') continue;
      var b = el.getBoundingClientRect().bottom;
      if (b > 0 && b < window.innerHeight / 2) inset = Math.max(inset, b);
    }
    return inset;
  }
  // the calendar asks for a strip of its frame (top and height, in its own pixels) to be brought into view
  window.addEventListener('message', function (e) {
    var d = e.data;
    if (!d || d.type !== 'cfp12:show' || !(d.top >= 0) || !(d.height > 0)) return;
    for (var i = 0; i < frames.length; i++) {
      if (frames[i].contentWindow !== e.source) continue;
      var inset = topInset(), room = window.innerHeight - inset;
      var at = frames[i].getBoundingClientRect().top + frames[i].clientTop + d.top;   // where the strip's top is now
      var want = d.height + 24 <= room ? inset + (room - d.height) / 2 : inset + 12;   // centred if it fits, else from the top
      var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: Math.max(0, window.pageYOffset + at - want), behavior: still ? 'auto' : 'smooth' });
    }
  });

  document.addEventListener(window.PointerEvent ? 'pointerdown' : 'touchstart', function () {
    for (var i = 0; i < frames.length; i++) {
      try { frames[i].contentWindow.postMessage({ type: 'cfp12:close' }, '*'); } catch (err) {}
    }
  }, true);

  // This file may load before or after the calendar does, so ask for its height a few times.
  function ping() {
    var all = document.getElementsByTagName('iframe');
    for (var i = 0; i < all.length; i++) {
      try { all[i].contentWindow.postMessage({ type: 'cfp12:ping' }, '*'); } catch (err) {}
    }
  }
  ping();
  window.addEventListener('load', ping);
  var tries = 0;
  var timer = setInterval(function () { ping(); if (frames.length || ++tries >= 20) clearInterval(timer); }, 500);
})();
