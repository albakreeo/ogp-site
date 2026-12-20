
(function () {
  var app = document.getElementById('app');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* visit counter: one beacon per page view after load, no cookies (the server keeps daily totals only).
     Automated browsers (navigator.webdriver) are not counted. */
  if (!navigator.webdriver && navigator.sendBeacon) {
    var sendHit = function () { try { navigator.sendBeacon('/api/hit', JSON.stringify({ path: location.pathname })); } catch (e) {} };
    /* a page the browser prerenders in the background counts only once it is actually shown */
    var hit = function () { if (document.prerendering) document.addEventListener('prerenderingchange', sendHit, { once: true }); else sendHit(); };
    if (document.readyState === 'complete') hit(); else window.addEventListener('load', hit, { once: true });
  }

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
      /* growth simulator: keep the visitor's budget with the request */
      lastCta = 'growth-calc budget=' + sr.value;
      return;
    }
    var box = a.closest('section, header, footer');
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
  }
  if (menuBtn && mnav) {
    menuBtn.addEventListener('click', function () { setMenu(mnav.hidden); });
    mnav.addEventListener('click', function (e) { if (e.target.closest('a[href^="#"]')) setMenu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !mnav.hidden) { setMenu(false); menuBtn.focus(); } });
  }

  /* email address assembled here, so it is not in the HTML for harvesters */
  document.querySelectorAll('a.em[data-u][data-d]').forEach(function (a) {
    var addr = a.getAttribute('data-u') + '@' + a.getAttribute('data-d');
    a.href = 'mailto:' + addr; a.textContent = addr; a.setAttribute('translate', 'no');
    a.addEventListener('click', function () { sendEvent('email_click'); });
  });

  /* footer year stays current between rebuilds */
  document.querySelectorAll('.yr').forEach(function (el) { el.textContent = String(new Date().getFullYear()); });

  /* on phones the WhatsApp button steps aside while the form is on screen */
  var wa = document.getElementById('wa'), contact = document.getElementById('contact');
  if (wa && contact && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (en) { wa.classList.toggle('away', en[0].isIntersecting); }, { threshold: 0.05 }).observe(contact);
  }

  /* growth simulator: the budget times a conservative return of 3 */
  var sr = document.getElementById('sr');
  function estimate() {
    var budget = (+sr.value).toLocaleString('en-US'), revenue = (sr.value * 3).toLocaleString('en-US');
    document.getElementById('sb').textContent = budget;
    document.getElementById('so').textContent = revenue;
    sr.setAttribute('aria-valuetext', ar ? budget + ' ريال، الإيراد التقديري ' + revenue + ' ريال' : budget + ' SAR, estimated revenue ' + revenue + ' SAR');
  }
  if (sr) { sr.addEventListener('input', estimate); estimate(); }

  /* lead form: sends the request to /api/lead (stored, then emailed to the team) */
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
    /* the email is optional: checked only when filled in (the server checks it again) */
    var emailEl = document.getElementById('f-email'), email = emailEl ? emailEl.value.trim() : '';
    var badEmail = ar ? 'يرجى التحقق من البريد الإلكتروني أو تركه فارغاً.' : 'Please check your email address or leave it empty.';
    if (email && !/^[^\s@?&%#]+@[^\s@?&%#]+\.[^\s@?&%#]{2,}$/.test(email)) {
      statusEl.textContent = badEmail;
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
        email: email,
        site: document.getElementById('f-site').value.trim(),
        need: document.getElementById('f-need').value,
        company: (leadForm.querySelector('[name="company"]') || {}).value || '',
        consent: true,
        lang: lang,
        cta_source: ((/^\/(en)?\/?$/.test(location.pathname) ? '' : location.pathname + ' ') + (lastCta || 'contact-form')).slice(0, 80)
      }))
    }).then(function (r) { return r.json().then(function (d) { return { ok: r.ok && d.ok, status: r.status, error: d.error }; }); })
      .then(function (res) {
        if (res.ok) {
          sendEvent('generate_lead', { form_need: document.getElementById('f-need').value || '' });
          statusEl.textContent = ar ? 'شكراً لك! استلمنا طلبك وسنتواصل معك قريباً.' : 'Thank you! We received your request and will contact you soon.';
          /* offer to continue the conversation on WhatsApp, prefilled */
          var old = document.getElementById('wa-follow'); if (old) old.remove();
          var msg = ar
            ? 'مرحباً OGP، أرسلت طلب تحليل مجاني.\nالاسم: ' + name + '\nالجوال: ' + phone
            : 'Hello OGP, I just sent a free audit request.\nName: ' + name + '\nPhone: ' + phone;
          var follow = document.createElement('a');
          follow.id = 'wa-follow';
          follow.className = 'btn';
          follow.target = '_blank';
          follow.rel = 'noopener';
          follow.href = 'https://wa.me/966579294514?text=' + encodeURIComponent(msg);
          follow.textContent = ar ? 'تابع المحادثة عبر واتساب' : 'Continue on WhatsApp';
          statusEl.insertAdjacentElement('afterend', follow);
          leadForm.reset();
        } else if (res.error === 'invalid_email') {
          statusEl.textContent = badEmail;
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

  /* cards and titles rise into view. What is already on screen stays put, and without JS nothing is hidden. */
  if (!reduce && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        io.unobserve(el);
        el.classList.add('in');
        /* then hand the card back to its own hover transition */
        setTimeout(function () { el.classList.remove('rv', 'in'); }, 1300);
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    var order = new Map();
    document.querySelectorAll('.rv').forEach(function (el) {
      if (el.getBoundingClientRect().top < window.innerHeight) { el.classList.remove('rv'); return; }
      var n = order.get(el.parentNode) || 0;
      order.set(el.parentNode, n + 1);
      el.style.setProperty('--i', n % 4);
      io.observe(el);
    });
    app.classList.add('js-rv');
  }
})();
