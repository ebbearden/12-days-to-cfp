/* 12 Days to CFP: helper for the page that holds the calendar's iframe.
   Load it on that page (in the CMS: a "Custom Script" block with this file's URL in the Script field).
   1. Sizes the calendar's iframe to fit its content at every screen width, so nothing is cut off and there is no inner scrollbar.
   2. Closes an opened card when someone taps anywhere on the page outside the calendar. */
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
      if (frames.indexOf(all[i]) < 0) frames.push(all[i]);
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
