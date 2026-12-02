
(function () {
  var app = document.getElementById('app');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* conversion events for Google Tag Manager: generate_lead, whatsapp_click, phone_click, email_click */
  function sendEvent(name, extra) {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(Object.assign({ event: name, page_path: location.pathname }, extra || {}));
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var h = a.getAttribute('href') || '';
    if (h.indexOf('wa.me/') > -1) sendEvent('whatsapp_click', { link_text: (a.textContent || '').trim().slice(0, 60) });
    else if (h.indexOf('tel:') === 0) sendEvent('phone_click');
  }, true);

  /* visitor attribution: UTM labels, ad click ids, first-touch landing page and referrer */
  var TK = 'ogp_tracking';
  var URL_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'gclid', 'gbraid', 'wbraid', 'fbclid'];
  var AD_KEYS = { campaignid: 'campaign_id', adgroupid: 'adgroup_id', keyword: 'keyword' };
  function collectTracking() {
    var stored = {};
    try { stored = JSON.parse(sessionStorage.getItem(TK) || '{}') || {}; } catch (e) {}
    var q = new URLSearchParams(location.search), found = {};
    URL_KEYS.forEach(function (k) { var v = q.get(k); if (v) found[k] = v.slice(0, 200); });
    var src = q.get('src'); if (src && !found.utm_source) found.utm_source = src.slice(0, 200);
    Object.keys(AD_KEYS).forEach(function (k) { var v = q.get(k); if (v) found[AD_KEYS[k]] = v.slice(0, 200); });
    var merged = Object.assign({}, stored, found);
    /* first touch of the session only: where the visitor came from and where they landed */
    if (!merged.landing_page) merged.landing_page = location.origin + location.pathname;
    if (merged.referrer === undefined) merged.referrer = (document.referrer || '').slice(0, 500);
    try { sessionStorage.setItem(TK, JSON.stringify(merged)); } catch (e) {}
    return merged;
  }
  collectTracking();

  /* which button opened the contact form (header, hero, services, results, ...) */
  var lastCta = '';
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href="#contact"]');
    if (!a) return;
    if (a.id === 'calc-cta') {
      /* growth simulator: keep the visitor's numbers with the request */
      lastCta = 'growth-calc v=' + v.value + ' c=' + (+c.value).toFixed(1) + ' aov=' + a2.value + (b.checked ? ' +10%' : '');
      return;
    }
    var box = a.closest('section, header, footer, .mbar');
    lastCta = box ? (box.id || box.tagName.toLowerCase()) : 'page';
  });

  /* language: / is Arabic and /en is English, each rendered on the server */
  var lang = app.getAttribute('lang') === 'en' ? 'en' : 'ar';
  var ar = lang === 'ar';

  /* mobile menu */
  var menuBtn = document.getElementById('menu-btn'), mnav = document.getElementById('mnav');
  function setMenu(open) {
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    mnav.hidden = !open;
    document.body.classList.toggle('menu-open', open);
  }
  if (menuBtn && mnav) {
    menuBtn.addEventListener('click', function () { setMenu(mnav.hidden); });
    mnav.addEventListener('click', function (e) { if (e.target.closest('a[href^="#"]')) setMenu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !mnav.hidden) { setMenu(false); menuBtn.focus(); } });
  }

  /* services: four on phones, the rest behind a button */
  var svcs = document.getElementById('svcs'), more = document.getElementById('svcs-more');
  if (svcs && more) more.addEventListener('click', function () {
    svcs.classList.add('open'); more.setAttribute('aria-expanded', 'true'); more.hidden = true;
  });

  /* email address assembled here, so it is not in the HTML for harvesters */
  document.querySelectorAll('a.em[data-u][data-d]').forEach(function (a) {
    var addr = a.getAttribute('data-u') + '@' + a.getAttribute('data-d');
    var icon = a.querySelector('svg');
    a.href = 'mailto:' + addr; a.textContent = addr; a.setAttribute('translate', 'no');
    if (icon) a.insertBefore(icon, a.firstChild);
    a.addEventListener('click', function () { sendEvent('email_click'); });
  });

  /* footer year stays current between rebuilds */
  document.querySelectorAll('.yr').forEach(function (el) { el.textContent = String(new Date().getFullYear()); });

  /* the bottom action bar steps aside while the form is on screen */
  var mbar = document.getElementById('mbar'), contact = document.getElementById('contact');
  if (mbar && contact && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (en) { mbar.classList.toggle('away', en[0].isIntersecting); }, { threshold: 0.05 }).observe(contact);
  }

  /* header gets a solid backdrop once the page scrolls, so section headings never show through it */
  var navEl = document.querySelector('.nav');
  if (navEl) {
    var onScroll = function () { navEl.classList.toggle('scrolled', window.scrollY > 80); };
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  }

  /* hero light that follows the cursor */
  var hero = document.getElementById('hero');
  if (hero && !reduce) {
    var tx = 0.5, ty = 0.3, cx = tx, cy = ty, t = 0, idle = true;
    hero.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      var r = hero.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width;
      ty = (e.clientY - r.top) / r.height;
      idle = false;
    });
    hero.addEventListener('pointerleave', function () { idle = true; });
    (function tick() {
      if (idle) { t += 0.005; tx = 0.5 + 0.28 * Math.sin(t); ty = 0.3 + 0.12 * Math.cos(t * 1.3); }
      cx += (tx - cx) * 0.08; cy += (ty - cy) * 0.08;
      hero.style.setProperty('--x', (cx * 100).toFixed(2) + '%');
      hero.style.setProperty('--y', (cy * 100).toFixed(2) + '%');
      requestAnimationFrame(tick);
    })();
  }

  /* service cards: light under the pointer */
  document.querySelectorAll('.svc').forEach(function (c) {
    c.addEventListener('pointermove', function (e) {
      var r = c.getBoundingClientRect();
      c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      c.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  /* clients marquee: duplicate once for a seamless loop */
  var track = document.getElementById('marquee');
  if (track && !reduce && !window.matchMedia('(max-width: 820px)').matches) {
    Array.prototype.slice.call(track.children).forEach(function (n) {
      var c = n.cloneNode(true); c.setAttribute('aria-hidden', 'true'); track.appendChild(c);
    });
  }

  /* growth equation calculator */
  var v = document.getElementById('vis'), c = document.getElementById('conv'), a2 = document.getElementById('aov'), b = document.getElementById('boost');
  function fmt(n) { return Math.round(n).toLocaleString('en-US'); }
  /* revenue figure eases to its new value, so a changed lever reads as cause and effect */
  var revEl = document.getElementById('rev'), shown = 300000, raf = 0;
  function showRev(to) {
    cancelAnimationFrame(raf);
    if (reduce) { shown = to; revEl.textContent = fmt(to); return; }
    var from = shown, t0 = performance.now(), dur = 420;
    (function step(now) {
      var p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      shown = from + (to - from) * e;
      revEl.textContent = fmt(shown);
      if (p < 1) raf = requestAnimationFrame(step); else shown = to;
    })(t0);
  }
  if (v && c && a2 && b && revEl) {
  /* number fields beside the sliders: typing a value moves the slider; the slider updates the field unless it is being typed in */
  function setNum(id, val) { var el = document.getElementById(id); if (el && document.activeElement !== el) el.value = val; }
  document.querySelectorAll('input.num[data-for]').forEach(function (n) {
    n.addEventListener('input', function () {
      var r = document.getElementById(n.getAttribute('data-for')), x = parseFloat(n.value);
      if (!r || isNaN(x)) return;
      r.value = Math.min(+r.max, Math.max(+r.min, x));
      r.dispatchEvent(new Event('input')); r.dispatchEvent(new Event('change'));
    });
    n.addEventListener('blur', calc);
  });
  function calc() {
    var vv = +v.value, cc = +c.value, aa = +a2.value;
    var base = vv * cc / 100 * aa, on = b.checked;
    setNum('vOut', vv);
    setNum('cOut', +cc.toFixed(1));
    setNum('aOut', aa);
    [v, c, a2].forEach(function (r) { r.style.setProperty('--p', ((r.value - r.min) / (r.max - r.min) * 100).toFixed(1) + '%'); });
    showRev(on ? base * 1.331 : base);
    document.getElementById('gain').hidden = !on;
    document.getElementById('was').textContent = on ? '(' + fmt(base) + ')' : '';
  }
  [v, c, a2, b].forEach(function (el) { el.addEventListener('input', calc); el.addEventListener('change', calc); });
  /* screen readers hear the final figure once, not every frame of the animation */
  [v, c, a2, b].forEach(function (el) {
    el.addEventListener('change', function () {
      var base = +v.value * +c.value / 100 * +a2.value, on = b.checked;
      document.getElementById('calc-sr').textContent = (ar ? 'الإيرادات الشهرية: ' : 'Monthly revenue: ') + fmt(on ? base * 1.331 : base) + (ar ? ' ر.س' : ' SAR');
    });
  });
  calc();
  }

  /* lead form: sends the request to /api/lead (email) */
  var leadForm = document.getElementById('lead');
  if (leadForm) leadForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var statusEl = document.getElementById('status');
    var btn = leadForm.querySelector('button[type="submit"]');
    var name = document.getElementById('f-name').value.trim(), phone = document.getElementById('f-phone').value.trim();
    if (!name || !phone) {
      statusEl.textContent = ar ? 'يرجى إدخال الاسم ورقم الجوال.' : 'Please enter your name and phone number.';
      return;
    }
    if (!document.getElementById('f-consent').checked) {
      statusEl.textContent = ar ? 'يرجى الموافقة على سياسة الخصوصية لإرسال الطلب.' : 'Please agree to the Privacy Policy to send your request.';
      return;
    }
    btn.disabled = true;
    statusEl.textContent = ar ? 'جارٍ الإرسال…' : 'Sending…';
    fetch('/api/lead', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.assign(collectTracking(), {
        name: name,
        phone: phone,
        site: document.getElementById('f-site').value.trim(),
        need: document.getElementById('f-need').value,
        company: (leadForm.querySelector('[name="company"]') || {}).value || '',
        consent: true,
        lang: lang,
        cta_source: ((/^\/(en)?\/?$/.test(location.pathname) ? '' : location.pathname + ' ') + (lastCta || 'contact-form')).slice(0, 80)
      }))
    }).then(function (r) { return r.json().then(function (d) { return { ok: r.ok && d.ok, status: r.status }; }); })
      .then(function (res) {
        if (res.ok) {
          sendEvent('generate_lead', { form_need: document.getElementById('f-need').value || '' });
          statusEl.textContent = ar ? 'شكراً لك! استلمنا طلبك وسنتواصل معك قريباً.' : 'Thank you! We received your request and will contact you soon.';
          /* offer to continue the conversation on WhatsApp, prefilled */
          var old = document.getElementById('wa-follow'); if (old) old.remove();
          var msg = ar
            ? 'مرحباً OGP، أرسلت طلب تحليل مجاني.\nالاسم: ' + name + '\nالجوال: ' + phone
            : 'Hello OGP, I just sent a free audit request.\nName: ' + name + '\nPhone: ' + phone;
          var wa = document.createElement('a');
          wa.id = 'wa-follow';
          wa.className = 'btn';
          wa.target = '_blank';
          wa.rel = 'noopener';
          wa.href = 'https://wa.me/966579294514?text=' + encodeURIComponent(msg);
          wa.textContent = ar ? 'تابع المحادثة عبر واتساب' : 'Continue on WhatsApp';
          statusEl.insertAdjacentElement('afterend', wa);
          leadForm.reset();
        } else if (res.status === 422) {
          statusEl.textContent = ar ? 'يرجى التحقق من الاسم ورقم الجوال.' : 'Please check your name and phone number.';
        } else {
          statusEl.textContent = ar ? 'حدث خطأ. حاول مرة أخرى أو راسلنا عبر واتساب.' : 'Something went wrong. Please try again or message us on WhatsApp.';
        }
      })
      .catch(function () {
        statusEl.textContent = ar ? 'حدث خطأ. حاول مرة أخرى أو راسلنا عبر واتساب.' : 'Something went wrong. Please try again or message us on WhatsApp.';
      })
      .then(function () { btn.disabled = false; });
  });

  /* list reveals: services, process steps, results, reasons. Content stays readable if the observer never runs. */
  if (!reduce && 'IntersectionObserver' in window) {
    var targets = document.querySelectorAll('.svc, .steps li, .case, .why > div');
    var seen = new Map();
    app.classList.add('js-rv');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
    targets.forEach(function (el) {
      var n = seen.get(el.parentNode) || 0;
      seen.set(el.parentNode, n + 1);
      el.style.setProperty('--i', Math.min(n, 6));
      if (!el.parentNode.classList.contains('steps')) el.classList.add('rv');
      io.observe(el);
    });
  }
})();
