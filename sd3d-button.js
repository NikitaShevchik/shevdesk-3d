(function () {
  if (window.__sd3d) return;
  window.__sd3d = true;
  var VIEWER = window.SD3D_URL || 'https://nikitashevchik.github.io/shevdesk-3d/';
  var PARSE = window.SD3D_PARSE;

  function parse(title) {
    var t = title.toLowerCase();
    function solo(kind, wood) { return { kind: kind, w: 80, h: 40, color: 'light', wood: wood }; }
    if (/zero/.test(t)) return null;
    if (/wrist/.test(t)) return solo('wrist');
    if (/shelf/.test(t)) return solo('shelf');
    if (/dock/.test(t)) return solo(/black|чёрн|черн/.test(t) ? 'dockblack' : 'dock');
    if (/ipad/.test(t)) return solo('ipadstand', /bamboo|бамбук/.test(t) ? 'bamboo' : 'walnut');
    if (/laptop/.test(t)) return solo('laptopstand', /клен|клён|maple/.test(t) ? 'maple' : 'walnut');
    if (/monitor/.test(t)) return solo('monitorstand');
    if (/magsafe|магсейф/.test(t)) return solo('magsafe', /клен|клён|maple/.test(t) ? 'maple' : 'walnut');
    var bam = /bamboo|бамбук/.test(t) && !/stand|ipad|magsafe/.test(t);
    var isBamboo = bam && /набор|bundle/.test(t);
    var bambooOne = bam && !isBamboo && /подставк|coaster/.test(t) && !/коврик/.test(t);
    if (bambooOne) return { kind: 'bamboo1', w: 80, h: 40, color: 'light' };
    if (!isBamboo && /zero|bamboo|бамбук|stand|dock|shelf|magsafe|wrist/.test(t)) return null;
    var hasPad = /коврик|pad/.test(t), hasCoaster = /подставк|coaster/.test(t);
    var kind = isBamboo ? 'bamboo' : hasPad && hasCoaster ? 'bundle' : hasPad ? 'pad' : hasCoaster ? 'coasters' : null;
    if (!kind) return null;
    var m = title.match(/(\d{2,3})\s*[×xх*]\s*(\d{2,3})/i);
    var color = /розов/.test(t) ? 'pink' : /белоснеж|белый/.test(t) ? 'white' : /светл|мрамор/.test(t) ? 'light' : 'dark';
    return { kind: kind, w: m ? +m[1] : 80, h: m ? +m[2] : 40, color: color };
  }

  var css = document.createElement('style');
  css.textContent =
    '.sd3d-btn{display:flex!important;box-sizing:border-box!important;align-items:center;justify-content:center;gap:8px;width:100%;max-width:360px;min-height:45px;margin:12px 0 0;padding:0 18px!important;border:1px solid var(--sd3d-c,#262626)!important;border-radius:5px;background:#fff!important;color:var(--sd3d-c,#262626)!important;font-family:Comfortaa,Arial,sans-serif;font-size:14px;font-weight:700;line-height:1.2;cursor:pointer;transition:background .2s,color .2s}' +
    '.sd3d-btn:hover{background:var(--sd3d-c,#262626)!important;color:#fff!important}' +
    '.sd3d-btn svg{width:18px;height:18px;flex:none}' +
    '.sd3d-btn{position:relative!important;overflow:visible!important}' +
    '.sd3d-btn::after{content:"NEW";position:absolute;top:-9px;right:-9px;padding:4px 8px 3px;border-radius:999px;background:#e5322d;color:#fff;font:700 10px/1 Comfortaa,Arial,sans-serif;letter-spacing:.06em;box-shadow:0 3px 10px rgba(229,50,45,.35);pointer-events:none}' +
    '.sd3d-modal{position:fixed;inset:0;z-index:2147483000;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity .25s}' +
    '.sd3d-modal.is-on{opacity:1}' +
    '.sd3d-modal:focus{outline:none}' +
    '.sd3d-modal iframe{width:min(1200px,94vw);height:min(760px,88vh);border:0;border-radius:16px;background:#eee;box-shadow:0 20px 60px rgba(0,0,0,.35)}' +
    '@media (max-width:760px){.sd3d-modal iframe{width:100vw;height:100%;border-radius:0}}';
  document.head.appendChild(css);

  var ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 2 3 7v10l9 5 9-5V7z"/><path d="m3 7 9 5 9-5M12 12v10"/></svg>';

  function open(p, title, trigger) {
    var q = 'embed=1&kind=' + p.kind + '&w=' + p.w + '&h=' + p.h + '&color=' + p.color + (p.wood ? '&wood=' + p.wood : '') + '&t=' + encodeURIComponent(title);
    var m = document.createElement('div');
    m.className = 'sd3d-modal';
    m.tabIndex = -1;
    m.setAttribute('role', 'dialog');
    m.setAttribute('aria-modal', 'true');
    m.setAttribute('aria-label', '3D-просмотр: ' + title);
    m.innerHTML = '<iframe allow="fullscreen" title="3D-просмотр"></iframe>';
    var frame = m.querySelector('iframe');
    frame.src = VIEWER + '?' + q;
    var prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    function close() {
      m.classList.remove('is-on');
      document.documentElement.style.overflow = prevOverflow;
      window.removeEventListener('message', onMsg);
      document.removeEventListener('keydown', onKey);
      if (trigger && trigger.isConnected) trigger.focus({ preventScroll: true });
      setTimeout(function () { m.remove(); }, 250);
    }
    function onMsg(e) { if (e.source === frame.contentWindow && e.data && e.data.sd3d === 'close') close(); }
    function onKey(e) { if (e.key === 'Escape') close(); }
    m.addEventListener('click', function (e) { if (e.target === m) close(); });
    window.addEventListener('message', onMsg);
    document.addEventListener('keydown', onKey);
    document.body.appendChild(m);
    m.focus({ preventScroll: true });
    requestAnimationFrame(function () { m.classList.add('is-on'); });
  }

  function match(b, box) {
    var ref = box.querySelector('.t-store__prod-popup__btn, .js-store-prod-btn, .t-btn');
    if (!ref) return;
    var cs = getComputedStyle(ref), txt = ref.querySelector('.t-store__prod-popup__btn-txt, td, span') || ref, ct = getComputedStyle(txt);
    var bg = cs.backgroundColor && cs.backgroundColor !== 'rgba(0, 0, 0, 0)' ? cs.backgroundColor : '#262626';
    b.style.fontFamily = ct.fontFamily;
    b.style.fontSize = ct.fontSize;
    b.style.fontWeight = ct.fontWeight;
    b.style.borderRadius = cs.borderRadius;
    b.style.minHeight = cs.height;
    b.style.setProperty('--sd3d-c', bg);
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
      b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); open(p, title, b); });
      var anchor = box.querySelector('.js-store-buttons-wrapper, .t-store__prod-popup__btn-wrapper, .t-store__card__btns-wrapper');
      if (anchor) anchor.parentNode.insertBefore(b, anchor.nextSibling);
      else nameEl.parentNode.insertBefore(b, nameEl.nextSibling);
      match(b, box);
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
