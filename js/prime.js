/* JK Prime: video hero, video scrubbed by scroll, fleet effects, heading reveals. No libraries. */
(function () {
  'use strict';
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var lite = !!(navigator.connection && navigator.connection.saveData);
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var page = (location.pathname.split('/').pop() || 'index.html').replace('.html', '') || 'index';
  document.body.classList.add('pg-' + page);
  var sections = $$('body > section, body > footer');
  var FILM = 'images/web/jk-film.mp4', SCRUB = FILM;
  function el(h) { var d = document.createElement('div'); d.innerHTML = h.trim(); return d.firstChild; }
  function clamp(v) { return Math.max(0, Math.min(1, v)); }
  function ease(v) { return v * v * (3 - 2 * v); }
  var fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  var cookieNotice = document.getElementById('cookie-notice');
  if (cookieNotice) {
    var cookieKey = 'jk_cookie_consent';
    var savedChoice = document.cookie.split(';').some(function (cookie) {
      var value = cookie.trim();
      return value === cookieKey + '=all' || value === cookieKey + '=essential';
    });
    if (!savedChoice) cookieNotice.hidden = false;

    $$('[data-cookie-choice]', cookieNotice).forEach(function (button) {
      button.addEventListener('click', function () {
        var choice = button.getAttribute('data-cookie-choice');
        if (choice !== 'all' && choice !== 'essential') return;
        var cookie = cookieKey + '=' + choice + '; Max-Age=15552000; Path=/; SameSite=Lax';
        if (location.protocol === 'https:') cookie += '; Secure';
        document.cookie = cookie;
        cookieNotice.hidden = true;
      });
    });

    var cookieSettings = document.querySelector('[data-cookie-settings]');
    if (cookieSettings) {
      cookieSettings.addEventListener('click', function (event) {
        event.preventDefault();
        cookieNotice.hidden = false;
        var firstChoice = cookieNotice.querySelector('[data-cookie-choice]');
        if (firstChoice) firstChoice.focus();
      });
    }
  }
  var menuButton = document.getElementById('menu-btn'), mobileMenu = document.getElementById('mobile-menu');
  if (menuButton && mobileMenu) {
    var menuOpenIcon = document.getElementById('icon-open'), menuCloseIcon = document.getElementById('icon-close');
    var menuLabel = menuButton.querySelector('.sr-only');
    function setMenuOpen(open) {
      mobileMenu.classList.toggle('hidden', !open);
      menuButton.setAttribute('aria-expanded', String(open));
      if (menuLabel) menuLabel.textContent = open ? 'Close menu' : 'Open menu';
      if (menuOpenIcon) menuOpenIcon.classList.toggle('hidden', open);
      if (menuCloseIcon) menuCloseIcon.classList.toggle('hidden', !open);
    }
    menuButton.addEventListener('click', function () {
      setMenuOpen(menuButton.getAttribute('aria-expanded') !== 'true');
    });
    mobileMenu.addEventListener('click', function (event) {
      if (event.target.closest('a')) setMenuOpen(false);
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
        setMenuOpen(false);
        menuButton.focus();
      }
    });
  }

  /* Keep a drawn fallback for fleet photos that cannot be loaded. */
  function fallbackArt(vehicle) {
    var type = String(vehicle).toLowerCase();
    var bodyX = 180, bodyW = 280, top = 202, bodyH = 98, cabW = 108;
    if (type === 'small-van') { bodyX = 285; bodyW = 170; top = 218; bodyH = 82; }
    else if (type === 'short-wheelbase') { bodyX = 245; bodyW = 210; top = 210; bodyH = 90; }
    else if (type === 'long-wheelbase') { bodyX = 215; bodyW = 240; top = 205; bodyH = 95; }
    else if (type === 'xl-wheelbase') { bodyX = 185; bodyW = 270; top = 200; bodyH = 100; }
    else if (type === 'luton-van') { bodyX = 170; bodyW = 285; top = 155; bodyH = 145; }
    else if (type === 'curtain-side') { bodyX = 185; bodyW = 270; top = 198; bodyH = 102; }
    else if (type === 'truck-7-5') { bodyX = 165; bodyW = 305; top = 195; bodyH = 105; cabW = 112; }
    else if (type === 'truck-18') { bodyX = 125; bodyW = 365; top = 190; bodyH = 110; cabW = 112; }
    else if (type === 'articulated-lorry') { bodyX = 92; bodyW = 455; top = 199; bodyH = 101; cabW = 112; }

    var cabX = bodyX + bodyW, wheelY = 329;
    var wheelXs = type === 'articulated-lorry'
      ? [bodyX + 45, bodyX + 230, bodyX + bodyW - 42, cabX + cabW - 25]
      : type === 'truck-18'
        ? [bodyX + 48, bodyX + bodyW - 48, cabX + cabW - 25]
        : type === 'truck-7-5'
          ? [bodyX + 48, bodyX + bodyW - 48, cabX + cabW - 25]
          : [bodyX + 48, cabX + cabW - 25];
    var wheels = wheelXs.map(function (x) {
      return '<circle cx="' + x + '" cy="' + wheelY + '" r="24" fill="#050914" stroke="#b8c2d2" stroke-width="5"/>' +
        '<circle cx="' + x + '" cy="' + wheelY + '" r="7" fill="#f3c45f"/>';
    }).join('');
    var curtainLines = type === 'curtain-side'
      ? '<path d="M' + (bodyX + 35) + ' ' + (top + 12) + 'v' + (bodyH - 24) + 'm28-' + (bodyH - 24) + 'v-' + (bodyH - 24) +
        'm28 0v' + (bodyH - 24) + 'm28-' + (bodyH - 24) + 'v-' + (bodyH - 24) +
        'm28 0v' + (bodyH - 24) + 'm28-' + (bodyH - 24) + 'v-' + (bodyH - 24) +
        'm28 0v' + (bodyH - 24) + 'm28-' + (bodyH - 24) + 'v-' + (bodyH - 24) +
        'm28 0v' + (bodyH - 24) + '" stroke="#5b6d89" stroke-opacity=".5" stroke-width="3"/>' : '';
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 440">' +
      '<defs><linearGradient id="bg" x2="0" y2="1"><stop stop-color="#17243a"/><stop offset="1" stop-color="#080c14"/></linearGradient>' +
      '<linearGradient id="box" x2="0" y2="1"><stop stop-color="#fffdf7"/><stop offset="1" stop-color="#b9c3cf"/></linearGradient>' +
      '<linearGradient id="cab" x2="0" y2="1"><stop stop-color="#ffdb86"/><stop offset="1" stop-color="#bd821d"/></linearGradient>' +
      '<radialGradient id="glow"><stop stop-color="#f4bd4f" stop-opacity=".42"/><stop offset="1" stop-color="#f4bd4f" stop-opacity="0"/></radialGradient>' +
      '<filter id="blur"><feGaussianBlur stdDeviation="22"/></filter></defs>' +
      '<rect width="800" height="440" fill="url(#bg)"/><ellipse cx="430" cy="300" rx="340" ry="130" fill="url(#glow)" filter="url(#blur)"/>' +
      '<path d="M0 355 800 305v135H0Z" fill="#070a10"/><path d="M0 382 800 330" stroke="#718094" stroke-opacity=".32" stroke-width="2"/>' +
      '<path d="M65 402h150m36-2h74m44-3h115m38-3h100" stroke="#f4c767" stroke-opacity=".6" stroke-width="3" stroke-linecap="round"/>' +
      '<ellipse cx="425" cy="353" rx="300" ry="22" fill="#020409" opacity=".8"/>' +
      '<g><rect x="' + bodyX + '" y="' + top + '" width="' + bodyW + '" height="' + bodyH + '" rx="8" fill="url(#box)"/>' +
      '<path d="M' + bodyX + ' ' + (top + 18) + 'h' + bodyW + '" stroke="#fff" stroke-opacity=".85" stroke-width="4"/>' +
      '<path d="M' + bodyX + ' ' + (top + bodyH - 17) + 'h' + bodyW + '" stroke="#d6a53f" stroke-width="7"/>' +
      '<text x="' + (bodyX + 18) + '" y="' + (top + bodyH / 2 + 5) + '" fill="#16243d" font-family="Arial,sans-serif" font-size="16" font-weight="700" letter-spacing="2">JK SMART</text>' +
      curtainLines +
      '<path d="M' + cabX + ' ' + (top + bodyH - 2) + 'v-62q0-12 12-12h47l' + (cabW - 59) + ' 54v22z" fill="url(#cab)"/>' +
      '<path d="M' + (cabX + 18) + ' ' + (top + bodyH - 65) + 'h35l' + (cabW - 35) + ' 38h-70v-27q0-11 12-11z" fill="#a8d7e8" opacity=".94"/>' +
      '<path d="M' + cabX + ' ' + (top + bodyH - 16) + 'h' + cabW + '" stroke="#fff0bd" stroke-width="4"/>' +
      wheels + '</g>' +
      '<path d="M40 95h170M590 105h130" stroke="#fff" stroke-opacity=".11" stroke-width="2"/>' +
      '<circle cx="92" cy="95" r="3" fill="#f4c767"/><circle cx="690" cy="105" r="3" fill="#f4c767"/></svg>';
    return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
  }
  var truckPhotos = {
    'tge-van': {
      src: 'images/trucks/man-tge-van.jpg',
      alt: 'MAN TGE panel van, illustrative vehicle photograph',
      title: 'MAN TGE 3.180 Kastenwagen',
      author: 'JoachimKohler-HB',
      file: 'https://commons.wikimedia.org/wiki/File:MAN_TGE_3.180_Kastenwagen.jpg',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/'
    },
    'tge-box': {
      src: 'images/trucks/man-tge-box.jpg',
      alt: 'MAN TGE box-body van, illustrative vehicle photograph',
      title: 'MAN TGE 3.140 box-body van',
      author: 'JoachimKohler-HB',
      file: 'https://commons.wikimedia.org/wiki/File:MAN_TGE_3.140_der_Allround_Autovermietung_in_Berlin_(2026).jpg',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/'
    },
    curtainside: {
      src: 'images/trucks/man-tgx-curtainside.jpg',
      alt: 'MAN TGX curtainside lorry passing through Girvan, Scotland',
      title: 'BGH passing through Girvan',
      author: 'Billy McCrorie',
      file: 'https://commons.wikimedia.org/wiki/File:BGH_passing_through_Girvan_-_geograph.org.uk_-_6212135.jpg',
      license: 'CC BY-SA 2.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0/'
    },
    artic: {
      src: 'images/trucks/man-tgx-box.jpg',
      alt: 'MAN TGX box-trailer lorry passing through Girvan, Scotland',
      title: 'Annaghmore passing through Girvan',
      author: 'Billy McCrorie',
      file: 'https://commons.wikimedia.org/wiki/File:Annaghmore_passing_through_Girvan_-_geograph.org.uk_-_6212143.jpg',
      license: 'CC BY-SA 2.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0/'
    },
    tipper: {
      src: 'images/trucks/man-tgs-tipper.jpg',
      alt: 'MAN TGS tipper truck on a UK road',
      title: 'L J S Transport MAN tipper truck',
      author: 'bilbobagweed',
      file: 'https://commons.wikimedia.org/wiki/File:L_J_S_Transport_(Tarmac)_2009_MAN_tipper_truck,_15_April_2010.jpg',
      license: 'CC BY 2.0',
      licenseUrl: 'https://creativecommons.org/licenses/by/2.0/'
    },
    bridge: {
      src: 'images/trucks/man-tgs-bridge.jpg',
      alt: 'MAN TGS truck and trailer crossing Clachan Bridge in Scotland',
      title: 'On The Clachan Bridge',
      author: 'James T M Towill',
      file: 'https://commons.wikimedia.org/wiki/File:On_The_Clachan_Bridge_-_geograph.org.uk_-_3044112.jpg',
      license: 'CC BY-SA 2.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0/'
    }
  };
  var vehiclePhotos = {
    'small-van': 'tge-van',
    'short-wheelbase': 'tge-van',
    'long-wheelbase': 'tge-van',
    'xl-wheelbase': 'tge-van',
    'luton-van': 'tge-box',
    'curtain-side': 'curtainside',
    'truck-7-5': 'tge-box',
    'truck-18': 'tipper',
    'articulated-lorry': 'artic'
  };
  function registerTruckPhoto(media, key) {
    var photo = truckPhotos[key];
    if (!photo) return;
    if (media.tagName === 'VIDEO') {
      media.poster = photo.src;
      media.setAttribute('aria-label', photo.alt);
    } else {
      media.src = photo.src;
      media.alt = photo.alt;
    }
    var host = media.parentElement;
    if (!host) return;
    host.classList.add('truck-photo-host');
    var credit = document.createElement('span');
    credit.className = 'truck-photo-credit';
    var source = document.createElement('a');
    source.href = photo.file;
    source.target = '_blank';
    source.rel = 'noopener noreferrer';
    source.textContent = 'Photo: ' + photo.title + ' — ' + photo.author;
    var license = document.createElement('a');
    license.href = photo.licenseUrl;
    license.target = '_blank';
    license.rel = 'license noopener noreferrer';
    license.textContent = photo.license;
    credit.appendChild(source);
    credit.appendChild(license);
    host.appendChild(credit);
  }
  $$('#fleet .fleet-card [data-vehicle]').forEach(function (media) {
    registerTruckPhoto(media, vehiclePhotos[media.dataset.vehicle]);
  });
  $$('[data-truck-photo]').forEach(function (img) {
    registerTruckPhoto(img, img.dataset.truckPhoto);
  });
  function recoverMissingImage(img) {
    if (img.dataset.fallbackApplied) return;
    img.dataset.fallbackApplied = 'true';
    if (/images\/clean\/(?:logo|jk-smart-logo)\.png/i.test(img.getAttribute('src') || '')) {
      img.hidden = true;
      img.src = 'data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=';
      return;
    }
    img.src = fallbackArt(img.dataset.vehicle || img.alt || '');
  }
  $$('img[src*="images/"]').forEach(function (img) {
    img.addEventListener('error', function () { recoverMissingImage(img); }, { once: true });
    if (img.complete && !img.naturalWidth) recoverMissingImage(img);
  });

  /* ── looping video segment that only plays while on screen ── */
  function film(host, o) {
    if (still || lite) return null;
    var v = document.createElement('video'), ready = false, jumping = false;
    var loader = o.loader ? (host.querySelector('.video-loading-overlay') || makeVideoLoader()) : null;
    v.className = 'fx-film ' + (o.cls || ''); v.muted = true; v.defaultMuted = true; v.playsInline = true; v.preload = 'metadata';
    v.setAttribute('aria-hidden', 'true'); v.tabIndex = -1; v.src = FILM;
    if (loader) {
      loader.hidden = false;
      if (loader.parentElement !== host) host.appendChild(loader);
    }
    if (o.op) v.style.setProperty('--fo', o.op);
    v.addEventListener('loadedmetadata', function () { try { v.currentTime = o.start; } catch (e) {} });
    v.addEventListener('canplay', function () { if (ready) return; ready = true; if (Math.abs(v.currentTime - o.start) > 0.6) { try { v.currentTime = o.start; } catch (e) {} } v.classList.add('on'); if (loader) loader.hidden = true; if (o.ready) o.ready(); });
    v.addEventListener('error', function () { if (loader) loader.hidden = true; v.remove(); });
    v.addEventListener('ended', function () { v.currentTime = o.start; var p = v.play(); if (p && p.catch) p.catch(function () {}); });
    host.insertBefore(v, host.firstChild);
    new IntersectionObserver(function (en) { en.forEach(function (e) { if (e.isIntersecting) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause(); }); }, { threshold: 0.01 }).observe(host);
    setInterval(function () {
      if (v.paused || !ready || jumping || v.currentTime < o.end - 0.12) return;
      jumping = true; v.classList.add('dip');
      setTimeout(function () { v.currentTime = o.start; setTimeout(function () { v.classList.remove('dip'); jumping = false; }, 160); }, 280);
    }, 100);
    return v;
  }

  function makeVideoLoader() {
    var loader = document.createElement('span');
    loader.className = 'video-loading-overlay';
    loader.setAttribute('aria-hidden', 'true');
    var spinner = document.createElement('span');
    spinner.className = 'video-loading-spinner';
    loader.appendChild(spinner);
    return loader;
  }

  /* ── hero film on the home page ── */
  var hero = sections[0], heroMedia = null;
  if (page === 'index' && hero) {
    heroMedia = hero.querySelector('.hero-media');
    if (!heroMedia) {
      heroMedia = el('<div class="hero-media" aria-hidden="true"><div class="hero-shade"></div></div>');
      hero.insertBefore(heroMedia, hero.firstChild);
    }
    if (!film(heroMedia, { start: 15.5, end: 19.0, cls: 'hero-film', loader: true })) {
      var heroLoader = heroMedia.querySelector('.video-loading-overlay');
      if (heroLoader) heroLoader.hidden = true;
    }
    hero.appendChild(el('<span class="hero-scroll" aria-hidden="true"></span>'));
  }
  /* other pages: the film replaces the photo header, the photo stays as the fallback */
  function swap(sel, start, end, hostSel) {
    var img = document.querySelector(sel); if (!img) return;
    var host = hostSel ? img.closest(hostSel) : img.parentElement;
    if (!host) return; host.classList.add('fx-media-host');
    if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
    film(host, { start: start, end: end, ready: function () { img.style.visibility = 'hidden'; } });
  }
  swap('img[src*="about-depot"]', 0.2, 7.2, 'figure');
  swap('img.contact-header-photo', 6.5, 12.4);
  var fleet = document.getElementById('fleet');
  if (fleet) { film(fleet, { start: 0.3, end: 3.5, cls: 'fleet-bg', op: '.24' }); fleet.appendChild(el('<div class="fleet-road" aria-hidden="true"></div>')); }
  var quote = document.getElementById('quote');
  if (quote) film(quote, { start: 8.6, end: 12.6, cls: 'quote-bg', op: '.34' });

  /* ── headings: words rise out of a mask ── */
  function split(h) {
    var i = 0;
    (function walk(n) {
      $$(':scope', n); Array.prototype.slice.call(n.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          var f = document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach(function (p) {
            if (!p) return;
            if (/^\s+$/.test(p)) { f.appendChild(document.createTextNode(' ')); return; }
            var w = document.createElement('span'), s = document.createElement('i');
            w.className = 'w'; s.textContent = p; s.style.setProperty('--i', i++); w.appendChild(s); f.appendChild(w);
          });
          c.replaceWith(f);
        } else if (c.nodeType === 1 && c.tagName !== 'BR') walk(c);
      });
    })(h);
    h.classList.add('split-ready');
  }
  if (!still && 'IntersectionObserver' in window) {
    var hio = new IntersectionObserver(function (en) { en.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('split-in'); hio.unobserve(e.target); } }); }, { threshold: 0.2 });
    $$('body > section h1, body > section h2').forEach(function (h) { if (h.closest('.cine, aside, [class*="rounded-["]')) return; split(h); hio.observe(h); });
  }

  /* ───────── 1. A different entrance for every section ───────── */
  var P = 'perspective(1100px) ';
  var FX = [
    { n: 'warp',   from: { transform: P + 'translateZ(-700px)', filter: 'blur(14px)' } },
    { n: 'hinge',  from: { transform: P + 'translateY(70px) rotateX(-85deg)' }, origin: '50% 0' },
    { n: 'orbit',  from: { transform: P + 'translateX(-90px) rotateY(65deg) translateZ(-160px)' }, alt: { transform: P + 'translateX(90px) rotateY(-65deg) translateZ(-160px)' } },
    { n: 'deal',   from: { transform: P + 'translate3d(0,140px,-220px) rotateX(38deg) rotateZ(-9deg) scale(.82)' } },
    { n: 'flip',   from: { transform: P + 'rotateY(-110deg) scale(.7)' } },
    { n: 'streak', from: { transform: 'translateX(-220px) skewX(28deg) scaleX(1.25)', filter: 'blur(10px)' }, alt: { transform: 'translateX(220px) skewX(-28deg) scaleX(1.25)', filter: 'blur(10px)' } },
    { n: 'scan',   from: { clipPath: 'inset(0 0 100% 0)', filter: 'brightness(3) hue-rotate(40deg)', transform: 'translateY(-14px)' }, to: { clipPath: 'inset(-40px -40px -40px -40px)' } },
    { n: 'portal', from: { clipPath: 'circle(0% at 50% 50%)', transform: 'scale(1.35)' }, to: { clipPath: 'circle(150% at 50% 50%)' } }
  ];
  var PICK = 'h3,p,figure,address,aside>div,article,dl>div,form>div,tbody tr,.grid>div,.grid>a,a.rounded-full';

  if (!still && 'IntersectionObserver' in window && Element.prototype.animate) {
    var jobs = new Map();
    var io = new IntersectionObserver(function (entries) {
      var order = 0;
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target, job = jobs.get(el);
        io.unobserve(el); jobs.delete(el);
        if (!job) return;
        var from = Object.assign({ opacity: 0 }, job.i % 2 && job.fx.alt ? job.fx.alt : job.fx.from);
        var to = Object.assign({ opacity: 1, transform: 'none', filter: 'none' }, job.fx.to || {});
        if (!from.filter) delete to.filter;
        if (job.fx.origin) el.style.transformOrigin = job.fx.origin;
        var a = el.animate([from, to], { duration: 1100, delay: Math.min(order++, 8) * 90, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' });
        el.classList.remove('fx-wait');
        a.onfinish = function () { el.style.transformOrigin = ''; };
      });
    }, { threshold: 0.08 });

    sections.forEach(function (sec, s) {
      if (sec.classList.contains('cine')) return;
      var fx = sec.tagName === 'FOOTER' ? FX[1] : FX[s % FX.length];
      sec.setAttribute('data-fx', fx.n);
      var found = $$(PICK, sec).filter(function (el) { return !el.closest('.hidden,.reveal,#enquiry-done') && !el.classList.contains('sr-only'); });
      var set = new Set(found), i = 0;
      found.forEach(function (el) {
        for (var p = el.parentElement; p && p !== sec; p = p.parentElement) if (set.has(p)) return;
        el.classList.add('fx-wait');
        jobs.set(el, { fx: fx, i: i++ });
        io.observe(el);
      });
    });
    /* keyboard users must never land on something still invisible */
    document.addEventListener('focusin', function (e) {
      var w = e.target.closest('.fx-wait'); if (w) w.classList.remove('fx-wait');
    });
  }

  /* ───────── 2. Pointer tilt on cards ───────── */
  if (!still && matchMedia('(hover:hover) and (pointer:fine)').matches) {
    $$('article.group, .fleet-card > div, .grid > div[class*="rounded-"]').forEach(function (c) {
      if (c.querySelector('form')) return;
      var g = document.createElement('span');
      g.className = 'fx-glare'; g.setAttribute('aria-hidden', 'true');
      if (getComputedStyle(c).position === 'static') c.style.position = 'relative';
      c.appendChild(g); c.classList.add('fx-tilt');
      c.addEventListener('pointermove', function (e) {
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        c.style.transform = P + 'rotateX(' + ((0.5 - y) * 9) + 'deg) rotateY(' + ((x - 0.5) * 11) + 'deg) translateZ(14px)';
        g.style.setProperty('--gx', x * 100 + '%'); g.style.setProperty('--gy', y * 100 + '%');
      });
      c.addEventListener('pointerleave', function () { c.style.transform = ''; });
    });
  }


  /* ── tiny helpers shared with the old behaviour ── */

  /* ───────── fleet: payload bars, live dots ───────── */
  var cards = $$('.fleet-card');
  cards.forEach(function (c) {
    var dl = c.querySelector('dl'), dd = dl && dl.querySelector('dd'); if (!dd) return;
    var kg = parseFloat(dd.textContent.replace(/,/g, '')) || 0;
    var bar = el('<div class="pbar" aria-hidden="true"><i></i></div>');
    bar.firstChild.style.setProperty('--p', (8 + Math.sqrt(Math.min(1, kg / 26000)) * 92).toFixed(1) + '%');
    dl.after(bar);
  });
  if ('IntersectionObserver' in window) {
    var cio = new IntersectionObserver(function (en) { en.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); } }); }, { threshold: 0.35 });
    cards.forEach(function (c) { cio.observe(c); });
  } else cards.forEach(function (c) { c.classList.add('in'); });

  /* ───────── fleet: auto-scrolling, draggable carousel ───────── */
  var fleetTrack = document.getElementById('fleet-track');
  if (fleetTrack && cards.length > 1) {
    var fleetCopies = document.createDocumentFragment();
    cards.forEach(function (card) {
      var copy = card.cloneNode(true);
      copy.classList.add('fleet-card-clone');
      copy.setAttribute('aria-hidden', 'true');
      copy.setAttribute('inert', '');
      copy.firstElementChild.setAttribute('data-position', String(Number(card.dataset.index) + 1));
      fleetCopies.appendChild(copy);
    });
    fleetTrack.appendChild(fleetCopies);

    var fleetVideos = $$('#fleet-track video.fleet-video');
    function activateFleetVideo(video) {
      var loader = video.parentElement.querySelector('.video-loading-overlay');
      if (loader && video.readyState < 2) loader.hidden = false;
      var source = video.querySelector('source[data-src]');
      if (source) {
        source.src = source.dataset.src;
        source.removeAttribute('data-src');
        video.load();
      }
      var playback = video.play();
      if (playback && playback.catch) {
        playback.catch(function (error) {
          if (loader) loader.hidden = true;
          if (error.name !== 'NotAllowedError' && error.name !== 'AbortError') {
            console.error('Could not play vehicle footage.', error);
          }
        });
      }
    }
    fleetVideos.forEach(function (video) {
      video.muted = true;
      video.defaultMuted = true;
      video.playsInline = true;
      var loader = video.parentElement.querySelector('.video-loading-overlay') || makeVideoLoader();
      loader.hidden = still || lite;
      if (loader.parentElement !== video.parentElement) video.parentElement.appendChild(loader);
      video.addEventListener('loadeddata', function () { loader.hidden = true; });
      video.addEventListener('playing', function () { loader.hidden = true; });
      video.addEventListener('error', function () { loader.hidden = true; });
      var credit = video.parentElement.querySelector('.truck-photo-credit');
      if (credit) {
        video.addEventListener('playing', function () { credit.hidden = true; });
        video.addEventListener('error', function () { credit.hidden = false; });
      }
    });
    if (!still && !lite && 'IntersectionObserver' in window) {
      var fleetVideoObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) activateFleetVideo(entry.target);
          else {
            entry.target.pause();
            var loader = entry.target.parentElement.querySelector('.video-loading-overlay');
            if (loader) loader.hidden = true;
          }
        });
      }, { rootMargin: '120px', threshold: 0.2 });
      fleetVideos.forEach(function (video) { fleetVideoObserver.observe(video); });
    }

    var fleetFirst = fleetTrack.querySelector('.fleet-card');
    var fleetCloneFirst = fleetTrack.querySelector('.fleet-card-clone');
    var fleetLoopWidth = fleetFirst && fleetCloneFirst
      ? fleetCloneFirst.offsetLeft - fleetFirst.offsetLeft : 0;
    var fleetTouchFirst = matchMedia('(hover: none), (pointer: coarse)').matches;
    var fleetDragging = false, fleetDragged = false;
    var fleetLastFrame = 0, fleetPointerX = 0, fleetStartScroll = 0;

    function finishFleetDrag(event) {
      if (!fleetDragging) return;
      fleetDragging = false;
      fleetTrack.classList.remove('is-dragging');
      if (fleetTrack.hasPointerCapture(event.pointerId)) fleetTrack.releasePointerCapture(event.pointerId);
    }

    fleetTrack.addEventListener('pointerdown', function (event) {
      if (event.pointerType !== 'mouse' || !event.isPrimary || event.button !== 0) return;
      fleetDragging = true;
      fleetDragged = false;
      fleetPointerX = event.clientX;
      fleetStartScroll = fleetTrack.scrollLeft;
      fleetTrack.classList.add('is-dragging');
      fleetTrack.setPointerCapture(event.pointerId);
    });
    fleetTrack.addEventListener('pointermove', function (event) {
      if (!fleetDragging) return;
      if (Math.abs(event.clientX - fleetPointerX) > 4) fleetDragged = true;
      fleetTrack.scrollLeft = fleetStartScroll - (event.clientX - fleetPointerX);
    });
    fleetTrack.addEventListener('pointerup', finishFleetDrag);
    fleetTrack.addEventListener('pointercancel', finishFleetDrag);
    fleetTrack.addEventListener('click', function (event) {
      if (!fleetDragged) return;
      event.preventDefault();
      event.stopPropagation();
      fleetDragged = false;
    }, true);
    fleetTrack.addEventListener('keydown', function (event) {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      fleetTrack.scrollBy({ left: event.key === 'ArrowRight' ? 320 : -320, behavior: still ? 'auto' : 'smooth' });
    });
    fleetTrack.addEventListener('wheel', function (event) {
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
      event.preventDefault();
      fleetTrack.scrollLeft += event.deltaY;
    }, { passive: false });

    function scrollFleet(timestamp) {
      var bounds = fleetTrack.getBoundingClientRect();
      var inView = bounds.bottom > 0 && bounds.top < innerHeight;
      var interacting = fleetTrack.matches(':hover') || fleetTrack.matches(':focus-within');
      if (fleetLastFrame && !still && !lite && !fleetTouchFirst && document.visibilityState === 'visible' &&
          inView && !interacting && !fleetDragging && fleetLoopWidth > 0) {
        fleetTrack.scrollLeft += Math.min(timestamp - fleetLastFrame, 48) * 0.024;
        if (fleetTrack.scrollLeft >= fleetLoopWidth) fleetTrack.scrollLeft %= fleetLoopWidth;
      }
      fleetLastFrame = timestamp;
      requestAnimationFrame(scrollFleet);
    }
    requestAnimationFrame(scrollFleet);
  }

  /* ───────── services: stagger card entrance animation ───────── */
  var serviceCards = $$('#services article');
  serviceCards.forEach(function (card, index) {
    card.style.setProperty('--service-delay', (index % 3) * 90 + 'ms');
  });
  if ('IntersectionObserver' in window) {
    var serviceObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('service-card-visible');
        serviceObserver.unobserve(entry.target);
      });
    }, { threshold: 0.16 });
    serviceCards.forEach(function (card) { serviceObserver.observe(card); });
  } else serviceCards.forEach(function (card) { card.classList.add('service-card-visible'); });
  /* ───────── home page only ───────── */
  function mk(cls, parent) { var d = document.createElement('div'); d.className = cls; if (parent) parent.appendChild(d); return d; }
  if (page === 'index') {
    var host = hero.querySelector(':scope > div.mx-auto');
    var opts = ['Same-day courier', 'Multi-drop distribution', 'Pallet freight', 'Removals & bulky goods', 'Warehousing & 3PL', 'Something else']
      .map(function (o) { return '<option>' + o.replace('&', '&amp;') + '</option>'; }).join('');
    var form = el('<form class="hq" aria-label="Get a Quote" novalidate><p>Get a Quote</p><span class="hq-ripples" aria-hidden="true"><i></i><i></i><i></i></span>' +
      '<label>What do you need?<select name="service" required><option value="" selected disabled>Select a service</option>' + opts +
      '</select></label><label>Full name<input name="name" autocomplete="name" maxlength="100" required></label><label class="half">Email address<input name="email" type="email" autocomplete="email" maxlength="254" required></label>' +
      '<label class="half">Phone number<input name="phone" type="tel" autocomplete="tel" maxlength="40" required></label>' +
      '<label>What are we moving?<textarea name="message" rows="3" maxlength="3000" required placeholder="Tell us about the load and when it needs moving."></textarea></label>' +
      '<label class="hq-consent"><input name="consent" type="checkbox" required><span>I agree JK Logistics may contact me about this enquiry.</span></label>' +
      '<p class="hq-feedback hq-error" role="alert" hidden></p><p class="hq-feedback hq-success" role="status" hidden></p>' +
      '<button type="submit">Send enquiry</button></form>');
    var contactGrid = host.querySelector('.hero-contact-grid');
    host.classList.add('hq-host');
    host.insertBefore(form, contactGrid || null);
    form.addEventListener('pointerdown', function (event) {
      if (event.button !== 0 || !event.isPrimary) return;
      var bounds = form.getBoundingClientRect(), ripple = document.createElement('span');
      ripple.className = 'hq-click-ripple'; ripple.setAttribute('aria-hidden', 'true');
      ripple.style.left = (event.clientX - bounds.left) + 'px';
      ripple.style.top = (event.clientY - bounds.top) + 'px';
      form.appendChild(ripple);
      ripple.addEventListener('animationend', function () { ripple.remove(); }, { once: true });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.reportValidity()) return;

      var errorMessage = form.querySelector('.hq-error');
      var successMessage = form.querySelector('.hq-success');
      var submitButton = form.querySelector('button[type="submit"]');
      errorMessage.hidden = true;
      errorMessage.textContent = '';
      submitButton.disabled = true;
      submitButton.textContent = 'Sending...';

      var payload = Object.fromEntries(new FormData(form).entries());
      payload.consent = form.elements.consent.checked;
      fetch('/api/quotes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      }).then(function (response) {
        return response.json().catch(function () {
          throw new Error('The server returned an invalid response. Please try again.');
        }).then(function (result) {
          if (!response.ok) throw new Error(result.error || 'We could not send your enquiry. Please try again.');
        });
      }).then(function () {
        form.classList.add('is-sent');
        successMessage.textContent = 'Thanks — your quote request has been sent to our planners.';
        successMessage.hidden = false;
      }).catch(function (error) {
        errorMessage.textContent = error.message || 'We could not send your enquiry. Please try again.';
        errorMessage.hidden = false;
      }).finally(function () {
        submitButton.disabled = false;
        if (!form.classList.contains('is-sent')) submitButton.textContent = 'Send enquiry';
      });
    });
  }

  /* ───────── cinematic: the film is played by the scrollbar ───────── */
  var cine = null;
  if (!still && !lite && page === 'index') {
    var sec = sections.filter(function (x, i) { return i > 0 && x.tagName === 'SECTION' && x.classList.contains('bg-ink'); })[0];
    var stage = sec && sec.firstElementChild, grid = stage && stage.firstElementChild;
    if (grid && grid.children.length >= 2) {
      sec.classList.add('cine'); stage.classList.add('cine-stage'); grid.classList.add('cine-copy');
      var v = document.createElement('video');
      v.className = 'cine-video'; v.muted = true; v.defaultMuted = true; v.playsInline = true; v.preload = 'auto';
      v.poster = 'images/web/jk-poster.jpg'; v.setAttribute('aria-hidden', 'true'); v.tabIndex = -1;
      stage.insertBefore(v, stage.firstChild);
      fetch(SCRUB).then(function (response) {
        if (!response.ok) throw new Error('Scroll video request failed with HTTP ' + response.status);
        return response.blob();
      }).then(function (blob) {
        var source = URL.createObjectURL(blob);
        v.src = source;
        addEventListener('pagehide', function () { URL.revokeObjectURL(source); }, { once: true });
      }).catch(function (error) {
        console.error('Could not prepare the scroll video for smooth seeking.', error);
        v.src = SCRUB;
      });
      var shade = mk('cine-shade'); stage.insertBefore(shade, grid);
      mk('cine-bar top', stage); mk('cine-bar bottom', stage);
      var rail = mk('cine-rail', stage); rail.setAttribute('aria-hidden', 'true'); rail.innerHTML = '<i></i><b></b><b></b><b></b>';
      stage.setAttribute('data-chapter', '01 / 03');
      cine = { sec: sec, stage: stage, v: v, items: Array.prototype.slice.call(grid.children), last: -1, sm: null, frameTime: null };
    }
  }

  /* ───────── 3D container above the closing call to action ───────── */
  var box = null;
  (function () {
    var q = document.getElementById('quote'); if (!q) return;
    var h = q.querySelector('h2'); if (!h || !h.parentElement) return;
    var stg = el('<div class="box-stage" aria-hidden="true"><div class="box3d"><i class="s">JK SMART</i><i class="s">JK SMART</i><i class="e">JK</i><i class="e">JK</i><i class="t"></i></div></div>');
    h.parentElement.insertBefore(stg, h); box = stg.firstChild;
    var t = ['translateZ(65px)', 'rotateY(180deg) translateZ(65px)', 'rotateY(90deg) translateZ(calc(var(--w) / 2))', 'rotateY(-90deg) translateZ(calc(var(--w) / 2))', 'rotateX(90deg) translateZ(65px)'];
    $$('i', box).forEach(function (f, i) { f.style.transform = t[i]; });
  })();

  /* ───────── progress bar, cursor light, magnetic buttons ───────── */
  var bar = el('<div id="fx-bar" aria-hidden="true"></div>'); document.body.appendChild(bar);
  var glow = null, gx = innerWidth / 2, gy = innerHeight / 3, tx = gx, ty = gy;
  if (!still && fine) {
    glow = el('<div id="fx-glow" aria-hidden="true"></div>'); document.body.appendChild(glow);
    addEventListener('pointermove', function (e) { tx = e.clientX; ty = e.clientY; }, { passive: true });
    $$('a.rounded-full.bg-lime, a.rounded-full.bg-ink').forEach(function (b) {
      b.addEventListener('pointermove', function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * 0.18) + 'px,' + ((e.clientY - r.top - r.height / 2) * 0.3) + 'px)';
      });
      b.addEventListener('pointerleave', function () { b.style.transform = ''; });
    });
  }
  var rows = $$('#services article').map(function (a) { return a.parentElement; }).filter(function (x, i, a) { return a.indexOf(x) === i; });
  var heroWrap = hero && hero.querySelector('.animate-fadeUp');

  function frame() {
    var max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = 'scaleX(' + (max > 0 ? scrollY / max : 0) + ')';
    if (glow) { gx += (tx - gx) * 0.12; gy += (ty - gy) * 0.12; glow.style.transform = 'translate3d(' + gx + 'px,' + gy + 'px,0)'; }
    if (!still) {
      if (heroMedia && hero) {
        var k = clamp(scrollY / (hero.offsetHeight || 1));
        heroMedia.style.transform = 'translateY(' + k * 110 + 'px) scale(' + (1 + k * 0.12) + ')';
        if (heroWrap) { heroWrap.style.transform = 'translate3d(0,' + k * 70 + 'px,0)'; heroWrap.style.opacity = 1 - k * 0.9; }
      }
      rows.forEach(function (r) {
        var t = r.getBoundingClientRect().top, q = ease(clamp((innerHeight - t) / (innerHeight * 0.65)));
        r.style.transform = q === 1 ? '' : 'perspective(1400px) rotateX(' + (1 - q) * 30 + 'deg) scale(' + (0.86 + q * 0.14) + ')';
        r.style.transformOrigin = '50% 100%';
      });
      if (box) {
        var rr = box.parentElement.getBoundingClientRect(), kk = clamp((innerHeight - rr.top) / (innerHeight + rr.height));
        box.style.transform = 'translateY(' + ((0.5 - kk) * 50) + 'px) rotateX(-16deg) rotateY(' + (-120 + kk * 170) + 'deg)';
      }
    }
    if (cine) {
      var r0 = cine.sec.getBoundingClientRect(), goal = clamp(-r0.top / Math.max(1, r0.height - innerHeight));
      var now = performance.now(), dt = cine.frameTime === null ? 16.7 : Math.min(64, now - cine.frameTime);
      cine.frameTime = now;
      cine.sm = cine.sm === null ? goal : cine.sm + (goal - cine.sm) * (1 - Math.exp(-dt / 85));
      var p = cine.sm;
      var d = cine.v.duration;
      if (d && cine.v.readyState >= 2 && !cine.v.seeking) {
        var target = p * (d - 0.06);
        if (Math.abs(cine.v.currentTime - target) > 0.05) cine.v.currentTime = target;
      }
      if (Math.abs(p - cine.last) > 0.0002) {
        cine.last = p;
        cine.stage.style.setProperty('--p', p);
        cine.stage.style.setProperty('--z', (1.035 - p * 0.018).toFixed(3));
        cine.stage.style.setProperty('--bars', Math.min(clamp(p / 0.05), clamp((1 - p) / 0.05)));
        var n = cine.items.length, pos = clamp(p) * n;
        cine.stage.setAttribute('data-chapter', String(Math.min(n, Math.floor(pos) + 1)).padStart(2, '0') + ' / ' + String(n).padStart(2, '0'));
        cine.items.forEach(function (it, i) {
          var dd = pos - (i + 0.5), a = (i === 0 && dd < 0) || (i === n - 1 && dd > 0) ? 1 : clamp((0.62 - Math.abs(dd)) / 0.24);
          it.style.opacity = a;
          it.style.transform = 'translate3d(0,' + (dd * 70) + 'px,0)';
          it.style.filter = a > 0.98 ? '' : 'blur(' + ((1 - a) * 8) + 'px)';
          it.style.pointerEvents = a > 0.5 ? '' : 'none';
        });
      }
    }
    requestAnimationFrame(frame);
  }
  frame();
})();
