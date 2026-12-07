/* Cullen Studios web-demo Share button (game-agnostic: copy as it is; recipe: web-demos/BRIEF.md "Share button" in the vibe-coding hub).
   One tap opens the phone's own share sheet (navigator.share). Where there is none, the same button copies the link and shows a small "Link copied" note;
   if copying fails too, a box shows the link to copy by hand. Never an alert. A cancelled share is not an error.
   Needs stack.js first (events go through DemoStack: share_clicked {from}, share_done {how: native | copy}).
   Settings (the same block as stack.js): GAME_NAME, SHARE_URL ('https://<slug>.thecullenstudios.com/'), SHARE_TEXT_PRE, SHARE_TEXT_LIVE, APPSTORE_URL (set = the launched wording).
   Use:  CSShare.config(settings);  CSShare.go('landing', hostElementForTheNote);  CSShare.icon  (an inline SVG string)
   The note takes its colours from CSS variables on its host: --sh-bg, --sh-ink, --sh-line, --sh-acc, --sh-font, --sh-r (all have defaults). */
(function (w) {
  'use strict';
  var C = {}, timer = null;
  var css = '.cs-note{position:fixed;left:50%;top:max(14px,env(safe-area-inset-top));transform:translateX(-50%);z-index:99999;max-width:min(92vw,420px);box-sizing:border-box;padding:11px 18px 10px;background:var(--sh-bg,#1A1440);color:var(--sh-ink,#F4F1FF);border:3px solid var(--sh-line,#B9A6FF);border-radius:var(--sh-r,18px);box-shadow:0 6px 0 rgba(0,0,0,.4);font:800 15px/1.35 var(--sh-font,Nunito,system-ui,sans-serif);text-align:center}' +
    '.cs-note b{color:var(--sh-acc,#FFD23F)}.cs-box{top:auto;bottom:max(18px,env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:8px;text-align:left;width:min(92vw,420px)}.cs-box input{width:100%;box-sizing:border-box;height:44px;padding:0 12px;border:3px solid var(--sh-line,#B9A6FF);border-radius:var(--sh-r,12px);background:#fff;color:#1A1440;font:700 14px/1 var(--sh-font,Nunito,system-ui,sans-serif);user-select:text;-webkit-user-select:text}' +
    '.cs-box button{align-self:flex-end;min-height:44px;padding:0 18px;border:0;border-radius:var(--sh-r,999px);background:var(--sh-acc,#FFD23F);color:#1A1440;font:800 15px var(--sh-font,Nunito,system-ui,sans-serif);cursor:pointer}';
  function style() { if (document.getElementById('cs-share-css')) return; var s = document.createElement('style'); s.id = 'cs-share-css'; s.textContent = css; (document.head || document.documentElement).appendChild(s); }
  function T(n, p) { try { if (w.DemoStack) w.DemoStack.track(n, p || {}); } catch (e) {} }
  function config(s) { C = s || {}; return api; }
  function url(from) { return (C.SHARE_URL || (location.origin + '/')) + '?utm_source=share_' + encodeURIComponent(from) + '&utm_medium=share'; }
  function words() { var live = !!C.APPSTORE_URL, g = C.GAME_NAME || document.title; return { title: g, text: (live ? C.SHARE_TEXT_LIVE : C.SHARE_TEXT_PRE) || ('Play ' + g + ' free in your browser.') }; }
  function clear() { var o = document.querySelectorAll('.cs-note'); for (var i = 0; i < o.length; i++) o[i].parentNode.removeChild(o[i]); if (timer) { clearTimeout(timer); timer = null; } }
  function note(msg, host) { style(); clear(); var n = document.createElement('div'); n.className = 'cs-note'; n.setAttribute('role', 'status'); n.textContent = msg; (host || document.body).appendChild(n); timer = setTimeout(clear, 2600); }
  function manual(u, host) {
    style(); clear(); var n = document.createElement('div'); n.className = 'cs-note cs-box'; n.setAttribute('role', 'dialog'); n.setAttribute('aria-label', 'Copy the link');
    var l = document.createElement('div'); l.textContent = 'Copy this link to share'; var i = document.createElement('input'); i.readOnly = true; i.value = u; i.setAttribute('aria-label', 'Link');
    var b = document.createElement('button'); b.type = 'button'; b.textContent = 'Done'; b.onclick = clear; i.onfocus = function () { i.select(); };
    n.appendChild(l); n.appendChild(i); n.appendChild(b); (host || document.body).appendChild(n); try { i.focus(); i.select(); i.scrollLeft = 0; } catch (e) {}
    var off = function (ev) { if ((ev.type === 'keydown' && ev.key === 'Escape') || (ev.type === 'pointerdown' && !n.contains(ev.target))) { clear(); document.removeEventListener('keydown', off, true); document.removeEventListener('pointerdown', off, true); } };
    setTimeout(function () { document.addEventListener('keydown', off, true); document.addEventListener('pointerdown', off, true); }, 50);
  }
  function copy(u, from, host) {
    var p; try { p = (navigator.clipboard && navigator.clipboard.writeText) ? navigator.clipboard.writeText(u) : Promise.reject(new Error('no clipboard')); } catch (e) { p = Promise.reject(e); }
    return p.then(function () { T('share_done', { how: 'copy', from: from }); note('Link copied', host); }, function () { manual(u, host); });
  }
  function go(from, host) {
    T('share_clicked', { from: from });
    var u = url(from), d = words(); d.url = u;
    try {
      if (navigator.share) return navigator.share(d).then(function () { T('share_done', { how: 'native', from: from }); }, function (e) { if (e && e.name === 'AbortError') return; return copy(u, from, host); });
    } catch (e) {}
    return copy(u, from, host);
  }
  var icon = '<svg class="cs-ic" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false" style="flex:none;vertical-align:-3px"><path d="M12 3v12M7.5 7.5 12 3l4.5 4.5M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var api = w.CSShare = { config: config, go: go, icon: icon, url: url, words: words };
})(window);
