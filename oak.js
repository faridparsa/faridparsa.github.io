// Compiled by Oak Compiler v1 — Progressive Enhancement Runtime
(function () {
  function setDarkTheme(dark) {
    document.documentElement.classList.toggle('oak-dark', dark);
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    try { localStorage.setItem('oak-theme', dark ? 'dark' : 'light'); } catch (_) {}
  }
  try {
    if (localStorage.getItem('oak-theme') === 'dark') setDarkTheme(true);
  } catch (_) {}

  function closeNavDrawer(nav) {
    if (!nav) return;
    var drawer = nav.querySelector('.oak-nav-drawer');
    var btn = nav.querySelector('.oak-nav-toggle');
    if (drawer) {
      if (drawer.open && drawer.close) drawer.close();
      drawer.classList.remove('is-open');
    }
    nav.classList.remove('is-open');
    if (btn) btn.setAttribute('aria-expanded', 'false');
  }
  document.querySelectorAll('.oak-nav').forEach(function (nav) {
    var drawer = nav.querySelector('.oak-nav-drawer');
    var btn = nav.querySelector('.oak-nav-toggle');
    var closeBtn = nav.querySelector('.oak-nav-drawer-close');
    var searchBtn = nav.querySelector('.oak-nav-search-btn');
    var searchInput = nav.querySelector('.oak-nav-search-input');
    var searchForm = nav.querySelector('.oak-nav-search-form');
    if (drawer) {
      drawer.addEventListener('close', function () {
        drawer.classList.remove('is-open');
        nav.classList.remove('is-open');
        if (btn) btn.setAttribute('aria-expanded', 'false');
      });
      drawer.addEventListener('click', function (e) {
        if (e.target === drawer && drawer.open) {
          var r = drawer.getBoundingClientRect();
          if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) {
            drawer.close();
          }
        }
      });
    }
    if (btn && drawer) {
      btn.addEventListener('click', function () {
        var isOpen = Boolean(drawer.open || drawer.classList.contains('is-open'));
        if (isOpen) { closeNavDrawer(nav); return; }
        nav.classList.remove('is-search-open');
        if (searchBtn) searchBtn.setAttribute('aria-expanded', 'false');
        if (drawer.showModal && !drawer.open) drawer.showModal();
        else drawer.classList.add('is-open');
        nav.classList.add('is-open');
        btn.setAttribute('aria-expanded', 'true');
      });
    }
    if (closeBtn) {
      closeBtn.addEventListener('click', function () { closeNavDrawer(nav); });
    }
    if (searchBtn) {
      searchBtn.addEventListener('click', function () {
        var open = nav.classList.toggle('is-search-open');
        searchBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
        if (open && searchInput && searchInput.focus) searchInput.focus();
      });
    }
    if (searchForm && !searchForm.getAttribute('action')) {
      searchForm.addEventListener('submit', function (e) { e.preventDefault(); });
    }
    var bp = nav.getAttribute('data-oak-collapse-at');
    if (bp && window.matchMedia) {
      var mq = window.matchMedia('(min-width: ' + (Number(bp) + 1) + 'px)');
      var onBp = function (ev) { if (ev.matches) { closeNavDrawer(nav); nav.classList.remove('is-search-open'); if (searchBtn) searchBtn.setAttribute('aria-expanded', 'false'); } };
      if (mq.addEventListener) mq.addEventListener('change', onBp);
      else if (mq.addListener) mq.addListener(onBp);
      onBp(mq);
    }
  });
  document.querySelectorAll('[popovertarget]').forEach(function (btn) {
    var target = document.getElementById(btn.getAttribute('popovertarget'));
    if (!target) return;
    var syncPop = function (e) {
      var open = e.newState === 'open';
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open && typeof window !== 'undefined' && window.requestAnimationFrame) {
        window.requestAnimationFrame(function () {
          var br = btn.getBoundingClientRect();
          var pr = target.getBoundingClientRect();
          if (Math.abs(pr.top - br.bottom) > 120 || pr.left > br.right + 120) {
            target.style.inset = 'auto';
            target.style.top = Math.round(br.bottom + 4) + 'px';
            target.style.left = Math.round(Math.max(8, Math.min(window.innerWidth - Math.max(pr.width, 160) - 8, br.left))) + 'px';
          }
        });
      }
    };
    target.addEventListener('beforetoggle', syncPop);
    target.addEventListener('toggle', syncPop);
    if (typeof btn.popoverTargetElement === 'undefined') {
      btn.addEventListener('click', function () {
        var open = target.classList.toggle('is-open');
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      document.querySelectorAll('.oak-nav').forEach(closeNavDrawer);
      document.querySelectorAll('.oak-target-modal-open').forEach(function (m) { m.classList.remove('oak-target-modal-open'); });
      var tb = document.getElementById('oak-target-backdrop'); if (tb) tb.classList.remove('open');
      var lb = document.getElementById('oak-lightbox'); if (lb) { if (lb.close) lb.close(); lb.classList.remove('open'); }
    }
  });

  document.querySelectorAll('form[data-oak-inline-form]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      var st = form.querySelector('.oak-form-status');
      if (st) st.style.display = 'block';
    });
  });

  if ('IntersectionObserver' in window) {
    var rev = document.querySelectorAll('[data-oak-reveal]');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) en.target.classList.add('is-revealed'); });
    }, { threshold: 0.1 });
    rev.forEach(function (el) { io.observe(el); });
  }

  (function () {
    var triggers = Array.prototype.slice.call(document.querySelectorAll('[data-oak-lightbox]'));
    var lb = document.getElementById('oak-lightbox');
    if (!lb || !triggers.length) return;
    var idx = 0;
    function show(i) {
      idx = (i + triggers.length) % triggers.length;
      var img = document.getElementById('oak-lb-img');
      img.src = triggers[idx].getAttribute('src') || '';
      img.alt = triggers[idx].getAttribute('alt') || '';
      document.getElementById('oak-lb-caption').textContent = triggers[idx].getAttribute('data-caption') || '';
      if (lb.showModal && !lb.open) lb.showModal();
      lb.classList.add('open');
    }
    function hide() { if (lb.close && lb.open) lb.close(); lb.classList.remove('open'); }
    triggers.forEach(function (t, i) { t.addEventListener('click', function () { show(i); }); });
    var prevBtn = document.getElementById('oak-lb-prev'); if (prevBtn) prevBtn.onclick = function () { show(idx - 1); };
    var nextBtn = document.getElementById('oak-lb-next'); if (nextBtn) nextBtn.onclick = function () { show(idx + 1); };
    var closeBtn = document.getElementById('oak-lb-close'); if (closeBtn) closeBtn.onclick = hide;
  })();

  document.querySelectorAll('.oak-beforeafter').forEach(function (ba) {
    var rng = ba.querySelector('.oak-ba-range');
    var wrap = ba.querySelector('.oak-ba-before-wrap');
    if (rng && wrap) rng.addEventListener('input', function () { wrap.style.inset = '0 ' + (100 - Number(rng.value)) + '% 0 0'; });
  });

  document.querySelectorAll('[data-oak-carousel]').forEach(function (car) {
    var track = car.querySelector('.oak-carousel-track');
    var slides = car.querySelectorAll('.oak-carousel-slide');
    var dots = car.querySelectorAll('.oak-car-dot');
    var cur = 0;
    function go(n) {
      if (!slides.length) return;
      cur = (n + slides.length) % slides.length;
      if (track && track.scrollTo) track.scrollTo({ left: cur * track.clientWidth, behavior: 'smooth' });
      slides.forEach(function (s, i) { s.classList.toggle('is-active', i === cur); });
      dots.forEach(function (d, i) { d.classList.toggle('is-active', i === cur); });
    }
    var prev = car.querySelector('.oak-car-prev'); var next = car.querySelector('.oak-car-next');
    if (prev) prev.onclick = function () { go(cur - 1); };
    if (next) next.onclick = function () { go(cur + 1); };
    dots.forEach(function (d, i) { d.onclick = function () { go(i); }; });
  });

  document.querySelectorAll('[data-oak-theme-toggle]').forEach(function (btn) {
    btn.addEventListener('click', function () { setDarkTheme(!document.documentElement.classList.contains('oak-dark')); });
  });
  document.querySelectorAll('[data-oak-btn-action]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var act = btn.getAttribute('data-oak-btn-action');
      if (act === 'toggle-theme') setDarkTheme(!document.documentElement.classList.contains('oak-dark'));
      else if (act === 'dismiss-parent') {
        var host = btn.closest('.oak-alert, dialog, [data-oak-acorn-id], section, article, aside, form') || btn.parentElement;
        if (host) {
          if (host.tagName === 'DIALOG' && host.close) host.close();
          else if (host.classList.contains('oak-target-modal-open')) {
            host.classList.remove('oak-target-modal-open');
            var bdClose = document.getElementById('oak-target-backdrop'); if (bdClose) bdClose.classList.remove('open');
          } else host.style.display = 'none';
        }
      } else if (act === 'toggle-modal') {
        var tid = btn.getAttribute('data-oak-target');
        var tgt = tid ? document.querySelector('[data-oak-acorn-id="' + tid + '"]') : null;
        var bd = document.getElementById('oak-target-backdrop');
        if (tgt) {
          if (tgt.tagName === 'DIALOG' && tgt.showModal) {
            if (tgt.open) tgt.close(); else tgt.showModal();
          } else {
            var willOpen = !tgt.classList.contains('oak-target-modal-open');
            tgt.classList.toggle('oak-target-modal-open', willOpen);
            if (bd) bd.classList.toggle('open', willOpen);
          }
        }
      }
    });
  });
  var tBackdrop = document.getElementById('oak-target-backdrop');
  if (tBackdrop) {
    tBackdrop.addEventListener('click', function () {
      document.querySelectorAll('.oak-target-modal-open').forEach(function (m) { m.classList.remove('oak-target-modal-open'); });
      tBackdrop.classList.remove('open');
    });
  }

  document.querySelectorAll('[data-oak-tabs]').forEach(function (tabs) {
    var btns = Array.prototype.slice.call(tabs.querySelectorAll('.oak-tab-btn'));
    var panels = Array.prototype.slice.call(tabs.querySelectorAll('.oak-tab-panel'));
    function activateTab(idx, shouldFocus) {
      if (!btns.length) return;
      var targetIdx = (idx + btns.length) % btns.length;
      btns.forEach(function (x, i) {
        var active = i === targetIdx;
        x.classList.toggle('is-active', active);
        x.setAttribute('aria-selected', active ? 'true' : 'false');
        x.setAttribute('tabindex', active ? '0' : '-1');
      });
      panels.forEach(function (p, i) {
        var active = i === targetIdx;
        p.classList.toggle('is-active', active);
        p.hidden = !active;
      });
      if (shouldFocus && btns[targetIdx] && btns[targetIdx].focus) btns[targetIdx].focus();
    }
    btns.forEach(function (b, idx) {
      b.addEventListener('click', function () { activateTab(idx, false); });
      b.addEventListener('keydown', function (e) {
        var next = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = idx + 1;
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = idx - 1;
        else if (e.key === 'Home') next = 0;
        else if (e.key === 'End') next = btns.length - 1;
        if (next !== null) { e.preventDefault(); activateTab(next, true); }
      });
    });
  });

  document.querySelectorAll('[data-oak-countdown]').forEach(function (cd) {
    var tgt = cd.getAttribute('data-oak-countdown');
    var nums = cd.querySelectorAll('.oak-cd-val');
    function tick() {
      var diff = Math.max(0, new Date(tgt).getTime() - Date.now());
      var vals = [Math.floor(diff / 86400000), Math.floor((diff % 86400000) / 3600000), Math.floor((diff % 3600000) / 60000), Math.floor((diff % 60000) / 1000)];
      nums.forEach(function (n, i) { n.textContent = String(vals[i] || 0).padStart(2, '0'); });
    }
    tick(); setInterval(tick, 1000);
  });

  (function () {
    var drawer = document.getElementById('oak-bag-drawer');
    if (!drawer) return;
    var bag = [];
    function draw() {
      var total = bag.reduce(function (s, b) { return s + b.price * b.qty; }, 0);
      drawer.innerHTML = '<div><strong>Bag (' + bag.length + ')</strong> <button type="button" id="oak-bag-x">Close</button></div>' + bag.map(function (b) { return '<div>' + b.title + ' × ' + b.qty + '</div>'; }).join('') + '<div><strong>Subtotal: $' + total.toFixed(2) + '</strong></div>';
      var closeBag = drawer.querySelector('#oak-bag-x');
      if (closeBag) closeBag.onclick = function () { drawer.classList.remove('open'); };
    }
    document.querySelectorAll('.oak-product-add').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var card = btn.closest('.oak-product');
        bag.push({ title: card.getAttribute('data-title'), price: Number(card.getAttribute('data-price') || 0), qty: 1 });
        draw(); drawer.classList.add('open');
      });
    });
  })();
})();
