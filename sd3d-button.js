(function () {
  if (window.__sd3d) return;
  window.__sd3d = true;
  var VIEWER = window.SD3D_URL || 'https://nikitashevchik.github.io/shevdesk-3d/';
  var PARSE = window.SD3D_PARSE;

  function parse(title) {
    var t = title.toLowerCase();
    if (/zero|bamboo|бамбук|stand|dock|shelf|magsafe|wrist/.test(t)) return null;
    var hasPad = /коврик|pad/.test(t), hasCoaster = /подставк|coaster/.test(t);
    var kind = hasPad && hasCoaster ? 'bundle' : hasPad ? 'pad' : hasCoaster ? 'coasters' : null;
    if (!kind) return null;
    var m = title.match(/(\d{2,3})\s*[×xх*]\s*(\d{2,3})/i);
    var color = /розов/.test(t) ? 'pink' : /белоснеж|белый/.test(t) ? 'white' : /светл|мрамор/.test(t) ? 'light' : 'dark';
    return { kind: kind, w: m ? +m[1] : 80, h: m ? +m[2] : 40, color: color };
  }

  var css = document.createElement('style');
  css.textContent =
    '.sd3d-btn{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;max-width:360px;margin:12px 0 0;padding:13px 18px;border:1px solid #111;border-radius:10px;background:#fff;color:#111;font-family:inherit;font-size:15px;font-weight:500;line-height:1.2;cursor:pointer;transition:background .2s,color .2s}' +
    '.sd3d-btn:hover{background:#111;color:#fff}' +
    '.sd3d-btn svg{width:18px;height:18px;flex:none}' +
    '.sd3d-modal{position:fixed;inset:0;z-index:2147483000;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity .25s}' +
    '.sd3d-modal.is-on{opacity:1}' +
    '.sd3d-modal iframe{width:min(1200px,94vw);height:min(760px,88vh);border:0;border-radius:16px;background:#eee;box-shadow:0 20px 60px rgba(0,0,0,.35)}' +
    '@media (max-width:760px){.sd3d-modal iframe{width:100vw;height:100%;border-radius:0}}';
  document.head.appendChild(css);

  var ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 2 3 7v10l9 5 9-5V7z"/><path d="m3 7 9 5 9-5M12 12v10"/></svg>';

  function open(p, title) {
    var q = 'embed=1&kind=' + p.kind + '&w=' + p.w + '&h=' + p.h + '&color=' + p.color + '&t=' + encodeURIComponent(title);
    var m = document.createElement('div');
    m.className = 'sd3d-modal';
    m.innerHTML = '<iframe allow="fullscreen" title="3D-просмотр"></iframe>';
    m.querySelector('iframe').src = VIEWER + '?' + q;
    var prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    function close() {
      m.classList.remove('is-on');
      document.documentElement.style.overflow = prevOverflow;
      window.removeEventListener('message', onMsg);
      document.removeEventListener('keydown', onKey);
      setTimeout(function () { m.remove(); }, 250);
    }
    function onMsg(e) { if (e.data && e.data.sd3d === 'close') close(); }
    function onKey(e) { if (e.key === 'Escape') close(); }
    m.addEventListener('click', function (e) { if (e.target === m) close(); });
    window.addEventListener('message', onMsg);
    document.addEventListener('keydown', onKey);
    document.body.appendChild(m);
    requestAnimationFrame(function () { m.classList.add('is-on'); });
  }

  function scan() {
    var names = document.querySelectorAll('.t-store__product-popup .js-store-prod-name, .t-store__product-snippet .js-store-prod-name, .t-popup_show .js-store-prod-name');
    Array.prototype.forEach.call(names, function (nameEl) {
      if (nameEl.closest('.t-store__card')) return;
      var box = nameEl.closest('.js-store-product') || nameEl.closest('.t-popup') || nameEl.parentElement;
      var title = (nameEl.textContent || '').trim();
      var existing = box.querySelector('.sd3d-btn');
      if (existing && existing.dataset.title === title) return;
      if (existing) existing.remove();
      var p = PARSE ? PARSE(title) : parse(title);
      if (!p) return;
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'sd3d-btn';
      b.dataset.title = title;
      b.innerHTML = ICON + '<span>Посмотреть на столе в 3D</span>';
      b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); open(p, title); });
      var anchor = box.querySelector('.js-store-buttons-wrapper, .t-store__prod-popup__btn-wrapper, .t-store__card__btns-wrapper');
      if (anchor) anchor.parentNode.insertBefore(b, anchor.nextSibling);
      else nameEl.parentNode.insertBefore(b, nameEl.nextSibling);
    });
  }

  var queued = false;
  new MutationObserver(function () {
    if (queued) return;
    queued = true;
    setTimeout(function () { queued = false; scan(); }, 120);
  }).observe(document.documentElement, { childList: true, subtree: true });
  scan();
})();
