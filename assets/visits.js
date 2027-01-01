/* Privacy choices for Google Analytics (which runs inside Tag Manager) and Microsoft Clarity.
   This has to load before the Tag Manager lines on each page.
   Google Analytics counts visits. Clarity only starts after a visitor says yes.
   "No thanks" turns both off in that browser, so it's also how to leave your own visits out. */
(function () {
  var GOOGLE_ID = 'G-PNENSD6WZP', CLARITY_ID = '102euhcmc7u';
  var KEY = 'visit-choice', root = document.currentScript.src.replace(/assets\/visits\.js.*$/, '');
  var off = function (no) { window['ga-disable-' + GOOGLE_ID] = no; };

  // Only the real site counts, so previews and local copies never do
  if (!/^(www\.)?summithilldigital\.com$/.test(location.hostname)) return off(true);

  var choice = null, recording = false;
  try { choice = localStorage.getItem(KEY); } catch (e) {}
  if (!choice && navigator.globalPrivacyControl) choice = 'no';   // the browser already said no

  window.dataLayer = window.dataLayer || [];
  function consent() { dataLayer.push(arguments); }
  consent('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: choice === 'no' ? 'denied' : 'granted' });
  // Europe, the UK and Switzerland: no Google cookies until the visitor says yes
  consent('consent', 'default', { analytics_storage: choice === 'yes' ? 'granted' : 'denied', region: 'AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE IS LI NO GB CH'.split(' ') });

  function stopBoth() {
    off(true);
    document.cookie.split(';').forEach(function (c) {
      var n = c.split('=')[0].trim();
      if (/^(_ga|_clck|_clsk)/.test(n)) ['', '; domain=.summithilldigital.com'].forEach(function (d) { document.cookie = n + '=; max-age=0; path=/' + d; });
    });
  }

  function startClarity() {
    if (recording) return;
    recording = true;
    // The demos show back what people type, so hide everything on those pages
    if (/^\/demo\/./.test(location.pathname)) document.body.setAttribute('data-clarity-mask', 'true');
    window.clarity = window.clarity || function () { (window.clarity.q = window.clarity.q || []).push(arguments); };
    clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'granted' });
    var s = document.createElement('script'); s.async = true; s.src = 'https://www.clarity.ms/tag/' + CLARITY_ID; document.head.appendChild(s);
  }

  function choose(c) {
    var was = choice;
    choice = c;
    try { localStorage.setItem(KEY, c); } catch (e) {}
    if (c === 'no') { consent('consent', 'update', { analytics_storage: 'denied' }); stopBoth(); if (recording) location.reload(); return; }   // a fresh page is the sure way to end a recording
    if (was === 'no') return location.reload();   // start clean, so this visit counts
    consent('consent', 'update', { analytics_storage: 'granted' });
    startClarity();
  }

  if (choice === 'no') stopBoth();

  function ready() {
    if (choice === 'yes') startClarity();

    // The privacy page has its own buttons
    var buttons = document.querySelectorAll('[data-visits]');
    if (buttons.length) {
      var say = document.getElementById('visits-now');
      var tell = function () { say.textContent = choice === 'yes' ? 'Right now: you said yes to both.' : choice === 'no' ? 'Right now: both are off in this browser.' : 'Right now: visits are counted, and Clarity is off.'; };
      buttons.forEach(function (b) { b.addEventListener('click', function () { choose(b.getAttribute('data-visits')); tell(); }); });
      return tell();
    }

    // Ask once. The welcome tour and the single demos stay clear; the next page asks instead.
    if (choice || /^\/(welcome\/|teams\/|demo\/.)/.test(location.pathname)) return;
    var css = document.createElement('style');
    css.textContent = '.visits{position:fixed;left:16px;bottom:16px;z-index:60;box-sizing:border-box;width:min(400px,calc(100% - 32px));padding:20px 22px;background:#fff;color:#2b1b4d;border:2px solid #c9adff;border-radius:24px;box-shadow:0 18px 50px rgba(43,27,77,.25);font:400 1rem/1.5 Outfit,system-ui,sans-serif}.visits p{margin:0 0 14px}.visits div{display:flex;gap:10px}.visits button{flex:1;min-height:46px;border:2px solid #c9adff;border-radius:99px;background:#f7f2ff;color:inherit;font:inherit;font-weight:600;cursor:pointer}.visits button:hover{background:#ddff8f}';
    document.head.appendChild(css);
    var box = document.createElement('section');
    box.className = 'visits';
    box.setAttribute('aria-label', 'Your privacy choice');
    box.innerHTML = '<p>I count visits with Google Analytics. Can I also use Microsoft Clarity to record clicks and scrolling, so I can make this site easier to use? <a href="' + root + 'privacy/">How it works</a></p><div><button type="button" value="yes">Sure</button><button type="button" value="no">No thanks</button></div>';
    box.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { choose(b.value); box.remove(); } });
    document.body.appendChild(box);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready); else ready();
})();
