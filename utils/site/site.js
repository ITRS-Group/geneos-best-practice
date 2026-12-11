// Behavior of the site: settings menu, contents drawer, search, copy buttons
// and the highlight in the "On this page" list. The theme, font and drawer
// state are set before the page is drawn by a small script in each page.
(function () {
  'use strict';
  var doc = document;
  var root = doc.documentElement;
  var store = {
    get: function (key) { try { return localStorage.getItem(key); } catch (e) { return null; } },
    set: function (key, value) { try { localStorage.setItem(key, value); } catch (e) { /* private mode */ } },
  };
  var wide = window.matchMedia('(min-width: 1000px)');
  var dark = window.matchMedia('(prefers-color-scheme: dark)');

  // ---- Theme and font
  function applyTheme(pref) {
    root.dataset.themePref = pref;
    root.dataset.theme = pref === 'dark' || (pref === 'system' && dark.matches) ? 'dark' : 'light';
  }
  function applyFont(font) { root.dataset.font = font; }
  if (dark.addEventListener) {
    dark.addEventListener('change', function () { if ((root.dataset.themePref || 'system') === 'system') applyTheme('system'); });
  }

  var menu = doc.getElementById('settings');
  var menuButton = doc.getElementById('settings-open');
  function markPressed() {
    if (!menu) return;
    var current = { theme: root.dataset.themePref || 'system', font: root.dataset.font || 'barlow' };
    menu.querySelectorAll('[data-setting]').forEach(function (group) {
      var value = current[group.dataset.setting];
      group.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.value === value)); });
    });
  }
  function closeMenu() {
    if (!menu || menu.hidden) return;
    menu.hidden = true;
    menuButton.setAttribute('aria-expanded', 'false');
  }
  if (menu && menuButton) {
    markPressed();
    menuButton.addEventListener('click', function (event) {
      event.stopPropagation();
      var open = menu.hidden;
      menu.hidden = !open;
      menuButton.setAttribute('aria-expanded', String(open));
    });
    menu.addEventListener('click', function (event) {
      event.stopPropagation();
      var button = event.target.closest('button[data-value]');
      if (!button) return;
      var setting = button.parentElement.dataset.setting;
      if (setting === 'theme') { store.set('gbp-theme', button.dataset.value); applyTheme(button.dataset.value); }
      if (setting === 'font') { store.set('gbp-font', button.dataset.value); applyFont(button.dataset.value); }
      markPressed();
    });
    doc.addEventListener('click', closeMenu);
  }

  // ---- Contents drawer. Wide screens: open unless the reader closed it (remembered).
  // Narrow screens: closed unless the reader opened it (not remembered).
  var toggle = doc.getElementById('drawer-toggle');
  var scrim = doc.getElementById('scrim');
  function drawerOpen() {
    return wide.matches ? !root.classList.contains('drawer-closed') : root.classList.contains('drawer-shown');
  }
  function showDrawer(open) {
    if (wide.matches) {
      root.classList.toggle('drawer-closed', !open);
      store.set('gbp-drawer', open ? 'open' : 'closed');
    } else {
      root.classList.toggle('drawer-shown', open);
    }
    sync();
  }
  function sync() {
    if (!toggle) return;
    var open = drawerOpen();
    toggle.setAttribute('aria-expanded', String(open));
    if (scrim) scrim.hidden = wide.matches || !open;
  }
  if (toggle) {
    toggle.addEventListener('click', function () { showDrawer(!drawerOpen()); });
    if (scrim) scrim.addEventListener('click', function () { showDrawer(false); });
    var change = function () {
      root.classList.remove('drawer-shown');
      root.classList.toggle('drawer-closed', wide.matches && store.get('gbp-drawer') === 'closed');
      sync();
    };
    if (wide.addEventListener) wide.addEventListener('change', change);
    // On a narrow screen, choosing another section opens its first chapter, and the drawer
    // stays open on that page so that the reader can choose a chapter. Choosing a chapter,
    // or clicking away from the drawer, closes it.
    doc.querySelectorAll('#drawer a.sec-link').forEach(function (link) {
      link.addEventListener('click', function () {
        if (!wide.matches) { try { sessionStorage.setItem('gbp-keep', '1'); } catch (e) { /* private mode */ } }
      });
    });
    sync();
  }

  doc.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
      closeMenu();
      if (toggle && !wide.matches && drawerOpen()) showDrawer(false);
    }
  });

  // ---- Search (Pagefind, loaded on first use)
  var dialog = doc.getElementById('search-dialog');
  var searchButton = doc.getElementById('search-open');
  var searchReady = false;
  function siteRoot() {
    var meta = doc.querySelector('meta[name="site-root"]');
    return new URL(meta ? meta.content : './', location.href).href;
  }
  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var s = doc.createElement('script');
      s.src = src; s.onload = resolve; s.onerror = reject;
      doc.head.appendChild(s);
    });
  }
  function openSearch() {
    if (!dialog || !dialog.showModal) return;
    if (!dialog.open) dialog.showModal();
    if (!searchReady) {
      searchReady = true;
      var base = siteRoot() + 'pagefind/';
      var css = doc.createElement('link');
      css.rel = 'stylesheet'; css.href = base + 'pagefind-ui.css';
      doc.head.appendChild(css);
      loadScript(base + 'pagefind-ui.js').then(function () {
        new window.PagefindUI({ element: '#search', showSubResults: true, showImages: false, resetStyles: false, translations: { placeholder: 'Search the guide' } });
        focusSearch();
      }).catch(function () {
        doc.getElementById('search').textContent = 'Search is not available in this copy of the site.';
      });
    } else {
      focusSearch();
    }
  }
  function focusSearch() {
    var input = doc.querySelector('#search .pagefind-ui__search-input');
    if (input) input.focus();
  }
  if (searchButton) searchButton.addEventListener('click', openSearch);
  if (dialog) {
    var close = doc.getElementById('search-close');
    if (close) close.addEventListener('click', function () { dialog.close(); });
    dialog.addEventListener('click', function (event) { if (event.target === dialog) dialog.close(); });
  }
  doc.addEventListener('keydown', function (event) {
    var typing = /^(INPUT|TEXTAREA|SELECT)$/.test(doc.activeElement && doc.activeElement.tagName);
    if ((event.key === '/' && !typing) || ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k')) {
      event.preventDefault();
      openSearch();
    }
  });

  // ---- Copy buttons on code blocks
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (resolve, reject) {
      var area = doc.createElement('textarea');
      area.value = text; area.setAttribute('readonly', ''); area.style.position = 'fixed'; area.style.opacity = '0';
      doc.body.appendChild(area); area.select();
      try { doc.execCommand('copy') ? resolve() : reject(); } catch (e) { reject(e); } finally { doc.body.removeChild(area); }
    });
  }
  var copyIcon = '<svg class="icon" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" fill="currentColor"><path d="M0 6.75C0 5.78.78 5 1.75 5h1.5v1.5h-1.5a.25.25 0 0 0-.25.25v7.5c0 .14.11.25.25.25h7.5a.25.25 0 0 0 .25-.25v-1.5H11v1.5A1.75 1.75 0 0 1 9.25 16h-7.5A1.75 1.75 0 0 1 0 14.25v-7.5ZM5 1.75C5 .78 5.78 0 6.75 0h7.5C15.22 0 16 .78 16 1.75v7.5A1.75 1.75 0 0 1 14.25 11h-7.5A1.75 1.75 0 0 1 5 9.25v-7.5Zm1.75-.25a.25.25 0 0 0-.25.25v7.5c0 .14.11.25.25.25h7.5a.25.25 0 0 0 .25-.25v-7.5a.25.25 0 0 0-.25-.25h-7.5Z"/></svg>';
  var checkIcon = '<svg class="icon" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" fill="currentColor"><path d="M13.78 4.22a.75.75 0 0 1 0 1.06l-7.25 7.25a.75.75 0 0 1-1.06 0L2.22 9.28a.75.75 0 0 1 1.06-1.06L6 10.94l6.72-6.72a.75.75 0 0 1 1.06 0Z"/></svg>';
  doc.querySelectorAll('.markdown-body pre[data-copy="yes"]').forEach(function (pre) {
    var wrap = doc.createElement('div');
    wrap.className = 'code-block';
    pre.parentNode.insertBefore(wrap, pre);
    wrap.appendChild(pre);
    var button = doc.createElement('button');
    button.type = 'button';
    button.className = 'copy-btn';
    button.innerHTML = copyIcon + '<span>Copy</span>';
    button.setAttribute('aria-label', 'Copy this code block');
    if (pre.hasAttribute('data-copy-text')) button.title = 'Copies the commands, without the prompts and the output';
    var timer;
    button.addEventListener('click', function () {
      var code = pre.querySelector('code') || pre;
      // A shell block with prompts has its commands in data-copy-text: no prompts, no output.
      var text = pre.hasAttribute('data-copy-text') ? pre.getAttribute('data-copy-text') : code.textContent.replace(/\n$/, '');
      copyText(text).then(function () {
        button.dataset.state = 'copied';
        button.innerHTML = checkIcon + '<span>Copied</span>';
      }, function () {
        button.innerHTML = copyIcon + '<span>Press Ctrl+C</span>';
        var range = doc.createRange(); range.selectNodeContents(code);
        var selection = getSelection(); selection.removeAllRanges(); selection.addRange(range);
      });
      clearTimeout(timer);
      timer = setTimeout(function () { delete button.dataset.state; button.innerHTML = copyIcon + '<span>Copy</span>'; }, 2000);
    });
    wrap.appendChild(button);
  });

  // ---- Diagrams: click to enlarge, with zoom, pan, pinch and full screen
  var diagrams = [].slice.call(doc.querySelectorAll('.markdown-body p > img[src$=".svg"]')).map(function (img) { return img.parentNode; });
  diagrams = diagrams.filter(function (p, i) { return diagrams.indexOf(p) === i; });
  if (diagrams.length) {
    var zoomIcon = '<svg class="icon" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" fill="currentColor"><path d="M10 1.5h4.5V6H13V4.06L9.53 7.53 8.47 6.47 11.94 3H10V1.5ZM6 14.5H1.5V10H3v1.94l3.47-3.47 1.06 1.06L4.06 13H6v1.5Z"/></svg>';
    var dialogEl = doc.createElement('dialog');
    dialogEl.id = 'zoom-dialog';
    dialogEl.setAttribute('aria-label', 'Diagram');
    dialogEl.innerHTML =
      '<div class="zoom-bar">' +
      '<span class="zoom-title"></span>' +
      '<button type="button" data-zoom="out" aria-label="Zoom out" title="Zoom out ( - )">&minus;</button>' +
      '<button type="button" data-zoom="level" class="zoom-level" aria-label="Zoom to 100%" title="Zoom to 100% ( 1 )">100%</button>' +
      '<button type="button" data-zoom="in" aria-label="Zoom in" title="Zoom in ( + )">+</button>' +
      '<button type="button" data-zoom="fit" title="Fit to the window ( 0 )">Fit</button>' +
      '<button type="button" data-zoom="full" class="zoom-full" aria-label="Full screen" title="Full screen ( f )">Full screen</button>' +
      '<button type="button" data-zoom="close" aria-label="Close" title="Close ( Esc )">&times;</button>' +
      '</div>' +
      '<div class="zoom-stage" tabindex="0"><img alt=""></div>' +
      '<p class="zoom-help">Drag to move. Scroll, pinch or use the buttons to zoom. Double-click to switch between Fit and 100%.</p>';
    doc.body.appendChild(dialogEl);
    var stage = dialogEl.querySelector('.zoom-stage');
    var zimg = stage.querySelector('img');
    var zlevel = dialogEl.querySelector('.zoom-level');
    var zfull = dialogEl.querySelector('.zoom-full');
    var fsTarget = dialogEl;
    var canFull = !!(fsTarget.requestFullscreen || fsTarget.webkitRequestFullscreen);
    if (!canFull) zfull.hidden = true;
    var Z = { s: 1, x: 0, y: 0, w: 1, h: 1, fit: 1 };

    var apply = function () {
      zimg.style.transform = 'translate(' + Z.x + 'px,' + Z.y + 'px) scale(' + Z.s + ')';
      zlevel.textContent = Math.round(Z.s * 100) + '%';
    };
    var stageSize = function () { var r = stage.getBoundingClientRect(); return { w: r.width, h: r.height }; };
    var fit = function () {
      var st = stageSize();
      Z.fit = Math.min(st.w / Z.w, st.h / Z.h) * 0.96;
      Z.s = Z.fit; Z.x = (st.w - Z.w * Z.s) / 2; Z.y = (st.h - Z.h * Z.s) / 2;
      apply();
    };
    var zoomAt = function (cx, cy, factor) {
      var next = Math.min(12, Math.max(0.1, Z.s * factor));
      factor = next / Z.s;
      Z.x = cx - (cx - Z.x) * factor; Z.y = cy - (cy - Z.y) * factor; Z.s = next;
      apply();
    };
    var zoomCentre = function (factor) { var st = stageSize(); zoomAt(st.w / 2, st.h / 2, factor); };
    var actual = function () {
      var st = stageSize();
      zoomAt(st.w / 2, st.h / 2, 1 / Z.s);
    };

    var openZoom = function (p) {
      var visible = [].slice.call(p.querySelectorAll('img')).filter(function (i) { return i.offsetParent !== null; })[0] || p.querySelector('img');
      var caption = p.nextElementSibling && /^Figure \d+\./.test(p.nextElementSibling.textContent) ? p.nextElementSibling.textContent : (visible.alt || 'Diagram');
      Z.w = Number(visible.getAttribute('width')) || visible.naturalWidth || 800;
      Z.h = Number(visible.getAttribute('height')) || visible.naturalHeight || 600;
      zimg.src = visible.currentSrc || visible.src;
      zimg.style.width = Z.w + 'px'; zimg.style.height = Z.h + 'px';
      dialogEl.querySelector('.zoom-title').textContent = caption;
      dialogEl.setAttribute('aria-label', caption);
      if (!dialogEl.open) dialogEl.showModal();
      fit();
    };
    diagrams.forEach(function (p) {
      p.classList.add('diagram');
      var button = doc.createElement('button');
      button.type = 'button';
      button.className = 'diagram-zoom';
      button.innerHTML = zoomIcon + '<span>Enlarge</span>';
      button.setAttribute('aria-label', 'Enlarge this diagram');
      p.appendChild(button);
      p.title = 'Click to enlarge the diagram';
      p.addEventListener('click', function () { openZoom(p); });
    });

    dialogEl.addEventListener('click', function (event) {
      var action = event.target.closest('[data-zoom]');
      if (!action) return;
      var kind = action.dataset.zoom;
      if (kind === 'in') zoomCentre(1.3);
      if (kind === 'out') zoomCentre(1 / 1.3);
      if (kind === 'fit') fit();
      if (kind === 'level') actual();
      if (kind === 'close') dialogEl.close();
      if (kind === 'full') {
        var fsElement = doc.fullscreenElement || doc.webkitFullscreenElement;
        if (fsElement) { (doc.exitFullscreen || doc.webkitExitFullscreen).call(doc); }
        else { (fsTarget.requestFullscreen || fsTarget.webkitRequestFullscreen).call(fsTarget); }
      }
    });
    dialogEl.addEventListener('close', function () {
      if (doc.fullscreenElement && doc.exitFullscreen) doc.exitFullscreen();
      zimg.removeAttribute('src');
    });
    var refit = function () { if (dialogEl.open) fit(); };
    doc.addEventListener('fullscreenchange', function () { setTimeout(refit, 50); });
    window.addEventListener('resize', refit);

    // Pointers: one pointer moves the diagram, two pointers pinch to zoom.
    var pointers = {};
    var last = null;
    var spread = function () {
      var ids = Object.keys(pointers);
      var a = pointers[ids[0]], b = pointers[ids[1]];
      return { d: Math.hypot(a.x - b.x, a.y - b.y), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    };
    stage.addEventListener('pointerdown', function (event) {
      stage.setPointerCapture(event.pointerId);
      pointers[event.pointerId] = { x: event.clientX, y: event.clientY };
      last = Object.keys(pointers).length === 2 ? spread() : null;
      stage.classList.add('grabbing');
    });
    stage.addEventListener('pointermove', function (event) {
      var pointer = pointers[event.pointerId];
      if (!pointer) return;
      var ids = Object.keys(pointers);
      var box = stage.getBoundingClientRect();
      if (ids.length === 1) {
        Z.x += event.clientX - pointer.x; Z.y += event.clientY - pointer.y;
        pointer.x = event.clientX; pointer.y = event.clientY;
        apply();
      } else if (ids.length === 2) {
        pointer.x = event.clientX; pointer.y = event.clientY;
        var now = spread();
        if (last && last.d > 0) {
          Z.x += now.x - last.x; Z.y += now.y - last.y;
          zoomAt(now.x - box.left, now.y - box.top, now.d / last.d);
        }
        last = now;
      }
    });
    var release = function (event) {
      delete pointers[event.pointerId];
      last = Object.keys(pointers).length === 2 ? spread() : null;
      if (!Object.keys(pointers).length) stage.classList.remove('grabbing');
    };
    stage.addEventListener('pointerup', release);
    stage.addEventListener('pointercancel', release);
    stage.addEventListener('wheel', function (event) {
      event.preventDefault();
      var box = stage.getBoundingClientRect();
      zoomAt(event.clientX - box.left, event.clientY - box.top, Math.exp(-event.deltaY * (event.ctrlKey ? 0.01 : 0.0015)));
    }, { passive: false });
    stage.addEventListener('dblclick', function (event) {
      var box = stage.getBoundingClientRect();
      if (Math.abs(Z.s - Z.fit) < 0.01) zoomAt(event.clientX - box.left, event.clientY - box.top, 1 / Z.s); else fit();
    });
    dialogEl.addEventListener('keydown', function (event) {
      if (event.key === '+' || event.key === '=') zoomCentre(1.3);
      else if (event.key === '-') zoomCentre(1 / 1.3);
      else if (event.key === '0') fit();
      else if (event.key === '1') actual();
      else if (event.key === 'f' && canFull) zfull.click();
      else return;
      event.preventDefault();
    });
  }

  // ---- Highlight the section being read in "On this page\"
  var links = doc.querySelectorAll('.on-page a[href^="#"]');
  if (links.length && 'IntersectionObserver' in window) {
    var byId = {};
    links.forEach(function (a) { byId[decodeURIComponent(a.hash.slice(1))] = a; });
    var visible = [];
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var i = visible.indexOf(e.target);
        if (e.isIntersecting && i === -1) visible.push(e.target);
        if (!e.isIntersecting && i !== -1) visible.splice(i, 1);
      });
      if (!visible.length) return;
      visible.sort(function (a, b) { return a.getBoundingClientRect().top - b.getBoundingClientRect().top; });
      links.forEach(function (a) { a.classList.remove('active'); });
      var link = byId[visible[0].id];
      if (link) link.classList.add('active');
    }, { rootMargin: '-70px 0px -70% 0px' });
    Object.keys(byId).forEach(function (id) { var h = doc.getElementById(id); if (h) observer.observe(h); });
  }
})();
